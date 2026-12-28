import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  BarChart3,
  BellRing,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  CreditCard,
  Database,
  Download,
  Instagram,
  Lock,
  Mail,
  Menu,
  Moon,
  Palette,
  Settings,
  ShieldCheck,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import { ASTRYX_PRESETS, FlowraaConfig } from './config.js';
import { isDirectApkUrl, useLatestRelease } from './hooks/useLatestRelease.js';
import { DotGrid } from './components/reactbits/DotGrid.jsx';
import { SpotlightCard } from './components/reactbits/SpotlightCard.jsx';
import { MagneticButton } from './components/reactbits/MagneticButton.jsx';
import { ShinyText } from './components/reactbits/ShinyText.jsx';
import { MarqueeSlider } from './components/MarqueeSlider.jsx';
import { FeedbackForm } from './components/FeedbackForm.jsx';
import { PrivacyPage, TermsPage } from './components/LegalPages.jsx';

gsap.registerPlugin(ScrollTrigger);

const CAPABILITIES = [
  {
    icon: CalendarDays,
    title: 'Study & Routine Timetable',
    desc: 'Interactive daily schedule and weekly timeline with subject filter chips, date jumps, priority tags, and overlap warnings.',
  },
  {
    icon: BellRing,
    title: 'Strong & Exact Alarms',
    desc: 'High-priority offline alarms that survive reboots and airplane mode, with Start Now, Snooze 10m, and Done actions.',
  },
  {
    icon: Timer,
    title: 'Focus & Pomodoro Timer',
    desc: 'Distraction-free 25m, 45m, 60m, and custom sessions linked to tasks for auto-completion and haptic rewards.',
  },
  {
    icon: CreditCard,
    title: 'Daily Expense & Budgeting',
    desc: 'Fast logging with categories, Cash/UPI/Card payment tags, and monthly budget alerts at 80% and 100% thresholds.',
  },
  {
    icon: BarChart3,
    title: 'Visual Reports & Analytics',
    desc: 'Weekly task completion bars, spending category donut charts, 30-day trend lines, and month-over-month insights.',
  },
  {
    icon: Lock,
    title: 'Study Lock Focus Shield',
    desc: 'Blocks the apps you choose with custom durations and a full-screen focus barrier, with setup guidance for Android 13+.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero Cloud · 100% Privacy',
    desc: 'No backend servers, no telemetry SDKs, no sign-in required. Everything lives locally in SQLite with CSV export.',
  },
  {
    icon: Palette,
    title: 'Astryx Multi-Theme Engine',
    desc: 'Five switchable light and dark palettes — Indigo, Neutral, Matcha, Stone, and Butter — with hairline bezel rims.',
  },
];

