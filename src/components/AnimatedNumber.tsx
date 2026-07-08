'use client';

import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  formatOptions?: Intl.NumberFormatOptions;
  locale?: string;
  delay?: number;
}

export function AnimatedNumber({
  value,
  suffix = '',
  prefix = '',
  className = '',
  formatOptions,
  locale = 'en-IN',
  delay = 0,
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(value);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const duration = 800;
      const startTime = performance.now();
      const startVal = display;

      function animate(now: number) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(startVal + eased * (value - startVal)));
        if (progress < 1) rafRef.current = requestAnimationFrame(animate);
      }
      rafRef.current = requestAnimationFrame(animate);
    }, delay);

    return () => {
      clearTimeout(timeout);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value, delay]);

  const formatted = display.toLocaleString(locale, formatOptions);

  return <span className={className}>{prefix}{formatted}{suffix}</span>;
}
