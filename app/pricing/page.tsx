import { PricingPacks } from "@/components/pricing-packs";
import { PlanTutorials } from "@/components/plan-tutorials";
import { ScrollReveal } from "@/components/scroll-reveal";
import {
  PLAN_FEATURE_BULLETS,
  PLAN_LABELS,
  type PaidPlanId,
} from "@/lib/entitlements";
import { getCreditPacks } from "@/lib/credit-packs";
import { isDodoConfigured } from "@/lib/dodo";
import { getSessionUser } from "@/lib/session";
import Link from "next/link";

export const metadata = {
  title: "Pricing — Jwelpixel",
  description:
    "Credit packs for jewelry model shots and videos. New accounts start with 10 free credits, including one video try.",
  alternates: { canonical: "/pricing" },
};

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ paid?: string }>;
}) {
  const sp = await searchParams;
  const paid = sp.paid === "1";
  const packs = getCreditPacks();
  const user = await getSessionUser();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background px-5 py-14 text-foreground sm:px-8 sm:py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(124,92,191,0.18),transparent_55%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-24 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full border border-primary/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-10 h-[42rem] w-[42rem] -translate-x-1/2 rounded-full border border-primary/5"
      />

      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="text-sm font-medium text-primary transition hover:text-accent"
          >
            ← Back to studio
          </Link>
          {!user ? (
            <div className="flex items-center gap-3 text-sm">
              <Link href="/login" className="font-medium text-foreground/70 hover:text-primary">
                Sign in
              </Link>
              <Link
                href="/login"
                className="rounded-full border border-primary/35 px-3.5 py-1.5 font-semibold text-primary transition hover:bg-primary/10"
              >
                Create an account
              </Link>
            </div>
          ) : null}
        </div>

        <ScrollReveal className="mx-auto mt-12 max-w-3xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-gold-deep">
            ✦ Pricing
          </p>
          <h1 className="jp-heading mt-4 font-[family-name:var(--font-display)] text-4xl font-normal tracking-tight sm:text-5xl md:text-[3.35rem]">
            Simple, transparent pricing
          </h1>
          <span className="jp-heading-rule" />
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-foreground/65 sm:text-lg">
            Start with 10 free credits (enough for one video try). Subscribe monthly for credits that
            renew — Silver → Gold → Platinum → Diamond.
          </p>
        </ScrollReveal>

        {user ? (
          <p className="mt-6 text-center text-sm text-foreground/75">
            Signed in as <span className="font-medium">{user.email}</span> —{" "}
            <span className="font-medium">{user.credits}</span> credits · plan{" "}
            <span className="font-medium">{PLAN_LABELS[user.plan]}</span>
          </p>
        ) : null}

        {paid ? (
          <div className="mx-auto mt-6 max-w-lg space-y-2 text-center">
            <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              Payment successful. Credits are added to your account.
            </p>
            <Link
              href="/#studio"
              className="inline-block text-sm font-medium text-primary hover:text-accent"
            >
              Back to studio →
            </Link>
          </div>
        ) : null}

        <PricingPacks
          loggedIn={Boolean(user)}
          dodoOn={isDodoConfigured()}
          currentPlan={user?.plan ?? "free"}
          packs={packs.map((pack) => ({
            id: pack.id,
            label: pack.label,
            amountPaise: pack.amountPaise,
            amountCents: pack.amountCents,
            credits: pack.credits,
            baseCredits: pack.baseCredits,
            bonusCredits: pack.bonusCredits,
            highlight: pack.id === "gold",
            bullets:
              PLAN_FEATURE_BULLETS[pack.id as PaidPlanId] ?? [
                `${pack.credits} generations`,
              ],
          }))}
        />

        <PlanTutorials initialPlan={user?.plan ?? "free"} />
      </div>
    </div>
  );
}
