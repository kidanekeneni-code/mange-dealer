import { env } from "../config/env";
import type { SupportedLanguage } from "../utils/wantedMatching";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type ResetEmailCopy = {
  subject: string;
  greetingPrefix: string;
  intro: string;
  buttonLabel: string;
  expiryNote: string;
  ignoreNote: string;
  fallbackLinkLabel: string;
};

const RESET_EMAIL_COPY: Record<SupportedLanguage, ResetEmailCopy> = {
  English: {
    subject: "Reset your Mengistu Dealer password",
    greetingPrefix: "Hello",
    intro:
      "We received a request to reset the password for your Mengistu Dealer account. Tap the button below to choose a new password.",
    buttonLabel: "Reset password",
    expiryNote:
      "This link can only be used once and will expire in 1 hour.",
    ignoreNote:
      "If you did not request a password reset, you can safely ignore this email — your password will stay the same.",
    fallbackLinkLabel: "If the button does not open, copy and paste this link:",
  },
  "Afaan Oromo": {
    subject: "Jecha icciitii Mengistu Dealer haaromsi",
    greetingPrefix: "Akkam",
    intro:
      "Gaaffiin jecha icciitii herrega Mengistu Dealer keessanii haaromsuu nu gaheera. Jecha icciitii haaraa filachuuf qabduu armaan gadii cuqaasaa.",
    buttonLabel: "Jecha icciitii haaromsi",
    expiryNote:
      "Liinkiin kun si'a tokko qofa fayyadama; sa'aatii 1 keessatti yeroon isaa ni xumurama.",
    ignoreNote:
      "Yoo haaromsa jecha icciitii hin gaafanne ta'e, imeelii kana dhiisuu dandeessu — jechi icciitii keessan hin jijjiiramu.",
    fallbackLinkLabel:
      "Yoo qabduun hin banamne, liinkii kana gara biraawuzara keessaniitti galchaa:",
  },
  አማርኛ: {
    subject: "የMengistu Dealer የይለፍ ቃልዎን ይቀይሩ",
    greetingPrefix: "ሰላም",
    intro:
      "የMengistu Dealer መለያዎን የይለፍ ቃል ለመቀየር ጥያቄ ደርሶናል። አዲስ የይለፍ ቃል ለመምረጥ ከታች ያለውን ቁልፍ ይንኩ።",
    buttonLabel: "የይለፍ ቃል ቀይር",
    expiryNote:
      "ይህ ሊንክ አንድ ጊዜ ብቻ የሚያገለግል ሲሆን በ1 ሰዓት ውስጥ ጊዜው ያልፋል።",
    ignoreNote:
      "የይለፍ ቃል ለመቀየር ካልጠየቁ ይህን ኢሜይል ችላ ማለት ይችላሉ — የይለፍ ቃልዎ አይቀየርም።",
    fallbackLinkLabel:
      "ቁልፉ ካልተከፈተ ይህን ሊንክ ኮፒ አድርገው በብራውዘርዎ ይክፈቱት:",
  },
};

export type SendPasswordResetEmailResult =
  | { sent: true; mode: "live" }
  | { sent: false; mode: "not_configured" | "failed" };

/**
 * Sends a password reset email via Resend when RESEND_API_KEY is configured.
 * Never logs the raw reset link, token, or API key.
 * When RESEND_API_KEY is missing, returns cleanly without crashing or making network calls.
 */
export async function sendPasswordResetEmail(input: {
  to: string;
  fullName: string;
  resetUrl: string;
  language: SupportedLanguage;
}): Promise<SendPasswordResetEmailResult> {
  if (!env.resendApiKey) {
    console.warn(
      "[email] RESEND_API_KEY is not configured; password reset email was skipped.",
    );
    return { sent: false, mode: "not_configured" };
  }

  const copy = RESET_EMAIL_COPY[input.language] ?? RESET_EMAIL_COPY.English;
  const safeName = input.fullName.trim();
  const greeting = safeName
    ? `${copy.greetingPrefix} ${safeName},`
    : `${copy.greetingPrefix},`;

  const textBody = [
    greeting,
    "",
    copy.intro,
    "",
    input.resetUrl,
    "",
    copy.expiryNote,
    copy.ignoreNote,
  ].join("\n");

  const escapedUrl = escapeHtml(input.resetUrl);
  const htmlBody = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#08080a;font-family:Arial,Helvetica,sans-serif;color:#ffffff;">
    <div style="max-width:560px;margin:0 auto;border:1px solid rgba(226,34,39,0.35);border-radius:16px;background:#121318;padding:24px;">
      <p style="margin:0 0 10px;font-size:11px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:#E22227;">Mengistu Dealer</p>
      <h1 style="margin:0 0 18px;font-size:20px;font-weight:800;color:#ffffff;">${escapeHtml(copy.subject)}</h1>
      <p style="margin:0 0 14px;line-height:1.6;color:#e5e7eb;font-size:14px;">${escapeHtml(greeting)}</p>
      <p style="margin:0 0 20px;line-height:1.6;color:#e5e7eb;font-size:14px;">${escapeHtml(copy.intro)}</p>
      <div style="margin:24px 0;">
        <a href="${escapedUrl}" style="display:inline-block;padding:12px 24px;border-radius:12px;background:#C7080C;color:#ffffff;font-weight:800;font-size:14px;text-decoration:none;">${escapeHtml(copy.buttonLabel)}</a>
      </div>
      <p style="margin:0 0 12px;line-height:1.6;color:#d1d5db;font-size:13px;">${escapeHtml(copy.expiryNote)}</p>
      <p style="margin:0 0 18px;line-height:1.6;color:#9ca3af;font-size:13px;">${escapeHtml(copy.ignoreNote)}</p>
      <p style="margin:0 0 6px;line-height:1.5;color:#9ca3af;font-size:12px;">${escapeHtml(copy.fallbackLinkLabel)}</p>
      <p style="margin:0;word-break:break-all;color:#fca5a5;font-size:12px;">${escapedUrl}</p>
    </div>
  </body>
</html>`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.resendFrom,
        to: [input.to],
        subject: copy.subject,
        text: textBody,
        html: htmlBody,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error(
        `[email] Password reset delivery failed with status ${response.status}.`,
      );
      return { sent: false, mode: "failed" };
    }

    return { sent: true, mode: "live" };
  } catch {
    console.error("[email] Password reset delivery request failed.");
    return { sent: false, mode: "failed" };
  } finally {
    clearTimeout(timeout);
  }
}
