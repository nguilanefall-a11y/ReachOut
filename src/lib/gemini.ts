import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

export async function enrichLeadWithAI(companyName: string, location: string, website: string | null) {
  const prompt = `
    You are a professional lead generation assistant. 
    I have a lead:
    Name: ${companyName}
    Location: ${location}
    Website: ${website || 'Not found'}

    Your goal is to provide the most likely professional email address for this business.
    Many businesses follow patterns like contact@domain.fr, info@domain.fr, or use the owner's name.
    
    Return ONLY a JSON object with the following fields:
    {
      "suggested_email": "string or null",
      "reasoning": "short explanation of why this email is likely",
      "confidence": "number between 0 and 1"
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Clean potential markdown code blocks
    const jsonStr = text.replace(/```json|```/g, "").trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Gemini AI Error:", error);
    return { suggested_email: null, reasoning: "AI Error", confidence: 0 };
  }
}

export async function generatePersonalizedEmail(contact: any) {
  const prompt = `
    Écris un email de prospection ultra-personnalisé, court et percutant pour l'entreprise suivante.
    Nom: ${contact.name}
    Activité: ${contact.type}
    Localisation: ${contact.location}

    L'objectif est de leur proposer mes services d'automatisation et de prospection. 
    Le ton doit être professionnel mais amical, pas trop "vendeur".
    
    Utilise le format suivant:
    Objet: [Sujet accrocheur]
    Corps: [Texte de l'email]
    
    Réponds DIRECTEMENT avec le texte de l'email.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini AI Personalization Error:", error);
    return "Erreur lors de la génération de l'email.";
  }
}

export async function generateAdvancedMarketingEmail(contact: any, websiteContent: string) {
  const prompt = `
    Tu es un expert en marketing psychologique et en copywriting. 
    Ton but est de générer un email de prospection irrésistible pour vendre un agent IA réceptionniste.

    INFOS SUR LE LEAD :
    Nom : ${contact.name}
    Activité : ${contact.type}
    Localisation : ${contact.location}
    Contenu du site web : ${websiteContent || 'Pas de contenu trouvé'}

    DIRECTIVES SPÉCIFIQUES :
    1. Analyse le site web pour comprendre leur ton et ce qu'ils font exactement.
    2. Identifie si c'est un :
       - Coiffeur : Regarde s'ils mentionnent "Planity". Si NON, propose l'ajout d'un bouton "Rendez-vous" intelligent.
       - Garagiste : Propose un agent IA qui prend les rendez-vous 24h/24 pour ne rater aucun client (même quand ils sont sous une voiture).
       - Restaurant : Propose une IA qui gère les réservations 24h/24 et les enregistre directement.
       - Autre : Propose un réceptionniste IA standard qui qualifie les appels et prend les messages.
    3. STYLE : Story-driven, psychologique, axé sur le bénéfice (gain de temps, ne plus rater d'appels). Évite le ton trop "vendeur". 
    4. STRUCTURE :
       - Un objet accrocheur et mystérieux.
       - Une intro personnalisée basée sur leur site/histoire.
       - Un corps d'email qui raconte une petite histoire ou un problème courant dans leur métier.
       - La solution (notre agent IA) présentée de manière naturelle.
       - Un appel à l'action (CTA) clair et sans pression.

    Réponds au format JSON uniquement :
    {
      "subject": "Objet de l'email",
      "body": "Corps de l'email (utilise \n pour les passages à la ligne)"
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const jsonStr = text.replace(/```json|```/g, "").trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Gemini AI Advanced Generation Error:", error);
    return {
      subject: `Question pour ${contact.name}`,
      body: `Bonjour,\n\nJ'ai vu votre site et j'aimerais vous proposer une solution pour automatiser vos prises de rendez-vous.`
    };
  }
}
