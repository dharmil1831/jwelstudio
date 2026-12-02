import { HomeFaq } from "@/components/home-faq";
import { ScrollReveal } from "@/components/scroll-reveal";
import type { HomePlaceholderSelection } from "@/lib/home-placeholders";
import Link from "next/link";

function marqueeSources(sources: string[]): string[] {
  const base = sources.length > 0 ? sources : [];
  const filled = [...base];
  while (filled.length > 0 && filled.length < 8) filled.push(...base);
  return [...filled, ...filled];
}

export function MarketingShowcase({ images }: { images: HomePlaceholderSelection }) {
  const strip = marqueeSources(images.hero);
  return (
    <div className="w-full min-w-0 text-foreground">
      <section className="relative overflow-hidden pt-10 text-center sm:pt-16">
        <div aria-hidden className="jp-home-hero-glow pointer-events-none absolute inset-0" />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-brand-gold/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 top-10 h-80 w-80 rounded-full bg-primary/25 blur-3xl"
        />
        <p className="jp-fade-up relative px-4 text-[11px] font-semibold tracking-[0.18em] text-brand-gold-deep sm:tracking-[0.32em]">
          ✦ MODEL SHOTS & VIDEOS
        </p>
        <h1 className="jp-heading jp-fade-up jp-fade-up-delay-1 relative mx-auto mt-5 max-w-4xl px-4 font-[family-name:var(--font-display)] text-[clamp(2rem,7vw,3.75rem)] leading-[1.08] font-normal text-balance sm:px-6">
          Model shots and videos from one photo.
        </h1>
        <span className="jp-heading-rule relative" />
        <div className="relative mt-8 overflow-hidden sm:mt-10">
          <div className="flex w-max animate-marquee gap-3 sm:gap-4">
            {strip.map((src, index) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={`${src}-${index}`}
                src={src}
                alt=""
                className="jp-media h-36 w-52 shrink-0 rounded-2xl object-cover sm:h-52 sm:w-72 lg:h-64 lg:w-80"
              />
            ))}
          </div>
        </div>
        <p className="jp-fade-up jp-fade-up-delay-2 relative mx-auto mt-8 max-w-md px-4 text-sm leading-relaxed text-foreground/70 sm:px-6">
          Pick a look. Jwelpixel puts your jewelry on a model, or on a clean backdrop.
        </p>
        <div className="jp-fade-up jp-fade-up-delay-3 relative mt-8 flex flex-wrap items-center justify-center gap-3 px-4">
          <Link
            href="/login"
            className="jp-btn jp-btn-primary jp-btn-shimmer inline-flex rounded-full px-8 py-3 text-sm font-semibold tracking-wide"
          >
            Start creating
          </Link>
          <Link
            href="/pricing"
            className="jp-btn jp-btn-gold inline-flex rounded-full px-7 py-3 text-sm font-semibold tracking-wide"
          >
            View plans
          </Link>
        </div>
        <p className="relative mt-4 text-sm text-foreground/70">
          Your first 10 credits are free · includes 1 video try
        </p>

        <ScrollReveal className="relative mx-auto mt-10 flex w-full max-w-5xl flex-col items-center gap-4 px-4 sm:mt-14 sm:px-6 lg:flex-row lg:justify-center lg:gap-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images.before}
            alt="Plain jewellery photo"
            className="jp-media h-44 w-full max-w-72 min-w-0 rounded-2xl object-cover shadow-sm sm:h-52 lg:max-w-64"
          />
          <span aria-hidden className="text-2xl text-brand-gold lg:hidden">
            ↓
          </span>
          <span aria-hidden className="hidden text-2xl text-brand-gold lg:inline">
            →
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/jwelpixel-emblem-v7.png"
            alt="Jwelpixel"
            className="jp-logo-glow jp-float-soft h-24 w-24 shrink-0 object-contain sm:h-28 sm:w-28"
          />
          <span aria-hidden className="text-2xl text-brand-gold lg:hidden">
            ↓
          </span>
          <span aria-hidden className="hidden text-2xl text-brand-gold lg:inline">
            →
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images.after}
            alt="Catalog-ready jewellery photo"
            className="jp-media h-44 w-full max-w-72 min-w-0 rounded-2xl object-cover shadow-sm sm:h-52 lg:max-w-64"
          />
        </ScrollReveal>
      </section>

      <section
        id="process"
        className="jp-home-process-band relative mt-16 scroll-mt-20 overflow-hidden px-4 py-12 sm:mt-20 sm:px-6 sm:py-16"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,rgba(124,92,191,0.14),transparent_70%)]"
        />
        <div className="mx-auto max-w-6xl">
          <ScrollReveal>
            <h2 className="jp-heading text-center font-[family-name:var(--font-display)] text-[clamp(1.75rem,5vw,2.25rem)] font-normal text-balance">
              How it works
            </h2>
            <span className="jp-heading-rule" />
          </ScrollReveal>
          <div className="mt-10 grid gap-6 sm:mt-14 lg:grid-cols-3 lg:gap-8">
            <ScrollReveal as="article" delay={0} className="jp-card rounded-2xl p-5 sm:p-6">
              <p className="font-[family-name:var(--font-display)] text-2xl text-brand-gold-deep">01</p>
              <h3 className="jp-heading mt-3 font-[family-name:var(--font-display)] text-2xl">
                Upload your photo
              </h3>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-foreground/70">
                Take a plain photo of your piece. We handle the rest.
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={images.stepUpload}
                alt=""
                className="jp-media mt-6 aspect-[4/3] w-full rounded-lg object-cover"
              />
            </ScrollReveal>
            <ScrollReveal as="article" delay={1} className="jp-card rounded-2xl p-5 sm:p-6">
              <p className="font-[family-name:var(--font-display)] text-2xl text-brand-gold-deep">02</p>
              <h3 className="jp-heading mt-3 font-[family-name:var(--font-display)] text-2xl">
                Pick your style
              </h3>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-foreground/70">
                Choose a model look or a clean backdrop, then the size.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <figure className="jp-card rounded-lg bg-background p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={images.stepModel} alt="" className="aspect-square w-full rounded object-cover" />
                  <figcaption className="px-1 pt-2 text-xs font-semibold text-foreground">Model</figcaption>
                  <p className="px-1 pb-1 text-[11px] text-foreground/60">Worn on a model</p>
                </figure>
                <figure className="jp-card rounded-lg bg-background p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={images.stepBackdrop} alt="" className="aspect-square w-full rounded object-cover" />
                  <figcaption className="px-1 pt-2 text-xs font-semibold text-foreground">Backdrop</figcaption>
                  <p className="px-1 pb-1 text-[11px] text-foreground/60">Clean catalog background</p>
                </figure>
              </div>
            </ScrollReveal>
            <ScrollReveal as="article" delay={2} className="jp-card rounded-2xl p-5 sm:p-6">
              <p className="font-[family-name:var(--font-display)] text-2xl text-brand-gold-deep">03</p>
              <h3 className="jp-heading mt-3 font-[family-name:var(--font-display)] text-2xl">
                Download and use
              </h3>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-foreground/70">
                Ready in seconds. Post it anywhere you sell.
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={images.stepDownload}
                alt=""
                className="jp-media mt-6 aspect-[4/3] w-full rounded-lg object-cover"
              />
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section id="gallery" className="relative scroll-mt-20 overflow-hidden px-4 py-12 sm:px-6 sm:py-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(201,160,122,0.12),transparent_65%)]"
        />
        <ScrollReveal className="relative">
          <h2 className="jp-heading text-center font-[family-name:var(--font-display)] text-[clamp(1.75rem,5vw,2.25rem)] font-normal text-balance">
            Studio
          </h2>
          <span className="jp-heading-rule" />
        </ScrollReveal>
        <div className="relative mx-auto mt-8 grid max-w-6xl grid-cols-2 gap-3 sm:mt-10 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {images.gallery.map((src, index) => (
            <ScrollReveal
              key={src}
              delay={(index % 4) as 0 | 1 | 2 | 3}
              className="jp-reveal-scale"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt=""
                className="jp-media aspect-square w-full rounded-xl object-cover"
              />
            </ScrollReveal>
          ))}
        </div>
      </section>
      <HomeFaq />
    </div>
  );
}
