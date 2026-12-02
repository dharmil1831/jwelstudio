import { HomeFaq } from "@/components/home-faq";
import { JsonLd } from "@/components/json-ld";
import { MarketingShowcase } from "@/components/marketing-showcase";
import { MobileGuestHome } from "@/components/mobile-onboarding";
import { StudioApp } from "@/components/studio-app";
import { StudioJourney } from "@/components/studio-journey";
import { getHomePlaceholders } from "@/lib/home-placeholders";
import { getSessionUser } from "@/lib/session";
import { homeFaqs, siteUrl } from "@/lib/site-seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const user = await getSessionUser();
  const showMarketing = !user;
  const homeImages = showMarketing ? await getHomePlaceholders() : null;

  return (
    <div className="jp-home-atmosphere min-h-screen text-foreground">
      {showMarketing && homeImages ? (
        <>
          <div className="hidden lg:block">
            <MarketingShowcase images={homeImages} />
          </div>
          <div className="lg:hidden">
            <MobileGuestHome images={homeImages}>
              <StudioApp />
            </MobileGuestHome>
            <section className="relative overflow-hidden px-4 pb-4 pt-10 text-center">
              <div aria-hidden className="jp-home-hero-glow pointer-events-none absolute inset-0" />
              <h1 className="jp-heading relative font-[family-name:var(--font-display)] text-3xl font-normal leading-tight">
                Model shots and videos from one photo.
              </h1>
              <span className="jp-heading-rule relative" />
              <p className="relative mx-auto mt-3 max-w-md text-sm leading-relaxed text-foreground/70">
                Pick a look. Jwelpixel puts your jewelry on a model, or on a clean backdrop.
              </p>
            </section>
            <HomeFaq />
          </div>
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "FAQPage",
              url: siteUrl(),
              mainEntity: homeFaqs.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: { "@type": "Answer", text: item.answer },
              })),
            }}
          />
        </>
      ) : null}
      {user ? (
        <>
          {/* Web only — guided create journey */}
          <main className="relative mx-auto hidden max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-10 lg:block">
            <div aria-hidden className="jp-home-hero-glow pointer-events-none absolute inset-x-0 top-0 h-[28rem]" />
            <section id="studio" className="relative scroll-mt-20">
              <StudioJourney
                initialSession={{
                  email: user.email,
                  credits: user.credits,
                  plan: user.plan,
                }}
              />
            </section>
          </main>
          {/* Mobile keeps existing studio shell */}
          <div className="lg:hidden">
            <StudioApp
              initialSession={{
                email: user.email,
                credits: user.credits,
              }}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
