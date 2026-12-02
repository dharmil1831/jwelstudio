"use client";

import { FeatureJourneyTutorial } from "@/components/feature-journey-tutorial";
import { ScrollReveal } from "@/components/scroll-reveal";
import { TutorialVideoPlayer } from "@/components/tutorial-video-player";
import { PLAN_TUTORIALS } from "@/lib/plan-tutorials";
import type { PlanId } from "@/lib/entitlements";
import { useEffect, useState } from "react";

export function PlanTutorials({
  initialPlan = "free",
}: {
  initialPlan?: PlanId;
}) {
  const start =
    PLAN_TUTORIALS.find((plan) => plan.id === initialPlan)?.id ?? "free";
  const [activeId, setActiveId] = useState<PlanId>(start);
  const [appVideoUrl, setAppVideoUrl] = useState<string | null>(null);
  const active =
    PLAN_TUTORIALS.find((plan) => plan.id === activeId) ?? PLAN_TUTORIALS[0];

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/tutorials", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as {
          loginTutorial?: { embedUrl?: string | null };
        };
        if (cancelled) return;
        const url = data.loginTutorial?.embedUrl;
        setAppVideoUrl(typeof url === "string" && url ? url : null);
      })
      .catch(() => {
        if (!cancelled) setAppVideoUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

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
          Watch the app tutorial, then pick a plan to see what that tier unlocks.
        </p>
      </div>

      {appVideoUrl ? (
        <div className="mx-auto max-w-2xl">
          <TutorialVideoPlayer
            embedUrl={appVideoUrl}
            title="How to use Jwelpixel"
          />
        </div>
      ) : null}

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
