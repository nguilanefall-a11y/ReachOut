
import { searchRealLeads } from '../src/lib/leadSearch';

async function main() {
    const query = process.argv[2] || 'coiffeur';
    const location = process.argv[3] || 'Paris';
    const limit = parseInt(process.argv[4] || '1');

    const filters = {
        noWebsite: process.argv.includes('--no-website'),
        requireEmail: process.argv.includes('--email-only'),
        requirePhone: process.argv.includes('--phone-only'),
        mode: process.argv.includes('--mode') ? process.argv[process.argv.indexOf('--mode') + 1] as 'email' | 'fast' : undefined
    };

    console.log(`Searching for "${query}" in "${location}" (Limit: ${limit})...`);
    console.log('Filters:', filters);

    try {
        const leads = await searchRealLeads(query, location, limit, filters);
        console.log(JSON.stringify(leads, null, 2));
    } catch (error) {
        console.error("Search failed:", error);
    }
}

main();
