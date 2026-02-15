import axios from 'axios';
import * as cheerio from 'cheerio';
import { deepExtractEmails } from './scraper';
import { enrichLeadWithAI } from './gemini';
import { scrapeGoogleMaps } from './gmapsScraper';

async function searchYelp(query: string, location: string, limit: number): Promise<any[]> {
    const leads: any[] = [];
    let start = 0;
    const maxPages = Math.ceil(limit / 5);

    try {
        while (leads.length < limit && start < maxPages * 10) {
            const searchUrl = `https://www.yelp.fr/search?find_desc=${encodeURIComponent(query)}&find_loc=${encodeURIComponent(location)}&start=${start}`;
            const response: any = await axios.get(searchUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Accept-Language': 'fr-FR,fr;q=0.9'
                },
                timeout: 8000
            }).catch(() => null);

            if (!response) break;

            const $ = cheerio.load(response.data as string);
            let foundOnPage = 0;

            $('h3').each((i, el) => {
                const name = $(el).text().replace(/^\d+\.\s*/, '').trim();
                const link = $(el).find('a').attr('href');

                if (name && link && link.includes('/biz/') && leads.length < limit) {
                    leads.push({
                        name,
                        sourceUrl: `https://www.yelp.fr${link}`,
                        location
                    });
                    foundOnPage++;
                }
            });

            if (foundOnPage === 0) break;
            start += 10;
            await new Promise(r => setTimeout(r, 600));
        }
    } catch (e) {
        console.error("[Yelp] Error:", e);
    }
    return leads;
}

