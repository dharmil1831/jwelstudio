"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Delay = 0 | 1 | 2 | 3 | 4;

const DELAY_CLASS: Record<Delay, string> = {
  0: "",
  1: "jp-reveal-delay-1",
  2: "jp-reveal-delay-2",
  3: "jp-reveal-delay-3",
  4: "jp-reveal-delay-4",
};

export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
  once = true,
}: {
  children: ReactNode;
  className?: string;
  delay?: Delay;
  as?: "div" | "section" | "article" | "li" | "span";
  once?: boolean;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setVisible(false);
          }
        }
      },
      { threshold: 0.08, rootMargin: "40px 0px -4% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);

  return (
    <Tag
      ref={ref as never}
      className={`jp-reveal ${DELAY_CLASS[delay]} ${visible ? "jp-inview" : ""} ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}
