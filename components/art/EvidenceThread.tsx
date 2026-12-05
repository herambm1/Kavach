"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A red thread pinned across four evidence cards, drawn when scrolled into view.
 * Sits behind the cards on wide screens; hidden on narrow screens where the cards stack.
 */
export function EvidenceThread() {
  const ref = useRef<SVGSVGElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // x positions are the centres of four equal columns in a 1000-wide viewBox
  const xs = [125, 375, 625, 875];
  const pinY = 14;
  const sag = 50;
  // one sagging segment between each pair of pins, like a loose thread
  const d = xs.map((x, i) => (i === 0 ? `M${x} ${pinY}` : `Q${(xs[i - 1] + x) / 2} ${sag} ${x} ${pinY}`)).join(" ");
  return (
    <svg
      ref={ref}
      data-in={inView}
      viewBox="0 0 1000 80"
      preserveAspectRatio="none"
      className="thread pointer-events-none absolute inset-x-0 -top-10 z-10 hidden h-20 w-full md:block"
      aria-hidden="true"
      fill="none"
    >
      <path className="thread-line" d={d} pathLength="1" stroke="var(--signal)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      {xs.map((x) => (
        <g key={x} className="pin">
          <circle cx={x} cy={pinY} r="7" fill="var(--signal)" stroke="var(--ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <circle cx={x - 2} cy={pinY - 2} r="2" fill="var(--paper)" opacity="0.7" />
        </g>
      ))}
    </svg>
  );
}
