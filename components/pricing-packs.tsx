"use client";

import { SubscribeButton } from "@/components/subscribe-button";
import Link from "next/link";

export type PricingPack = {
  id: string;
  label: string;
  amountPaise: number;
  amountCents: number;
  credits: number;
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
        <article className="flex flex-col rounded-[1.75rem] border border-foreground/10 bg-secondary/90 p-6 shadow-[0_18px_50px_rgba(42,31,51,0.08)] backdrop-blur-sm xl:p-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground/45">
            Base
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-normal text-foreground">
            Free
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-foreground/60">
            Try Jwelpixel with starter credits on every new account.
          </p>
          <p className="mt-6 font-[family-name:var(--font-display)] text-4xl font-normal tracking-tight">
            ₹0
          </p>
          <p className="mt-1 text-sm text-foreground/55">5 generations included</p>

          <ul className="mt-6 flex-1 space-y-3 text-sm text-foreground/70">
            {[
              "Model shot & background",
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
              className="mt-8 block w-full rounded-2xl border border-foreground/15 bg-secondary py-3.5 text-center text-sm font-semibold text-foreground/75 transition hover:border-primary/35 hover:text-primary"
            >
              {loggedIn ? "Open studio" : "Create free account"}
            </Link>
          )}
        </article>

        {packs.map((pack) => {
          const featured = pack.highlight;
          const topTier = pack.id === "diamond";
          const isCurrent = loggedIn && currentPlan === pack.id;

          return (
            <article
              key={pack.id}
              className={`relative flex flex-col rounded-[1.75rem] border p-6 backdrop-blur-sm transition xl:p-7 ${
                featured
                  ? "z-10 border-primary/50 bg-gradient-to-b from-primary/[0.18] via-secondary to-secondary shadow-[0_0_0_1px_rgba(124,92,191,0.25),0_28px_80px_rgba(124,92,191,0.28)] xl:-translate-y-3 xl:scale-[1.03]"
                  : topTier
                    ? "border-accent/45 bg-gradient-to-b from-accent/20 to-secondary shadow-[0_22px_60px_rgba(167,139,250,0.22)]"
                    : "border-foreground/10 bg-secondary/95 shadow-[0_18px_50px_rgba(42,31,51,0.08)]"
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
              <h2
                className={`mt-3 font-[family-name:var(--font-display)] text-3xl font-normal ${
                  topTier ? "text-primary" : "text-foreground"
                }`}
              >
                {formatUsd(pack.amountCents)}
                <span className="ml-1 text-base font-sans font-medium text-foreground/50">
                  / month
                </span>
              </h2>
              <p className="mt-1 text-sm text-foreground/55">
                {formatInr(pack.amountPaise)} · {pack.credits} generations
              </p>
              <p className="mt-3 text-sm leading-relaxed text-foreground/60">
                {featured
                  ? "Best balance of credits, brand tools, and festival marketing."
                  : topTier
                    ? "Full studio power including AI jewelry video."
                    : `${pack.credits} generations renew each month.`}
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
                  className={`mt-8 block w-full rounded-2xl py-3.5 text-center text-sm font-semibold transition ${
                    featured
                      ? "bg-gradient-to-r from-primary to-accent text-background shadow-[0_12px_32px_rgba(124,92,191,0.35)] hover:brightness-105"
                      : topTier
                        ? "bg-gradient-to-r from-accent to-primary text-background shadow-[0_12px_32px_rgba(167,139,250,0.35)] hover:brightness-105"
                        : "border border-primary/35 text-primary hover:bg-primary/10"
                  }`}
                >
                  Log in to upgrade
                </Link>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
