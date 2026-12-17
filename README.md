# Flowra Website

Static landing page, Astryx palette preview, release history browser, APK download portal, and community suggestion form for **Flowra** by **Vexora Technology**.

> The Flutter mobile app is maintained in a separate repository: [Itzjay169/Flowraa](https://github.com/Itzjay169/Flowraa).

---

## Structure

```text
Flowraa_Web/
├── .github/workflows/
│   ├── codeql.yml          # CodeQL security scanning (actions + javascript-typescript)
│   └── deploy-pages.yml    # GitHub Pages deployment to gh-pages branch
├── assets/
│   ├── favicon.png
│   ├── icon.png
│   └── vexora_logo.png
├── css/
│   └── style.css           # Responsive styles & Astryx multi-theme tokens
├── js/
│   └── main.js             # Dynamic releases loader, filters, theme & form logic
├── config.js               # Runtime site configuration (single source of truth)
├── releases.json           # Release catalog & SHA-256 checksums
├── Flowra-v1.2.0.apk       # Direct-download Android APK
├── index.html              # Main landing page
├── 404.html                # Custom 404 page
├── privacy.html            # Privacy Policy
├── terms.html              # Terms of Service
├── robots.txt              # Search crawler config
├── sitemap.xml             # Sitemap
├── .env.example            # Configuration template
├── .gitignore              # Git ignore rules
├── LICENSE                 # MIT License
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

## Configuration

- Copy `.env.example` to `.env` only if you want local reference notes; the static browser site reads runtime settings from `config.js`.
- Never commit `.env` files or secrets.
- To publish a new app release on the site:
  1. Update `releases.json` with the new entry (matching the `Flowraa_app` release manifest).
  2. Update the hosted APK file and download references in `index.html` / `js/main.js` if serving the APK directly.

---

## Deployment

- **GitHub Pages**: Push to `main` triggers `.github/workflows/deploy-pages.yml`, publishing the site root to the `gh-pages` branch via `peaceiris/actions-gh-pages@v4` (excluding `.github`, `.gitignore`, `README.md`, `LICENSE`, and `SECURITY.md`).
  - Enable GitHub Pages in **Settings → Pages** pointing to the `gh-pages` branch.
- **Netlify / Static Hosts**: Set the publish directory to `.` (repository root). No build command is required.

---

## License

© 2026 Vexora Technology. Licensed under the [MIT License](LICENSE).
