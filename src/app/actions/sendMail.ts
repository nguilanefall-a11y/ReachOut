"use server";

import { Resend } from 'resend';
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import nodemailer from 'nodemailer';

interface SendMailParams {
    to: string;
    subject: string;
    body: string;
    provider?: 'resend' | 'ses' | 'smtp';
    apiKey?: string;
    awsCreds?: {
        accessKeyId: string;
        secretAccessKey: string;
        region: string;
    };
    smtpSettings?: {
        host: string;
        port: number;
        user: string;
        pass: string;
    };
    fromEmail?: string;
    fromName?: string;
}

export async function sendEmail({
    to,
    subject,
    body,
    provider = 'resend',
    apiKey,
    awsCreds,
    smtpSettings,
    fromEmail,
    fromName
}: SendMailParams) {
    if (provider === 'smtp') {
        const host = smtpSettings?.host || process.env.SMTP_HOST;
        const port = smtpSettings?.port || Number(process.env.SMTP_PORT) || 587;
        const user = smtpSettings?.user || process.env.SMTP_USER;
        const pass = smtpSettings?.pass || process.env.SMTP_PASS;
        const sender = fromEmail || process.env.SMTP_FROM_EMAIL || user;

        if (!host || !user || !pass) {
            return { success: false, error: "SMTP credentials (host, user, pass) are required." };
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
            const info = await transporter.sendMail({
                from: fromName ? `"${fromName}" <${sender}>` : sender,
                to,
                subject,
                html: body.replace(/\n/g, '<br>'),
                text: body,
            });

            return { success: true, data: info };
        } catch (err: any) {
            console.error("SMTP Error:", err);
            return { success: false, error: err.message };
        }
    }

    if (provider === 'ses') {
        const accessKeyId = awsCreds?.accessKeyId || process.env.AWS_ACCESS_KEY_ID;
        const secretAccessKey = awsCreds?.secretAccessKey || process.env.AWS_SECRET_ACCESS_KEY;
        const region = awsCreds?.region || process.env.AWS_REGION || 'eu-west-3';
        const sender = fromEmail || process.env.AWS_SES_FROM_EMAIL;

        if (!accessKeyId || !secretAccessKey || !sender) {
            return { success: false, error: "AWS SES credentials and sender email are required." };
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
                    Html: { Data: body.replace(/\n/g, '<br>') },
                    Text: { Data: body },
                },
                Subject: { Data: subject },
            },
            Source: fromName ? `${fromName} <${sender}>` : sender,
        });

        try {
            const response = await sesClient.send(command);
            return { success: true, data: response };
        } catch (err: any) {
            console.error("AWS SES Error:", err);
            return { success: false, error: err.message };
        }
    }

    // Fallback to Resend (Default)
    const finalApiKey = apiKey || process.env.RESEND_API_KEY;

    if (!finalApiKey) {
        return { success: false, error: "API Key is required." };
    }

    const resend = new Resend(finalApiKey);

    try {
        const { data, error } = await resend.emails.send({
            from: fromEmail || `${fromName || 'ReachOut'} <onboarding@resend.dev>`,
            to: [to],
            subject: subject,
            html: body.replace(/\n/g, '<br>'),
        });

        if (error) {
            console.error("Resend Error:", error);
            return { success: false, error: error.message };
        }

        return { success: true, data };
    } catch (err: any) {
        console.error("Unexpected Error:", err);
        return { success: false, error: err.message || "An unexpected error occurred." };
    }
}
