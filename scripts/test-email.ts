
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import * as dotenv from "dotenv";
import path from "path";

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

async function testEmail() {
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    const region = process.env.AWS_REGION || "us-east-1";
    const sender = process.env.AWS_SES_FROM_EMAIL;
    const to = "yolo.laviecbien@gmail.com";

    console.log("Configuration:");
    console.log("- Region:", region);
    console.log("- Sender:", sender);
    console.log("- To:", to);

    if (!accessKeyId || !secretAccessKey || !sender) {
        console.error("Error: Missing AWS credentials or sender email in .env.local");
        process.exit(1);
    }

    const sesClient = new SESClient({
        region,
        credentials: {
            accessKeyId,
            secretAccessKey,
        },
    });

    const command = new SendEmailCommand({
        Destination: { ToAddresses: [to] },
        Message: {
            Body: {
                Html: { 
                    Data: `
                        <h1>Test ReachOut réussi !</h1>
                        <p>Ceci est un email de test envoyé depuis ton application <strong>Arthur Group</strong>.</p>
                        <p>L'envoi a été effectué via AWS SES avec l'adresse <strong>${sender}</strong>.</p>
                        <br/>
                        <p>Cordialement,<br/>L'équipe ReachOut</p>
                    ` 
                },
                Text: { Data: "Ceci est un email de test envoyé depuis ReachOut (Arthur Group)." },
            },
            Subject: { Data: "Test ReachOut - Arthur Group 🚀" },
        },
        Source: `Arthur Group <${sender}>`,
    });

    try {
        console.log("Envoi du mail en cours...");
        const response = await sesClient.send(command);
        console.log("✅ Succès ! MessageId:", response.MessageId);
    } catch (err) {
        console.error("❌ Erreur lors de l'envoi AWS SES:", err);
    }
}

testEmail();
