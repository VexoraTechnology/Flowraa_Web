# Flowraa Website

Static landing page, Astryx palette preview, latest APK download portal, and community suggestion form for **Flowraa** by **Vexora Technology**.

> The native Android (Kotlin) app is maintained in a separate repository: [Itzjay169/Flowraa_App](https://github.com/Itzjay169/Flowraa_App).
> The download section fetches the **latest APK only** directly from GitHub Releases (no older versions or changelog details are shown on the website).

---

## Structure

```text
Flowraa_Web/
├── .github/workflows/
│   ├── codeql.yml          # CodeQL security scanning (actions + javascript-typescript)
│   └── deploy-pages.yml    # GitHub Pages deployment workflow
├── assets/
│   ├── favicon.png
│   ├── icon.png
│   └── vexora_logo.png
├── css/
│   └── style.css           # Responsive styles & Astryx multi-theme tokens
├── js/
│   └── main.js             # Latest APK loader (GitHub API + fallback), theme & form logic
├── config.js               # Runtime site configuration (single source of truth)
├── releases.json           # Single latest APK fallback metadata & SHA-256 checksum
├── index.html              # Main landing page
├── 404.html                # Custom 404 page
├── privacy.html            # Privacy Policy
├── terms.html              # Terms of Service
├── robots.txt              # Search crawler config
├── sitemap.xml             # Sitemap
├── .env.example            # Configuration template
├── .gitignore              # Git ignore rules
├── SECURITY.md             # Security policy
└── README.md               # This file
```

---

## Local Preview

This is a zero-build static site (HTML5, CSS3, vanilla JavaScript) with no npm dependencies.

Serve the folder locally with any static HTTP server (so `fetch('releases.json')` works):

```bash
# Python
python -m http.server 8000

# or Node.js
npx serve .
```

Then open `http://localhost:8000`.

---

## How APK Downloads Stay Synced

1. On page load, `js/main.js` queries `https://api.github.com/repos/Itzjay169/Flowraa_App/releases/latest`.
2. When a GitHub Release with an `.apk` asset exists, the site automatically renders its tag version, file name, size, publish date, SHA-256 checksum (from asset digest or release notes), and direct download URL.
3. If no GitHub Release is reachable (for example offline, rate-limited, or before the first release is published), the site falls back to the single latest entry in `releases.json`.

To publish a new app version, push a `v*` tag in `Flowraa_App` so its CI workflow builds and publishes the `.apk` to GitHub Releases. Update `releases.json` only if you also want to refresh the offline fallback metadata.

---

## Deployment

- **GitHub Pages**: Push to `main` triggers `.github/workflows/deploy-pages.yml` using GitHub's official Pages actions.
  - Enable GitHub Pages in **Settings → Pages → Source: GitHub Actions**.
- **Netlify / Static Hosts**: Set the publish directory to `.` (repository root). No build command is required.

---

© 2026 Vexora Technology.
