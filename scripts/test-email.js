
const { SESClient, SendEmailCommand } = require("@aws-sdk/client-ses");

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
        console.error("Error: Missing AWS credentials or sender email in environment variables");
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
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                            <h1 style="color: #333;">🚀 Test ReachOut réussi !</h1>
                            <p>Ceci est un email de test envoyé depuis ton application <strong>Arthur Group</strong>.</p>
                            <p>L'envoi a été effectué avec succès via <strong>AWS SES</strong>.</p>
                            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                            <p style="font-size: 14px; color: #666;">Expéditeur : <strong>${sender}</strong></p>
                            <p style="font-size: 14px; color: #666;">Cordialement,<br>L'équipe ReachOut</p>
                        </div>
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
        console.log("\nVérifie ta boîte mail : yolo.laviecbien@gmail.com");
    } catch (err) {
        console.error("❌ Erreur lors de l'envoi AWS SES:", err.message);
        if (err.message.includes("Identity not verified")) {
            console.log("\n💡 Conseil : L'adresse n'est pas encore vérifiée. N'oublie pas de cliquer sur le lien reçu dans Zoho Mail.");
        }
    }
}

testEmail();
