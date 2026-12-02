"use client";

import { FeatureJourneyTutorial } from "@/components/feature-journey-tutorial";
import { TutorialVideoPlayer } from "@/components/tutorial-video-player";
import { VIDEO_FEATURE_STEPS } from "@/lib/plan-tutorials";
import { useEffect, useState } from "react";

export const VIDEO_TUTORIAL_DONE_KEY = "jwelpixel-video-tutorial-v1";

export function VideoFeatureTutorial({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [open, setOpen] = useState(true);
  const [ready, setReady] = useState(false);
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);

  useEffect(() => {
    try {
      const seen = window.localStorage.getItem(VIDEO_TUTORIAL_DONE_KEY) === "1";
      if (seen) setOpen(false);
    } catch {
      /* private mode */
    }

    let cancelled = false;
    void fetch("/api/tutorials", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as {
          videoFeatureTutorial?: { embedUrl?: string | null };
        };
        if (cancelled) return;
        const url = data.videoFeatureTutorial?.embedUrl;
        setEmbedUrl(typeof url === "string" && url ? url : null);
      })
      .catch(() => {
        if (!cancelled) setEmbedUrl(null);
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function dismiss() {
    setOpen(false);
    try {
      window.localStorage.setItem(VIDEO_TUTORIAL_DONE_KEY, "1");
    } catch {
      /* private mode */
    }
  }

  if (!ready) {
    return (
      <div className="rounded-xl border border-primary/15 bg-secondary/70 px-3 py-4 text-xs text-foreground/55">
        Loading video tutorial…
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-xl border border-primary/20 bg-primary/8 px-3 py-2.5 text-left text-xs font-bold text-heading transition hover:bg-primary/12"
      >
        Show video tutorial — how to use AI video
      </button>
    );
  }

  return (
    <div className="space-y-3">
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

      {embedUrl ? (
        <TutorialVideoPlayer
          embedUrl={embedUrl}
          title="How to use AI video"
        />
      ) : (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] leading-relaxed text-amber-950">
          No tutorial video URL is set yet. Add one in{" "}
          <span className="font-semibold">Admin → Settings → Video feature tutorial URL</span>
          {" "}(YouTube or .mp4). The step guide below still explains the flow.
        </div>
      )}

      <FeatureJourneyTutorial
        title="Video journey in the app"
        subtitle="Prompt → ratio → logo → generate"
        steps={VIDEO_FEATURE_STEPS}
        compact={compact}
      />
    </div>
  );
}
