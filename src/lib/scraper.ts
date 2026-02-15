import axios from 'axios';
import * as cheerio from 'cheerio';

/**
 * Deep Scan : Tente d'extraire des adresses email d'un site web en explorant plusieurs pages clés.
 */
export async function deepExtractEmails(domain: string): Promise<string[]> {
    const baseUrl = domain.startsWith('http') ? domain : `https://${domain}`;
    const emails = new Set<string>();

    // Pages stratégiques où l'email est souvent présent (mentions légales obligatoires en France)
    const pagesToVisit = [
        '',
        '/contact',
        '/contactez-nous',
        '/mentions-legales',
        '/politique-de-confidentialite',
        '/legal',
        '/privacy',
        '/about',
        '/a-propos',
        '/cgv',
        '/cgu'
    ];

    console.log(`[Scraper] Deep scanning ${domain}...`);

    for (const page of pagesToVisit) {
        try {
            const url = `${baseUrl}${page}`;
            const response = await axios.get(url, {
                timeout: 5000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'
                }
            });

            const $ = cheerio.load(response.data as string);

            // 1. On cherche les liens mailto:
            $('a[href^="mailto:"]').each((i, el) => {
                const href = $(el).attr('href');
                if (href) {
                    const email = href.replace('mailto:', '').split('?')[0].trim();
                    if (email) emails.add(email.toLowerCase());
                }
            });

            // 2. On récupère tout le texte pour analyse
            let pageText = $('body').text();

            // 3. Gestion de l'obscurcissement (ex: contact [at] domain . fr)
            const deobfuscatedText = pageText
                .replace(/\s*\[at\]\s*/gi, '@')
                .replace(/\s*\(at\)\s*/gi, '@')
                .replace(/\s*\[dot\]\s*/gi, '.')
                .replace(/\s*\(dot\)\s*/gi, '.')
                .replace(/\s*\{\s*at\s*\}\s*/gi, '@');

            // 4. Extraction via Regex
            const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
            const matches = deobfuscatedText.match(emailRegex) || [];

            matches.forEach(email => {
                const e = email.toLowerCase().trim();
                // Filtrage des faux positifs techniques
                if (!e.match(/\.(png|jpg|jpeg|gif|svg|webp|woff|woff2|css|js|pdf)$/i)) {
                    emails.add(e);
                }
            });

            // Si on a trouvé des emails sur l'accueil ou la page contact, on peut souvent s'arrêter là
            if (emails.size > 0 && (page === '' || page === '/contact')) break;

        } catch (error) {
            continue;
        }
    }

    const results = Array.from(emails);
    console.log(`[Scraper] Found ${results.length} emails for ${domain}`);
    return results;
}

/**
 * Récupère le contenu textuel d'un site web pour analyse IA.
 */
export async function getWebsiteContent(domain: string): Promise<string> {
    const baseUrl = domain.startsWith('http') ? domain : `https://${domain}`;
    try {
        const response = await axios.get(baseUrl, {
            timeout: 8000, // Plus long car on veut le contenu complet
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/91.0.4472.124' }
        });

        const $ = cheerio.load(response.data as string);

        // Supprimer les éléments inutiles pour l'analyse
        $('script, style, nav, footer, iframe, noscript').remove();

        const text = $('body').text();
        // Nettoyer les espaces multiples et sauts de ligne
        return text.replace(/\s+/g, ' ').trim().slice(0, 10000); // 10k chars max pour Gemini
    } catch (error) {
        return "";
    }
}
