import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import path from 'path';
import { getClientEmailHTML, getAdminEmailHTML, ContactData } from '@/lib/email-templates';
import { appendToGoogleSheet } from '@/lib/google-sheets';

// Reuse transporter for performance
let transporter: nodemailer.Transporter;

function getTransporter() {
  if (!transporter) {
    const host = process.env.ZOHO_SMTP_HOST;
    const user = process.env.ZOHO_MAIL_USER;
    const pass = process.env.ZOHO_APP_PASSWORD;
    if (!host || !user || !pass) {
      throw new Error('Zoho SMTP configuration is incomplete');
    }

    transporter = nodemailer.createTransport({
      host,
      port: 465,
      secure: true,
      auth: {
        user,
        pass
      }
    });
  }
  return transporter;
}

export async function POST(request: Request) {
  try {
    const data: ContactData = await request.json();

    // Basic validation
    if (!data.name || !data.email || !data.message) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const mailbox = process.env.ZOHO_MAIL_USER;

    const clientEmailHTML = getClientEmailHTML(data);
    const adminEmailHTML = getAdminEmailHTML(data);

    // Setup the logo attachment (embeds image directly in the email payload)
    const attachments = [
      {
        filename: 'logo.png',
        path: path.join(process.cwd(), 'public', 'logo-del-email.png'),
        cid: 'companylogo', // same cid value as in the html img src
      }
    ];

    // Prepare email to the user (Contact Confirmation)
    const clientMailOptions = {
      from: `Delphin Associates <${mailbox}>`,
      to: data.email,
      subject: "We received your message",
      html: clientEmailHTML,
      attachments,
    };

    // Prepare email to admin (New Contact Alert)
    const adminMailOptions = {
      from: `Delphin Associates <${mailbox}>`,
      to: process.env.CONTACT_FORM_RECIPIENTS?.trim(),
      subject: "New Contact Form Submission",
      html: adminEmailHTML,
      replyTo: data.email,
      attachments,
    };

    // Send both emails in parallel
    let emailStatus = 'Sent Successfully';
    try {
      if (!adminMailOptions.to) {
        throw new Error('CONTACT_FORM_RECIPIENTS is required');
      }
      const t = getTransporter();
      await Promise.all([
        t.sendMail(clientMailOptions),
        t.sendMail(adminMailOptions),
      ]);
    } catch (emailErr) {
      console.error('Email send failed:', emailErr);
      emailStatus = 'Failed to Send';
    }

    // Google Sheets Logger - Log it regardless of email success/failure
    // Wrapped in try-catch so a Sheets API failure doesn't crash the whole request
    try {
      await appendToGoogleSheet(data, emailStatus);
    } catch (sheetErr) {
      console.error('Google Sheets logging failed (non-fatal):', sheetErr);
    }

    if (emailStatus === 'Failed to Send') {
      return NextResponse.json(
        { success: false, error: 'Failed to send email. Please try again later.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, message: 'Message sent successfully' });
  } catch (error: any) {
    console.error('Error in contact API Route:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred. Please try again later.' },
      { status: 500 }
    );
  }
}
