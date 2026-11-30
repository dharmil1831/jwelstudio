"use client";

import { useEffect, useState } from "react";

const TESTIMONIALS = [
  {
    quote:
      "Jwelpixel cut our catalog turnaround from days to minutes. Clients see model shots the same afternoon we finish a piece.",
    name: "Priya M.",
    role: "Fine jewellery designer, Mumbai",
  },
  {
    quote:
      "WhatsApp listings look studio-ready now. The backdrop batch alone paid for itself in one festive season.",
    name: "Rahul K.",
    role: "Boutique owner, Jaipur",
  },
  {
    quote:
      "We used to book a shoot for every new haar set. Now we generate campaign frames in-house and keep metal colour true.",
    name: "Anjali S.",
    role: "Creative director, Delhi",
  },
] as const;

export function TestimonialsSlider() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % TESTIMONIALS.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

  const item = TESTIMONIALS[index];

  return (
    <section
      id="testimonials"
      className="scroll-mt-24 bg-secondary px-4 py-14 sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
          Trusted by jewellers
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(1.75rem,5vw,2.35rem)] font-normal text-foreground">
          What jewellers are saying
        </h2>
        <span className="mx-auto mt-3 block h-px w-16 bg-primary" />

        <figure className="relative mt-10 min-h-[12rem]">
          <blockquote className="text-lg leading-relaxed text-foreground/80 sm:text-xl">
            “{item.quote}”
          </blockquote>
          <figcaption className="mt-6">
            <p className="text-sm font-semibold text-foreground">{item.name}</p>
            <p className="mt-1 text-xs text-foreground/55">{item.role}</p>
          </figcaption>
        </figure>

        <div className="mt-8 flex items-center justify-center gap-2">
          {TESTIMONIALS.map((entry, i) => (
            <button
              key={entry.name}
              type="button"
              aria-label={`Show testimonial from ${entry.name}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={`h-2.5 rounded-full transition-all ${
                i === index ? "w-7 bg-primary" : "w-2.5 bg-primary/25"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
