"use server";

import nodemailer from "nodemailer";
import { validateString, getErrorMessage } from "@/lib/utils";

// Sends the contact form through your own mailbox over SMTP (Gmail by default).
// Settings come from .env.local locally and from the host's env vars in production.
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT || 465),
  secure: (process.env.SMTP_SECURE || "true").trim().startsWith("true"),
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const sendEmail = async (formData: FormData) => {
  const senderEmail = formData.get("senderEmail");
  const message = formData.get("message");

  // simple server-side validation
  if (!validateString(senderEmail, 500) || !isEmail(senderEmail)) {
    return {
      error: "Invalid sender email",
    };
  }
  if (!validateString(message, 5000)) {
    return {
      error: "Invalid message",
    };
  }

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return {
      error: "Email is not set up on the server yet.",
    };
  }

  let data;
  try {
    data = await transporter.sendMail({
      // Gmail only sends from the account you log in with
      from: `Portfolio contact form <${process.env.SMTP_USER}>`,
      to: process.env.MY_EMAIL || process.env.SMTP_USER,
      replyTo: senderEmail,
      subject: `Message from ${senderEmail} via shaurya.dev`,
      text: `From: ${senderEmail}\n\n${message}`,
      html: `<p>You received a message from your portfolio contact form.</p>
<p><b>From:</b> ${escapeHtml(senderEmail)}</p>
<hr>
<p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
    });
  } catch (error: unknown) {
    return {
      error: getErrorMessage(error),
    };
  }

  return {
    data: { messageId: data.messageId },
  };
};
