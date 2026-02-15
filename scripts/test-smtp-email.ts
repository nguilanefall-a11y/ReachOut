
import nodemailer from 'nodemailer';
import * as dotenv from "dotenv";
import path from "path";

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

async function testSMTP() {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT) || 587;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const sender = process.env.SMTP_FROM_EMAIL || user;
    // Default to the same email as sender if not specified, or a safe test email
    const to = process.env.TEST_EMAIL_TO || user;

    console.log("Configuration SMTP:");
    console.log("- Host:", host);
    console.log("- Port:", port);
    console.log("- User:", user);
    console.log("- Sender:", sender);
    console.log("- To:", to);

    if (!host || !user || !pass) {
        console.error("❌ Erreur: Les variables d'environnement SMTP (SMTP_HOST, SMTP_USER, SMTP_PASS) sont manquantes dans .env.local");
        console.log("\nAjoutez ces lignes à votre fichier .env.local :");
        console.log("SMTP_HOST=smtp.gmail.com");
        console.log("SMTP_PORT=587");
        console.log("SMTP_USER=votre@email.com");
        console.log("SMTP_PASS=votre_mot_de_passe_app");
        process.exit(1);
    }

    const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465, // true for 465, false for other ports
        auth: {
            user,
            pass,
        },
    });

    try {
        console.log("🔌 Vérification de la connexion SMTP...");
        await transporter.verify();
        console.log("✅ Connexion SMTP établie avec succès !");

        if (to) {
            console.log(`📧 Envoi d'un email de test à ${to}...`);
            const info = await transporter.sendMail({
                from: `"Test ReachOut" <${sender}>`,
                to: to,
                subject: "Test SMTP ReachOut 🚀",
                text: "Ceci est un email de test pour valider la configuration SMTP.",
                html: "<h1>Test réussi !</h1><p>Votre configuration SMTP fonctionne parfaitement.</p>",
            });
            console.log("✅ Email envoyé ! Message ID:", info.messageId);
        } else {
            console.log("ℹ️ Pas d'email de destination défini (TEST_EMAIL_TO), saut de l'envoi.");
        }

    } catch (err: any) {
        console.error("❌ Erreur SMTP:", err);
    }
}

testSMTP();
