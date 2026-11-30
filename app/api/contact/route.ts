import { NextResponse } from "next/server";
import { sitePublic } from "@/lib/site-public";

function parseResendErrorMessage(body: string): string {
  try {
    const parsed = JSON.parse(body) as { message?: string };
    if (parsed.message) return parsed.message;
  } catch {
    // not JSON
  }
  return body.slice(0, 200);
}

export async function POST(req: Request) {
  let json: Record<string, unknown>;
  try {
    json = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = typeof json.name === "string" ? json.name.trim().slice(0, 120) : "";
  const email =
    typeof json.email === "string" ? json.email.trim().toLowerCase().slice(0, 180) : "";
  const message =
    typeof json.message === "string" ? json.message.trim().slice(0, 4000) : "";

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: "Name, email, and message are required." },
      { status: 400 },
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim() || sitePublic.supportEmail;
  const from =
    process.env.RESEND_FROM?.trim() || "Jwelpixel <onboarding@resend.dev>";

  const text = [
    `New contact form message from Jwelpixel`,
    ``,
    `Name: ${name}`,
    `Email: ${email}`,
    ``,
    message,
  ].join("\n");

  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        {
          error: `Email is not configured. Please write to ${sitePublic.supportEmail}.`,
        },
        { status: 503 },
      );
    }
    console.info("[dev contact]", { name, email, message: message.slice(0, 200) });
    return NextResponse.json({ ok: true });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      reply_to: email,
      subject: `Jwelpixel contact — ${name}`,
      text,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    console.error("[contact]", parseResendErrorMessage(body));
    return NextResponse.json(
      {
        error: `Could not send right now. Email ${sitePublic.supportEmail} instead.`,
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
