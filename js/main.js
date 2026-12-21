/**
 * Flowraa Website Client Logic
 * Automatically fetches the latest APK release from the Flowraa_App GitHub
 * repository (falling back to releases.json when offline or before a release
 * is published), showing only the latest APK download details.
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initAstryxPalette();
  initMiniPreviewSegments();
  initNavigation();
  initFooterAndRoadmap();
  loadLatestRelease();
  initSuggestionForm();
  initFaqAccordion();
});

const FALLBACK_LATEST_RELEASE = {
  line: 'native',
  version: '1.0.0',
  buildNumber: 4,
  releaseDate: '2026-12-22',
  apkFileName: 'Flowraa-v1.0.0.apk',
  fileSizeMb: 15.4,
  sha256: '1ab5cc437fa01e2bbeb4bb018975e8302b12894b826b768152b30527b4352fee',
  downloadUrl: 'https://github.com/Itzjay169/Flowraa_App/releases/latest',
  githubReleaseUrl: 'https://github.com/Itzjay169/Flowraa_App/releases/latest',
};

let latestRelease = null;

/**
 * Theme Management (Dark / Light mode)
 */
function initTheme() {
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const storedTheme = localStorage.getItem('flowra_theme');
  const systemPrefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = storedTheme || (systemPrefersDark ? 'dark' : 'light');

  setTheme(initialTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
      setTheme(nextTheme);
    });
  }
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('flowra_theme', theme);
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  if (themeToggleBtn) {
    themeToggleBtn.innerHTML = theme === 'dark' ? '☀️' : '🌙';
    themeToggleBtn.setAttribute('title', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
    themeToggleBtn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
  }
}

/**
 * Astryx Multi-Theme Preset Switcher
 */
const ASTRYX_PRESETS = ['indigo', 'neutral', 'matcha', 'stone', 'butter'];

function initAstryxPalette() {
  const stored = localStorage.getItem('flowra_astryx_preset');
  const initialPreset = ASTRYX_PRESETS.includes(stored) ? stored : 'indigo';
  setAstryxPreset(initialPreset);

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
  localStorage.setItem('flowra_astryx_preset', preset);

  document.querySelectorAll('[data-preset-btn]').forEach((btn) => {
    const isActive = btn.getAttribute('data-preset-btn') === preset;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });
}

/**
 * Interactive Showcase Mini Segmented Controls
 */
function initMiniPreviewSegments() {
  document.querySelectorAll('.ax-mini-segments').forEach((group) => {
    const segs = group.querySelectorAll('.ax-mini-seg');
    segs.forEach((seg) => {
      seg.addEventListener('click', () => {
        segs.forEach((s) => {
          s.classList.remove('active');
          s.style.background = 'transparent';
        });
        seg.classList.add('active');
        seg.style.background = '';
      });
    });
  });
}

/**
 * Mobile Navigation
 */
function initNavigation() {
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');

  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      mobileMenuBtn.textContent = navLinks.classList.contains('open') ? '✕' : '☰';
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        mobileMenuBtn.textContent = '☰';
      });
    });
  }
}

/**
 * Load ONLY the latest APK release details.
 * 1) Try GitHub Releases API (live from Itzjay169/Flowraa_App)
 * 2) Fall back to releases.json (single latest entry)
 * 3) Fall back to embedded FALLBACK_LATEST_RELEASE (e.g. file:// preview)
 */
async function loadLatestRelease() {
  let release = await fetchLatestFromGitHub();

  if (!release) {
    release = await fetchLatestFromJson();
  }

  if (!release) {
    release = { ...FALLBACK_LATEST_RELEASE };
  }

  latestRelease = release;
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

    const data = await res.json();
    const assets = Array.isArray(data.assets) ? data.assets : [];
    const apkAsset = assets.find((a) => typeof a.name === 'string' && a.name.toLowerCase().endsWith('.apk'));
    if (!apkAsset || !apkAsset.browser_download_url) return null;

    const rawTag = String(data.tag_name || '').trim();
    const version = rawTag.replace(/^v/i, '') || FALLBACK_LATEST_RELEASE.version;
    const releaseDate = typeof data.published_at === 'string' ? data.published_at.slice(0, 10) : '';
    const sizeMb = typeof apkAsset.size === 'number' && apkAsset.size > 0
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
  } catch (err) {
    console.warn('GitHub Releases API unavailable, falling back to releases.json:', err);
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
      githubReleaseUrl: sanitizeUrl(entry.githubReleaseUrl) || FlowraaConfig.app.latestReleasePageUrl,
    };
  } catch (err) {
    console.warn('Could not fetch releases.json, using embedded latest release fallback:', err);
    return null;
  }
}

