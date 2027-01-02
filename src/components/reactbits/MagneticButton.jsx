import { useEffect, useRef } from 'react';

/**
 * Lightweight zero-dependency MagneticButton using demand-based rAF lerping.
 * Runs only while actively displaced and stops completely once settled at rest.
 */
export function MagneticButton({ as: Tag = 'a', className = '', strength = 6, children, ...props }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const fine = window.matchMedia?.('(pointer: fine)').matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return undefined;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let rafId = 0;

    const step = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      if (Math.abs(tx - cx) < 0.08 && Math.abs(ty - cy) < 0.08) {
        cx = tx;
        cy = ty;
        rafId = 0;
        el.style.transform = cx === 0 && cy === 0 ? '' : `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
        return;
      }
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      rafId = requestAnimationFrame(step);
    };

    const kick = () => {
      if (!rafId) rafId = requestAnimationFrame(step);
    };

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const rx = (e.clientX - (rect.left + rect.width / 2)) / Math.max(rect.width / 2, 1);
      const ry = (e.clientY - (rect.top + rect.height / 2)) / Math.max(rect.height / 2, 1);
      tx = rx * strength;
      ty = ry * (strength * 0.68);
      kick();
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      kick();
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [strength]);

  return (
    <Tag ref={ref} className={className} {...props}>
      {children}
    </Tag>
  );
}
