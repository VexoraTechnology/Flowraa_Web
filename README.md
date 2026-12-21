# Flowraa Website

Static landing page, Astryx palette preview, latest APK download portal, and feedback form for **Flowraa** by **Vexora Technology**.

> The native Android (Kotlin) app lives in [Itzjay169/Flowraa_App](https://github.com/Itzjay169/Flowraa_App).
> Only the **latest APK download details** are displayed (no older versions or changelogs).

---

## Design & Motion Architecture

Built as a zero-build static site (HTML5, CSS3, vanilla JavaScript) informed by:

- **Meta Astryx** (`meta/astryx`): 5 switchable light/dark surface palettes (`indigo`, `neutral`, `matcha`, `stone`, `butter`), Figma-bezel elevation rims, segmented controls, badges, banners, and hairline progress tracks.
- **React Bits** (`DavidHDev/react-bits`): masked `DotGrid` hero backdrop, `SpotlightCard` pointer-tracking glow, `BorderGlow` download card perimeter, subtle CTA sheen, and magnetic primary button on fine pointers.
- **GSAP 3.15.1 + ScrollTrigger** (`greensock/GSAP`): SRI-verified CDN entrance/scroll reveals and seamless opposing horizontal marquee sliders (`R→L` and `L→R`) for both **Key Capabilities** and **Astryx Design System**, complete with pause/play, direction reverse, step controls, hover/focus pause, and drag/swipe.
- **UI/UX Pro Max & Hallmark** (`nextlevelbuilder/ui-ux-pro-max-skill`, `Nutlope/hallmark`): WCAG AA contrast across all 5 palettes, crisp uniform SVG iconography, skip link, full `aria-expanded` / `aria-controls` / `Escape` keyboard support, reduced-motion horizontal scroll fallback, and zero unused code.

---

## Structure

```text
Flowraa_Web/
├── .github/workflows/
│   ├── codeql.yml          # CodeQL security scanning
│   └── deploy-pages.yml    # GitHub Pages deployment
├── assets/
│   ├── favicon.png
│   ├── icon.png
│   └── vexora_logo.png
├── css/
│   └── style.css           # Astryx tokens, effects, sliders & responsive rules
├── js/
│   └── main.js             # Latest APK loader, GSAP sliders, theme & form logic
├── config.js               # Runtime site configuration
├── releases.json           # Single latest APK fallback metadata & SHA-256
├── index.html              # Landing page
├── 404.html                # Custom 404 page
├── privacy.html            # Privacy Policy
├── terms.html              # Terms of Service
├── robots.txt              # Search crawler config
├── sitemap.xml             # Sitemap
├── .env.example            # Template config (never commit .env)
├── .gitignore              # Ignores .env, _site/, and *.apk
├── SECURITY.md             # Security reporting guide
└── README.md               # This file
```

---

## Local Preview

```bash
# Python
python -m http.server 8000

# or Node.js
npx serve .
```

Open `http://localhost:8000`.

---

## Security & Deployment

- Never commit `.env` files — `.gitignore` ignores `.env` and `.env.*` (except `.env.example`).
- Push to `main` triggers `.github/workflows/deploy-pages.yml` using GitHub's official Pages actions. Enable **Settings → Pages → Build and deployment → Source: GitHub Actions**.

---

&copy; 2026 Vexora Technology.
