import nodemailer, { type Transporter } from "nodemailer";

import { ENV } from "../../config/env.js";

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (!ENV.smtp.host || !ENV.smtp.user || !ENV.smtp.pass) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: ENV.smtp.host,
      port: ENV.smtp.port,
      secure: ENV.smtp.port === 465,
      auth: {
        user: ENV.smtp.user,
        pass: ENV.smtp.pass,
      },
    });
  }
  return transporter;
}

function escapeHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendEmail(params: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<{ delivered: boolean; mode: "preview" | "smtp"; messageId?: string }> {
  const client = getTransporter();
  if (!client) {
    console.log(`[email:dev-preview] to=${params.to} | subject="${params.subject}"`);
    return { delivered: false, mode: "preview" };
  }

  const info = await client.sendMail({
    from: ENV.smtp.from,
    to: params.to,
    subject: params.subject,
    text: params.text,
    html: params.html,
  });
  return { delivered: true, mode: "smtp", messageId: info.messageId };
}

export async function sendWelcomeEmail(params: { to: string; name: string }) {
  const safeName = escapeHtml(params.name);
  return sendEmail({
    to: params.to,
    subject: "مرحباً بك في تطبيق ترتيل | Welcome to Tarteel",
    text: `مرحباً ${params.name}، تم إنشاء حسابك في تطبيق ترتيل بنجاح.`,
    html: `<div dir="rtl" style="font-family:sans-serif;padding:16px">
      <h2 style="color:#0B7A66">مرحباً ${safeName}</h2>
      <p>تم إنشاء حسابك في تطبيق <strong>ترتيل</strong> بنجاح.</p>
      <p>نتمنى لك رحلة مباركة مع القرآن الكريم والأذكار وحلقات المقرأة.</p>
    </div>`,
  });
}

export async function sendCircleStatusEmail(params: {
  to: string;
  name: string;
  status: string;
  reason?: string;
}) {
  const safeName = escapeHtml(params.name);
  const statusLabel =
    params.status === "accepted" ? "تم قبول طلبك" : "تم تحديث حالة طلبك";
  const safeReason = params.reason ? `<p>${escapeHtml(params.reason)}</p>` : "";
  return sendEmail({
    to: params.to,
    subject: `ترتيل — ${statusLabel}`,
    text: `مرحباً ${params.name}، ${statusLabel}${params.reason ? `: ${params.reason}` : ""}`,
    html: `<div dir="rtl" style="font-family:sans-serif;padding:16px">
      <h3 style="color:#0B7A66">${statusLabel}</h3>
      <p>مرحباً ${safeName}،</p>
      ${safeReason}
    </div>`,
  });
}
