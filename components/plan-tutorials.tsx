"use client";

import { FeatureJourneyTutorial } from "@/components/feature-journey-tutorial";
import { ScrollReveal } from "@/components/scroll-reveal";
import { PLAN_TUTORIALS } from "@/lib/plan-tutorials";
import type { PlanId } from "@/lib/entitlements";
import { useState } from "react";

export function PlanTutorials({
  initialPlan = "free",
}: {
  initialPlan?: PlanId;
}) {
  const start =
    PLAN_TUTORIALS.find((plan) => plan.id === initialPlan)?.id ?? "free";
  const [activeId, setActiveId] = useState<PlanId>(start);
  const active =
    PLAN_TUTORIALS.find((plan) => plan.id === activeId) ?? PLAN_TUTORIALS[0];

  return (
    <ScrollReveal className="mt-14 space-y-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-gold-deep">
          Plan tutorials
        </p>
        <h2 className="jp-heading mt-3 font-[family-name:var(--font-display)] text-3xl font-normal tracking-tight sm:text-4xl">
          What each plan unlocks
        </h2>
        <span className="jp-heading-rule" />
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-foreground/65 sm:text-base">
          Same walkthrough style as login — pick a plan and see the Jwelpixel
          journey for that tier.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {PLAN_TUTORIALS.map((plan) => {
          const selected = plan.id === active.id;
          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => setActiveId(plan.id)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                selected
                  ? "bg-primary text-background shadow-md shadow-primary/25"
                  : "bg-secondary text-heading/80 ring-1 ring-primary/15 hover:bg-primary/10"
              }`}
            >
              {plan.label}
            </button>
          );
        })}
      </div>

      <div className="mx-auto max-w-md">
        <FeatureJourneyTutorial
          key={active.id}
          title={`${active.label} plan tutorial`}
          subtitle={active.subtitle}
          steps={active.steps}
        />
      </div>
    </ScrollReveal>
  );
}
