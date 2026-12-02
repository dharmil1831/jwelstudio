"use client";

import { ScrollReveal } from "@/components/scroll-reveal";
import { StudioApp } from "@/components/studio-app";
import { fetchClientSession } from "@/lib/fetch-session";
import {
  CREATE_PATHS,
  JEWELRY_PIECES,
  modeForPath,
  pathLabel,
  pieceById,
  type JewelryPieceId,
  type StudioCreatePath,
} from "@/lib/studio-journey";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Step = "path" | "piece" | "create";

function StepDots({ current }: { current: Step }) {
  const order: Step[] = ["path", "piece", "create"];
  const labels = ["Mode", "Piece", "Studio"];
  const idx = order.indexOf(current);
  return (
    <ol className="mb-8 flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]">
      {labels.map((label, i) => {
        const active = i === idx;
        const done = i < idx;
        return (
          <li key={label} className="flex items-center gap-2">
            {i > 0 ? <span className="text-brand-gold/50">/</span> : null}
            <span
              className={
                active
                  ? "text-heading"
                  : done
                    ? "text-brand-gold-deep"
                    : "text-foreground/35"
              }
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function StudioJourney({
  initialSession,
}: {
  initialSession?: {
    email: string;
    credits: number;
    plan?: string | null;
  } | null;
}) {
  const [step, setStep] = useState<Step>("path");
  const [path, setPath] = useState<StudioCreatePath | null>(null);
  const [pieceId, setPieceId] = useState<JewelryPieceId | null>(null);
  const [canVideo, setCanVideo] = useState(
    (initialSession?.plan ?? "").toLowerCase() === "diamond",
  );

  useEffect(() => {
    let cancelled = false;
    void fetchClientSession()
      .then((d) => {
        if (cancelled) return;
        setCanVideo(Boolean(d.features?.videoGeneration));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const piece = useMemo(
    () => (pieceId ? pieceById(pieceId) : null),
    [pieceId],
  );

  function openPath(next: StudioCreatePath) {
    if (next === "video" && !canVideo) return;
    setPath(next);
    setPieceId(null);
    if (next === "batch") {
      setStep("create");
      return;
    }
    setStep("piece");
  }

  function openStudio(nextPiece: JewelryPieceId | null) {
    setPieceId(nextPiece);
    setStep("create");
  }

  if (step === "create" && path) {
    const placement = piece?.placement ?? "auto";
    const shot = piece?.shot ?? "editorial";
    return (
      <div className="space-y-5">
        <StepDots current="create" />
        <div className="jp-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <p className="text-sm text-foreground/70">
            <span className="font-semibold text-heading">{pathLabel(path)}</span>
            {piece ? (
              <>
                <span className="mx-2 text-brand-gold">·</span>
                <span className="font-medium text-heading">{piece.label}</span>
              </>
            ) : (
              <>
                <span className="mx-2 text-brand-gold">·</span>
                <span>Auto piece setup</span>
              </>
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            {path !== "batch" ? (
              <button
                type="button"
                onClick={() => setStep("piece")}
                className="jp-btn jp-btn-gold rounded-full px-4 py-2 text-xs font-semibold"
              >
                Change piece
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setStep("path");
                setPath(null);
                setPieceId(null);
              }}
              className="jp-btn rounded-full border border-foreground/15 bg-secondary px-4 py-2 text-xs font-semibold text-foreground/70 hover:border-brand-gold/50"
            >
              ← All create modes
            </button>
          </div>
        </div>

        <StudioApp
          key={`${path}-${pieceId ?? "auto"}`}
          initialSession={initialSession}
          initialTab={path}
          initialMode={modeForPath(path)}
          initialPlacement={placement}
          initialShot={shot}
          initialVideoCast={path === "video" ? "product" : "product"}
        />
      </div>
    );
  }

  if (step === "piece" && path) {
    return (
      <section className="mx-auto max-w-5xl">
        <StepDots current="piece" />
        <ScrollReveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-gold-deep">
            {pathLabel(path)}
          </p>
          <h2 className="jp-heading mt-2 font-[family-name:var(--font-display)] text-3xl font-normal sm:text-4xl">
            Which piece are you uploading?
          </h2>
          <span className="jp-heading-rule !mx-0" />
          <p className="mt-3 max-w-xl text-sm text-foreground/65">
            Sets smart defaults for placement. You can change anything later in
            the studio.
          </p>
        </ScrollReveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {JEWELRY_PIECES.map((item, index) => {
            const image =
              path === "background" ? item.productImage : item.modelImage;
            return (
              <ScrollReveal
                key={item.id}
                delay={Math.min(index, 4) as 0 | 1 | 2 | 3 | 4}
              >
                <button
                  type="button"
                  onClick={() => openStudio(item.id)}
                  className="jp-card group flex w-full flex-col overflow-hidden rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image}
                    alt=""
                    className="aspect-[5/4] w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                  />
                  <span className="border-t border-brand-gold/25 bg-secondary px-4 py-3">
                    <span className="block font-[family-name:var(--font-display)] text-lg text-heading">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-xs text-foreground/55">
                      {item.blurb}
                    </span>
                  </span>
                </button>
              </ScrollReveal>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => openStudio(null)}
            className="jp-btn jp-btn-gold rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            Not sure — open studio
          </button>
          <button
            type="button"
            onClick={() => setStep("path")}
            className="jp-btn rounded-full border border-foreground/15 bg-secondary px-5 py-2.5 text-sm font-semibold text-foreground/70 hover:border-brand-gold/50"
          >
            ← Create modes
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl">
      <StepDots current="path" />
      <ScrollReveal className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-gold-deep">
          ✦ Studio
        </p>
        <h2 className="jp-heading mt-3 font-[family-name:var(--font-display)] text-[clamp(1.75rem,5vw,2.75rem)] font-normal text-balance">
          How do you want to create today?
        </h2>
        <span className="jp-heading-rule" />
        <p className="mt-4 text-sm leading-relaxed text-foreground/65 sm:text-base">
          Pick a create mode, then open the full studio with the right tools
          ready — including video when you’re on Diamond.
        </p>
      </ScrollReveal>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {CREATE_PATHS.map((item, index) => {
          const locked = item.id === "video" && !canVideo;
          return (
            <ScrollReveal
              key={item.id}
              delay={Math.min(index, 3) as 0 | 1 | 2 | 3}
            >
              <article className="jp-card flex h-full flex-col overflow-hidden rounded-[1.5rem] p-3">
                <div className="relative overflow-hidden rounded-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt=""
                    className="aspect-[4/5] w-full object-cover"
                  />
                  {item.planNote ? (
                    <span className="absolute left-3 top-3 rounded-full bg-heading/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                      {item.planNote}
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-gold-deep">
                    {item.hint}
                  </p>
                  <h3 className="jp-heading mt-1 font-[family-name:var(--font-display)] text-2xl font-normal">
                    {item.label}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-foreground/60">
                    {item.detail}
                  </p>
                  {locked ? (
                    <Link
                      href="/pricing"
                      className="jp-btn jp-btn-gold mt-5 block w-full rounded-xl py-3 text-center text-sm font-semibold"
                    >
                      Unlock on Diamond
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openPath(item.id)}
                      className="jp-btn jp-btn-primary mt-5 w-full rounded-xl py-3 text-sm font-semibold"
                    >
                      {item.cta}
                    </button>
                  )}
                </div>
              </article>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