function extractSha256(assetDigest, releaseBody) {
  if (typeof assetDigest === 'string') {
    const cleaned = assetDigest.replace(/^sha256:/i, '').trim();
    const valid = sanitizeSha256(cleaned);
    if (valid) return valid;
  }
  if (typeof releaseBody === 'string') {
    const labeledMatch = releaseBody.match(/sha-?256[^\da-f]{0,20}([a-f0-9]{64})/i);
    if (labeledMatch && labeledMatch[1]) {
      return labeledMatch[1].toLowerCase();
    }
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
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return '';
}

function isDirectApkUrl(url) {
  return typeof url === 'string' && /\.apk(\?.*)?$/i.test(url);
}

/**
 * Update Hero Section with latest APK details
 */
function updateHeroSection(latest) {
  const heroDownloadBtn = document.getElementById('heroDownloadBtn');
  const heroVersionLabel = document.getElementById('heroVersionLabel');
  const heroSizeLabel = document.getElementById('heroSizeLabel');
  const heroDateLabel = document.getElementById('heroDateLabel');

  if (heroDownloadBtn) {
    const href = sanitizeUrl(latest.downloadUrl) || FlowraaConfig.app.latestReleasePageUrl;
    heroDownloadBtn.href = href;
    if (isDirectApkUrl(href)) {
      heroDownloadBtn.setAttribute('download', latest.apkFileName || '');
      heroDownloadBtn.removeAttribute('target');
    } else {
      heroDownloadBtn.removeAttribute('download');
      heroDownloadBtn.setAttribute('target', '_blank');
      heroDownloadBtn.setAttribute('rel', 'noopener noreferrer');
    }
  }

  if (heroVersionLabel) {
    heroVersionLabel.textContent = `Download v${latest.version} (APK)`;
  }

  if (heroSizeLabel) {
    heroSizeLabel.textContent = latest.fileSizeMb ? `${latest.fileSizeMb} MB` : 'Android 8.0+';
  }

  if (heroDateLabel) {
    heroDateLabel.textContent = latest.releaseDate
      ? `Released ${latest.releaseDate} • Android 8.0+`
      : 'Latest Release • Android 8.0+';
  }

  const footerVersionSpan = document.getElementById('footerCurrentVersion');
  if (footerVersionSpan) {
    footerVersionSpan.textContent = `v${latest.version}`;
  }
}

/**
 * Keep SHA-256 verification commands aligned with latest APK filename
 */
function updateChecksumSnippets(latest) {
  const safeFile = String(latest.apkFileName || `Flowraa-v${latest.version}.apk`).replace(/[^a-zA-Z0-9._-]/g, '');
  const winCmd = document.getElementById('shaCmdWindows');
  const unixCmd = document.getElementById('shaCmdUnix');

  if (winCmd) winCmd.textContent = `Get-FileHash -Algorithm SHA256 .\\${safeFile}`;
  if (unixCmd) unixCmd.textContent = `sha256sum ${safeFile}`;
}

/**
 * Render ONLY the single latest APK download card (no older versions, no changelog)
 */
function renderLatestApk(rel) {
  const container = document.getElementById('latestApkContainer');
  if (!container) return;

  const downloadUrl = sanitizeUrl(rel.downloadUrl) || FlowraaConfig.app.latestReleasePageUrl;
  const releasePageUrl = sanitizeUrl(rel.githubReleaseUrl) || FlowraaConfig.app.latestReleasePageUrl;
  const apkName = rel.apkFileName || `Flowraa-v${rel.version}.apk`;
  const directApk = isDirectApkUrl(downloadUrl);
  const sha = sanitizeSha256(rel.sha256);
  const shortSha = sha ? `${sha.substring(0, 16)}...` : '';
  const buildBadge = rel.buildNumber
    ? `<span class="badge badge-build">Build ${escapeHtml(rel.buildNumber)}</span>`
    : '';
  const dateHtml = rel.releaseDate
    ? `<span class="version-date">📅 ${escapeHtml(rel.releaseDate)}</span>`
    : '';
  const sizeHtml = rel.fileSizeMb
    ? `<div class="spec-item"><span>Size:</span><strong>${escapeHtml(rel.fileSizeMb)} MB</strong></div>`
    : '';
  const linkAttrs = directApk
    ? `download="${escapeHtml(apkName)}"`
    : 'target="_blank" rel="noopener noreferrer"';

  container.innerHTML = `
    <article class="version-card is-latest" id="latest-apk">
      <div class="version-header">
        <div class="version-title-area">
          <span class="version-number">v${escapeHtml(rel.version)}</span>
          <span class="badge badge-latest">Latest</span>
          ${buildBadge}
          ${dateHtml}
        </div>
        <a href="${escapeHtml(downloadUrl)}" class="btn btn-primary" style="padding: 12px 24px; font-size: 0.95rem;" ${linkAttrs}>
          <span>⬇ Download APK</span>
        </a>
      </div>

      <div class="version-meta-row" style="margin-bottom: 0;">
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
        ${sha ? `
          <button type="button" class="sha256-copy-btn" id="latestShaCopyBtn" title="Click to copy full SHA-256 checksum">
            <span>SHA-256: <code>${escapeHtml(shortSha)}</code></span>
            <span>📋 Copy</span>
          </button>
        ` : ''}
      </div>
    </article>
  `;

  if (sha) {
    const copyBtn = document.getElementById('latestShaCopyBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        window.copyToClipboard(sha, 'SHA-256 Checksum copied!');
      });
    }
  }
}

