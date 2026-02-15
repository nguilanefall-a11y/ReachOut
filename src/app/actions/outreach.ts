"use server";

import { getWebsiteContent } from "@/lib/scraper";
import { generateAdvancedMarketingEmail } from "@/lib/gemini";

export async function generateDrafts(leads: any[]) {
    const drafts = [];

    for (const lead of leads) {
        let websiteContent = "";
        if (lead.website) {
            console.log(`[Outreach] Scraping website for ${lead.name}: ${lead.website}`);
            websiteContent = await getWebsiteContent(lead.website);
        }

        console.log(`[Outreach] Generating email for ${lead.name}`);
        const emailDraft = await generateAdvancedMarketingEmail(lead, websiteContent);

        drafts.push({
            leadId: lead.id,
            leadName: lead.name,
            email: lead.email,
            subject: emailDraft.subject,
            body: emailDraft.body
        });
    }

    return { success: true, drafts };
}
