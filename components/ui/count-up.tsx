'use client';

import { useEffect, useRef, useState } from 'react';

/** Animates from the previous value (0 on first mount) to `value`. */
export function CountUp({ value, format, ms = 1200 }: { value: number; format: (n: number) => string; ms?: number }) {
  const [n, setN] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(value); from.current = value; return; }
    const start = from.current;
    let raf = 0, t0 = 0;
    const tick = (t: number) => {
      t0 ||= t;
      const p = Math.min((t - t0) / ms, 1);
      const cur = start + (value - start) * (1 - Math.pow(1 - p, 3));
      setN(cur); from.current = cur;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return <>{format(n)}</>;
}
