import { useRef } from 'react';

/**
 * React Bits-inspired SpotlightCard: tracks pointer coordinates and renders a
 * soft radial light pool (plus optional BorderGlow perimeter).
 */
export function SpotlightCard({ as: Tag = 'div', className = '', borderGlow = false, children, ...props }) {
  const ref = useRef(null);

  const handlePointerMove = (e) => {
    if (!ref.current || e.pointerType !== 'mouse') return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    ref.current.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    ref.current.style.setProperty('--spot-opacity', '1');
  };

  const handlePointerLeave = () => {
    ref.current?.style.setProperty('--spot-opacity', '0');
  };

  const cls = ['spotlight-card', borderGlow ? 'border-glow-card' : '', className].filter(Boolean).join(' ');

  return (
    <Tag
      ref={ref}
      className={cls}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...props}
    >
      {children}
    </Tag>
  );
}
