# Lumora — Advanced Pricing Cards (Task 2)

A premium, fully interactive **SaaS pricing platform** built for the Frontend Development Internship — Task 2.
Pure **HTML5, CSS3 and Vanilla JavaScript** — no frameworks, no build step, no external requests (fonts are bundled).

> **Demo only.** No real payments are processed and no financial details are ever requested.
> Testimonials and statistics are clearly labelled fictional demo content.

Author: **Ghania Khan**

## Quick start

1. Unzip the archive.
2. Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari). That's it.

Optional local server (any one of these):

```bash
python -m http.server 8000      # then visit http://localhost:8000
npx serve .
```

## Project structure

```
GhaniaKhan_Task2_Advanced_Pricing_Cards/
├── index.html          # Semantic markup, SVG icon sprite, modal + toast containers
├── style.css           # Design tokens, dark/light themes, components, responsive rules
├── script.js           # Pricing engine, filters, modal, toasts, theme, animations
├── assets/
│   ├── logo.svg  favicon.svg  hero-illustration.svg
│   └── fonts/          # Inter + Plus Jakarta Sans (SIL OFL 1.1, bundled locally)
├── screenshots/        # 22 screenshots (desktop, light, tablet, mobile, modal…)
├── tests/
│   ├── e2e_test.py         # Automated browser tests (Playwright)
│   ├── take_screenshots.py # Regenerates /screenshots
│   └── TEST_REPORT.md      # Latest test results
├── .gitignore
└── README.md
```

## Features

| Area | What it does |
|---|---|
| **Design** | Navy/midnight palette, purple–indigo–electric-blue gradients, glassmorphism, glowing gradient borders, animated orbs + grid background, scroll-progress bar |
| **Header & hero** | Sticky blurred nav, smooth scrolling, scroll-spy highlighting, mobile menu, dark/light switch, hero with CTA and dashboard illustration |
| **Four plans** | Starter, Basic, Premium (**MOST POPULAR**), Enterprise — each with its own icon, accent colour, description, price, 8 feature rows with ✓/✗ indicators and CTA |
| **Pricing engine** | Monthly/Yearly switch, animated number transitions, 20% annual discount, savings % and amount per card, combined savings banner, billing notes |
| **Filters** | **All** (4 plans), **Basic** (Starter + Basic), **Premium** (Premium + Enterprise); active highlighting, exit/enter animations, centred results, live status message |
| **Comparison table** | Storage, Users, Support, Analytics, Integrations, Security, Advanced features; ✓/✗ indicators; live price row; becomes stacked cards on phones |
| **Plan modal** | Plan, billing period, price, total and savings; Confirm/Cancel, Esc, backdrop click, focus trap, focus restore; success toast; "Selected" state |
| **Extra sections** | Features, Why Lumora, animated statistics, fictional testimonials, FAQ accordion, final CTA, footer |
| **Interactions** | Hover lift, pointer-following glow, animated icons, scroll reveal, button ripple, toasts, `prefers-reduced-motion` support |
| **Theme** | Dark/light, saved in `localStorage`, applied before first paint (no flash) |
| **Accessibility** | Skip link, ARIA (`aria-pressed`, `role="switch"`, `aria-expanded`, `aria-modal`), visible focus rings, screen-reader price text |

## How prices are calculated

All maths uses **integer cents** to avoid floating-point errors.

```
yearly total      = monthly × 12 × (100 − 20) / 100
yearly per month  = yearly total / 12
annual savings    = monthly × 12 − yearly total      (always 20%)
```

| Plan | Monthly | Yearly / month | Billed yearly | Annual savings |
|---|---|---|---|---|
| Starter | $9.00 | $7.20 | $86.40 | $21.60 |
| Basic | $19.00 | $15.20 | $182.40 | $45.60 |
| Premium | $49.00 | $39.20 | $470.40 | $117.60 |
| Enterprise | $99.00 | $79.20 | $950.40 | $237.60 |

Combined savings for all four plans: **$422.40 / year**.
To change pricing, edit `ANNUAL_DISCOUNT_PCT` and the `PLANS` array at the top of `script.js` — cards, table, banner and modal all update automatically.

## Testing

Automated tests (Playwright + Chromium) cover filters, billing toggle, every price, plan selection, modal close/confirm, FAQ, theme persistence, navigation, counters, responsive layouts from 320 px to 1920 px, and console errors.

```bash
pip install playwright
playwright install chromium
python tests/e2e_test.py          # writes tests/TEST_REPORT.md
python tests/take_screenshots.py  # regenerates /screenshots
```

See `tests/TEST_REPORT.md` for the latest results.

## Browser support

Current Chrome, Edge, Firefox and Safari. Uses CSS Grid, Flexbox, custom properties, `backdrop-filter` (graceful fallback), `IntersectionObserver` and `color-mix()` (toast tint only).

## Credits

Fonts: [Inter](https://rsms.me/inter/) and [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), both under the SIL Open Font License 1.1.
Icons and illustrations: hand-built inline SVG.