/**
 * Populate Version Dropdown in Suggestion Form (latest version only + not installed)
 */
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

/**
 * Suggestion & Feature Request Form
 */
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

    // Anti-spam honeypot check
    const honeypot = document.getElementById('hp_website_url')?.value;
    if (honeypot && honeypot.trim().length > 0) {
      showElement(alertSuccess);
      alertSuccess.textContent = 'Thank you! Your suggestion was received.';
      form.reset();
      return;
    }

    // Cooldown check
    const lastSubmitted = localStorage.getItem('flowra_suggestion_timestamp');
    const cooldown = FlowraaConfig.forms.cooldownSeconds || 60;
    if (lastSubmitted) {
      const elapsed = Math.floor((Date.now() - parseInt(lastSubmitted, 10)) / 1000);
      if (elapsed < cooldown) {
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
      messageInput.focus();
      return;
    }

    if (message.length > 1000) {
      showElement(alertError);
      alertError.textContent = 'Message exceeds the 1000-character limit.';
      messageInput.focus();
      return;
    }

    setupFallbacks(name, email, type, version, message);

    submitBtn.disabled = true;
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span>Sending... ⏳</span>';

    const targetEmail = FlowraaConfig.forms?.targetEmail || FlowraaConfig.developer?.email || 'magicianbusiness30@gmail.com';
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${targetEmail}`, {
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
      } catch (jsonErr) {
        result = { message: 'Unexpected response from server' };
      }

      if (result.message && result.message.toLowerCase().includes('activat')) {
        showElement(alertSuccess);
        alertSuccess.innerHTML = `
          <strong>📬 One-Time Activation Required for ${escapeHtml(targetEmail)}!</strong><br>
          <div style="margin-top: 8px; font-size: 0.9em; line-height: 1.5;">
            FormSubmit has sent an email with an <strong>'Activate Form'</strong> link to <strong>${escapeHtml(targetEmail)}</strong>.<br>
            👉 <strong>Please open your inbox (or Spam folder) and click that link once.</strong><br>
            Once activated, all future suggestions from this form will arrive directly in your inbox!
          </div>
        `;
        showElement(fallbackActions);
        return;
      }

      if (response.ok && (result.success === 'true' || result.success === true || result.message?.toLowerCase().includes('success'))) {
        showElement(alertSuccess);
        alertSuccess.textContent = `Thank you! Your suggestion was sent successfully to ${targetEmail}. We appreciate your feedback!`;
        localStorage.setItem('flowra_suggestion_timestamp', Date.now().toString());
        form.reset();
        if (charCounter) charCounter.textContent = '0 / 1000';
      } else {
        throw new Error(result.message || 'Submission failed');
      }
    } catch (err) {
      clearTimeout(timeoutId);
      const isTimeout = err.name === 'AbortError';
      const reasonMsg = isTimeout
        ? 'The delivery service took too long to respond.'
        : (err.message && !err.message.includes('object') ? err.message : 'Network error or service unavailable.');
      console.warn('Form submission service error:', err);
      showElement(alertError);
      alertError.innerHTML = `
        <strong>Could not send automatically.</strong><br>
        <div style="font-size:0.9em; margin: 6px 0;">
          <em>${escapeHtml(reasonMsg)}</em><br>
          You can send your suggestion directly to <strong>${escapeHtml(targetEmail)}</strong> using Gmail or your email app below:
        </div>
      `;
      showElement(fallbackActions);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
  });

  function setupFallbacks(name, email, type, version, message) {
    const targetEmail = FlowraaConfig.forms?.targetEmail || FlowraaConfig.developer?.email || 'magicianbusiness30@gmail.com';
    const subject = `[Flowraa ${type}] Suggestion from ${name} (v${version})`;
    const body = `Name: ${name}\nEmail: ${email}\nVersion: ${version}\nType: ${type}\n\nMessage:\n${message}`;

    if (gmailFallbackBtn) {
      gmailFallbackBtn.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(targetEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }

    if (emailFallbackBtn) {
      emailFallbackBtn.href = `mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }

    if (githubFallbackBtn) {
      const title = encodeURIComponent(`[${type}] ${message.substring(0, 45)}...`);
      const ghBody = encodeURIComponent(
        `### Suggestion Details\n- **Type**: ${type}\n- **Version**: ${version}\n- **Submitted by**: ${name}\n\n### Description\n${message}`
      );
      githubFallbackBtn.href = `${FlowraaConfig.developer.githubIssuesUrl}?title=${title}&body=${ghBody}`;
    }
  }
}

