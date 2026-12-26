"use client";

import { useEffect, useRef, type ReactNode } from "react";

type RevealProps = Readonly<{ className?: string; children: ReactNode }>;

// Fades its content in when it enters the screen. It hides the content only from the
// answer of the observer and only below the screen, so it never flashes or gets stuck.
export function Reveal({ className, children }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (element === null || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry === undefined) return;
        if (entry.isIntersecting) {
          if (element.dataset.reveal === "pending") element.dataset.reveal = "shown";
          observer.disconnect();
        } else if (entry.boundingClientRect.top >= window.innerHeight) {
          element.dataset.reveal = "pending";
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={className}>{children}</div>;
}
