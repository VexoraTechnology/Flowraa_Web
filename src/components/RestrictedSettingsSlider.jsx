import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ShieldCheck, ZoomIn } from 'lucide-react';
import { SpotlightCard } from './reactbits/SpotlightCard.jsx';

export const RESTRICTED_SLIDES = [
  {
    num: 1,
    src: './assets/restricted-step-1.jpg',
    webp: './assets/restricted-step-1.webp',
    shortTitle: 'Tap "App info"',
    title: 'Long-press Flowraa & tap "App info"',
    desc: 'Press and hold the Flowraa icon on your home screen, then tap App info (the i icon) from the popup menu — shown by arrow 1.',
    alt: 'Step 1: Long-press the Flowraa app icon on the home screen and tap App info (highlighted by red box and arrow 1).',
    note: 'You can also reach this via Settings > Apps > Flowraa.',
  },
  {
    num: 2,
    src: './assets/restricted-step-2.jpg',
    webp: './assets/restricted-step-2.webp',
    shortTitle: 'Tap Three Dots (⋮)',
    title: 'Tap the Three Dots menu (⋮)',
    desc: 'On Flowraa’s App info page, tap the three vertical dots (⋮) in the top-right corner — shown by arrow 2.',
    alt: 'Step 2: On the Flowraa App info screen, tap the three vertical dots menu in the top-right corner (highlighted by red circle and arrow 2).',
    note: 'On some Xiaomi/POCO devices, look at the bottom of App info instead.',
  },
  {
    num: 3,
    src: './assets/restricted-step-3.jpg',
    webp: './assets/restricted-step-3.webp',
    shortTitle: 'Allow restricted settings',
    title: 'Select "Allow restricted settings"',
    desc: 'From the dropdown menu, tap Allow restricted settings — shown by arrow 3. Confirm with your PIN, pattern, or fingerprint if asked.',
    alt: 'Step 3: Select Allow restricted settings from the dropdown menu (highlighted by red box and arrow 3).',
    note: 'Once allowed, return to Flowraa and enable Study Lock or other features.',
  },
];