async function searchPagesJaunes(query: string, location: string, limit: number): Promise<any[]> {
    const leads: any[] = [];
    const url = `https://www.pagesjaunes.fr/annuaire/chercheobjet?quoi=${encodeURIComponent(query)}&ou=${encodeURIComponent(location)}`;

    try {
        const response = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,webp,image/apng,*/*;q=0.8',
                'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7'
            },
            timeout: 10000
        }).catch(() => null) as any;

        if (!response) return [];

        const $ = cheerio.load(response.data as string);

        $('.bi-generic').each((i, el) => {
            if (leads.length >= limit) return;

            const name = $(el).find('.bi-denomination').text().trim();
            const PJLink = $(el).find('.bi-denomination').attr('href');

            if (name) {
                leads.push({
                    name,
                    sourceUrl: PJLink ? (PJLink.startsWith('http') ? PJLink : `https://www.pagesjaunes.fr${PJLink}`) : null,
                    location
                });
            }
        });
    } catch (e) {
        console.error("[PagesJaunes] Error:", e);
    }
    return leads;
}



export interface LeadFilters {
    requireEmail?: boolean;
    requirePhone?: boolean;
    noWebsite?: boolean;
    mode?: 'email' | 'fast';
}

export async function searchRealLeads(query: string, location: string, limit: number = 50, filters: LeadFilters = {}) {
    const mode = filters.mode || 'email';
    console.log(`[LeadSearch] Global Search: ${query} in ${location} (Limit: ${limit}) [Mode: ${mode}]`);
    if (Object.keys(filters).length > 0) {
        console.log(`[LeadSearch] Active Filters:`, filters);
    }

    const validLeads: any[] = [];
    const uniqueLeadsMap = new Map();
    let attempt = 0;
    const maxAttempts = 5; // Avoid infinite loops if few results match criteria

    // Aggressive initial limit for "No Website" to dig past the top results
    let currentLimit = filters.noWebsite ? Math.max(limit * 5, 50) : limit * 2;

    while (validLeads.length < limit && attempt < maxAttempts) {
        attempt++;
        console.log(`[LeadSearch] Batch attempt ${attempt}/${maxAttempts}. Need ${limit - validLeads.length} more leads.`);

        // 1. Try Google Maps First (Highest Quality)
        let gmapsLeads: any[] = [];
        try {
            // We request more leads than needed to have a buffer for filtering
            gmapsLeads = await scrapeGoogleMaps(query, location, currentLimit);
        } catch (e) {
            console.error("[LeadSearch] Google Maps Scraper failed, falling back to other sources.", e);
        }

        // 2. Complement with other sources if needed or if Gmaps didn't yield enough candidate *names*
        let secondaryLeads: any[] = [];
        // Even if we have enough raw Gmaps leads, we might filter them all out, so we might need secondary sources
        // asking for a bit more coverage.
        if (gmapsLeads.length < currentLimit) {
            const remainingLimit = currentLimit - gmapsLeads.length;
            const [yelpLeads, pjLeads] = await Promise.all([
                searchYelp(query, location, Math.ceil(remainingLimit * 0.7)),
                searchPagesJaunes(query, location, Math.ceil(remainingLimit * 0.5))
            ]);
            secondaryLeads = [...yelpLeads, ...pjLeads];
        }

        // 3. Merge and Deduplicate by name
        const allLeads = [...gmapsLeads, ...secondaryLeads];

        allLeads.forEach(lead => {
            const key = lead.name.toLowerCase().replace(/[^a-z0-9]/g, '');
            if (!uniqueLeadsMap.has(key)) {
                uniqueLeadsMap.set(key, lead);
            } else {
                // Merge info if lead exists (priority to existing data which is Gmaps if found first)
                const existing = uniqueLeadsMap.get(key);
                // If the new source has a website/phone and the existing one doesn't, update it
                // This helps providing better data for the filters
                const mergedLead = { ...existing };
                if (!mergedLead.website && lead.website) mergedLead.website = lead.website;
                if (!mergedLead.phone && lead.phone) mergedLead.phone = lead.phone;
                // Preserve source URLs if available
                if (!mergedLead.gmapsUrl && lead.gmapsUrl) mergedLead.gmapsUrl = lead.gmapsUrl;
                if (!mergedLead.sourceUrl && lead.sourceUrl) mergedLead.sourceUrl = lead.sourceUrl;
                uniqueLeadsMap.set(key, mergedLead);
            }
        });

        // 4. Enrich & Filter Loop
        // We process leads from the map that we haven't successfully validated yet
        // identifying "processed" leads is tricky in this loop structure without keeping a separate ID set.
        // Simplified: We iterate over all unique leads found so far, enrich them, and check filters.
        // Optimization: In a real large-scale system we would track processed IDs.

        const candidates = Array.from(uniqueLeadsMap.values());

        // We will enrich candidates until we hit the limit or run out of candidates
        for (const lead of candidates) {
            if (validLeads.length >= limit) break;

            // Check if we already have this lead in our valid list (by name/key)
            const key = lead.name.toLowerCase().replace(/[^a-z0-9]/g, '');
            if (validLeads.find(l => l.name.toLowerCase().replace(/[^a-z0-9]/g, '') === key)) {
                continue; // Already processed and added
            }

            // Pre-enrichment filter: No Website (if possible to check before enrichment)
            // Some sources might already provide the website.
            if (filters.noWebsite && lead.website) {
                continue; // Skip if we know it has a website
            }

            // Full Enrichment
            console.log(`[LeadSearch] Processing & Enriching: ${lead.name}`);
            const enriched = await enrichLead(lead, location, query, mode);

            // Apply Filters Post-Enrichment
            let passes = true;

            if (filters.noWebsite && enriched.website) passes = false;
            if (filters.requireEmail && !enriched.email) passes = false;
            if (filters.requirePhone && !enriched.phone) passes = false;

            if (passes) {
                validLeads.push(enriched);
            }
        }

        if (validLeads.length >= limit) break;

        // If we still need more leads, increase the fetch limit for the next pass
        // aggressive increase to bypass blocks of results that don't match
        currentLimit = Math.max(currentLimit * 2, currentLimit + 20);
        if (allLeads.length === 0) break; // Stop if no leads were found at all in this pass to avoid infinite loop
    }

    console.log(`[LeadSearch] Final result: ${validLeads.length} leads matching criteria.`);
    return validLeads;
}

// Helper to extract the enrichment logic from the main function for clarity
async function enrichLead(lead: any, location: string, query: string, mode: 'email' | 'fast'): Promise<any> {
    try {
        let website: string | null = lead.website;
        let phone: string | null = lead.phone;
        const sourceUrl = lead.gmapsUrl || lead.sourceUrl || null;

        if (!website && lead.sourceUrl && !lead.sourceUrl.includes('google.com/maps')) {
            const detailResponse = await axios.get(lead.sourceUrl, {
                headers: { 'User-Agent': 'Mozilla/5.0' },
                timeout: 5000
            }).catch(() => null) as any;

            if (detailResponse) {
                const $details = cheerio.load(detailResponse.data as string);

                $details('a').each((i, a) => {
                    const href = $details(a).attr('href');
                    if (href && (href.includes('/biz_redir?') || href.includes('clic.pagesjaunes.fr'))) {
                        try {
                            if (href.includes('url=')) {
                                const urlParams = new URLSearchParams(href.split('?')[1]);
                                const targetUrl = urlParams.get('url');
                                if (targetUrl) website = targetUrl;
                            }
                        } catch (e) { }
                    } else if (href && href.startsWith('http') && !href.includes('yelp') && !href.includes('pagesjaunes') && !href.includes('facebook') && !href.includes('google')) {
                        if (!website) website = href;
                    }
                });

                const pageText = $details('body').text();
                // Simple regex for French phone numbers
                const phoneRegex = /(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}/g;
                const phoneMatches = pageText.match(phoneRegex);
                if (!phone && phoneMatches) phone = phoneMatches[0].trim();
            }
        }

        // FALLBACK: If we have a website but NO phone, try to get it from the website homepage
        if (website && !phone) {
            try {
                const siteResponse = await axios.get(website, {
                    headers: { 'User-Agent': 'Mozilla/5.0' },
                    timeout: 5000
                });
                if (siteResponse.data) {
                    // Check for phone in text
                    const phoneRegex = /(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}/g;
                    const matches = (siteResponse.data as string).match(phoneRegex);
                    if (matches && matches.length > 0) {
                        phone = matches[0].trim();
                    }
                }
            } catch (e) {
                // Ignore website fetch errors for phone
            }
        }

        let foundEmails: string[] = [];
        // Only deep scan for emails if in 'email' mode
        if (website && mode === 'email') {
            foundEmails = await deepExtractEmails(website);
        }

        // Optional: Call Gemini for further classification/enrichment if needed
        // const aiEnrichment = await enrichLeadWithAI(lead.name, location, website);

        // Generate ID based on name to correspond roughly to same entity if searched again
        const id = `lead_${lead.name.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 10)}`;

        return {
            id: id,
            name: lead.name,
            type: query,
            location: lead.location,
            email: foundEmails[0] || null,
            website: website || null,
            phone: phone || null,
            sourceUrl: sourceUrl,
            status: 'new' as const
        };
    } catch (err: any) {
        // Return minimal data if enrichment fails
        return {
            id: `lead_${Math.random().toString(36).substr(2, 9)}`,
            name: lead.name,
            type: query,
            location: lead.location,
            email: null,
            website: lead.website || null,
            phone: lead.phone || null,
            sourceUrl: lead.gmapsUrl || lead.sourceUrl || null,
            status: 'new' as const
        };
    }
}
