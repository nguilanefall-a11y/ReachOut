import { NextResponse } from 'next/server';
import { searchRealLeads } from '@/lib/leadSearch';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');
    const location = searchParams.get('location');

    const limit = parseInt(searchParams.get('limit') || '10');
    const mode = (searchParams.get('mode') as 'email' | 'fast') || 'email';
    const noWebsite = searchParams.get('noWebsite') === 'true';
    const requireEmail = searchParams.get('requireEmail') === 'true';
    const requirePhone = searchParams.get('requirePhone') === 'true';

    if (!q || !location) {
        return NextResponse.json({ error: 'La recherche et la localisation sont requises' }, { status: 400 });
    }

    try {
        // Cette fois-ci, on lance une VÉRITABLE recherche web
        const realLeads = await searchRealLeads(q, location, limit, {
            mode,
            noWebsite,
            requireEmail,
            requirePhone
        });

        return NextResponse.json(realLeads);
    } catch (error) {
        console.error("API Route Error:", error);
        return NextResponse.json({ error: 'Erreur lors de la récupération des leads réels' }, { status: 500 });
    }
}
