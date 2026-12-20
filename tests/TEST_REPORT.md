# Test Report

Automated end-to-end run (Playwright + Chromium) against `index.html` opened from disk.

**Result: 115/115 checks passed**


## Structure

| Status | Check | Detail |
|---|---|---|
| ✅ Pass | Exactly four plan cards render |  |
| ✅ Pass | Plans are Starter, Basic, Premium, Enterprise | ['Starter', 'Basic', 'Premium', 'Enterprise'] |
| ✅ Pass | MOST POPULAR badge only on Premium |  |
| ✅ Pass | Every card has an icon, description, CTA and 8 feature rows |  |
| ✅ Pass | Feature availability indicators (included + excluded) present |  |
| ✅ Pass | Nav has Features, Pricing and FAQ links |  |
| ✅ Pass | Header is sticky |  |

## Pricing engine

| Status | Check | Detail |
|---|---|---|
| ✅ Pass | Monthly price starter | $9.00 |
| ✅ Pass | Monthly price basic | $19.00 |
| ✅ Pass | Monthly price premium | $49.00 |
| ✅ Pass | Monthly price enterprise | $99.00 |
| ✅ Pass | Switch aria-checked is true after toggle |  |
| ✅ Pass | Yearly per-month price starter | $7.20 |
| ✅ Pass | Yearly per-month price basic | $15.20 |
| ✅ Pass | Yearly per-month price premium | $39.20 |
| ✅ Pass | Yearly per-month price enterprise | $79.20 |
| ✅ Pass | Yearly billing note starter | Billed $86.40 per year |
| ✅ Pass | Savings % and amount starter | Save 20% · $21.60/yr |
| ✅ Pass | Yearly billing note basic | Billed $182.40 per year |
| ✅ Pass | Savings % and amount basic | Save 20% · $45.60/yr |
| ✅ Pass | Yearly billing note premium | Billed $470.40 per year |
| ✅ Pass | Savings % and amount premium | Save 20% · $117.60/yr |
| ✅ Pass | Yearly billing note enterprise | Billed $950.40 per year |
| ✅ Pass | Savings % and amount enterprise | Save 20% · $237.60/yr |
| ✅ Pass | Combined annual savings for all four plans = $422.40 | $422.40 |
| ✅ Pass | Comparison table price row follows billing period | $39.20
/mo · billed yearly |
| ✅ Pass | Smooth number transition (intermediate value seen) | mid=40.68 final=49.00 |
| ✅ Pass | Clicking the 'Yearly' label switches billing |  |
| ✅ Pass | Clicking the 'Monthly' label switches back |  |

## Filters

| Status | Check | Detail |
|---|---|---|
| ✅ Pass | Basic → Starter + Basic | ['starter', 'basic'] |
| ✅ Pass | Basic button highlighted + aria-pressed |  |
| ✅ Pass | Filtered cards are centred in the grid on a single row | {'diff': 0, 'rows': 1} |
| ✅ Pass | Other filter buttons not active |  |
| ✅ Pass | Savings banner reflects 2 visible plans ($21.60 + $45.60) | $67.20 |
| ✅ Pass | Status message updated | Showing 2 of 4 plans: Starter and Basic. |
| ✅ Pass | Premium → Premium + Enterprise | ['premium', 'enterprise'] |
| ✅ Pass | All → four plans |  |
| ✅ Pass | Rapid filter clicks settle on last choice | ['starter', 'basic'] |
| ✅ Pass | Filter and billing work together |  |

## Comparison table

| Status | Check | Detail |
|---|---|---|
| ✅ Pass | Category 'Storage' present |  |
| ✅ Pass | Category 'Users' present |  |
| ✅ Pass | Category 'Customer support' present |  |
| ✅ Pass | Category 'Analytics' present |  |
| ✅ Pass | Category 'Integrations' present |  |
| ✅ Pass | Category 'Security' present |  |
| ✅ Pass | Category 'Advanced features' present |  |
| ✅ Pass | Has checkmarks and unavailable indicators |  |
| ✅ Pass | Table has 4 plan columns |  |

## Plan modal

