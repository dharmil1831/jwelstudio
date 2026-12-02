"use client";

import { ScrollReveal } from "@/components/scroll-reveal";
import { SubscribeButton } from "@/components/subscribe-button";
import Link from "next/link";

export type PricingPack = {
  id: string;
  label: string;
  amountPaise: number;
  amountCents: number;
  credits: number;
  baseCredits: number;
  bonusCredits: number;
  bullets: string[];
  highlight: boolean;
};

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden
      className={className ?? "mt-0.5 h-4 w-4 shrink-0 text-primary"}
    >
      <path
        d="M4.5 10.5 8 14l7.5-8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function formatInr(paise: number) {
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

function formatUsd(cents: number) {
  return `$${(cents / 100).toFixed(0)}`;
}

function creditLine(pack: PricingPack): string {
  if (pack.bonusCredits > 0) {
    return `${pack.baseCredits} credits + ${pack.bonusCredits} free · ${pack.credits} total / month`;
  }
  return `${pack.credits} credits / month`;
}

export function PricingPacks({
  packs,
  loggedIn,
  dodoOn,
  currentPlan = "free",
}: {
  packs: PricingPack[];
  loggedIn: boolean;
  dodoOn: boolean;
  currentPlan?: string;
}) {
  const freeSelected = loggedIn && currentPlan === "free";

  return (
    <div id="packs" className="relative mt-12">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[18%] h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-primary/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-[18%] top-0 h-64 w-64 rounded-full bg-accent/25 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-[12%] top-24 h-72 w-72 rounded-full bg-primary/15 blur-3xl"
      />

      <div className="relative grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-5">
        <ScrollReveal
          as="article"
          className="jp-card flex h-full flex-col rounded-[1.75rem] bg-secondary/90 p-6 backdrop-blur-sm xl:p-7"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-gold-deep">
            Base
          </p>
          <h2 className="jp-heading mt-3 font-[family-name:var(--font-display)] text-3xl font-normal">
            Free
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-foreground/60">
            Try Jwelpixel with starter credits on every new account.
          </p>
          <p className="mt-6 font-[family-name:var(--font-display)] text-4xl font-normal tracking-tight text-heading">
            Free
          </p>
          <p className="mt-1 text-sm text-foreground/55">10 credits included</p>

          <ul className="mt-6 flex-1 space-y-3 text-sm text-foreground/70">
            {[
              "10 starter credits (new accounts)",
              "1 video try (uses 8 credits)",
              "Model shot & catalog background",
              "WhatsApp & Instagram formats",
              "Download-ready exports",
            ].map((item) => (
              <li key={item} className="flex gap-2.5">
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-foreground/35" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {freeSelected ? (
            <button
              type="button"
              disabled
              className="mt-8 w-full rounded-2xl border border-foreground/10 bg-foreground/[0.04] py-3.5 text-sm font-semibold text-foreground/45"
            >
              Current plan
            </button>
          ) : (
            <Link
              href={loggedIn ? "/#studio" : "/login"}
              className="jp-btn jp-btn-gold mt-8 block w-full rounded-2xl bg-secondary py-3.5 text-center text-sm font-semibold"
            >
              {loggedIn ? "Open studio" : "Create free account"}
            </Link>
          )}
        </ScrollReveal>

        {packs.map((pack, index) => {
          const featured = pack.highlight;
          const topTier = pack.id === "diamond";
          const isCurrent = loggedIn && currentPlan === pack.id;

          return (
            <ScrollReveal
              key={pack.id}
              as="article"
              delay={Math.min(index + 1, 4) as 0 | 1 | 2 | 3 | 4}
              className={`jp-card relative flex h-full flex-col rounded-[1.75rem] p-6 backdrop-blur-sm xl:p-7 ${
                featured
                  ? "z-10 border-brand-gold bg-gradient-to-b from-primary/[0.16] via-secondary to-secondary shadow-[0_0_0_1px_rgba(201,160,122,0.35),0_28px_80px_rgba(124,92,191,0.22)] xl:relative xl:-top-3"
                  : topTier
                    ? "border-brand-gold/70 bg-gradient-to-b from-accent/18 to-secondary"
                    : "bg-secondary/95"
              }`}
            >
              {featured ? (
                <span className="absolute right-4 top-4 rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-background shadow-[0_8px_24px_rgba(124,92,191,0.45)]">
                  Most popular
                </span>
              ) : null}

              <p
                className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${
                  featured
                    ? "text-primary"
                    : topTier
                      ? "text-accent"
                      : "text-foreground/45"
                }`}
              >
                {pack.label}
              </p>
              <h2 className="jp-heading mt-3 font-[family-name:var(--font-display)] text-3xl font-normal">
                {formatUsd(pack.amountCents)}
                <span className="ml-1 text-base font-sans font-medium text-foreground/50">
                  / month
                </span>
              </h2>
              <p className="mt-1 text-sm font-medium text-foreground/70">
                {formatInr(pack.amountPaise)}
                <span className="font-normal text-foreground/55"> / month</span>
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                {creditLine(pack)}
              </p>

              <ul className="mt-6 flex-1 space-y-3 text-sm text-foreground/70">
                {pack.bullets.map((bullet) => (
                  <li key={bullet} className="flex gap-2.5">
                    <CheckIcon
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        featured
                          ? "text-primary"
                          : topTier
                            ? "text-accent"
                            : "text-primary/70"
                      }`}
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              {loggedIn ? (
                isCurrent ? (
                  <button
                    type="button"
                    disabled
                    className="mt-8 w-full rounded-2xl border border-foreground/10 bg-foreground/[0.04] py-3.5 text-sm font-semibold text-foreground/45"
                  >
                    Current plan
                  </button>
                ) : (
                  <SubscribeButton
                    packId={pack.id}
                    dodoOn={dodoOn}
                    tone={featured ? "featured" : topTier ? "top" : "default"}
                  />
                )
              ) : (
                <Link
                  href="/login"
                  className={`jp-btn mt-8 block w-full rounded-2xl py-3.5 text-center text-sm font-semibold ${
                    featured || topTier
                      ? "jp-btn-primary jp-btn-shimmer"
                      : "jp-btn-gold"
                  }`}
                >
                  Log in to upgrade
                </Link>
              )}
            </ScrollReveal>
          );
        })}
      </div>
    </div>
  );
}
