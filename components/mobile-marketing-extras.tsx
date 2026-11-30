import { BeforeAfterSlider } from "@/components/before-after-slider";
import { HomeContactForm } from "@/components/home-contact-form";
import { HomeFaq } from "@/components/home-faq";
import { TestimonialsSlider } from "@/components/testimonials-slider";
import type { HomePlaceholderSelection } from "@/lib/home-placeholders";

export function MobileMarketingExtras({
  images,
}: {
  images: HomePlaceholderSelection;
}) {
  return (
    <div className="lg:hidden">
      <section id="before-after" className="scroll-mt-24 px-4 pt-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
            Before & after
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-normal text-foreground">
            From plain photo to campaign visual
          </h2>
        </div>
        <div className="mt-6">
          <BeforeAfterSlider beforeSrc={images.before} afterSrc={images.after} />
        </div>
      </section>
      <div id="process" className="scroll-mt-24" />
      <TestimonialsSlider />
      <HomeContactForm />
      <HomeFaq />
    </div>
  );
}
