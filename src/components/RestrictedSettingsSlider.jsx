import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ShieldCheck, ZoomIn } from 'lucide-react';
import { SpotlightCard } from './reactbits/SpotlightCard.jsx';

export const RESTRICTED_SLIDES = [
  {
    num: 1,
    src: './assets/restricted-step-1.jpg',
    shortTitle: 'Tap "App info"',
    title: 'Long-press Flowraa & tap "App info"',
    desc: 'Press and hold the Flowraa icon on your home screen, then tap App info (the i icon) from the popup menu — shown by arrow 1.',
    alt: 'Step 1: Long-press the Flowraa app icon on the home screen and tap App info (highlighted by red box and arrow 1).',
    note: 'You can also reach this via Settings > Apps > Flowraa.',
  },
  {
    num: 2,
    src: './assets/restricted-step-2.jpg',
    shortTitle: 'Tap Three Dots (⋮)',
    title: 'Tap the Three Dots menu (⋮)',
    desc: 'On Flowraa’s App info page, tap the three vertical dots (⋮) in the top-right corner — shown by arrow 2.',
    alt: 'Step 2: On the Flowraa App info screen, tap the three vertical dots menu in the top-right corner (highlighted by red circle and arrow 2).',
    note: 'On some Xiaomi/POCO devices, look at the bottom of App info instead.',
  },
  {
    num: 3,
    src: './assets/restricted-step-3.jpg',
    shortTitle: 'Allow restricted settings',
    title: 'Select "Allow restricted settings"',
    desc: 'From the dropdown menu, tap Allow restricted settings — shown by arrow 3. Confirm with your PIN, pattern, or fingerprint if asked.',
    alt: 'Step 3: Select Allow restricted settings from the dropdown menu (highlighted by red box and arrow 3).',
    note: 'Once allowed, return to Flowraa and enable Study Lock or other features.',
  },
];

export function RestrictedSettingsSlider({ onOpenLightbox }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const swipeRef = useRef({ active: false, startX: 0, moved: false });
  const total = RESTRICTED_SLIDES.length;

  const goTo = (index) => {
    const next = ((index % total) + total) % total;
    setActiveIndex(next);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(activeIndex + 1);
    }
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('button')) return;
    swipeRef.current = { active: true, startX: e.clientX, moved: false };
  };

  const handlePointerMove = (e) => {
    if (!swipeRef.current.active) return;
    if (Math.abs(e.clientX - swipeRef.current.startX) > 10) {
      swipeRef.current.moved = true;
    }
  };

  const handlePointerUp = (e) => {
    if (!swipeRef.current.active) return;
    const dx = e.clientX - swipeRef.current.startX;
    swipeRef.current.active = false;
    if (dx <= -42) {
      goTo(activeIndex + 1);
    } else if (dx >= 42) {
      goTo(activeIndex - 1);
    }
  };

  const handleImageClick = () => {
    if (swipeRef.current.moved) {
      swipeRef.current.moved = false;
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
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <button
              type="button"
              className="slider-arrow-btn slider-arrow-prev"
              onClick={() => goTo(activeIndex - 1)}
              aria-label="Previous step image"
            >
              <ChevronLeft size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>

            <div className="restricted-slider-viewport">
              <div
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
                      <img
                        src={slide.src}
                        alt={slide.alt}
                        className="restricted-slide-img"
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                      />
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
}
