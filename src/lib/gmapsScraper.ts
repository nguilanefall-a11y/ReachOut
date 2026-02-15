import puppeteer from 'puppeteer';

export async function scrapeGoogleMaps(query: string, location: string, limit: number = 50) {
    console.log(`[GmapsScraper] Starting search: ${query} in ${location}`);

    const browser = await puppeteer.launch({
        headless: true, // Set to false if you want to see it working local
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    try {
        const page = await browser.newPage();
        await page.setViewport({ width: 1280, height: 800 });

        // Build search URL
        const searchUrl = `https://www.google.com/maps/search/${encodeURIComponent(query + ' ' + location)}`;
        await page.goto(searchUrl, { waitUntil: 'networkidle2' });

        // Handle Cookie Consent if it appears
        try {
            const consentButton = await page.waitForSelector('button[aria-label*="Tout accepter"], button[aria-label*="Accept all"]', { timeout: 3000 });
            if (consentButton) {
                await consentButton.click();
                await new Promise(r => setTimeout(r, 1000));
            }
        } catch (e) {
            // No consent button or already accepted
        }

        // Wait for results to load
        const resultsSelector = 'div[role="feed"]';
        try {
            await page.waitForSelector(resultsSelector, { timeout: 10000 });
        } catch (e) {
            console.log("[GmapsScraper] Results feed not found. Trying single result layout...");
        }

        const leads: any[] = [];
        let previousHeight = 0;

        // "Apify-style" scrolling logic
        while (leads.length < limit) {
            const currentLeads = await page.evaluate(() => {
                const items = Array.from(document.querySelectorAll('div[role="article"]'));
                return items.map(item => {
                    const name = item.querySelector('div.fontHeadlineSmall')?.textContent?.trim();
                    const link = item.querySelector('a')?.getAttribute('href');
                    const rating = item.querySelector('span.MW4etd')?.textContent;
                    return { name, link, rating };
                });
            });

            // Update local leads list with unique ones
            currentLeads.forEach(cl => {
                if (cl.name && !leads.find(l => l.name === cl.name)) {
                    leads.push(cl);
                }
            });

            if (leads.length >= limit) break;

            // Scroll the feed
            await page.evaluate((sel) => {
                const feed = document.querySelector(sel);
                if (feed) feed.scrollBy(0, 1000);
            }, resultsSelector);

            await new Promise(r => setTimeout(r, 1500));

            const currentHeight = await page.evaluate((sel) => document.querySelector(sel)?.scrollHeight || 0, resultsSelector);
            if (currentHeight === previousHeight) {
                // Retry scrolling a few times before giving up, as content might load slowly
                let scrollAttempts = 0;
                while (scrollAttempts < 3 && currentHeight === previousHeight) {
                    await page.evaluate((sel) => {
                        const feed = document.querySelector(sel);
                        if (feed) feed.scrollBy(0, 500);
                    }, resultsSelector);
                    await new Promise(r => setTimeout(r, 1500));
                    const newHeight = await page.evaluate((sel) => document.querySelector(sel)?.scrollHeight || 0, resultsSelector);
                    if (newHeight > previousHeight) break;
                    scrollAttempts++;
                }

                if (scrollAttempts >= 3) break; // Truly reached bottom
            }
            previousHeight = currentHeight;
        }

        console.log(`[GmapsScraper] Found ${leads.length} leads during scrolling.`);

        // Limit results
        const finalLeads = leads.slice(0, limit);
        const detailedLeads = [];

        // Prepare leads for enrichment
        for (const lead of finalLeads) {
            detailedLeads.push({
                name: lead.name,
                location,
                website: null,
                phone: null,
                rating: lead.rating,
                gmapsUrl: lead.link,
                status: 'new' as const
            });
        }

        // Batch detail enrichment
        const enriched: any[] = [];
        const chunkSize = 5; // Process 5 leads at a time

        for (let i = 0; i < detailedLeads.length; i += chunkSize) {
            const chunk = detailedLeads.slice(i, i + chunkSize);
            console.log(`[GmapsScraper] Enriching batch ${i / chunkSize + 1}/${Math.ceil(detailedLeads.length / chunkSize)}...`);

            const chunkResults = await Promise.all(chunk.map(async (l) => {
                if (!l.gmapsUrl) return l;

                try {
                    const detailPage = await browser.newPage();
                    // Set French language for consistent selectors
                    await detailPage.setExtraHTTPHeaders({ 'Accept-Language': 'fr-FR' });

                    try {
                        await detailPage.goto(l.gmapsUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });

                        // Wait for main content to load slightly
                        try {
                            await detailPage.waitForSelector('div[role="main"]', { timeout: 3000 });
                        } catch (e) { }

                        const data = await detailPage.evaluate(() => {
                            // 1. Try generic "Website" button
                            let website = document.querySelector('a[data-item-id="authority"]')?.getAttribute('href') ||
                                document.querySelector('a[aria-label*="Site Web"]')?.getAttribute('href') ||
                                document.querySelector('a[aria-label*="website"]')?.getAttribute('href');

                            // 2. Try generic "Phone" button/text
                            // Google Maps often puts the phone in a button with data-item-id="phone:tel:..."
                            let phone = document.querySelector('button[data-item-id^="phone:tel:"]')?.getAttribute('data-item-id')?.replace('phone:tel:', '') ||
                                document.querySelector('button[data-tooltip="Copier le numéro de téléphone"]')?.getAttribute('aria-label') ||
                                document.querySelector('button[aria-label*="Appeler"]')?.getAttribute('aria-label') ||
                                document.querySelector('button[aria-label*="Call"]')?.getAttribute('aria-label');

                            // Look for the specific "phone" icon section
                            if (!phone) {
                                const phoneIcon = document.querySelector('img[src*="phone"], span[class*="phone"]'); // Generic fallback
                                if (phoneIcon) {
                                    const parent = phoneIcon.closest('button') || phoneIcon.closest('div[role="button"]');
                                    if (parent) {
                                        const text = parent.textContent || '';
                                        const match = text.match(/(?:\+33|0)\s*[1-9](?:[\s.-]*\d{2}){4}/);
                                        if (match) phone = match[0];
                                    }
                                }
                            }

                            // Clean phone if found
                            if (phone) {
                                // Remove "Appeler " prefix if present
                                phone = phone.replace(/^Appeler\s*/i, '').replace(/^Call\s*/i, '');
                                const match = phone.match(/(?:\+33|0)\s*[1-9](?:[\s.-]*\d{2}){4}/);
                                if (match) phone = match[0];
                            }

                            // 3. Fallback: Search all button text for phone pattern
                            if (!phone) {
                                const buttons = Array.from(document.querySelectorAll('button'));
                                for (const btn of buttons) {
                                    const text = btn.textContent || btn.getAttribute('aria-label') || '';
                                    const match = text.match(/(?:\+33|0)\s*[1-9](?:[\s.-]*\d{2}){4}/);
                                    if (match) {
                                        phone = match[0];
                                        break;
                                    }
                                }
                            }

                            // 4. Fallback: Search the entire text content for a phone pattern near a phone icon
                            if (!phone) {
                                const bodyText = document.body.innerText;
                                const match = bodyText.match(/(?:\+33|0)\s*[1-9](?:[\s.-]*\d{2}){4}/);
                                if (match) phone = match[0];
                            }

                            return { website, phone };
                        });

                        return {
                            ...l,
                            website: data.website || l.website, // Keep existing if found
                            phone: data.phone || l.phone
                        };
                    } catch (err) {
                        return l;
                    } finally {
                        await detailPage.close();
                    }
                } catch (browserErr) {
                    console.error("Failed to open page for lead", l.name, browserErr);
                    return l;
                }
            }));

            enriched.push(...chunkResults);

            // Small delay between chunks to be nice
            if (i + chunkSize < detailedLeads.length) {
                await new Promise(r => setTimeout(r, 1000));
            }
        }

        return enriched;

    } catch (error) {
        console.error("[GmapsScraper] Error:", error);
        return [];
    } finally {
        await browser.close();
    }
}
