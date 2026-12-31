import React, { useEffect, useRef, useState } from 'react';
import { Language } from '../types';
import { formatNumber } from '../data/i18n';

/** Counts up to the published number once, when it first scrolls into view. */
export const CountUp: React.FC<{ value: number; lang: Language }> = ({ value, lang }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    setShown(value);
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const step = (time: number) => {
        const p = Math.min(1, Math.max(0, (time - start) / 1100));
        setShown(Math.round(value * (1 - (1 - p) ** 3)));
        if (p < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      <span aria-hidden="true">{formatNumber(shown, lang)}</span>
      <span className="sr-only">{formatNumber(value, lang)}</span>
    </span>
  );
};
