"use server";

import sql, { initDb } from '@/lib/db';
import { generatePersonalizedEmail } from '@/lib/gemini';

interface ContactInput {
    id: string;
    name: string;
    type: string;
    location: string;
    email: string | null;
    phone: string | null;
    website: string | null;
    list_id?: string;
    google_maps_url?: string;
}

export async function saveContact(contact: ContactInput) {
    try {
        await initDb();

        await sql`
      INSERT INTO contacts (id, name, type, location, email, phone, website, list_id, google_maps_url)
      VALUES (${contact.id}, ${contact.name}, ${contact.type}, ${contact.location}, ${contact.email}, ${contact.phone}, ${contact.website}, ${contact.list_id || null}, ${contact.google_maps_url || null})
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        phone = COALESCE(EXCLUDED.phone, contacts.phone),
        website = COALESCE(EXCLUDED.website, contacts.website),
        email = COALESCE(EXCLUDED.email, contacts.email),
        list_id = COALESCE(EXCLUDED.list_id, contacts.list_id),
        google_maps_url = COALESCE(EXCLUDED.google_maps_url, contacts.google_maps_url)
    `;

        return { success: true };
    } catch (error: any) {
        console.error("Database Error:", error);
        return { success: false, error: error.message };
    }
}

export async function saveList(name: string, contacts: ContactInput[]) {
    try {
        await initDb();
        const listId = `list_${Math.random().toString(36).substr(2, 9)}`;

        // Créer la liste
        await sql`INSERT INTO lists (id, name) VALUES (${listId}, ${name})`;

        // Sauvegarder les contacts en masse
        for (const contact of contacts) {
            await saveContact({ ...contact, list_id: listId });
        }

        return { success: true, listId };
    } catch (error: any) {
        console.error("Database Error:", error);
        return { success: false, error: error.message };
    }
}

export async function getContacts(listId?: string) {
    try {
        await initDb();
        let rows;
        if (listId) {
            rows = await sql`SELECT * FROM contacts WHERE list_id = ${listId} ORDER BY created_at DESC`;
        } else {
            rows = await sql`SELECT * FROM contacts ORDER BY created_at DESC`;
        }
        return { success: true, data: rows };
    } catch (error: any) {
        console.error("Database Error:", error);
        return { success: false, error: error.message };
    }
}

export async function createPersonalizedEmail(contactId: string) {
    try {
        await initDb();
        const contact = (await sql`SELECT * FROM contacts WHERE id = ${contactId}`)[0];
        if (!contact) return { success: false, error: "Contact non trouvé" };

        const emailContent = await generatePersonalizedEmail(contact);

        await sql`UPDATE contacts SET personalized_email = ${emailContent} WHERE id = ${contactId}`;

        return { success: true, content: emailContent };
    } catch (error: any) {
        console.error("Database Error:", error);
        return { success: false, error: error.message };
    }
}

export async function updateContactStatus(contactId: string, status: string) {
    try {
        await initDb();
        await sql`UPDATE contacts SET status = ${status} WHERE id = ${contactId}`;
        return { success: true };
    } catch (error: any) {
        console.error("Database Error:", error);
        return { success: false, error: error.message };
    }
}

export async function addLeadsToList(listId: string, contacts: ContactInput[]) {
    try {
        await initDb();
        for (const contact of contacts) {
            await saveContact({ ...contact, list_id: listId });
        }
        return { success: true };
    } catch (error: any) {
        console.error("Database Error:", error);
        return { success: false, error: error.message };
    }
}

export async function getLists() {
    try {
        await initDb();
        const rows = await sql`SELECT * FROM lists ORDER BY created_at DESC`;
        return { success: true, data: rows };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function deleteList(listId: string) {
    try {
        await initDb();
        // D'abord supprimer les contacts de la liste
        await sql`DELETE FROM contacts WHERE list_id = ${listId}`;
        // Ensuite supprimer la liste
        await sql`DELETE FROM lists WHERE id = ${listId}`;
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}
