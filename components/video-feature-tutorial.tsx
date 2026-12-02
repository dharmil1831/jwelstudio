"use client";

import { FeatureJourneyTutorial } from "@/components/feature-journey-tutorial";
import { VIDEO_FEATURE_STEPS } from "@/lib/plan-tutorials";
import { useEffect, useState } from "react";

export const VIDEO_TUTORIAL_DONE_KEY = "jwelpixel-video-tutorial-v1";

export function VideoFeatureTutorial({
  compact = false,
  defaultOpen = true,
}: {
  compact?: boolean;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const seen = window.localStorage.getItem(VIDEO_TUTORIAL_DONE_KEY) === "1";
      if (seen) setOpen(false);
    } catch {
      /* private mode */
    }
    setReady(true);
  }, []);

  function dismiss() {
    setOpen(false);
    try {
      window.localStorage.setItem(VIDEO_TUTORIAL_DONE_KEY, "1");
    } catch {
      /* private mode */
    }
  }

  if (!ready) return null;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-xl border border-primary/20 bg-primary/8 px-3 py-2.5 text-left text-xs font-bold text-heading transition hover:bg-primary/12"
      >
        Show video tutorial — prompt, ratio, logo, generate
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary/90">
          Video tutorial
        </p>
        <button
          type="button"
          onClick={dismiss}
          className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-foreground/55 hover:text-heading"
        >
          Hide
        </button>
      </div>
      <FeatureJourneyTutorial
        title="How AI video works"
        subtitle="App-only journey · prompt → ratio → logo → generate"
        steps={VIDEO_FEATURE_STEPS}
        compact={compact}
      />
    </div>
  );
}
