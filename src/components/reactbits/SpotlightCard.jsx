import { useEffect, useRef } from 'react';

/**
 * React Bits-inspired SpotlightCard with rAF-throttled pointer coordinates
 * and automatic cleanup so rapid cursor movement stays locked to display refresh.
 */
export function SpotlightCard({ as: Tag = 'div', className = '', borderGlow = false, children, ...props }) {
  const ref = useRef(null);
  const rafRef = useRef(0);
  const coordsRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = (e) => {
    if (!ref.current || e.pointerType !== 'mouse') return;
    const rect = ref.current.getBoundingClientRect();
    coordsRef.current.x = e.clientX - rect.left;
    coordsRef.current.y = e.clientY - rect.top;
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const el = ref.current;
      if (!el) return;
      el.style.setProperty('--spot-x', `${coordsRef.current.x}px`);
      el.style.setProperty('--spot-y', `${coordsRef.current.y}px`);
      el.style.setProperty('--spot-opacity', '1');
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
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
