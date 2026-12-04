import { NextRequest, NextResponse } from "next/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildHtmlFromText(subject: string, text: string): string {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block
        .split("\n")
        .map((line) => escapeHtml(line))
        .join("<br />");
      return `<p style="margin:0 0 14px;line-height:1.6;color:#e5e7eb;font-size:14px;">${lines}</p>`;
    })
    .join("");

  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#08080a;font-family:Arial,Helvetica,sans-serif;color:#ffffff;">
    <div style="max-width:560px;margin:0 auto;border:1px solid rgba(226,34,39,0.35);border-radius:16px;background:#121318;padding:24px;">
      <p style="margin:0 0 10px;font-size:11px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:#E22227;">Mengistu Dealer</p>
      <h1 style="margin:0 0 18px;font-size:18px;font-weight:800;color:#ffffff;">${escapeHtml(subject)}</h1>
      ${paragraphs}
    </div>
  </body>
</html>`;
}

async function verifyAdminWhenBackendConfigured(
  request: NextRequest,
): Promise<boolean> {
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!apiBase) return true;

  const cookieHeader = request.headers.get("cookie") ?? "";
  try {
    const res = await fetch(`${apiBase}/api/auth/me`, {
      method: "GET",
      headers: cookieHeader ? { cookie: cookieHeader } : {},
      cache: "no-store",
    });
    if (!res.ok) return false;
    const payload = (await res.json()) as {
      data?: { role?: string };
      user?: { role?: string };
    };
    const role = payload?.data?.role ?? payload?.user?.role;
    return role === "admin";
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  // Basic CSRF defense for cookie-authenticated POST mutations
  const requestedWith = request.headers.get("x-requested-with");
  if (requestedWith !== "XMLHttpRequest") {
    return NextResponse.json(
      { ok: false, error: "Invalid request header." },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { ok: false, error: "Request body is required." },
      { status: 400 },
    );
  }

  const record = body as Record<string, unknown>;
  const rawTo = typeof record.to === "string" ? record.to.trim() : "";
  const rawSubject =
    typeof record.subject === "string"
      ? record.subject.replace(/[\r\n]+/g, " ").trim()
      : "";
  const rawText = typeof record.text === "string" ? record.text.trim() : "";

  if (!rawSubject || rawSubject.length > 200) {
    return NextResponse.json(
      { ok: false, error: "A valid email subject is required." },
      { status: 400 },
    );
  }

  if (!rawText || rawText.length > 5000) {
    return NextResponse.json(
      { ok: false, error: "A valid email message body is required." },
      { status: 400 },
    );
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const resendFrom =
    process.env.RESEND_FROM?.trim() || "Mengistu Dealer <onboarding@resend.dev>";

  // When no email API key is configured, cleanly return preview mode (no external call)
  if (!resendApiKey) {
    return NextResponse.json({
      ok: true,
      sent: false,
      mode: "preview",
      reason: "no_email_key",
      to: rawTo || null,
    });
  }

  if (!rawTo || rawTo.length > 254 || !EMAIL_PATTERN.test(rawTo)) {
    return NextResponse.json(
      { ok: false, error: "A valid client email address is required to send." },
      { status: 400 },
    );
  }

  const isAuthorizedAdmin = await verifyAdminWhenBackendConfigured(request);
  if (!isAuthorizedAdmin) {
    return NextResponse.json(
      { ok: false, error: "Administrator authentication required." },
      { status: 403 },
    );
  }

  try {
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: resendFrom,
        to: [rawTo],
        subject: rawSubject,
        text: rawText,
        html: buildHtmlFromText(rawSubject, rawText),
      }),
    });

    if (!resendRes.ok) {
      const errBody = await resendRes.text().catch(() => "");
      return NextResponse.json(
        {
          ok: false,
          error:
            errBody && errBody.length < 300
              ? `Email provider error: ${errBody}`
              : "Email provider rejected the message.",
        },
        { status: 502 },
      );
    }

    const data = (await resendRes.json().catch(() => ({}))) as {
      id?: string;
    };

    return NextResponse.json({
      ok: true,
      sent: true,
      mode: "live",
      id: data.id ?? null,
      to: rawTo,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not reach the email delivery service." },
      { status: 502 },
    );
  }
}