const ASTRYX_PREVIEWS = [
  {
    id: 'home',
    title: 'Home Dashboard',
    desc: 'Editorial greetings, study shield status dots, and prioritized upcoming tasks.',
    segments: null,
    renderContent: () => (
      <>
        <span className="ax-mini-badge"><span className="ax-mini-dot" /> OFFLINE · READY</span>
        <div className="ax-mini-banner">
          <ShieldCheck size={15} aria-hidden="true" />
          <span>Study Lock · Shield Ready</span>
        </div>
        <div className="ax-mini-card">
          <div className="ax-mini-kicker">Next Session</div>
          <div className="ax-mini-title">Data Structures · 45m</div>
          <div className="ax-mini-meta">16:30 – 17:15 · High Priority</div>
        </div>
      </>
    ),
  },
  {
    id: 'timetable',
    title: 'Timetable & Planner',
    desc: 'Segmented controls, horizontal week strips, and collision-safe task cards.',
    segments: ['Day', 'Week', 'All'],
    renderContent: (activeSeg, setSeg, isClone) => (
      <>
        <div className="ax-mini-segments" role="group" aria-label="Preview Timetable View">
          {['Day', 'Week', 'All'].map((label, idx) => (
            <button
              key={label}
              type="button"
              tabIndex={isClone ? -1 : 0}
              className={`ax-mini-seg ${activeSeg === idx ? 'active' : ''}`}
              aria-pressed={activeSeg === idx}
              onClick={() => setSeg(idx)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="ax-mini-card">
          <div className="ax-mini-row">
            <span className="ax-mini-title" style={{ margin: 0 }}>Physics Lab Prep</span>
            <span className="ax-mini-badge">DONE</span>
          </div>
          <div className="ax-mini-meta" style={{ marginTop: 4 }}>08:30 AM · Exact Alarm Set</div>
        </div>
        <div className="ax-mini-card" style={{ opacity: 0.86 }}>
          <div className="ax-mini-title" style={{ margin: 0 }}>DBMS Revision</div>
          <div className="ax-mini-meta" style={{ marginTop: 4 }}>05:00 PM · Study Lock Armed</div>
        </div>
      </>
    ),
  },
  {
    id: 'focus',
    title: 'Pomodoro Focus Mode',
    desc: 'Clean countdown dial with adaptive duration presets and haptic completion rewards.',
    segments: ['25m', '45m', '60m'],
    renderContent: (activeSeg, setSeg, isClone) => (
      <>
        <span className="ax-mini-badge"><span className="ax-mini-dot" /> FOCUSING</span>
        <div className="ax-mini-card" style={{ textAlign: 'center', width: '100%', padding: '18px 12px' }}>
          <div className="ax-mini-timer tabular-nums">
            {activeSeg === 0 ? '24:18' : activeSeg === 1 ? '44:52' : '59:41'}
          </div>
          <div className="ax-mini-meta" style={{ marginTop: 3 }}>Pomodoro Deep Work</div>
        </div>
        <div className="ax-mini-segments" style={{ width: '100%' }} role="group" aria-label="Preview Timer Durations">
          {['25m', '45m', '60m'].map((label, idx) => (
            <button
              key={label}
              type="button"
              tabIndex={isClone ? -1 : 0}
              className={`ax-mini-seg ${activeSeg === idx ? 'active' : ''}`}
              aria-pressed={activeSeg === idx}
              onClick={() => setSeg(idx)}
            >
              {label}
            </button>
          ))}
        </div>
      </>
    ),
  },
  {
    id: 'expenses',
    title: 'Expenses & Budgets',
    desc: 'Progress bars with 80% threshold markers and fast daily expense grouping.',
    segments: null,
    renderContent: () => (
      <>
        <div className="ax-mini-card">
          <div className="ax-mini-progress-wrap">
            <div className="ax-mini-progress-header">
              <span>Monthly Budget</span>
              <span style={{ color: 'var(--primary-text)' }} className="tabular-nums">74%</span>
            </div>
            <div className="ax-mini-progress-track">
              <div className="ax-mini-progress-fill" style={{ width: '74%' }} />
              <div className="ax-mini-progress-mark" title="80% Alert Threshold" />
            </div>
            <div className="ax-mini-meta tabular-nums">₹3,700 / ₹5,000 · 80% warning tick</div>
          </div>
        </div>
        <div className="ax-mini-card ax-mini-row">
          <div>
            <div className="ax-mini-title" style={{ margin: 0 }}>Campus Lunch</div>
            <div className="ax-mini-meta">Food · UPI</div>
          </div>
          <strong className="tabular-nums" style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-main)' }}>₹140</strong>
        </div>
      </>
    ),
  },
];

const FAQS = [
  {
    id: 'offline',
    q: 'Is Flowraa really 100% offline?',
    a: 'Yes. Flowraa has zero backend servers, zero telemetry SDKs, and zero cloud sync. Every task, routine, expense, and setting lives in a local SQLite database on your device. Optional update checks only query public GitHub Releases.',
  },
  {
    id: 'alarms',
    q: 'Why does Flowraa need Exact Alarm & Notification permissions?',
    a: (
      <>
        Android 13+ requires explicit <code>POST_NOTIFICATIONS</code> and <code>SCHEDULE_EXACT_ALARM</code>{' '}
        permissions so scheduled reminders trigger on the exact minute instead of being delayed.{' '}
        <code>RECEIVE_BOOT_COMPLETED</code> restores your alarms after phone restarts.
      </>
    ),
  },
  {
    id: 'safe',
    q: 'Is the APK safe to install?',
    a: (
      <>
        Yes. Release APKs are built in public via GitHub Actions from the{' '}
        <a href={FlowraaConfig.developer.githubRepoUrl} target="_blank" rel="noopener noreferrer">
          Flowraa_App repository
        </a>
        . Verify integrity anytime using the published SHA-256 checksum.
      </>
    ),
  },
  {
    id: 'restricted',
    q: 'Why does Android 13–16 show "App was denied access" for Study Lock?',
    a: (
      <>
        Android enforces Restricted Settings on every APK installed from a browser or file manager — no app can skip
        it. To unlock Study Lock blocking on Android 13–16: (1) tap <strong>Usage Access</strong> or{' '}
        <strong>Display Over Other Apps</strong> once so Android shows <em>&ldquo;App was denied access&rdquo;</em>,
        (2) open <em>Settings &gt; Apps &gt; Flowraa &gt; 3-dot menu (⋮) &gt; Allow restricted settings</em> (on
        Xiaomi/POCO, scroll to the bottom) and confirm with your PIN/fingerprint, then (3) return and turn on both{' '}
        <strong>Usage Access</strong> and <strong>Display Over Other Apps</strong>. Flowraa does not use an
        Accessibility service.
      </>
    ),
  },
  {
    id: 'update',
    q: 'How do I update when a new release comes out?',
    a: (
      <>
        Flowraa automatically checks GitHub Releases on launch and notifies you whenever a newer version is published,
        letting you download and install it directly in place while keeping all local data intact (package ID{' '}
        <code>{FlowraaConfig.app.packageId}</code>). You can also grab the latest APK on this page anytime.
      </>
    ),
  },
  {
    id: 'feedback',
    q: 'Can I suggest a feature or report a bug?',
    a: (
      <>
        Use the <a href="#suggest">feedback form</a> above, email{' '}
        <a href={`mailto:${FlowraaConfig.developer.email}`}>{FlowraaConfig.developer.email}</a>, or open an issue on{' '}
        <a href={`${FlowraaConfig.developer.githubRepoUrl}/issues`} target="_blank" rel="noopener noreferrer">
          GitHub Issues
        </a>.
      </>
    ),
  },
];

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

function AstryxPreviewCard({ preview, isClone }) {
  const [activeSeg, setActiveSeg] = useState(0);
  return (
    <SpotlightCard as="article" className="showcase-item">
      <div className="mockup-frame" style={preview.id === 'focus' ? { alignItems: 'center' } : undefined}>
        {preview.renderContent(activeSeg, setActiveSeg, isClone)}
      </div>
      <h3>{preview.title}</h3>
      <p>{preview.desc}</p>
    </SpotlightCard>
  );
}

export function App() {
  const release = useLatestRelease();
  const rootRef = useRef(null);
  const toastTimerRef = useRef(null);

  const [theme, setTheme] = useState(() => {
    const stored = readStorage('flowra_theme');
    if (stored === 'light' || stored === 'dark') return stored;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [preset, setPreset] = useState(() => {
    const stored = readStorage('flowra_astryx_preset');
    return ASTRYX_PRESETS.some((p) => p.id === stored) ? stored : 'indigo';
  });

  const [route, setRoute] = useState(() => {
    const hash = window.location.hash;
    if (hash === '#/privacy') return 'privacy';
    if (hash === '#/terms') return 'terms';
    return 'home';
  });

  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    writeStorage('flowra_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-astryx-preset', preset);
    writeStorage('flowra_astryx_preset', preset);
  }, [preset]);

  useEffect(() => {
    const onHashChange = () => {
      const h = window.location.hash;
      if (h === '#/privacy') setRoute('privacy');
      else if (h === '#/terms') setRoute('terms');
      else setRoute('home');
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && menuOpen) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  useLayoutEffect(() => {
    if (route !== 'home') return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray('.reveal-section').forEach((section) => {
        gsap.from(section, {
          y: 22,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: section,
            start: 'top 92%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, [route]);

  const showToast = (msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 2600);
  };

  const copyText = (text, label) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        () => showToast(label),
        () => showToast('Copy failed — please copy manually.')
      );
    } else {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        showToast(label);
      } catch {
        showToast('Copy failed — please copy manually.');
      }
      document.body.removeChild(area);
    }
  };

  const navigateHome = (sectionHash = '') => {
    setMenuOpen(false);
    if (route !== 'home') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      setRoute('home');
      setTimeout(() => {
        if (sectionHash) document.querySelector(sectionHash)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else if (sectionHash) {
      document.querySelector(sectionHash)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openLegal = (target) => {
    setMenuOpen(false);
    window.location.hash = target === 'privacy' ? '#/privacy' : '#/terms';
  };

  const directApk = isDirectApkUrl(release.downloadUrl);
  const safeFile = String(release.apkFileName || `Flowraa-v${release.version}.apk`).replace(/[^a-zA-Z0-9._-]/g, '');
  const shortSha = release.sha256 ? `${release.sha256.slice(0, 16)}...` : '';
  const downloadProps = directApk
    ? { href: release.downloadUrl, download: release.apkFileName }
    : { href: release.downloadUrl, target: '_blank', rel: 'noopener noreferrer' };

  return (
    <div ref={rootRef} className="app-shell">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <header className="site-header" id="top">
        <div className="container nav-wrap">
          <a
            href="#top"
            className="brand-link"
            aria-label="Flowraa Home"
            onClick={(e) => {
              e.preventDefault();
              navigateHome('');
            }}
          >
            <img src="./assets/icon.png" alt="Flowraa Logo" className="brand-logo" />
            <span>Flowraa</span>
            <span className="brand-badge">Android</span>
          </a>

          <nav aria-label="Primary">
            <ul className={`nav-links ${menuOpen ? 'open' : ''}`} id="navLinks">
              {[
                ['#features', 'Capabilities'],
                ['#screenshots', 'Design'],
                ['#download', 'Download'],
                ['#install', 'Install'],
                ['#suggest', 'Feedback'],
                ['#faq', 'FAQ'],
              ].map(([href, label]) => (
                <li key={href}>
                  <a
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateHome(href);
                    }}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={18} strokeWidth={1.8} /> : <Moon size={18} strokeWidth={1.8} />}
            </button>
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="navLinks"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={18} strokeWidth={1.9} /> : <Menu size={18} strokeWidth={1.9} />}
            </button>
          </div>
        </div>
      </header>

      {route === 'privacy' ? (
        <PrivacyPage onBack={() => navigateHome('')} />
      ) : route === 'terms' ? (
        <TermsPage onBack={() => navigateHome('')} />
      ) : (
        <main id="main">
          {/* HERO */}
          <section className="hero-section">
            <DotGrid />
            <div className="container hero-inner">
              <div className="hero-status-pill hero-reveal">
                <span className="status-dot" aria-hidden="true" />
                <ShinyText>Offline-first · Zero ads · Native Kotlin</ShinyText>
              </div>

              <h1 className="hero-title hero-reveal">
                Plan routines and track every rupee without the cloud.
              </h1>

              <p className="hero-subtitle hero-reveal">
                Flowraa combines exact alarm reminders, a Pomodoro focus timer, Study Lock distraction blocking,
                and daily expense tracking in one private Android app.
              </p>

              <div className="hero-cta-group hero-reveal">
                <MagneticButton
                  as="a"
                  className="btn btn-primary btn-hero-download btn-shiny"
                  {...downloadProps}
                >
                  <span className="btn-main-label">
                    <Download size={18} strokeWidth={2} aria-hidden="true" />
                    <strong>Download v{release.version} (APK)</strong>
                  </span>
                  <span className="btn-sub-label tabular-nums">
                    {release.fileSizeMb ? `${release.fileSizeMb} MB` : FlowraaConfig.app.minAndroidVersion} ·{' '}
                    {release.releaseDate
                      ? `Released ${release.releaseDate} · ${FlowraaConfig.app.minAndroidVersion}`
                      : `Latest Release · ${FlowraaConfig.app.minAndroidVersion}`}
                  </span>
                </MagneticButton>
                <a
                  href="#install"
                  className="btn btn-outline"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateHome('#install');
                  }}
                >
                  <Clock size={17} strokeWidth={1.8} aria-hidden="true" />
                  <span>Install guide</span>
                </a>
              </div>

              <div className="hero-specs-row hero-reveal">
                <span><Lock size={15} strokeWidth={1.8} aria-hidden="true" /> No account required</span>
                <span><BellRing size={15} strokeWidth={1.8} aria-hidden="true" /> Exact alarm reminders</span>
                <span><Database size={15} strokeWidth={1.8} aria-hidden="true" /> Local SQLite storage</span>
                <span><ShieldCheck size={15} strokeWidth={1.8} aria-hidden="true" /> SHA-256 verified</span>
              </div>
            </div>
          </section>

          {/* KEY CAPABILITIES — Single Left → Right slide ONLY */}
          <section className="section reveal-section" id="features">
            <MarqueeSlider
              items={CAPABILITIES}
              direction="ltr"
              speed={36}
              ariaLabel="Key Capabilities"
              header={
                <div className="section-header">
                  <h2 className="section-title">Key Capabilities</h2>
                  <p className="section-subtitle">
                    Built for focused routines and clean personal finance — hover or drag any card to inspect.
                  </p>
                </div>
              }
              renderItem={(cap) => {
                const IconComp = cap.icon;
                return (
                  <SpotlightCard as="article" className="feature-card">
                    <div className="feature-icon-wrap">
                      <IconComp size={22} strokeWidth={1.8} aria-hidden="true" />
                    </div>
                    <h3 className="feature-title">{cap.title}</h3>
                    <p className="feature-desc">{cap.desc}</p>
                  </SpotlightCard>
                );
              }}
            />
          </section>

          {/* ASTRYX DESIGN SYSTEM — 5 Palettes + Left → Right slide */}
          <section className="section reveal-section" id="screenshots">
            <MarqueeSlider
              items={ASTRYX_PREVIEWS}
              direction="ltr"
              speed={34}
              ariaLabel="Astryx design previews"
              header={
                <div className="section-header">
                  <h2 className="section-title">Astryx Design System</h2>
                  <p className="section-subtitle">
                    Switch any palette below to restyle the live interface previews across crisp hairlines and dark elevation rims.
                  </p>
                </div>
              }
              beforeTrack={
                <div className="astryx-palette-bar" role="group" aria-label="Preview Astryx App Theme Palette">
                  {ASTRYX_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`astryx-preset-btn ${preset === p.id ? 'active' : ''}`}
                      aria-pressed={preset === p.id}
                      onClick={() => setPreset(p.id)}
                    >
                      <span className="swatch-dot" style={{ background: p.swatch }} />
                      <span>{p.label}</span>
                    </button>
                  ))}
                </div>
              }
              renderItem={(preview, isClone) => <AstryxPreviewCard preview={preview} isClone={isClone} />}
            />
          </section>

          {/* DOWNLOAD LATEST APK ONLY */}
          <section className="section reveal-section" id="download">
            <div className="container">
              <div className="section-header">
                <h2 className="section-title">Download Flowraa APK</h2>
                <p className="section-subtitle">Synced with the latest Android release from GitHub Releases.</p>
              </div>

              <div className="download-shell">
                <SpotlightCard as="article" borderGlow className="download-card" id="latest-apk">
                  <div className="download-card-header">
                    <div className="download-title-area">
                      <span className="version-number tabular-nums">v{release.version}</span>
                      <span className="badge badge-latest">Latest</span>
                      {release.buildNumber && <span className="badge badge-build">Build {release.buildNumber}</span>}
                      {release.releaseDate && (
                        <span className="version-date tabular-nums">
                          <Calendar size={15} strokeWidth={1.8} aria-hidden="true" />
                          {release.releaseDate}
                        </span>
                      )}
                    </div>
                    <a className="btn btn-primary btn-shiny" {...downloadProps}>
                      <Download size={18} strokeWidth={2} aria-hidden="true" />
                      <span>Download APK</span>
                    </a>
                  </div>
                  <p style={{ margin: '10px 0 0', fontSize: '0.84rem', color: 'var(--text-subtle)' }}>
                    Direct download via GitHub Releases — if your browser doesn&apos;t start automatically,{' '}
                    <a href={release.githubReleaseUrl} target="_blank" rel="noopener noreferrer">
                      open the release page
                    </a>
                    .
                  </p>

                  <div className="version-meta-row">
                    <div className="version-specs">
                      <div className="spec-item">
                        <span>File:</span>
                        <strong>{release.apkFileName}</strong>
                      </div>
                      {release.fileSizeMb && (
                        <div className="spec-item">
                          <span>Size:</span>
                          <strong className="tabular-nums">{release.fileSizeMb} MB</strong>
                        </div>
                      )}
                      <div className="spec-item">
                        <span>Source:</span>
                        <a href={release.githubReleaseUrl} target="_blank" rel="noopener noreferrer">
                          GitHub Releases
                        </a>
                      </div>
                    </div>
                    {release.sha256 && (
                      <button
                        type="button"
                        className="copy-pill-btn"
                        title="Copy full SHA-256 checksum"
                        onClick={() => copyText(release.sha256, 'SHA-256 checksum copied!')}
                      >
                        <span>SHA-256: <code>{shortSha}</code></span>
                        <Copy size={14} strokeWidth={1.8} aria-hidden="true" />
                        <span>Copy</span>
                      </button>
                    )}
                  </div>
                </SpotlightCard>
              </div>
            </div>
          </section>

          {/* INSTALL GUIDE */}
          <section className="section reveal-section" id="install">
            <div className="container">
              <div className="section-header">
                <h2 className="section-title">How to Install Flowraa</h2>
                <p className="section-subtitle">Install directly on any device running Android 8.0 or newer in three steps.</p>
              </div>

              <div className="install-steps">
                {[
                  {
                    num: '01',
                    Icon: Download,
                    title: 'Download the APK',
                    text: 'Download the latest release APK above using your browser. Android saves it directly to your Downloads folder.',
                  },
                  {
                    num: '02',
                    Icon: Settings,
                    title: 'Allow Unknown Apps',
                    text: 'When prompted, open Settings and toggle Allow from this source for your browser so Android permits the install.',
                  },
                  {
                    num: '03',
                    Icon: CheckCircle2,
                    title: 'Install & Launch',
                    text: 'Tap Install, open Flowraa, and grant notification and exact alarm permissions when asked for reliable reminders.',
                  },
                ].map(({ num, Icon, title, text }) => (
                  <SpotlightCard as="article" key={num} className="step-card">
                    <div className="step-top">
                      <div className="step-icon-wrap">
                        <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                      </div>
                      <span className="step-number">{num}</span>
                    </div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </SpotlightCard>
                ))}
              </div>

              <div className="integrity-box" style={{ marginBottom: 16 }}>
                <h3 className="integrity-title">
                  <ShieldCheck size={19} strokeWidth={1.8} aria-hidden="true" />
                  <span>Seeing &ldquo;App was denied access&rdquo; for Study Lock?</span>
                </h3>
                <p className="integrity-desc">
                  Android 13–16 locks <strong>Usage Access</strong> and <strong>Display over other apps</strong> on
                  sideloaded APKs until unlocked once: tap either permission toggle once to trigger the prompt, open{' '}
                  <em>Settings &gt; Apps &gt; Flowraa &gt; 3-dot menu (⋮) &gt; Allow restricted settings</em>, confirm
                  with your PIN/fingerprint, then turn both permissions on.
                </p>
              </div>

              <div className="integrity-box">
                <h3 className="integrity-title">
                  <Lock size={19} strokeWidth={1.8} aria-hidden="true" />
                  <span>Verify SHA-256 Checksum</span>
                </h3>
                <p className="integrity-desc">
                  Confirm your downloaded APK matches the official hash shown in the download card above.
                </p>
                <p className="integrity-label">Windows (PowerShell)</p>
                <div className="code-snippet">Get-FileHash -Algorithm SHA256 .\{safeFile}</div>
                <p className="integrity-label">macOS / Linux</p>
                <div className="code-snippet">sha256sum {safeFile}</div>
              </div>
            </div>
          </section>

          {/* FEEDBACK */}
          <section className="section reveal-section" id="suggest">
            <div className="container">
              <div className="section-header">
                <h2 className="section-title">Send Feedback</h2>
                <p className="section-subtitle">
                  Share a feature idea, improvement, or bug report directly with the developer.
                </p>
              </div>
              <FeedbackForm latestRelease={release} />
            </div>
          </section>

          {/* FAQ */}
          <section className="section reveal-section" id="faq">
            <div className="container">
              <div className="section-header">
                <h2 className="section-title">Frequently Asked Questions</h2>
                <p className="section-subtitle">
                  Quick answers on privacy, permissions, Study Lock, and automatic updates.
                </p>
              </div>

              <div className="faq-list">
                {FAQS.map((item) => {
                  const isOpen = openFaq === item.id;
                  return (
                    <div key={item.id} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                      <button
                        type="button"
                        className="faq-question"
                        aria-expanded={isOpen}
                        aria-controls={`faq-${item.id}`}
                        onClick={() => setOpenFaq((prev) => (prev === item.id ? null : item.id))}
                      >
                        <span>{item.q}</span>
                        <ChevronDown className="faq-icon" size={18} strokeWidth={2} aria-hidden="true" />
                      </button>
                      <div className="faq-answer" id={`faq-${item.id}`}>
                        <div className="faq-answer-inner">{item.a}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* FOOTER */}
      <footer className="site-footer" id="contact">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-col">
              <div className="footer-brand">
                <img src="./assets/icon.png" alt="Flowraa Logo" />
                <span>Flowraa</span>
              </div>
              <p>Offline-first planner and expense tracker built for privacy and focus.</p>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-subtle)' }}>
                Latest Release:{' '}
                <strong style={{ color: 'var(--text-main)' }} className="tabular-nums">
                  v{release.version}
                </strong>
              </p>
            </div>

            <div className="footer-col">
              <div className="footer-company-head">
                <img src="./assets/vexora_logo.png" alt="Vexora Technology Logo" className="footer-company-logo" />
                <div>
                  <h4 style={{ margin: 0, fontSize: '1rem' }}>{FlowraaConfig.developer.name}</h4>
                  <span className="footer-company-tagline">{FlowraaConfig.developer.tagline}</span>
                </div>
              </div>
              <p style={{ fontWeight: 700, color: 'var(--text-main)', marginBottom: 4 }}>
                {FlowraaConfig.developer.name}
              </p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-subtle)', marginBottom: 8 }}>
                {FlowraaConfig.developer.bio}
              </p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-subtle)' }}>
                Based in {FlowraaConfig.developer.location}
              </p>
            </div>

            <div className="footer-col">
              <h4>Connect &amp; Support</h4>
              <div className="social-links-list">
                <a
                  href={FlowraaConfig.developer.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link-item"
                >
                  <Instagram size={17} strokeWidth={1.8} aria-hidden="true" />
                  <span>Instagram (@jay_dev._._)</span>
                </a>
                <a href={`mailto:${FlowraaConfig.developer.email}`} className="social-link-item">
                  <Mail size={17} strokeWidth={1.8} aria-hidden="true" />
                  <span>{FlowraaConfig.developer.email}</span>
                </a>
                <div className="footer-upi-block">
                  <span className="footer-upi-label">Support via UPI:</span>
                  <button
                    type="button"
                    className="copy-pill-btn"
                    style={{ width: '100%', justifyContent: 'space-between' }}
                    onClick={() => copyText(FlowraaConfig.donation.upiId, 'UPI ID copied to clipboard!')}
                  >
                    <span>{FlowraaConfig.donation.upiId}</span>
                    <Copy size={14} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            <div className="footer-col">
              <h4>Quick Links</h4>
              <ul className="footer-links">
                <li>
                  <a href="#download" onClick={(e) => { e.preventDefault(); navigateHome('#download'); }}>
                    Download Latest APK
                  </a>
                </li>
                <li>
                  <a href="#install" onClick={(e) => { e.preventDefault(); navigateHome('#install'); }}>
                    Install Guide
                  </a>
                </li>
                <li>
                  <a href="#suggest" onClick={(e) => { e.preventDefault(); navigateHome('#suggest'); }}>
                    Send Feedback
                  </a>
                </li>
                <li>
                  <a href={FlowraaConfig.developer.githubRepoUrl} target="_blank" rel="noopener noreferrer">
                    GitHub Repository
                  </a>
                </li>
                <li>
                  <a href={`${FlowraaConfig.developer.githubRepoUrl}/issues`} target="_blank" rel="noopener noreferrer">
                    Report a Bug
                  </a>
                </li>
                <li>
                  <a href="#/privacy" onClick={(e) => { e.preventDefault(); openLegal('privacy'); }}>
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#/terms" onClick={(e) => { e.preventDefault(); openLegal('terms'); }}>
                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom-bar">
            <div>&copy; {new Date().getFullYear()} {FlowraaConfig.developer.name}. All rights reserved.</div>
            <div>Built natively in Kotlin</div>
            <button
              type="button"
              className="back-to-top-btn"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <ChevronUp size={14} strokeWidth={2} aria-hidden="true" />
              <span>Back to Top</span>
            </button>
          </div>
        </div>
      </footer>

      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  );
}
