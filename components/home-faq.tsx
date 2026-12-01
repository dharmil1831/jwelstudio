import { ScrollReveal } from "@/components/scroll-reveal";
import { homeFaqs } from "@/lib/site-seo";

export function HomeFaq() {
  return (
    <section id="faq" className="scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <ScrollReveal>
          <h2 className="jp-heading text-center font-[family-name:var(--font-display)] text-[clamp(1.75rem,5vw,2.25rem)] font-normal text-balance">
            Questions
          </h2>
          <span className="jp-heading-rule" />
        </ScrollReveal>
        <dl className="mt-8 divide-y divide-brand-gold/25">
          {homeFaqs.map((item, index) => (
            <ScrollReveal
              key={item.question}
              delay={(Math.min(index, 4) as 0 | 1 | 2 | 3 | 4)}
              className="py-5"
            >
              <dt className="jp-heading font-[family-name:var(--font-display)] text-xl">
                {item.question}
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-foreground/70">{item.answer}</dd>
            </ScrollReveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
