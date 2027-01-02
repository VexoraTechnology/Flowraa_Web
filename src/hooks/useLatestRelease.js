import { useEffect, useState } from 'react';
import { FALLBACK_LATEST_RELEASE, FlowraaConfig } from '../config.js';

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

function extractSha256(assetDigest, releaseBody) {
  if (typeof assetDigest === 'string') {
    const valid = sanitizeSha256(assetDigest.replace(/^sha256:/i, ''));
    if (valid) return valid;
  }
  if (typeof releaseBody === 'string') {
    const match = releaseBody.match(/sha-?256[^\da-f]{0,20}([a-f0-9]{64})/i);
    if (match?.[1]) return match[1].toLowerCase();
  }
  return '';
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onParentAbort = () => controller.abort();
  options?.parentSignal?.addEventListener('abort', onParentAbort, { once: true });
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    options?.parentSignal?.removeEventListener('abort', onParentAbort);
  }
}

async function fetchFromGitHub(parentSignal) {
  try {
    const res = await fetchWithTimeout(
      FlowraaConfig.app.releasesApiUrl,
      { headers: { Accept: 'application/vnd.github+json' }, parentSignal },
      5000
    );
    if (!res.ok) return null;

    const raw = await res.json();
    const candidates = Array.isArray(raw)
      ? raw.filter((r) => r && !r.draft && !r.prerelease)
      : raw && typeof raw === 'object'
        ? [raw]
        : [];

    for (const rel of candidates) {
      const assets = Array.isArray(rel.assets) ? rel.assets : [];
      const apk = assets.find(
        (a) => typeof a.name === 'string' && a.name.toLowerCase().endsWith('.apk') && a.browser_download_url
      );
      if (!apk) continue;

      const rawTag = String(rel.tag_name || '').trim();
      const version = rawTag.replace(/^v/i, '') || FALLBACK_LATEST_RELEASE.version;
      const releaseDate = typeof rel.published_at === 'string' ? rel.published_at.slice(0, 10) : '';
      const fileSizeMb =
        typeof apk.size === 'number' && apk.size > 0
          ? Number((apk.size / (1024 * 1024)).toFixed(1))
          : null;

      return {
        line: 'native',
        version,
        buildNumber: null,
        releaseDate,
        apkFileName: apk.name,
        fileSizeMb,
        sha256: extractSha256(apk.digest, rel.body),
        downloadUrl: apk.browser_download_url,
        githubReleaseUrl: rel.html_url || FlowraaConfig.app.latestReleasePageUrl,
      };
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchFromJson(parentSignal) {
  try {
    const res = await fetchWithTimeout(
      FlowraaConfig.app.releasesJsonUrl,
      { cache: 'no-store', parentSignal },
      4000
    );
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
      downloadUrl: sanitizeUrl(entry.downloadUrl) || FALLBACK_LATEST_RELEASE.downloadUrl,
      githubReleaseUrl: sanitizeUrl(entry.githubReleaseUrl) || FALLBACK_LATEST_RELEASE.githubReleaseUrl,
    };
  } catch {
    return null;
  }
}

export function useLatestRelease() {
  const [release, setRelease] = useState(FALLBACK_LATEST_RELEASE);

  useEffect(() => {
    const parent = new AbortController();
    (async () => {
      const live = (await fetchFromGitHub(parent.signal)) || (await fetchFromJson(parent.signal));
      if (!parent.signal.aborted && live) setRelease(live);
    })();
    return () => {
      parent.abort();
    };
  }, []);

  return release;
}

export function isDirectApkUrl(url) {
  return typeof url === 'string' && /\.apk(\?.*)?$/i.test(url);
}
