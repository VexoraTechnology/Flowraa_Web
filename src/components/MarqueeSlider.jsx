import { cloneElement, isValidElement, memo, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

/**
 * Zero-dependency, GPU-composited horizontal marquee slider.
 * - Direct translate3d DOM updates (no React re-renders during motion).
 * - Pauses automatically off-screen (IntersectionObserver) and in hidden tabs.
 * - Real-time pointer/touch dragging with velocity momentum and smooth eased step buttons.
 * - Proper ResizeObserver cleanup and reduced-motion scroll fallback.
 */
export const MarqueeSlider = memo(function MarqueeSlider({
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
    inView: true,
    tabVisible: true,
    reduced: false,
    dragging: false,
    hasDragged: false,
    dragStartX: 0,
    dragStartOffset: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    momentum: 0,
    stepStart: 0,
    stepFrom: 0,
    stepDelta: 0,
    stepDuration: 0,
    rafId: 0,
    lastTickTime: 0,
    ensureLoop: () => {},
  });

  const [copies, setCopies] = useState(2);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return undefined;

    const st = stateRef.current;
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    st.dir = direction === 'rtl' ? -1 : 1;
    st.reduced = Boolean(media?.matches);
    st.tabVisible = !document.hidden;

    const wrapOffset = (val) => {
      if (st.setWidth <= 1) return val;
      let next = val % st.setWidth;
      if (next > 0) next -= st.setWidth;
      return next;
    };

    const applyTransform = () => {
      if (st.setWidth <= 1) return;
      st.offset = wrapOffset(st.offset);
      track.style.transform = `translate3d(${st.offset.toFixed(2)}px, 0, 0)`;
    };

    const shouldRun = () => {
      if (st.reduced || !st.inView || !st.tabVisible) return false;
      if (st.dragging) return false;
      if (st.stepDuration > 0) return true;
      if (Math.abs(st.momentum) > 2) return true;
      return !st.pausedByUser && !st.pausedByHover;
    };

    const stopLoop = () => {
      if (st.rafId) {
        cancelAnimationFrame(st.rafId);
        st.rafId = 0;
      }
    };

    const tick = (now) => {
      st.rafId = 0;
      if (!shouldRun()) {
        st.lastTickTime = 0;
        return;
      }

      const dt = st.lastTickTime ? Math.min(now - st.lastTickTime, 50) / 1000 : 0.016;
      st.lastTickTime = now;

      if (st.stepDuration > 0) {
        const elapsed = now - st.stepStart;
        const progress = Math.min(1, elapsed / st.stepDuration);
        const eased = 1 - Math.pow(1 - progress, 3);
        st.offset = st.stepFrom + st.stepDelta * eased;
        if (progress >= 1) st.stepDuration = 0;
      } else if (Math.abs(st.momentum) > 2) {
        st.offset += st.momentum * dt;
        st.momentum *= Math.exp(-dt * 4.5);
        if (Math.abs(st.momentum) <= 2) st.momentum = 0;
      } else {
        st.offset += st.dir * speed * dt;
      }

      applyTransform();
      st.rafId = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (shouldRun() && !st.rafId) {
        st.lastTickTime = 0;
        st.rafId = requestAnimationFrame(tick);
      } else if (!shouldRun()) {
        stopLoop();
      }
    };
    st.ensureLoop = ensureLoop;

    const measure = () => {
      if (st.reduced) {
        track.style.transform = '';
        stopLoop();
        return;
      }
      const children = track.children;
      const count = Math.min(items.length, children.length);
      if (count === 0) return;

      const style = window.getComputedStyle(track);
      const gap = parseFloat(style.columnGap || style.gap) || 20;
      let singleWidth = gap * items.length;
      for (let i = 0; i < count; i++) {
        singleWidth += children[i].getBoundingClientRect().width;
      }
      st.setWidth = Math.max(1, singleWidth);

      const vpWidth = viewport.clientWidth || 1200;
      const needed = Math.max(2, Math.ceil(vpWidth / st.setWidth) + 1);
      setCopies((prev) => (needed !== prev ? needed : prev));

      if (st.offset === 0 && st.dir === 1) {
        st.offset = -st.setWidth;
      }
      applyTransform();
      ensureLoop();
    };

    let measureRaf = 0;
    const scheduleMeasure = () => {
      if (measureRaf) return;
      measureRaf = requestAnimationFrame(() => {
        measureRaf = 0;
        measure();
      });
    };

    measure();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleMeasure) : null;
    ro?.observe(viewport);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              st.inView = Boolean(entries[0]?.isIntersecting);
              ensureLoop();
            },
            { rootMargin: '180px 0px' }
          )
        : null;
    io?.observe(viewport);

    const onVisibility = () => {
      st.tabVisible = !document.hidden;
      ensureLoop();
    };

    const onMediaChange = (e) => {
      st.reduced = e.matches;
      scheduleMeasure();
    };

    const onEnter = () => {
      st.pausedByHover = true;
      ensureLoop();
    };
    const onLeave = () => {
      st.pausedByHover = false;
      ensureLoop();
    };
    const onFocusIn = () => {
      st.pausedByHover = true;
      ensureLoop();
    };
    const onFocusOut = () => {
      st.pausedByHover = false;
      ensureLoop();
    };

    const onPointerDown = (e) => {
      if (st.reduced || e.button > 0 || e.target.closest('button, a')) return;
      st.dragging = true;
      st.hasDragged = false;
      st.stepDuration = 0;
      st.momentum = 0;
      st.dragStartX = e.clientX;
      st.dragStartOffset = st.offset;
      st.lastX = e.clientX;
      st.lastTime = performance.now();
      st.velocity = 0;
      viewport.classList.add('is-dragging');
      stopLoop();
      try {
        viewport.setPointerCapture?.(e.pointerId);
      } catch {
        // ignore pointer capture error
      }
    };

    const onPointerMove = (e) => {
      if (!st.dragging) return;
      const now = performance.now();
      const dx = e.clientX - st.dragStartX;
      if (Math.abs(dx) > 6) st.hasDragged = true;
      const stepDt = Math.max(now - st.lastTime, 1);
      const instantVel = ((e.clientX - st.lastX) / stepDt) * 1000;
      st.velocity = st.velocity * 0.4 + instantVel * 0.6;
      st.lastX = e.clientX;
      st.lastTime = now;
      st.offset = st.dragStartOffset + dx;
      applyTransform();
    };

    const endDrag = (e) => {
      if (!st.dragging) return;
      st.dragging = false;
      viewport.classList.remove('is-dragging');
      try {
        viewport.releasePointerCapture?.(e.pointerId);
      } catch {
        // ignore
      }
      if (st.hasDragged) {
        st.momentum = Math.max(-900, Math.min(900, st.velocity));
      }
      ensureLoop();
    };

    const onClickCapture = (e) => {
      if (st.hasDragged) {
        e.preventDefault();
        e.stopPropagation();
        st.hasDragged = false;
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    media?.addEventListener?.('change', onMediaChange);
    viewport.addEventListener('pointerenter', onEnter, { passive: true });
    viewport.addEventListener('pointerleave', onLeave, { passive: true });
    viewport.addEventListener('focusin', onFocusIn);
    viewport.addEventListener('focusout', onFocusOut);
    viewport.addEventListener('pointerdown', onPointerDown);
    viewport.addEventListener('pointermove', onPointerMove, { passive: true });
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('click', onClickCapture, true);

    return () => {
      stopLoop();
      if (measureRaf) cancelAnimationFrame(measureRaf);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      media?.removeEventListener?.('change', onMediaChange);
      viewport.removeEventListener('pointerenter', onEnter);
      viewport.removeEventListener('pointerleave', onLeave);
      viewport.removeEventListener('focusin', onFocusIn);
      viewport.removeEventListener('focusout', onFocusOut);
      viewport.removeEventListener('pointerdown', onPointerDown);
      viewport.removeEventListener('pointermove', onPointerMove);
      viewport.removeEventListener('pointerup', endDrag);
      viewport.removeEventListener('pointercancel', endDrag);
      viewport.removeEventListener('click', onClickCapture, true);
    };
  }, [direction, items.length, speed]);

  const stepBy = useCallback((deltaPx) => {
    const st = stateRef.current;
    if (st.reduced || st.setWidth <= 1) return;
    st.momentum = 0;
    st.stepFrom = st.offset;
    st.stepDelta = deltaPx;
    st.stepStart = performance.now();
    st.stepDuration = 360;
    st.ensureLoop();
  }, []);

  const togglePause = useCallback(() => {
    setPaused((prev) => {
      const next = !prev;
      stateRef.current.pausedByUser = next;
      stateRef.current.ensureLoop();
      return next;
    });
  }, []);

  return (
    <>
      <div className="container">
        <div className="section-header-row">
          {header}
          <div className="slider-controls" role="group" aria-label={`${ariaLabel} controls`}>
            <button
              type="button"
              className="slider-ctrl-btn"
              onClick={() => stepBy(338)}
              aria-label={`Slide ${ariaLabel} right`}
            >
              <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="slider-ctrl-btn"
              onClick={() => stepBy(-338)}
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
});
