# Flowraa Website (React + Vite + GSAP)

Interactive React landing page, Meta Astryx palette preview, latest APK download portal, and feedback form for **Flowraa** by **Vexora Technology**.

> The native Android (Kotlin) app lives in [Itzjay169/Flowraa_App](https://github.com/Itzjay169/Flowraa_App).
> Only the **latest APK download details** are shown (no older versions or changelogs).

---

## Tech & Design Stack

- **React 19 + Vite 6** SPA with hash routes (`#/privacy`, `#/terms`) for zero-404 GitHub Pages hosting
- **GSAP 3.15.1 + ScrollTrigger** (`greensock/GSAP`) for entrance animations, magnetic hover, and seamless **Left → Right** marquee sliders
- **React Bits-inspired components** (`DavidHDev/react-bits`): `DotGrid`, `SpotlightCard`, `BorderGlow`, `ShinyText`, and `MagneticButton`
- **Meta Astryx tokens** (`meta/astryx`): 5 switchable light/dark palettes (`indigo`, `neutral`, `matcha`, `stone`, `butter`), segmented controls, badges, and hairline progress tracks
- **UI/UX Pro Max & Hallmark** (`nextlevelbuilder/ui-ux-pro-max-skill`, `Nutlope/hallmark`): `lucide-react` uniform iconography, WCAG AA contrast, tabular numerals, skip link, keyboard support, and reduced-motion fallbacks

---

## Commands

```bash
npm install
npm run dev      # local dev server
npm run build    # outputs production bundle to dist/
npm run preview  # preview dist/ on http://127.0.0.1:4173
```

---

## Security & Deployment

- Never commit `.env` files — `.gitignore` ignores `.env` and `.env.*` (except `.env.example`).
- Pushing to `main` builds `dist/` via `.github/workflows/deploy-pages.yml` and deploys to GitHub Pages.

---

&copy; 2026 Vexora Technology.