| Status | Check | Detail |
|---|---|---|
| ✅ Pass | Modal opens |  |
| ✅ Pass | Shows plan name |  |
| ✅ Pass | Shows billing period (monthly) |  |
| ✅ Pass | Shows price | $49.00 / month |
| ✅ Pass | Focus moved into dialog |  |
| ✅ Pass | Confirm and Cancel buttons exist |  |
| ✅ Pass | Cancel closes modal |  |
| ✅ Pass | Cancel does not mark a selection |  |
| ✅ Pass | Focus returns to trigger button |  |
| ✅ Pass | Escape closes modal |  |
| ✅ Pass | Backdrop click closes modal |  |
| ✅ Pass | Focus trapped inside dialog |  |
| ✅ Pass | Modal shows yearly period | Yearly (save 20%) |
| ✅ Pass | Modal shows yearly price + total |  |
| ✅ Pass | Confirm closes modal |  |
| ✅ Pass | Success toast appears |  |
| ✅ Pass | Selected state shown on card button |  |
| ✅ Pass | Toast can be dismissed |  |
| ✅ Pass | Comparison-table CTA opens modal |  |

## FAQ

| Status | Check | Detail |
|---|---|---|
| ✅ Pass | Click expands answer |  |
| ✅ Pass | Opening another closes the first |  |
| ✅ Pass | Click again collapses |  |
| ✅ Pass | Keyboard (Enter) toggles |  |

## Theme

| Status | Check | Detail |
|---|---|---|
| ✅ Pass | Default theme is dark |  |
| ✅ Pass | Toggle switches to light |  |
| ✅ Pass | Saved in localStorage |  |
| ✅ Pass | Light theme persists after reload |  |
| ✅ Pass | Dark theme persists after reload |  |

## Navigation

| Status | Check | Detail |
|---|---|---|
| ✅ Pass | Smooth scroll to FAQ |  |
| ✅ Pass | FAQ nav link becomes active |  |
| ✅ Pass | Header gets scrolled style |  |
| ✅ Pass | Smooth scroll to Pricing |  |
| ✅ Pass | Placeholder footer links show an info toast |  |

## Animated stats

| Status | Check | Detail |
|---|---|---|
| ✅ Pass | Counters finish at their target values | ['12,500+', '99.99%', '4.9/5', '150+'] |

## Responsive

| Status | Check | Detail |
|---|---|---|
| ✅ Pass | No horizontal overflow @ 1920px (desktop) | overflow=-15 |
| ✅ Pass | No content clipped off-screen @ 1920px | [] |
| ✅ Pass | Pricing grid uses 4 column(s) @ 1920px | columns=4 |
| ✅ Pass | No horizontal overflow @ 1440px (laptop) | overflow=-15 |
| ✅ Pass | No content clipped off-screen @ 1440px | [] |
| ✅ Pass | Pricing grid uses 4 column(s) @ 1440px | columns=4 |
| ✅ Pass | No horizontal overflow @ 1024px (small laptop) | overflow=-15 |
| ✅ Pass | No content clipped off-screen @ 1024px | [] |
| ✅ Pass | Pricing grid uses 2 column(s) @ 1024px | columns=2 |
| ✅ Pass | No horizontal overflow @ 820px (tablet) | overflow=-15 |
| ✅ Pass | No content clipped off-screen @ 820px | [] |
| ✅ Pass | Mobile menu opens @ 820px |  |
| ✅ Pass | Mobile menu closes after navigation @ 820px |  |
| ✅ Pass | Pricing grid uses 2 column(s) @ 820px | columns=2 |
| ✅ Pass | No horizontal overflow @ 600px (large phone) | overflow=-15 |
| ✅ Pass | No content clipped off-screen @ 600px | [] |
| ✅ Pass | Mobile menu opens @ 600px |  |
| ✅ Pass | Mobile menu closes after navigation @ 600px |  |
| ✅ Pass | Comparison table stacks into cards @ 600px | block |
| ✅ Pass | Pricing grid uses 1 column(s) @ 600px | columns=1 |
| ✅ Pass | No horizontal overflow @ 390px (phone) | overflow=-15 |
| ✅ Pass | No content clipped off-screen @ 390px | [] |
| ✅ Pass | Mobile menu opens @ 390px |  |
| ✅ Pass | Mobile menu closes after navigation @ 390px |  |
| ✅ Pass | Comparison table stacks into cards @ 390px | block |
| ✅ Pass | Pricing grid uses 1 column(s) @ 390px | columns=1 |
| ✅ Pass | No horizontal overflow @ 320px (small phone) | overflow=-15 |
| ✅ Pass | No content clipped off-screen @ 320px | [] |
| ✅ Pass | Mobile menu opens @ 320px |  |
| ✅ Pass | Mobile menu closes after navigation @ 320px |  |
| ✅ Pass | Comparison table stacks into cards @ 320px | block |
| ✅ Pass | Pricing grid uses 1 column(s) @ 320px | columns=1 |

## Console

| Status | Check | Detail |
|---|---|---|
| ✅ Pass | No console errors, warnings, page errors or failed requests |  |
