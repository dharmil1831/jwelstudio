import { homeFaqs } from "@/lib/site-seo";

export function HomeFaq() {
  return (
    <section id="faq" className="scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <h2 className="jp-heading text-center font-[family-name:var(--font-display)] text-[clamp(1.75rem,5vw,2.25rem)] font-normal text-balance">
          Questions
        </h2>
        <span className="jp-heading-rule" />
        <dl className="mt-8 divide-y divide-brand-gold/25">
          {homeFaqs.map((item) => (
            <div key={item.question} className="jp-fade-up py-5">
              <dt className="jp-heading font-[family-name:var(--font-display)] text-xl">
                {item.question}
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-foreground/70">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
