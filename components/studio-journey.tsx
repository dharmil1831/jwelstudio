"use client";

import { ScrollReveal } from "@/components/scroll-reveal";
import { StudioApp } from "@/components/studio-app";
import {
  JEWELRY_CATEGORIES,
  STUDIO_SHOT_TYPES,
  categoryById,
  type JewelryCategoryId,
  type StudioShotType,
} from "@/lib/studio-journey";
import { useMemo, useState } from "react";

type Step = "type" | "category" | "create";

export function StudioJourney({
  initialSession,
}: {
  initialSession?: { email: string; credits: number } | null;
}) {
  const [step, setStep] = useState<Step>("type");
  const [shotType, setShotType] = useState<StudioShotType | null>(null);
  const [categoryId, setCategoryId] = useState<JewelryCategoryId | null>(null);

  const category = useMemo(
    () => (categoryId ? categoryById(categoryId) : null),
    [categoryId],
  );

  if (step === "create" && shotType && category) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-foreground/65">
            <span className="font-medium text-heading">
              {shotType === "model" ? "Model shot" : "Product shot"}
            </span>
            <span className="mx-2 text-brand-gold">·</span>
            <span className="font-medium text-heading">{category.label}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStep("category")}
              className="jp-btn jp-btn-gold rounded-full px-4 py-2 text-xs font-semibold"
            >
              Change category
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("type");
                setCategoryId(null);
              }}
              className="jp-btn rounded-full border border-foreground/15 bg-secondary px-4 py-2 text-xs font-semibold text-foreground/70 transition hover:border-brand-gold/50"
            >
              ← Change shot type
            </button>
          </div>
        </div>
        <StudioApp
          key={`${shotType}-${category.id}`}
          initialSession={initialSession}
          initialTab={shotType}
          initialMode={shotType}
          initialPlacement={category.placement}
          initialShot={category.shot}
        />
      </div>
    );
  }

  if (step === "category" && shotType) {
    return (
      <section className="mx-auto max-w-5xl">
        <ScrollReveal className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-gold-deep">
              Select category
            </p>
            <h2 className="jp-heading mt-2 font-[family-name:var(--font-display)] text-3xl font-normal sm:text-4xl">
              What are you shooting?
            </h2>
            <span className="jp-heading-rule !mx-0" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-gold-deep">
            {shotType === "model" ? "AI-powered model shots" : "AI-powered product shots"}
          </p>
        </ScrollReveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {JEWELRY_CATEGORIES.map((item, index) => {
            const image =
              shotType === "model" ? item.modelImage : item.productImage;
            return (
              <ScrollReveal
                key={item.id}
                delay={Math.min(index, 4) as 0 | 1 | 2 | 3 | 4}
              >
                <button
                  type="button"
                  onClick={() => {
                    setCategoryId(item.id);
                    setStep("create");
                  }}
                  className="jp-card jp-media group relative block w-full overflow-hidden rounded-2xl text-left"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image}
                    alt=""
                    className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#402058]/85 via-[#402058]/35 to-transparent px-4 pb-4 pt-16">
                    <span className="block text-sm font-semibold uppercase tracking-[0.14em] text-white">
                      {item.label}
                    </span>
                  </span>
                </button>
              </ScrollReveal>
            );
          })}
        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setStep("type")}
            className="jp-btn rounded-full border border-foreground/15 bg-secondary px-5 py-2.5 text-sm font-semibold text-foreground/70 hover:border-brand-gold/50"
          >
            ← Change shot type
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl">
      <ScrollReveal className="text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-gold-deep">
          ✦ Create
        </p>
        <h2 className="jp-heading mt-3 font-[family-name:var(--font-display)] text-[clamp(1.75rem,5vw,2.75rem)] font-normal text-balance">
          Choose the type of image you want to generate
        </h2>
        <span className="jp-heading-rule" />
      </ScrollReveal>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {STUDIO_SHOT_TYPES.map((item, index) => (
          <ScrollReveal
            key={item.id}
            delay={(index === 0 ? 0 : 1) as 0 | 1}
            className="jp-card flex h-full flex-col overflow-hidden rounded-[1.5rem] p-3 sm:p-4"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.image}
              alt=""
              className="jp-media aspect-[4/5] w-full rounded-xl object-cover"
            />
            <div className="flex flex-1 flex-col px-2 pb-2 pt-5 text-center">
              <h3 className="jp-heading font-[family-name:var(--font-display)] text-2xl font-normal">
                {item.label}
              </h3>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-foreground/55">
                {item.hint}
              </p>
              <button
                type="button"
                onClick={() => {
                  setShotType(item.id);
                  setStep("category");
                }}
                className="jp-btn mt-6 w-full rounded-xl bg-brand-gold py-3 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(201,160,122,0.35)] transition hover:bg-brand-gold-deep"
              >
                Continue →
              </button>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
