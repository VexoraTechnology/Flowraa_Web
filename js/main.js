/**
 * Flowraa Website Client Logic
 * - Live latest APK fetch from Itzjay169/Flowraa_App GitHub Releases API
 *   (fallback to single-entry releases.json — no older versions or changelog)
 * - GSAP 3.15.1 + ScrollTrigger animations & seamless L↔R marquee sliders
 * - React Bits-inspired SpotlightCard glow, BorderGlow & magnetic CTA
 * - Astryx 5-palette switcher, theme toggle, FAQ accordion, FormSubmit feedback
 */

(() => {
  'use strict';

  const FALLBACK_LATEST_RELEASE = {
    line: 'native',
    version: '1.0.0',
    buildNumber: 4,
    releaseDate: '2026-12-22',
    apkFileName: 'Flowraa-v1.0.0.apk',
    fileSizeMb: 15.4,
    sha256: '72508a2a05d2927bc3ce1816092d6d4a336d91db630c8f8a0bf2c82de1097007',
    downloadUrl: 'https://github.com/Itzjay169/Flowraa_App/releases/download/v1.0.0/Flowraa-v1.0.0.apk',
    githubReleaseUrl: 'https://github.com/Itzjay169/Flowraa_App/releases/tag/v1.0.0',
  };

  const ASTRYX_PRESETS = ['indigo', 'neutral', 'matcha', 'stone', 'butter'];
  const prefersReducedMotion = () =>
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const hasGsap = () => typeof window.gsap !== 'undefined';

  let toastTimer = null;

  document.addEventListener('DOMContentLoaded', () => {
    if (!hasGsap()) {
      document.documentElement.classList.add('no-gsap');
    }

    initTheme();
    initAstryxPalette();
    initNavigation();
    initMarqueeSliders();
    initMiniPreviewSegments();
    initSpotlightEffects();
    initMagneticButtons();
    initGsapMotion();
    initFooter();
    loadLatestRelease();
    initSuggestionForm();
    initFaqAccordion();
  });

  /* ------------------------------------------------------------------------
     Safe Storage Helpers
     ------------------------------------------------------------------------ */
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
      // Ignore storage errors in private/restricted browsers
    }
  }

  /* ------------------------------------------------------------------------
     Theme Management (Dark / Light)
     ------------------------------------------------------------------------ */
  function initTheme() {
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const storedTheme = readStorage('flowra_theme');
    const systemPrefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : (systemPrefersDark ? 'dark' : 'light'));

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        setTheme(current === 'dark' ? 'light' : 'dark');
      });
    }
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    writeStorage('flowra_theme', theme);
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      const next = theme === 'dark' ? 'light' : 'dark';
      btn.setAttribute('title', `Switch to ${next} mode`);
      btn.setAttribute('aria-label', `Switch to ${next} mode`);
      btn.innerHTML =
        theme === 'dark'
          ? '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
          : '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
  }

  /* ------------------------------------------------------------------------
     Astryx Multi-Theme Preset Switcher
     ------------------------------------------------------------------------ */
  function initAstryxPalette() {
    const stored = readStorage('flowra_astryx_preset');
    setAstryxPreset(ASTRYX_PRESETS.includes(stored) ? stored : 'indigo');

    document.querySelectorAll('[data-preset-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.getAttribute('data-preset-btn');
        if (ASTRYX_PRESETS.includes(preset)) {
          setAstryxPreset(preset);
        }
      });
    });
  }

  function setAstryxPreset(preset) {
    document.documentElement.setAttribute('data-astryx-preset', preset);
    writeStorage('flowra_astryx_preset', preset);

    document.querySelectorAll('[data-preset-btn]').forEach((btn) => {
      const isActive = btn.getAttribute('data-preset-btn') === preset;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation (accessible + Escape support)
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');
    if (!mobileMenuBtn || !navLinks) return;

    const menuIcon =
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    const closeIcon =
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

    const setOpen = (open) => {
      navLinks.classList.toggle('open', open);
      mobileMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobileMenuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      mobileMenuBtn.innerHTML = open ? closeIcon : menuIcon;
    };

    setOpen(false);

    mobileMenuBtn.addEventListener('click', () => {
      setOpen(!navLinks.classList.contains('open'));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        setOpen(false);
        mobileMenuBtn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Interactive Showcase Mini Segmented Controls (delegated so clones work)
     ------------------------------------------------------------------------ */
  function initMiniPreviewSegments() {
    document.addEventListener('click', (e) => {
      const seg = e.target.closest('.ax-mini-seg');
      if (!seg) return;
      const group = seg.closest('.ax-mini-segments');
      if (!group) return;
      group.querySelectorAll('.ax-mini-seg').forEach((s) => {
        const active = s === seg;
        s.classList.toggle('active', active);
        s.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     Seamless Horizontal Marquee Sliders (GSAP L↔R, drag, step, pause)
     ------------------------------------------------------------------------ */
  function initMarqueeSliders() {
    const viewports = Array.from(document.querySelectorAll('.marquee-viewport'));
    if (viewports.length === 0) return;

    const instancesByGroup = new Map();

    viewports.forEach((viewport) => {
      const track = viewport.querySelector('.marquee-track');
      if (!track) return;

      const group = viewport.getAttribute('data-slider-group') || 'default';
      const baseDirection = viewport.getAttribute('data-direction') === 'ltr' ? 1 : -1; // 1 = L->R, -1 = R->L
      const speed = Number(viewport.getAttribute('data-speed')) || 38; // px/sec

      // Clone original cards (hidden from AT & tab order); measure() adds extra sets for ultrawide viewports
      const originals = Array.from(track.children);
      const appendCloneSet = () => {
        originals.forEach((node) => {
          const clone = node.cloneNode(true);
          clone.setAttribute('data-clone', 'true');
          clone.setAttribute('aria-hidden', 'true');
          clone.querySelectorAll('a, button, input, select, textarea').forEach((el) => {
            el.setAttribute('tabindex', '-1');
          });
          track.appendChild(clone);
        });
      };
      appendCloneSet();

      const inst = {
        viewport,
        track,
        group,
        direction: baseDirection,
        speed,
        pausedByUser: false,
        pausedByHover: false,
        dragging: false,
        dragStartX: 0,
        dragStartOffset: 0,
        offset: 0,
        halfWidth: 0,
        copies: 2,
        measure() {
          const gap = parseFloat(window.getComputedStyle(track).columnGap || window.getComputedStyle(track).gap) || 20;
          const totalWidth = originals.reduce((sum, el) => sum + el.getBoundingClientRect().width, 0) + gap * originals.length;
          this.halfWidth = Math.max(1, totalWidth);
          const neededCopies = Math.max(2, Math.ceil((viewport.clientWidth || 1200) / this.halfWidth) + 1);
          while (this.copies < neededCopies) {
            appendCloneSet();
            this.copies += 1;
          }
          if (this.offset === 0 && this.direction === 1) {
            this.offset = -this.halfWidth;
          }
          this.wrapAndRender();
        },
        wrapAndRender(forceInline = false) {
          if (this.halfWidth <= 1) return;
          while (this.offset <= -this.halfWidth) this.offset += this.halfWidth;
          while (this.offset > 0) this.offset -= this.halfWidth;
          if (hasGsap()) {
            window.gsap.set(this.track, { x: this.offset });
          } else if (forceInline) {
            this.track.style.animation = 'none';
            this.track.style.transform = `translate3d(${this.offset}px, 0, 0)`;
          }
        },
        step(deltaPx) {
          this.offset += deltaPx;
          this.wrapAndRender(true);
        },
        toggleDirection() {
          this.direction *= -1;
          this.reversed = !this.reversed;
          if (!hasGsap()) {
            this.track.style.animationDirection = this.reversed ? 'reverse' : 'normal';
          }
        },
        setUserPaused(paused) {
          this.pausedByUser = paused;
          viewport.classList.toggle('is-paused', paused);
        },
      };

      // Hover & keyboard focus pause
      viewport.addEventListener('pointerenter', () => {
        inst.pausedByHover = true;
      });
      viewport.addEventListener('pointerleave', () => {
        inst.pausedByHover = false;
      });
      viewport.addEventListener('focusin', () => {
        inst.pausedByHover = true;
      });
      viewport.addEventListener('focusout', () => {
        inst.pausedByHover = false;
      });

      // Pointer drag/swipe
      viewport.addEventListener('pointerdown', (e) => {
        if (prefersReducedMotion()) return;
        if (e.target.closest('button, a')) return;
        inst.dragging = true;
        inst.dragStartX = e.clientX;
        inst.dragStartOffset = inst.offset;
        viewport.classList.add('is-dragging');
        if (viewport.setPointerCapture) {
          try {
            viewport.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }
      });

      viewport.addEventListener('pointermove', (e) => {
        if (!inst.dragging) return;
        inst.offset = inst.dragStartOffset + (e.clientX - inst.dragStartX);
        inst.wrapAndRender(true);
      });

      const endDrag = () => {
        if (!inst.dragging) return;
        inst.dragging = false;
        viewport.classList.remove('is-dragging');
      };
      viewport.addEventListener('pointerup', endDrag);
      viewport.addEventListener('pointercancel', endDrag);

      if (!instancesByGroup.has(group)) instancesByGroup.set(group, []);
      instancesByGroup.get(group).push(inst);
    });

    const measureAll = () => {
      if (prefersReducedMotion()) return;
      instancesByGroup.forEach((list) => list.forEach((inst) => inst.measure()));
    };

    measureAll();
    window.addEventListener('resize', measureAll, { passive: true });
    window.addEventListener('load', measureAll, { once: true });

    // Drive smooth 60fps loop with GSAP ticker when available & motion enabled
    if (hasGsap() && !prefersReducedMotion()) {
      window.gsap.ticker.add((_time, deltaMs) => {
        const dt = Math.min(deltaMs, 64) / 1000;
        instancesByGroup.forEach((list) => {
          list.forEach((inst) => {
            if (inst.pausedByUser || inst.pausedByHover || inst.dragging) return;
            inst.offset += inst.direction * inst.speed * dt;
            inst.wrapAndRender();
          });
        });
      });
    }

    // Bind group controls (prev, next, reverse direction, pause/play)
    document.querySelectorAll('[data-slider-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const group = btn.getAttribute('data-slider-target');
        const action = btn.getAttribute('data-slider-action');
        const list = instancesByGroup.get(group) || [];
        if (list.length === 0) return;

        if (action === 'prev') {
          list.forEach((inst) => inst.step(300));
        } else if (action === 'next') {
          list.forEach((inst) => inst.step(-300));
        } else if (action === 'reverse') {
          list.forEach((inst) => inst.toggleDirection());
          const flipped = btn.getAttribute('aria-pressed') !== 'true';
          btn.setAttribute('aria-pressed', flipped ? 'true' : 'false');
        } else if (action === 'toggle-pause') {
          const nextPaused = !list[0].pausedByUser;
          list.forEach((inst) => inst.setUserPaused(nextPaused));
          btn.setAttribute('aria-pressed', nextPaused ? 'true' : 'false');
          btn.setAttribute('aria-label', nextPaused ? 'Resume slide motion' : 'Pause slide motion');
          const label = btn.querySelector('.ctrl-label');
          if (label) label.textContent = nextPaused ? 'Play' : 'Pause';
          const icon = btn.querySelector('.icon');
          if (icon) {
            icon.innerHTML = nextPaused
              ? '<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/>'
              : '<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/>';
          }
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     React Bits-inspired SpotlightCard & BorderGlow (delegated pointer tracking)
     ------------------------------------------------------------------------ */
  function initSpotlightEffects() {
    if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;

    document.addEventListener(
      'pointermove',
      (e) => {
        const card = e.target.closest('.spotlight-card');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
        card.style.setProperty('--spot-opacity', '1');
      },
      { passive: true }
    );

    document.addEventListener(
      'pointerout',
      (e) => {
        const card = e.target.closest('.spotlight-card');
        if (!card) return;
        if (e.relatedTarget && card.contains(e.relatedTarget)) return;
        card.style.setProperty('--spot-opacity', '0');
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     React Bits-inspired Magnetic Primary CTA (GSAP quickTo, fine pointers)
     ------------------------------------------------------------------------ */
  function initMagneticButtons() {
    if (!hasGsap() || prefersReducedMotion()) return;
    if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;

    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      const moveX = window.gsap.quickTo(btn, 'x', { duration: 0.32, ease: 'power3.out' });
      const moveY = window.gsap.quickTo(btn, 'y', { duration: 0.32, ease: 'power3.out' });

      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        moveX(relX * 6);
        moveY(relY * 4);
      });

      btn.addEventListener('pointerleave', () => {
        moveX(0);
        moveY(0);
      });
    });
  }

  /* ------------------------------------------------------------------------
     GSAP Hero Entrance & ScrollTrigger Reveals (non-blocking if CDN fails)
     ------------------------------------------------------------------------ */
  function initGsapMotion() {
    if (!hasGsap() || prefersReducedMotion()) return;

    const gsap = window.gsap;
    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    gsap.from('.hero-reveal', {
      y: 18,
      opacity: 0,
      duration: 0.72,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.utils.toArray('.reveal-section').forEach((section) => {
        gsap.from(section, {
          y: 22,
          opacity: 0,
          duration: 0.65,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Load ONLY the Latest APK Details (GitHub API -> releases.json -> fallback)
     ------------------------------------------------------------------------ */
  async function loadLatestRelease() {
    let release = await fetchLatestFromGitHub();
    if (!release) release = await fetchLatestFromJson();
    if (!release) release = { ...FALLBACK_LATEST_RELEASE };

    updateHeroSection(release);
    updateChecksumSnippets(release);
    populateVersionSelect(release);
    renderLatestApk(release);
  }

  async function fetchLatestFromGitHub() {
    const apiUrl = FlowraaConfig.app.releasesApiUrl;
    if (!apiUrl) return null;

    try {
      const res = await fetch(apiUrl, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) return null;

      const raw = await res.json();
      const candidates = Array.isArray(raw)
        ? raw.filter((r) => r && !r.draft && !r.prerelease)
        : raw && typeof raw === 'object'
          ? [raw]
          : [];
      let data = null;
      let apkAsset = null;
      for (const rel of candidates) {
        const assets = Array.isArray(rel.assets) ? rel.assets : [];
        const match = assets.find(
          (a) => typeof a.name === 'string' && a.name.toLowerCase().endsWith('.apk') && a.browser_download_url
        );
        if (match) {
          data = rel;
          apkAsset = match;
          break;
        }
      }
      if (!data || !apkAsset) return null;

      const rawTag = String(data.tag_name || '').trim();
      const version = rawTag.replace(/^v/i, '') || FALLBACK_LATEST_RELEASE.version;
      const releaseDate = typeof data.published_at === 'string' ? data.published_at.slice(0, 10) : '';
      const sizeMb =
        typeof apkAsset.size === 'number' && apkAsset.size > 0
          ? Number((apkAsset.size / (1024 * 1024)).toFixed(1))
          : null;

      return {
        line: 'native',
        version,
        buildNumber: null,
        releaseDate,
        apkFileName: apkAsset.name,
        fileSizeMb: sizeMb,
        sha256: extractSha256(apkAsset.digest, data.body),
        downloadUrl: apkAsset.browser_download_url,
        githubReleaseUrl: data.html_url || FlowraaConfig.app.latestReleasePageUrl,
      };
    } catch {
      return null;
    }
  }

  async function fetchLatestFromJson() {
    const releasesUrl = FlowraaConfig.app.releasesJsonUrl || 'releases.json';
    try {
      const res = await fetch(releasesUrl);
      if (!res.ok) return null;
      const data = await res.json();
      const entry = Array.isArray(data) ? data[0] : data;
      if (!entry || typeof entry !== 'object') return null;

      return {
        line: entry.line || 'native',
        version: String(entry.version || FALLBACK_LATEST_RELEASE.version).replace(/^v/i, ''),
        buildNumber: entry.buildNumber || null,
        releaseDate: entry.releaseDate || '',
        apkFileName: entry.apkFileName || `Flowraa-v${entry.version || '1.0.0'}.apk`,
        fileSizeMb: entry.fileSizeMb || null,
        sha256: sanitizeSha256(entry.sha256),
        downloadUrl: sanitizeUrl(entry.downloadUrl) || FlowraaConfig.app.latestReleasePageUrl,
        githubReleaseUrl:
          sanitizeUrl(entry.githubReleaseUrl) || FlowraaConfig.app.latestReleasePageUrl,
      };
    } catch {
      return null;
    }
  }

  function extractSha256(assetDigest, releaseBody) {
    if (typeof assetDigest === 'string') {
      const valid = sanitizeSha256(assetDigest.replace(/^sha256:/i, ''));
      if (valid) return valid;
    }
    if (typeof releaseBody === 'string') {
      const match = releaseBody.match(/sha-?256[^\da-f]{0,20}([a-f0-9]{64})/i);
      if (match && match[1]) return match[1].toLowerCase();
    }
    return '';
  }

  function sanitizeSha256(value) {
    if (typeof value !== 'string') return '';
    const trimmed = value.trim().toLowerCase();
    return /^[a-f0-9]{64}$/.test(trimmed) ? trimmed : '';
  }

  function sanitizeUrl(url) {
    if (typeof url !== 'string') return '';
    const trimmed = url.trim();
    return trimmed.startsWith('https://') || trimmed.startsWith('http://') ? trimmed : '';
  }

  function isDirectApkUrl(url) {
    return typeof url === 'string' && /\.apk(\?.*)?$/i.test(url);
  }

  function updateHeroSection(latest) {
    const heroDownloadBtn = document.getElementById('heroDownloadBtn');
    const heroVersionLabel = document.getElementById('heroVersionLabel');
    const heroSizeLabel = document.getElementById('heroSizeLabel');
    const heroDateLabel = document.getElementById('heroDateLabel');
    const footerVersionSpan = document.getElementById('footerCurrentVersion');

    if (heroDownloadBtn) {
      const href = sanitizeUrl(latest.downloadUrl) || FlowraaConfig.app.latestReleasePageUrl;
      heroDownloadBtn.href = href;
      if (isDirectApkUrl(href)) {
        heroDownloadBtn.setAttribute('download', latest.apkFileName || '');
        heroDownloadBtn.removeAttribute('target');
        heroDownloadBtn.removeAttribute('rel');
      } else {
        heroDownloadBtn.removeAttribute('download');
        heroDownloadBtn.setAttribute('target', '_blank');
        heroDownloadBtn.setAttribute('rel', 'noopener noreferrer');
      }
    }

    if (heroVersionLabel) heroVersionLabel.textContent = `Download v${latest.version} (APK)`;
    if (heroSizeLabel) heroSizeLabel.textContent = latest.fileSizeMb ? `${latest.fileSizeMb} MB` : FlowraaConfig.app.minAndroidVersion;
    if (heroDateLabel) {
      heroDateLabel.textContent = latest.releaseDate
        ? `Released ${latest.releaseDate} · ${FlowraaConfig.app.minAndroidVersion}`
        : `Latest Release · ${FlowraaConfig.app.minAndroidVersion}`;
    }
    if (footerVersionSpan) footerVersionSpan.textContent = `v${latest.version}`;
  }

  function updateChecksumSnippets(latest) {
    const safeFile = String(latest.apkFileName || `Flowraa-v${latest.version}.apk`).replace(
      /[^a-zA-Z0-9._-]/g,
      ''
    );
    const winCmd = document.getElementById('shaCmdWindows');
    const unixCmd = document.getElementById('shaCmdUnix');
    if (winCmd) winCmd.textContent = `Get-FileHash -Algorithm SHA256 .\\${safeFile}`;
    if (unixCmd) unixCmd.textContent = `sha256sum ${safeFile}`;
  }

  function renderLatestApk(rel) {
    const container = document.getElementById('latestApkContainer');
    if (!container) return;

    const downloadUrl = sanitizeUrl(rel.downloadUrl) || FlowraaConfig.app.latestReleasePageUrl;
    const releasePageUrl =
      sanitizeUrl(rel.githubReleaseUrl) || FlowraaConfig.app.latestReleasePageUrl;
    const apkName = rel.apkFileName || `Flowraa-v${rel.version}.apk`;
    const directApk = isDirectApkUrl(downloadUrl);
    const sha = sanitizeSha256(rel.sha256);
    const shortSha = sha ? `${sha.substring(0, 16)}...` : '';
    const buildBadge = rel.buildNumber
      ? `<span class="badge badge-build">Build ${escapeHtml(rel.buildNumber)}</span>`
      : '';
    const dateHtml = rel.releaseDate
      ? `<span class="version-date"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>${escapeHtml(rel.releaseDate)}</span>`
      : '';
    const sizeHtml = rel.fileSizeMb
      ? `<div class="spec-item"><span>Size:</span><strong>${escapeHtml(rel.fileSizeMb)} MB</strong></div>`
      : '';
    const linkAttrs = directApk
      ? `download="${escapeHtml(apkName)}"`
      : 'target="_blank" rel="noopener noreferrer"';

    container.innerHTML = `
      <article class="download-card spotlight-card border-glow-card" id="latest-apk">
        <div class="download-card-header">
          <div class="download-title-area">
            <span class="version-number">v${escapeHtml(rel.version)}</span>
            <span class="badge badge-latest">Latest</span>
            ${buildBadge}
            ${dateHtml}
          </div>
          <a href="${escapeHtml(downloadUrl)}" class="btn btn-primary btn-shiny" ${linkAttrs}>
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span>Download APK</span>
          </a>
        </div>

        <div class="version-meta-row">
          <div class="version-specs">
            <div class="spec-item">
              <span>File:</span>
              <strong>${escapeHtml(apkName)}</strong>
            </div>
            ${sizeHtml}
            <div class="spec-item">
              <span>Source:</span>
              <a href="${escapeHtml(releasePageUrl)}" target="_blank" rel="noopener noreferrer">GitHub Releases</a>
            </div>
          </div>
          ${
            sha
              ? `<button type="button" class="copy-pill-btn" id="latestShaCopyBtn" title="Copy full SHA-256 checksum">
                  <span>SHA-256: <code>${escapeHtml(shortSha)}</code></span>
                  <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                  <span>Copy</span>
                </button>`
              : ''
          }
        </div>
      </article>
    `;

    if (sha) {
      const copyBtn = document.getElementById('latestShaCopyBtn');
      if (copyBtn) {
        copyBtn.addEventListener('click', () => copyToClipboard(sha, 'SHA-256 checksum copied!'));
      }
    }
  }

  function populateVersionSelect(latest) {
    const select = document.getElementById('suggestVersion');
    if (!select) return;

    select.innerHTML = '';

    const latestOpt = document.createElement('option');
    latestOpt.value = latest.version;
    latestOpt.textContent = latest.releaseDate
      ? `v${latest.version} (${latest.releaseDate})`
      : `v${latest.version} (Latest)`;
    select.appendChild(latestOpt);

    const notInstalledOpt = document.createElement('option');
    notInstalledOpt.value = 'Not installed yet';
    notInstalledOpt.textContent = 'Not installed yet / Exploring';
    select.appendChild(notInstalledOpt);
  }

  /* ------------------------------------------------------------------------
     Suggestion & Feature Request Form
     ------------------------------------------------------------------------ */
  function initSuggestionForm() {
    const form = document.getElementById('suggestionForm');
    const messageInput = document.getElementById('suggestMessage');
    const charCounter = document.getElementById('charCount');
    const submitBtn = document.getElementById('suggestSubmitBtn');
    const alertSuccess = document.getElementById('formAlertSuccess');
    const alertError = document.getElementById('formAlertError');
    const fallbackActions = document.getElementById('fallbackActions');
    const gmailFallbackBtn = document.getElementById('gmailFallbackBtn');
    const emailFallbackBtn = document.getElementById('emailFallbackBtn');
    const githubFallbackBtn = document.getElementById('githubFallbackBtn');
    if (!form) return;

    if (messageInput && charCounter) {
      messageInput.addEventListener('input', () => {
        const len = messageInput.value.length;
        charCounter.textContent = `${len} / 1000`;
        charCounter.style.color = len > 1000 ? 'var(--danger)' : 'var(--text-subtle)';
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      hideElement(alertSuccess);
      hideElement(alertError);
      hideElement(fallbackActions);

      const honeypot = document.getElementById('hp_website_url')?.value;
      if (honeypot && honeypot.trim().length > 0) {
        showElement(alertSuccess);
        alertSuccess.textContent = 'Thank you! Your suggestion was received.';
        form.reset();
        if (charCounter) charCounter.textContent = '0 / 1000';
        return;
      }

      const lastSubmitted = readStorage('flowra_suggestion_timestamp');
      const cooldown = FlowraaConfig.forms.cooldownSeconds || 60;
      if (lastSubmitted) {
        const elapsed = Math.floor((Date.now() - parseInt(lastSubmitted, 10)) / 1000);
        if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < cooldown) {
          showElement(alertError);
          alertError.textContent = `Please wait ${cooldown - elapsed} seconds before sending another suggestion.`;
          return;
        }
      }

      const name = document.getElementById('suggestName')?.value.trim() || 'Anonymous';
      const email = document.getElementById('suggestEmail')?.value.trim() || 'Not provided';
      const type = document.getElementById('suggestType')?.value || 'Feature request';
      const version = document.getElementById('suggestVersion')?.value || 'Unknown';
      const message = messageInput?.value.trim() || '';

      if (!message) {
        showElement(alertError);
        alertError.textContent = 'Please enter your suggestion or feedback message.';
        messageInput?.focus();
        return;
      }

      if (message.length > 1000) {
        showElement(alertError);
        alertError.textContent = 'Message exceeds the 1000-character limit.';
        messageInput?.focus();
        return;
      }

      setupFallbacks(name, email, type, version, message);

      submitBtn.disabled = true;
      const originalBtnHtml = submitBtn.innerHTML;
      submitBtn.textContent = 'Sending...';

      const targetEmail = FlowraaConfig.forms.targetEmail || FlowraaConfig.developer.email;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      try {
        const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            _subject: `[Flowraa ${type}] Suggestion from ${name} (v${version})`,
            name,
            email,
            type,
            version,
            message,
            _replyto: email !== 'Not provided' ? email : targetEmail,
            _captcha: 'false',
          }),
        });
        clearTimeout(timeoutId);

        let result = {};
        try {
          result = await response.json();
        } catch {
          result = { message: 'Unexpected response from server' };
        }

        if (typeof result.message === 'string' && result.message.toLowerCase().includes('activat')) {
          showElement(alertSuccess);
          alertSuccess.innerHTML = `<strong>One-time activation required for ${escapeHtml(targetEmail)}.</strong><br>Open the FormSubmit activation email in your inbox or spam folder and click the link once.`;
          showElement(fallbackActions);
          fallbackActions.style.display = 'flex';
          return;
        }

        const okMsg = typeof result.message === 'string' && result.message.toLowerCase().includes('success');
        if (response.ok && (result.success === 'true' || result.success === true || okMsg)) {
          showElement(alertSuccess);
          alertSuccess.textContent = `Thank you! Your suggestion was sent successfully to ${targetEmail}.`;
          writeStorage('flowra_suggestion_timestamp', String(Date.now()));
          form.reset();
          if (charCounter) {
            charCounter.textContent = '0 / 1000';
            charCounter.style.color = 'var(--text-subtle)';
          }
        } else {
          throw new Error(result.message || 'Submission failed');
        }
      } catch (err) {
        clearTimeout(timeoutId);
        const reasonMsg =
          err && err.name === 'AbortError'
            ? 'The delivery service took too long to respond.'
            : err && typeof err.message === 'string'
              ? err.message
              : 'Network error or service unavailable.';
        showElement(alertError);
        alertError.innerHTML = `<strong>Could not send automatically.</strong><br>${escapeHtml(reasonMsg)} Use one of the direct options below for <strong>${escapeHtml(targetEmail)}</strong>.`;
        if (fallbackActions) fallbackActions.style.display = 'flex';
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
    });

    function setupFallbacks(name, email, type, version, message) {
      const targetEmail = FlowraaConfig.forms.targetEmail || FlowraaConfig.developer.email;
      const subject = `[Flowraa ${type}] Suggestion from ${name} (v${version})`;
      const body = `Name: ${name}\nEmail: ${email}\nVersion: ${version}\nType: ${type}\n\nMessage:\n${message}`;

      if (gmailFallbackBtn) {
        gmailFallbackBtn.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(targetEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      }
      if (emailFallbackBtn) {
        emailFallbackBtn.href = `mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      }
      if (githubFallbackBtn) {
        const title = encodeURIComponent(`[${type}] ${message.substring(0, 48)}`);
        const ghBody = encodeURIComponent(
          `### Suggestion Details\n- **Type**: ${type}\n- **Version**: ${version}\n- **Submitted by**: ${name}\n\n### Description\n${message}`
        );
        githubFallbackBtn.href = `${FlowraaConfig.developer.githubIssuesUrl}?title=${title}&body=${ghBody}`;
      }
    }
  }

  /* ------------------------------------------------------------------------
     FAQ Accordion (accessible aria-expanded + resize height sync)
     ------------------------------------------------------------------------ */
  function initFaqAccordion() {
    const faqItems = Array.from(document.querySelectorAll('.faq-item'));

    faqItems.forEach((item) => {
      const question = item.querySelector('.faq-question');
      const answer = item.querySelector('.faq-answer');
      if (!question || !answer) return;

      question.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');

        faqItems.forEach((other) => {
          if (other !== item) {
            other.classList.remove('is-open');
            other.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
            const otherAnswer = other.querySelector('.faq-answer');
            if (otherAnswer) otherAnswer.style.maxHeight = null;
          }
        });

        item.classList.toggle('is-open', !isOpen);
        question.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
        answer.style.maxHeight = isOpen ? null : `${answer.scrollHeight + 16}px`;
      });
    });

    window.addEventListener(
      'resize',
      () => {
        faqItems.forEach((item) => {
          if (item.classList.contains('is-open')) {
            const answer = item.querySelector('.faq-answer');
            if (answer) answer.style.maxHeight = `${answer.scrollHeight + 16}px`;
          }
        });
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     Footer Bindings
     ------------------------------------------------------------------------ */
  function initFooter() {
    const yearSpan = document.getElementById('currentYear');
    if (yearSpan) yearSpan.textContent = String(new Date().getFullYear());

    const devNameEl = document.getElementById('footerDevName');
    const devBioEl = document.getElementById('footerDevBio');
    const devLocationEl = document.getElementById('footerDevLocation');

    if (devNameEl) devNameEl.textContent = FlowraaConfig.developer.name;
    if (devBioEl) devBioEl.textContent = FlowraaConfig.developer.bio;
    if (devLocationEl) devLocationEl.textContent = `Based in ${FlowraaConfig.developer.location}`;

    const instagramLink = document.getElementById('footerInstagramLink');
    const githubRepoLink = document.getElementById('footerGithubRepoLink');
    const githubIssuesLink = document.getElementById('footerGithubIssuesLink');
    const emailLink = document.getElementById('footerEmailLink');
    const emailText = document.getElementById('footerEmailText');
    const donationUpiText = document.getElementById('footerDonationUpi');
    const upiCopyBtn = document.getElementById('footerUpiCopyBtn');

    if (instagramLink) instagramLink.href = FlowraaConfig.developer.instagramUrl;
    if (githubRepoLink) githubRepoLink.href = FlowraaConfig.developer.githubRepoUrl;
    if (githubIssuesLink) githubIssuesLink.href = `${FlowraaConfig.developer.githubRepoUrl}/issues`;
    if (emailLink) emailLink.href = `mailto:${FlowraaConfig.developer.email}`;
    if (emailText) emailText.textContent = FlowraaConfig.developer.email;
    if (donationUpiText) donationUpiText.textContent = FlowraaConfig.donation.upiId;
    if (upiCopyBtn) {
      upiCopyBtn.addEventListener('click', () => {
        copyToClipboard(FlowraaConfig.donation.upiId, 'UPI ID copied to clipboard!');
      });
    }

    const backToTopBtn = document.getElementById('backToTopBtn');
    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Clipboard & Toast
     ------------------------------------------------------------------------ */
  function copyToClipboard(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(successMsg))
        .catch(() => fallbackCopyText(text, successMsg));
    } else {
      fallbackCopyText(text, successMsg);
    }
  }

  function fallbackCopyText(text, successMsg) {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.focus();
    area.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast('Copy failed — please select and copy manually.');
    }
    document.body.removeChild(area);
  }

  function showToast(message) {
    let toast = document.getElementById('siteToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'siteToast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      toastTimer = null;
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     DOM Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function showElement(el) {
    if (el) el.style.display = 'block';
  }

  function hideElement(el) {
    if (el) el.style.display = 'none';
  }
})();