export const RestrictedSettingsSlider = memo(function RestrictedSettingsSlider({ onOpenLightbox }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const dragRef = useRef({
    active: false,
    startX: 0,
    startTime: 0,
    lastDx: 0,
    moved: false,
    width: 1,
    rafId: 0,
  });
  const total = RESTRICTED_SLIDES.length;

  useEffect(() => {
    return () => {
      if (dragRef.current.rafId) cancelAnimationFrame(dragRef.current.rafId);
    };
  }, []);

  const goTo = useCallback(
    (index) => {
      const next = ((index % total) + total) % total;
      if (trackRef.current) {
        trackRef.current.classList.remove('is-dragging');
        trackRef.current.style.transform = `translate3d(-${next * 100}%, 0, 0)`;
      }
      setActiveIndex(next);
    },
    [total]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(activeIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goTo(activeIndex + 1);
      }
    },
    [activeIndex, goTo]
  );

  const handlePointerDown = (e) => {
    if (e.button > 0 || e.target.closest('.slider-arrow-btn')) return;
    const width = viewportRef.current?.clientWidth || 1;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startTime: performance.now(),
      lastDx: 0,
      moved: false,
      width,
      rafId: 0,
    };
    trackRef.current?.classList.add('is-dragging');
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handlePointerMove = (e) => {
    const dr = dragRef.current;
    if (!dr.active) return;
    const dx = e.clientX - dr.startX;
    dr.lastDx = dx;
    if (Math.abs(dx) > 8) dr.moved = true;
    if (dr.rafId) return;
    dr.rafId = requestAnimationFrame(() => {
      dr.rafId = 0;
      const track = trackRef.current;
      if (!track || !dr.active) return;
      const atFirstPullRight = activeIndex === 0 && dr.lastDx > 0;
      const atLastPullLeft = activeIndex === total - 1 && dr.lastDx < 0;
      const dampedDx = atFirstPullRight || atLastPullLeft ? dr.lastDx * 0.28 : dr.lastDx;
      const pct = -activeIndex * 100 + (dampedDx / dr.width) * 100;
      track.style.transform = `translate3d(${pct.toFixed(2)}%, 0, 0)`;
    });
  };

  const finishDrag = (e) => {
    const dr = dragRef.current;
    if (!dr.active) return;
    dr.active = false;
    if (dr.rafId) {
      cancelAnimationFrame(dr.rafId);
      dr.rafId = 0;
    }
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }
    trackRef.current?.classList.remove('is-dragging');

    const elapsed = Math.max(performance.now() - dr.startTime, 1);
    const velocity = dr.lastDx / elapsed; // px/ms
    const threshold = Math.min(54, dr.width * 0.16);
    const shouldNext = dr.lastDx <= -threshold || (velocity <= -0.32 && dr.lastDx < -18);
    const shouldPrev = dr.lastDx >= threshold || (velocity >= 0.32 && dr.lastDx > 18);

    if (shouldNext && activeIndex < total - 1) {
      goTo(activeIndex + 1);
    } else if (shouldPrev && activeIndex > 0) {
      goTo(activeIndex - 1);
    } else {
      goTo(activeIndex);
    }
  };

  const handleImageClick = () => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    onOpenLightbox(activeIndex);
  };

  const currentSlide = RESTRICTED_SLIDES[activeIndex];

  return (
    <SpotlightCard as="article" borderGlow className="restricted-guide-card" id="restricted-settings">
      <div className="restricted-guide-head">
        <div className="restricted-head-icon">
          <ShieldCheck size={22} strokeWidth={1.9} aria-hidden="true" />
        </div>
        <div>
          <h3 className="restricted-guide-title">
            How to Enable Restricted Settings (Android 13–16)
          </h3>
          <p className="restricted-guide-subtitle">
            For extra Flowraa features (like <strong>Study Lock&apos;s Usage Access</strong> and{' '}
            <strong>Display over other apps</strong>), Android requires turning on{' '}
            <strong>Allow restricted settings</strong> once after installing the APK. Slide through the 3 images
            or click any step below.
          </p>
        </div>
      </div>

      <div className="restricted-guide-grid">
        {/* Sideways Image Slider */}
        <div
          className="restricted-slider-col"
          role="region"
          aria-roledescription="carousel"
          aria-label="Restricted settings 3-step visual guide"
          tabIndex={0}
          onKeyDown={handleKeyDown}
        >
          <div
            className="restricted-slider-stage"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
          >
            <button
              type="button"
              className="slider-arrow-btn slider-arrow-prev"
              onClick={() => goTo(activeIndex - 1)}
              aria-label="Previous step image"
            >
              <ChevronLeft size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>

            <div ref={viewportRef} className="restricted-slider-viewport">
              <div
                ref={trackRef}
                className="restricted-slider-track"
                style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
              >
                {RESTRICTED_SLIDES.map((slide, idx) => (
                  <div
                    key={slide.num}
                    className={`restricted-slide ${idx === activeIndex ? 'is-active' : ''}`}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`Step ${slide.num} of ${total}: ${slide.shortTitle}`}
                    aria-hidden={idx !== activeIndex}
                  >
                    <button
                      type="button"
                      className="restricted-phone-frame"
                      onClick={handleImageClick}
                      tabIndex={idx === activeIndex ? 0 : -1}
                      aria-label={`Open full-size image for step ${slide.num}: ${slide.title}`}
                    >
                      <picture className="restricted-slide-picture">
                        <source srcSet={slide.webp} type="image/webp" />
                        <img
                          src={slide.src}
                          alt={slide.alt}
                          width={716}
                          height={1599}
                          className="restricted-slide-img"
                          draggable={false}
                          loading={idx === 0 ? 'eager' : 'lazy'}
                          decoding="async"
                        />
                      </picture>
                    </button>
                    <div className="restricted-slide-caption">
                      <span className="restricted-slide-badge">
                        Step {slide.num} of {total}
                      </span>
                      <strong className="restricted-slide-title">{slide.shortTitle}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="slider-arrow-btn slider-arrow-next"
              onClick={() => goTo(activeIndex + 1)}
              aria-label="Next step image"
            >
              <ChevronRight size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>

          <div className="restricted-slider-controls">
            <div className="restricted-dots" role="tablist" aria-label="Choose guide image step">
              {RESTRICTED_SLIDES.map((slide, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={slide.num}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`Show step ${slide.num}: ${slide.shortTitle}`}
                    className={`restricted-dot ${isSelected ? 'is-active' : ''}`}
                    onClick={() => goTo(idx)}
                  />
                );
              })}
            </div>

            <button
              type="button"
              className="restricted-zoom-btn"
              onClick={() => onOpenLightbox(activeIndex)}
            >
              <ZoomIn size={14} strokeWidth={2} aria-hidden="true" />
              <span>View step {currentSlide.num} full size</span>
            </button>
          </div>

          <p className="restricted-swipe-hint">
            Swipe sideways, use arrows, or click a step to switch images.
          </p>
        </div>

        {/* Synchronized Text Steps for Every Image */}
        <div className="restricted-steps-col">
          <div className="restricted-steps-header">
            <h4 className="restricted-steps-heading">Step-by-step Instructions</h4>
            <span className="restricted-steps-count tabular-nums">
              {activeIndex + 1} / {total}
            </span>
          </div>

          <ol className="restricted-steps-list">
            {RESTRICTED_SLIDES.map((step, idx) => {
              const isActive = idx === activeIndex;
              return (
                <li key={step.num}>
                  <button
                    type="button"
                    className={`restricted-step-item restricted-step-btn ${isActive ? 'is-active' : ''}`}
                    aria-current={isActive ? 'step' : undefined}
                    onClick={() => goTo(idx)}
                  >
                    <span className="restricted-step-num" aria-hidden="true">
                      {step.num}
                    </span>
                    <div className="restricted-step-body">
                      <div className="restricted-step-title-row">
                        <strong>{step.title}</strong>
                        {isActive && <span className="restricted-viewing-pill">Showing</span>}
                      </div>
                      <p>{step.desc}</p>
                      <span className="restricted-step-note">{step.note}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="restricted-tip">
            <strong>Don&apos;t see &ldquo;Allow restricted settings&rdquo; yet?</strong> Open Flowraa and tap{' '}
            <strong>Usage Access</strong> or <strong>Display over other apps</strong> once so Android shows{' '}
            <em>&ldquo;App was denied access&rdquo;</em>, then repeat steps 1–3 above. Return to Flowraa and turn
            on your settings.
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
});
