import { memo, useEffect, useRef } from 'react';

/**
 * React Bits-inspired DotGrid interactive background with rAF-throttled
 * pointer tracking so high-polling mice don't spam style recalculations.
 */
export const DotGrid = memo(function DotGrid({ className = '' }) {
  const ref = useRef(null);
  const rafRef = useRef(0);
  const posRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const onMove = (e) => {
    if (!ref.current || e.pointerType !== 'mouse') return;
    const rect = ref.current.getBoundingClientRect();
    posRef.current.x = e.clientX - rect.left;
    posRef.current.y = e.clientY - rect.top;
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const el = ref.current;
      if (!el) return;
      el.style.setProperty('--grid-x', `${posRef.current.x}px`);
      el.style.setProperty('--grid-y', `${posRef.current.y}px`);
    });
  };

  return (
    <div
      ref={ref}
      className={`dot-grid-layer ${className}`}
      onPointerMove={onMove}
      aria-hidden="true"
    />
  );
});
