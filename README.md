# For Nazu — a convocation keepsake

A small, mobile-first digital card for Nazu's convocation (Istiadat Konvokesyen ke-26, UTHM).

**Theme:** white lilies 🌸 — hand-drawn SVG lilies frame the envelope, photo, note and ending,
blooming petal by petal as they come into view, while loose lily petals drift down the page.

**Experience:** a sealed envelope → tap the gold wax seal → the card opens with a burst of gold flecks →
the photo is revealed like a film plate → her name and degree → abe's note writes itself word by word →
a cinematic still from the hall → "Toss your cap" for a confetti finale.

No frameworks, no build step: plain HTML, CSS and JavaScript (~25 KB of code, plus images).

## Structure

```
.
├── index.html                 # page markup + the message (kept exactly as written)
├── css/style.css              # palette, typography, animations
├── js/lilies.js               # lily illustrations (bloom, bud, leaf) + arrangements
├── js/main.js                 # envelope, scroll reveals, falling petals, confetti
├── assets/
│   ├── favicon.svg
│   └── img/
│       ├── convo-portrait.(webp|jpg)   # 4:5 crop used as the hero
│       ├── convo-moment.(webp|jpg)     # full ceremony frame
│       └── og.jpg                      # link-preview image
├── .github/workflows/pages.yml         # GitHub Pages deploy
└── .nojekyll
```

## Preview locally

```bash
python3 -m http.server 8000
# open http://localhost:8000  (use your phone on the same Wi-Fi: http://<your-ip>:8000)
```

## Deploy with GitHub Pages

1. Merge this branch into `main`.
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The `Deploy to GitHub Pages` workflow runs on every push to `main`
   (or run it manually from the **Actions** tab).
4. The live link appears in the workflow summary and in Settings → Pages:
   `https://wmaliffirdaus.github.io/nazu-convo/`

> GitHub Pages on a **private** repository needs a paid plan (GitHub Pro/Team).
> On a free account, either make the repo public, or drag this folder onto
> [Netlify Drop](https://app.netlify.com/drop) / import it on [Vercel](https://vercel.com/new) — both free.

## Editing

- **Message:** `index.html` → `#message`. The script only wraps words for the animation; it never changes the text.
- **Colours:** CSS variables at the top of `css/style.css`.
- **Lilies:** add `<div class="lilies" data-spray="corner|sprig|bouquet|divider"></div>` anywhere and position it in CSS
  (see the *Lilies* section of `css/style.css`). Shapes and colours live in `js/lilies.js`.
- **Photo crop:** `.plate__img { object-position }` in `css/style.css`.

Respects `prefers-reduced-motion` (animations are turned off for people who ask for less motion).
