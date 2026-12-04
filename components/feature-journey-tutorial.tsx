"use client";

import type { TutorialStep } from "@/lib/plan-tutorials";
import { useEffect, useState } from "react";

const STEP_MS = 2800;

export function FeatureJourneyTutorial({
  title,
  subtitle,
  steps,
  compact = false,
}: {
  title: string;
  subtitle: string;
  steps: TutorialStep[];
  compact?: boolean;
}) {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setStep(0);
  }, [steps]);

  useEffect(() => {
    if (paused || steps.length <= 1) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const timer = window.setInterval(() => {
      setStep((current) => (current + 1) % steps.length);
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [paused, steps]);

  const current = steps[step] ?? steps[0];
  if (!current) return null;

  return (
    <div className="overflow-hidden rounded-2xl border border-primary/20 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-primary/10 px-4 py-3">
        <div>
          <p className="text-sm font-bold text-foreground">{title}</p>
          <p className="text-xs text-foreground/55">{subtitle}</p>
        </div>
        <button
          type="button"
          aria-label="Replay tutorial"
          onClick={() => {
            setPaused(false);
            setStep(0);
          }}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-primary/25 text-primary"
        >
          <span aria-hidden className="text-base leading-none">
            ↻
          </span>
        </button>
      </div>

      <div
        className={`bg-[#f6f1fb] px-4 ${compact ? "py-4" : "py-5"}`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className={`mx-auto w-full overflow-hidden rounded-[28px] border border-primary/15 bg-white shadow-[0_12px_40px_rgba(76,45,120,0.12)] ${
            compact ? "max-w-[240px]" : "max-w-[280px]"
          }`}
        >
          <div className="flex items-center justify-between bg-primary px-3 py-2 text-white">
            <span className="text-xs font-semibold tracking-wide">Jwelpixel</span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium">
              Studio
            </span>
          </div>
          <div className={`relative bg-[#fbf8fd] ${compact ? "aspect-[4/4.4]" : "aspect-[4/5]"}`}>
            <StepVisual visual={current.visual} />
          </div>
        </div>

        <div className="mx-auto mt-4 flex max-w-[280px] justify-center gap-1.5">
          {steps.map((item, index) => (
            <button
              key={item.title}
              type="button"
              aria-label={item.title}
              onClick={() => setStep(index)}
              className={`h-1.5 rounded-full transition-all ${
                index === step ? "w-6 bg-primary" : "w-1.5 bg-primary/25"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="border-t border-primary/10 px-4 py-3">
        <p className="text-sm font-bold text-foreground">
          {step + 1}. {current.title}
        </p>
        <p className="mt-0.5 text-xs leading-relaxed text-foreground/60">
          {current.detail}
        </p>
      </div>
    </div>
  );
}

function StepVisual({ visual }: { visual: TutorialStep["visual"] }) {
  switch (visual) {
    case "upload":
      return (
        <div className="flex h-full flex-col p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-foreground/45">
            Upload
          </p>
          <div className="mt-2 flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary/35 bg-primary/5 px-4 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mobile-looks/product-gold.jpg"
              alt=""
              className="h-24 w-24 rounded-xl object-cover opacity-80"
            />
            <p className="mt-3 text-sm font-semibold text-foreground">Jewelry photo</p>
            <p className="mt-1 text-[11px] text-foreground/55">JPG or PNG of the piece</p>
          </div>
        </div>
      );
    case "model":
      return (
        <div className="flex h-full flex-col p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mobile-looks/look-bridal.jpg"
            alt=""
            className="h-40 w-full rounded-xl object-cover"
          />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <span className="rounded-full bg-primary px-2 py-1.5 text-center text-[11px] font-semibold text-white">
              On a model
            </span>
            <span className="rounded-full border border-primary/20 px-2 py-1.5 text-center text-[11px] font-medium text-foreground/70">
              Background
            </span>
          </div>
        </div>
      );
    case "formats":
      return (
        <div className="flex h-full flex-col justify-center gap-3 p-4">
          <span className="rounded-2xl bg-primary/10 px-3 py-3 text-center text-sm font-bold text-heading">
            Instagram story · 9:16
          </span>
          <span className="rounded-2xl bg-primary/10 px-3 py-3 text-center text-sm font-bold text-heading">
            WhatsApp catalog · square
          </span>
          <span className="rounded-2xl border border-primary/20 px-3 py-3 text-center text-sm font-semibold text-primary">
            Download ready
          </span>
        </div>
      );
    case "prompt":
      return (
        <div className="flex h-full flex-col p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-primary/90">
            Your prompt
          </p>
          <div className="mt-2 flex-1 rounded-2xl border border-primary/20 bg-white p-3 text-left text-[12px] leading-relaxed text-foreground/75">
            Slow turntable, soft gold light, keep the jewelry exact…
          </div>
          <span className="mt-3 rounded-full bg-primary px-4 py-2 text-center text-[11px] font-bold text-white">
            Prompt ready
          </span>
        </div>
      );
    case "brand":
      return (
        <div className="flex h-full flex-col p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mobile-looks/look-glamour.jpg"
            alt=""
            className="h-36 w-full rounded-xl object-cover"
          />
          <div className="mt-3 space-y-2 rounded-2xl border border-brand-gold/40 bg-secondary/80 p-3">
            <p className="text-xs font-bold text-heading">Shop name + logo</p>
            <p className="text-[11px] text-foreground/60">Watermark · grams · festival badge</p>
          </div>
        </div>
      );
    case "themes":
      return (
        <div className="flex h-full flex-col p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-foreground/45">
            Saved themes
          </p>
          <div className="mt-2 grid flex-1 grid-cols-2 gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/mobile-looks/look-bridal.jpg" alt="" className="h-full rounded-xl object-cover ring-2 ring-primary" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/mobile-looks/look-outdoor.jpg" alt="" className="h-full rounded-xl object-cover opacity-80" />
          </div>
          <p className="mt-2 text-center text-[11px] font-semibold text-primary">
            Reuse look · new jewelry
          </p>
        </div>
      );
    case "selfie":
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mobile-looks/look-glamour.jpg"
            alt=""
            className="h-28 w-28 rounded-full object-cover ring-2 ring-primary/40"
          />
          <p className="text-sm font-bold text-foreground">Selfie try-on</p>
          <p className="text-[11px] text-foreground/55">
            Your face · your jewelry piece
          </p>
        </div>
      );
    case "video":
      return (
        <div className="relative flex h-full flex-col bg-[#2a1f33] p-3 text-white">
          <div className="flex flex-1 items-center justify-center rounded-2xl border border-white/15 bg-black/30">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-white/15 text-2xl">
              ▶
            </span>
          </div>
          <p className="mt-3 text-center text-[11px] font-semibold">
            ~12s clip · prompt + ratio + logo
          </p>
        </div>
      );
    case "credits":
    default:
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center">
          <div className="grid h-24 w-24 place-items-center rounded-full bg-primary/15">
            <span className="font-[family-name:var(--font-display)] text-4xl text-heading">
              ★
            </span>
          </div>
          <p className="text-sm font-bold text-foreground">Monthly credits</p>
          <p className="text-[11px] text-foreground/55">
            Renew with your plan · top up anytime
          </p>
        </div>
      );
  }
}
