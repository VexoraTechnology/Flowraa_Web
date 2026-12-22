import { useRef } from 'react';

/**
 * React Bits-inspired DotGrid interactive background with a masked radial glow.
 */
export function DotGrid({ className = '' }) {
  const ref = useRef(null);

  const onMove = (e) => {
    if (!ref.current || e.pointerType !== 'mouse') return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--grid-x', `${e.clientX - rect.left}px`);
    ref.current.style.setProperty('--grid-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      className={`dot-grid-layer ${className}`}
      onPointerMove={onMove}
      aria-hidden="true"
    />
  );
}
