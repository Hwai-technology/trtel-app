import nodemailer, { type Transporter } from "nodemailer";

import { ENV } from "../config/env.js";

export type EmailLocale = "ar" | "en";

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

export function resolveEmailLocale(
  explicit?: unknown,
  acceptLanguage?: string | string[],
): EmailLocale {
  if (typeof explicit === "string") {
    const lower = explicit.trim().toLowerCase();
    if (lower.startsWith("en")) return "en";
    if (lower.startsWith("ar")) return "ar";
  }
  const headerVal = Array.isArray(acceptLanguage)
    ? acceptLanguage[0]
    : acceptLanguage;
  if (typeof headerVal === "string") {
    const first = headerVal.split(",")[0]?.trim().toLowerCase() ?? "";
    if (first.startsWith("en")) return "en";
  }
  return "ar";
}

function escapeHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderBilingualEmailHtml(params: {
  locale: EmailLocale;
  arHtml: string;
  enHtml: string;
}): string {
  const primaryDir = params.locale === "en" ? "ltr" : "rtl";
  const secondaryDir = params.locale === "en" ? "rtl" : "ltr";
  const primaryBlock = params.locale === "en" ? params.enHtml : params.arHtml;
  const secondaryBlock = params.locale === "en" ? params.arHtml : params.enHtml;

  return `<div style="font-family:Tajawal,Inter,Arial,sans-serif;max-width:540px;margin:0 auto;padding:24px;background:#F7F6EF;border:1px solid #DDE4DF;border-top:4px solid #047464;border-radius:6px;color:#1A242C">
    <div dir="${primaryDir}" style="line-height:1.75;font-size:15px">
      ${primaryBlock}
    </div>
    <hr style="border:none;border-top:1px solid #DDE4DF;margin:20px 0" />
    <div dir="${secondaryDir}" style="line-height:1.7;font-size:13px;color:#485854">
      ${secondaryBlock}
    </div>
    <div style="margin-top:20px;padding-top:12px;border-top:1px solid #E8E4D8;text-align:center;font-size:11px;color:#6F7F7A">
      Tarteel · ترتيل — Orivex Technology
    </div>
  </div>`;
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

export async function sendWelcomeEmail(params: {
  to: string;
  name: string;
  locale?: EmailLocale;
}) {
  const locale: EmailLocale = params.locale === "en" ? "en" : "ar";
  const safeName = escapeHtml(params.name);

  const subject =
    locale === "en"
      ? "Welcome to Tarteel | مرحباً بك في تطبيق ترتيل"
      : "مرحباً بك في تطبيق ترتيل | Welcome to Tarteel";

  const arText = `مرحباً ${params.name}، تم إنشاء حسابك في تطبيق ترتيل بنجاح. نتمنى لك رحلة مباركة مع القرآن الكريم والأذكار وحلقات المقرأة.`;
  const enText = `Welcome ${params.name}, your Tarteel account has been created successfully. We wish you a blessed journey with the Holy Quran, Azkar, and live Maqraa circles.`;

  const arHtml = `
    <h2 style="color:#047464;margin:0 0 10px">مرحباً بك في تطبيق ترتيل، ${safeName}</h2>
    <p style="margin:0 0 10px">تم إنشاء حسابك في تطبيق <strong>ترتيل</strong> بنجاح.</p>
    <p style="margin:0">نتمنى لك رحلة مباركة مع القرآن الكريم والأذكار وحلقات المقرأة.</p>`;

  const enHtml = `
    <h2 style="color:#047464;margin:0 0 10px">Welcome to Tarteel, ${safeName}</h2>
    <p style="margin:0 0 10px">Your <strong>Tarteel</strong> account has been created successfully.</p>
    <p style="margin:0">We wish you a blessed journey with the Holy Quran, daily Azkar, and live Maqraa circles.</p>`;

  return sendEmail({
    to: params.to,
    subject,
    text: locale === "en" ? `${enText}\n\n---\n\n${arText}` : `${arText}\n\n---\n\n${enText}`,
    html: renderBilingualEmailHtml({ locale, arHtml, enHtml }),
  });
}

export async function sendCircleStatusEmail(params: {
  to: string;
  name: string;
  status: string;
  reason?: string;
  locale?: EmailLocale;
}) {
  const locale: EmailLocale = params.locale === "en" ? "en" : "ar";
  const safeName = escapeHtml(params.name);
  const safeReason = params.reason ? escapeHtml(params.reason) : "";

  const arStatus =
    params.status === "accepted"
      ? "تم قبول طلب انضمامك للحلقة"
      : params.status === "rejected"
        ? "تم رفض طلب انضمامك للحلقة"
        : "تم تحديث حالة طلبك في الحلقة";

  const enStatus =
    params.status === "accepted"
      ? "Your Circle Enrollment Request Was Approved"
      : params.status === "rejected"
        ? "Your Circle Enrollment Request Was Declined"
        : "Your Circle Request Status Was Updated";

  const subject =
    locale === "en"
      ? `Tarteel — ${enStatus} | ${arStatus}`
      : `ترتيل — ${arStatus} | ${enStatus}`;

  const arText = `مرحباً ${params.name}، ${arStatus}${params.reason ? `: ${params.reason}` : "."}`;
  const enText = `Hello ${params.name}, ${enStatus}${params.reason ? `: ${params.reason}` : "."}`;

  const arHtml = `
    <h2 style="color:#047464;margin:0 0 10px">${arStatus}</h2>
    <p style="margin:0 0 8px">مرحباً <strong>${safeName}</strong>،</p>
    ${safeReason ? `<p style="margin:0">${safeReason}</p>` : ""}`;

  const enHtml = `
    <h2 style="color:#047464;margin:0 0 10px">${enStatus}</h2>
    <p style="margin:0 0 8px">Hello <strong>${safeName}</strong>,</p>
    ${safeReason ? `<p style="margin:0">${safeReason}</p>` : ""}`;

  return sendEmail({
    to: params.to,
    subject,
    text: locale === "en" ? `${enText}\n\n---\n\n${arText}` : `${arText}\n\n---\n\n${enText}`,
    html: renderBilingualEmailHtml({ locale, arHtml, enHtml }),
  });
}

export async function sendPasswordResetEmail(params: {
  to: string;
  name: string;
  code: string;
  expiresMinutes: number;
  locale?: EmailLocale;
}) {
  const locale: EmailLocale = params.locale === "en" ? "en" : "ar";
  const safeName = escapeHtml(params.name);
  const safeCode = escapeHtml(params.code);

  const subject =
    locale === "en"
      ? "Tarteel — Password Reset Code | رمز استعادة كلمة المرور"
      : "ترتيل — رمز استعادة كلمة المرور | Tarteel Password Reset Code";

  const arText = `مرحباً ${params.name}، رمز استعادة كلمة المرور الخاص بك في تطبيق ترتيل هو: ${params.code} (صالح لمدة ${params.expiresMinutes} دقيقة). إذا لم تطلب هذا التغيير، يرجى تجاهل هذه الرسالة.`;
  const enText = `Hello ${params.name}, your Tarteel password reset code is: ${params.code} (valid for ${params.expiresMinutes} minutes). If you did not request this change, please ignore this email.`;

  const codeBox = `<div style="text-align:center;margin:16px 0;padding:14px;background:#FFFFFF;border:2px solid #047464;border-radius:6px;letter-spacing:8px;font-size:28px;font-weight:800;color:#047464;direction:ltr">${safeCode}</div>`;

  const arHtml = `
    <h2 style="color:#047464;margin:0 0 10px">استعادة كلمة المرور — تطبيق ترتيل</h2>
    <p style="margin:0 0 10px">مرحباً <strong>${safeName}</strong>،</p>
    <p style="margin:0 0 12px">تلقّينا طلباً لتحديث كلمة المرور الخاصة بحسابك. أدخل رمز التحقق التالي داخل التطبيق:</p>
    ${locale === "ar" ? codeBox : ""}
    <p style="margin:0">هذا الرمز صالح لمدة <strong>${params.expiresMinutes} دقيقة</strong> فقط ولا تشاركه مع أي شخص. إذا لم تطلب ذلك، يمكنك تجاهل هذه الرسالة بأمان.</p>`;

  const enHtml = `
    <h2 style="color:#047464;margin:0 0 10px">Reset Your Tarteel Password</h2>
    <p style="margin:0 0 10px">Hello <strong>${safeName}</strong>,</p>
    <p style="margin:0 0 12px">We received a request to reset your account password. Enter the verification code below in the Tarteel app:</p>
    ${locale === "en" ? codeBox : ""}
    <p style="margin:0">This code expires in <strong>${params.expiresMinutes} minutes</strong>. Never share it with anyone. If you did not request a reset, you may safely ignore this email.</p>`;

  return sendEmail({
    to: params.to,
    subject,
    text: locale === "en" ? `${enText}\n\n---\n\n${arText}` : `${arText}\n\n---\n\n${enText}`,
    html: renderBilingualEmailHtml({ locale, arHtml, enHtml }),
  });
}

export async function sendPasswordChangedEmail(params: {
  to: string;
  name: string;
  locale?: EmailLocale;
}) {
  const locale: EmailLocale = params.locale === "en" ? "en" : "ar";
  const safeName = escapeHtml(params.name);

  const subject =
    locale === "en"
      ? "Tarteel — Password Updated Successfully | تم تحديث كلمة المرور"
      : "ترتيل — تم تحديث كلمة المرور بنجاح | Password Updated";

  const arText = `مرحباً ${params.name}، نؤكد لك أنه تم تحديث كلمة المرور الخاصة بحسابك في تطبيق ترتيل بنجاح. يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.`;
  const enText = `Hello ${params.name}, we confirm that your Tarteel account password has been updated successfully. You can now sign in using your new password.`;

  const arHtml = `
    <h2 style="color:#047464;margin:0 0 10px">تم تحديث كلمة المرور بنجاح</h2>
    <p style="margin:0 0 10px">مرحباً <strong>${safeName}</strong>،</p>
    <p style="margin:0 0 10px">نؤكد لك أنه تم تغيير كلمة المرور الخاصة بحسابك في تطبيق <strong>ترتيل</strong> بنجاح.</p>
    <p style="margin:0">يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.</p>`;

  const enHtml = `
    <h2 style="color:#047464;margin:0 0 10px">Password Updated Successfully</h2>
    <p style="margin:0 0 10px">Hello <strong>${safeName}</strong>,</p>
    <p style="margin:0 0 10px">This is a confirmation that your <strong>Tarteel</strong> account password has been changed successfully.</p>
    <p style="margin:0">You can now sign in with your new password.</p>`;

  return sendEmail({
    to: params.to,
    subject,
    text: locale === "en" ? `${enText}\n\n---\n\n${arText}` : `${arText}\n\n---\n\n${enText}`,
    html: renderBilingualEmailHtml({ locale, arHtml, enHtml }),
  });
}
