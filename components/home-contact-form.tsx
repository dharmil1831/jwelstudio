"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { sitePublic } from "@/lib/site-public";

export function HomeContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setStatus("idle");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Could not send message");
      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
    } catch (cause) {
      setStatus("error");
      setError(cause instanceof Error ? cause.message : "Could not send message");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="contact"
      className="scroll-mt-24 bg-background px-4 py-14 sm:px-6 sm:py-16"
    >
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2 lg:items-start lg:gap-14">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
            Contact
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(1.75rem,5vw,2.35rem)] font-normal text-foreground">
            Have questions? We&apos;d love to hear from you
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-foreground/70">
            Account help, failed generations, partnerships, or pricing — send a
            note and we&apos;ll reply within a few business days.
          </p>
          <dl className="mt-8 space-y-4 text-sm text-foreground/75">
            <div>
              <dt className="font-semibold text-foreground">Email</dt>
              <dd>
                <a
                  href={`mailto:${sitePublic.supportEmail}`}
                  className="text-primary underline"
                >
                  {sitePublic.supportEmail}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">Policies</dt>
              <dd className="mt-1 flex flex-wrap gap-3">
                <Link href="/privacy" className="underline hover:text-primary">
                  Privacy
                </Link>
                <Link href="/terms" className="underline hover:text-primary">
                  Terms
                </Link>
                <Link href="/refund" className="underline hover:text-primary">
                  Refunds
                </Link>
              </dd>
            </div>
          </dl>
        </div>

        <form
          onSubmit={onSubmit}
          className="rounded-2xl border border-primary/15 bg-secondary p-5 shadow-sm sm:p-6"
        >
          <label className="block text-xs font-semibold uppercase tracking-wide text-primary">
            Name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-primary/20 bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
              autoComplete="name"
            />
          </label>
          <label className="mt-4 block text-xs font-semibold uppercase tracking-wide text-primary">
            Email
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-primary/20 bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
              autoComplete="email"
            />
          </label>
          <label className="mt-4 block text-xs font-semibold uppercase tracking-wide text-primary">
            Message
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1.5 w-full resize-y rounded-xl border border-primary/20 bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full rounded-full bg-primary py-3 text-sm font-semibold text-white disabled:opacity-50 hover:bg-primary/90"
          >
            {loading ? "Sending…" : "Send message"}
          </button>
          {status === "sent" ? (
            <p className="mt-3 text-center text-sm text-foreground/70" role="status">
              Message sent. We&apos;ll get back to you soon.
            </p>
          ) : null}
          {error ? (
            <p className="mt-3 text-center text-sm text-red-600" role="alert">
              {error}
            </p>
          ) : null}
        </form>
      </div>
    </section>
  );
}
