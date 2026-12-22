import { cloneElement, isValidElement, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

/**
 * GSAP-powered seamless horizontal marquee slider (Left -> Right by default).
 * Supports hover/focus pause, pointer drag/swipe, step buttons, Pause/Play,
 * dynamic cloning for ultrawide screens, and reduced-motion scroll fallback.
 */
export function MarqueeSlider({
  items,
  direction = 'ltr',
  speed = 36,
  ariaLabel,
  renderItem,
  header,
  beforeTrack,
}) {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const stateRef = useRef({
    dir: direction === 'rtl' ? -1 : 1,
    offset: 0,
    setWidth: 0,
    pausedByHover: false,
    pausedByUser: false,
    dragging: false,
    dragStartX: 0,
    dragStartOffset: 0,
  });

  const [copies, setCopies] = useState(3);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const st = stateRef.current;
    st.dir = direction === 'rtl' ? -1 : 1;

    const render = () => {
      if (st.setWidth <= 1) return;
      while (st.offset <= -st.setWidth) st.offset += st.setWidth;
      while (st.offset > 0) st.offset -= st.setWidth;
      gsap.set(track, { x: st.offset });
    };

    const measure = () => {
      if (reduced) return;
      const children = Array.from(track.children).slice(0, items.length);
      const style = window.getComputedStyle(track);
      const gap = parseFloat(style.columnGap || style.gap) || 20;
      const singleWidth =
        children.reduce((acc, el) => acc + el.getBoundingClientRect().width, 0) + gap * items.length;
      st.setWidth = Math.max(1, singleWidth);

      const needed = Math.max(2, Math.ceil((viewport.clientWidth || 1200) / st.setWidth) + 1);
      setCopies((prev) => (needed > prev ? needed : prev));

      if (st.offset === 0 && st.dir === 1) {
        st.offset = -st.setWidth;
      }
      render();
    };

    const tick = (_time, deltaMs) => {
      if (reduced || st.pausedByUser || st.pausedByHover || st.dragging) return;
      const dt = Math.min(deltaMs, 64) / 1000;
      st.offset += st.dir * speed * dt;
      render();
    };

    measure();
    gsap.ticker.add(tick);
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('load', measure, { once: true });

    const onEnter = () => { st.pausedByHover = true; };
    const onLeave = () => { st.pausedByHover = false; };
    const onFocusIn = () => { st.pausedByHover = true; };
    const onFocusOut = () => { st.pausedByHover = false; };

    const onPointerDown = (e) => {
      if (reduced || e.target.closest('button, a')) return;
      st.dragging = true;
      st.dragStartX = e.clientX;
      st.dragStartOffset = st.offset;
      viewport.classList.add('is-dragging');
      try {
        viewport.setPointerCapture?.(e.pointerId);
      } catch {
        // ignore pointer capture error
      }
    };

    const onPointerMove = (e) => {
      if (!st.dragging) return;
      st.offset = st.dragStartOffset + (e.clientX - st.dragStartX);
      render();
    };

    const endDrag = () => {
      if (!st.dragging) return;
      st.dragging = false;
      viewport.classList.remove('is-dragging');
    };

    viewport.addEventListener('pointerenter', onEnter);
    viewport.addEventListener('pointerleave', onLeave);
    viewport.addEventListener('focusin', onFocusIn);
    viewport.addEventListener('focusout', onFocusOut);
    viewport.addEventListener('pointerdown', onPointerDown);
    viewport.addEventListener('pointermove', onPointerMove);
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('resize', measure);
      viewport.removeEventListener('pointerenter', onEnter);
      viewport.removeEventListener('pointerleave', onLeave);
      viewport.removeEventListener('focusin', onFocusIn);
      viewport.removeEventListener('focusout', onFocusOut);
      viewport.removeEventListener('pointerdown', onPointerDown);
      viewport.removeEventListener('pointermove', onPointerMove);
      viewport.removeEventListener('pointerup', endDrag);
      viewport.removeEventListener('pointercancel', endDrag);
    };
  }, [direction, items.length, speed]);

  const stepBy = (deltaPx) => {
    const st = stateRef.current;
    const track = trackRef.current;
    if (!track || st.setWidth <= 1) return;
    st.offset += deltaPx;
    while (st.offset <= -st.setWidth) st.offset += st.setWidth;
    while (st.offset > 0) st.offset -= st.setWidth;
    gsap.set(track, { x: st.offset });
  };

  const togglePause = () => {
    const next = !paused;
    setPaused(next);
    stateRef.current.pausedByUser = next;
  };

  return (
    <>
      <div className="container">
        <div className="section-header-row">
          {header}
          <div className="slider-controls" role="group" aria-label={`${ariaLabel} controls`}>
            <button
              type="button"
              className="slider-ctrl-btn"
              onClick={() => stepBy(320)}
              aria-label={`Slide ${ariaLabel} right`}
            >
              <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="slider-ctrl-btn"
              onClick={() => stepBy(-320)}
              aria-label={`Slide ${ariaLabel} left`}
            >
              <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="slider-ctrl-btn"
              onClick={togglePause}
              aria-pressed={paused}
              aria-label={paused ? `Resume ${ariaLabel} slide` : `Pause ${ariaLabel} slide`}
            >
              {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
              <span>{paused ? 'Play' : 'Pause'}</span>
            </button>
          </div>
        </div>
        {beforeTrack}
      </div>

      <div
        ref={viewportRef}
        className={`marquee-viewport ${paused ? 'is-paused' : ''}`}
        data-direction={direction}
        aria-label={ariaLabel}
      >
        <div ref={trackRef} className="marquee-track">
          {Array.from({ length: copies }).map((_, copyIdx) =>
            items.map((item, idx) => {
              const node = renderItem(item, copyIdx > 0);
              if (copyIdx === 0) {
                return isValidElement(node) ? cloneElement(node, { key: `orig-${idx}` }) : node;
              }
              return isValidElement(node)
                ? cloneElement(node, {
                    key: `clone-${copyIdx}-${idx}`,
                    'data-clone': 'true',
                    'aria-hidden': 'true',
                  })
                : node;
            })
          )}
        </div>
      </div>
    </>
  );
}