/**
 * FAQ Accordion
 */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    if (question && answer) {
      question.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');
        faqItems.forEach((other) => {
          if (other !== item) {
            other.classList.remove('is-open');
            const otherAnswer = other.querySelector('.faq-answer');
            if (otherAnswer) otherAnswer.style.maxHeight = null;
          }
        });

        if (isOpen) {
          item.classList.remove('is-open');
          answer.style.maxHeight = null;
        } else {
          item.classList.add('is-open');
          answer.style.maxHeight = `${answer.scrollHeight + 20}px`;
        }
      });
    }
  });
}

/**
 * Populate Footer, Social Links & Roadmap
 */
function initFooterAndRoadmap() {
  const yearSpan = document.getElementById('currentYear');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  const devNameEl = document.getElementById('footerDevName');
  const devBioEl = document.getElementById('footerDevBio');
  const devLocationEl = document.getElementById('footerDevLocation');

  if (devNameEl) devNameEl.textContent = FlowraaConfig.developer.name;
  if (devBioEl) devBioEl.textContent = FlowraaConfig.developer.bio;
  if (devLocationEl) devLocationEl.textContent = FlowraaConfig.developer.location ? `📍 Based in ${FlowraaConfig.developer.location}` : '';

  const instagramLink = document.getElementById('footerInstagramLink');
  const githubProfileLink = document.getElementById('footerGithubProfileLink');
  const githubRepoLink = document.getElementById('footerGithubRepoLink');
  const githubIssuesLink = document.getElementById('footerGithubIssuesLink');
  const emailLink = document.getElementById('footerEmailLink');
  const emailText = document.getElementById('footerEmailText');
  const donationUpiText = document.getElementById('footerDonationUpi');
  const upiCopyBtn = document.getElementById('footerUpiCopyBtn');

  if (instagramLink) instagramLink.href = FlowraaConfig.developer.instagramUrl;
  if (githubProfileLink) githubProfileLink.href = FlowraaConfig.developer.githubProfileUrl;
  if (githubRepoLink) githubRepoLink.href = FlowraaConfig.developer.githubRepoUrl;
  if (githubIssuesLink) githubIssuesLink.href = `${FlowraaConfig.developer.githubRepoUrl}/issues`;
  if (emailLink) emailLink.href = `mailto:${FlowraaConfig.developer.email}`;
  if (emailText) emailText.textContent = FlowraaConfig.developer.email;
  if (donationUpiText) donationUpiText.textContent = FlowraaConfig.donation.upiId;
  if (upiCopyBtn) {
    upiCopyBtn.addEventListener('click', () => {
      window.copyToClipboard(FlowraaConfig.donation.upiId, 'UPI ID copied to clipboard!');
    });
  }

  const roadmapContainer = document.getElementById('roadmapList');
  if (roadmapContainer && Array.isArray(FlowraaConfig.roadmap)) {
    roadmapContainer.innerHTML = FlowraaConfig.roadmap.map((item) => {
      const statusClass = `status-${(item.status || 'planned').toLowerCase().replace(/\s+/g, '-')}`;
      return `
        <div class="roadmap-item">
          <div class="roadmap-item-top">
            <span class="roadmap-item-title">${escapeHtml(item.title)}</span>
            <span class="roadmap-status-badge ${statusClass}">${escapeHtml(item.status)}</span>
          </div>
          <p class="roadmap-item-desc">${escapeHtml(item.description)}</p>
        </div>
      `;
    }).join('');
  }

  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/**
 * Copy to Clipboard with Toast Notification
 */
window.copyToClipboard = function (text, successMsg = 'Copied to clipboard!') {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(successMsg);
    }).catch(() => {
      fallbackCopyText(text, successMsg);
    });
  } else {
    fallbackCopyText(text, successMsg);
  }
};

function fallbackCopyText(text, successMsg) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.left = '-999999px';
  textArea.style.top = '-999999px';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    document.execCommand('copy');
    showToast(successMsg);
  } catch (err) {
    alert(`Could not copy automatically. Text: ${text}`);
  }
  document.body.removeChild(textArea);
}

function showToast(message) {
  let toast = document.getElementById('siteToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'siteToast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}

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
