"""
End-to-end test suite for the Lumora pricing platform.

Requirements:  pip install playwright && playwright install chromium
Run:           python tests/e2e_test.py

It opens index.html straight from disk (file://), exercises every interactive
feature and writes a human-readable report to tests/TEST_REPORT.md.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = (ROOT / "index.html").as_uri()
REPORT = Path(__file__).resolve().parent / "TEST_REPORT.md"

results = []          # (section, name, passed, detail)
console_problems = []


def check(section, name, condition, detail=""):
    results.append((section, name, bool(condition), detail))
    print(("PASS" if condition else "FAIL"), "-", section, "-", name, detail)


def visible_plan_ids(page):
    return page.eval_on_selector_all(
        ".plan-card", "els => els.filter(e => !e.hidden).map(e => e.dataset.plan)"
    )


def price_text(page, plan_id):
    return page.evaluate(
        """id => {
            const c = document.querySelector(`.plan-card[data-plan="${id}"]`);
            return c.querySelector('[data-role=whole]').textContent + c.querySelector('[data-role=cents]').textContent;
        }""",
        plan_id,
    )


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()

        page.on("console", lambda m: console_problems.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") else None)
        page.on("pageerror", lambda e: console_problems.append(f"pageerror: {e}"))
        page.on("requestfailed", lambda r: console_problems.append(f"requestfailed: {r.url}"))

        page.goto(URL)
        page.wait_for_selector(".plan-card")

        # ---------------------------------------------------------- structure
        S = "Structure"
        check(S, "Exactly four plan cards render", len(page.query_selector_all(".plan-card")) == 4)
        names = page.eval_on_selector_all(".plan-name", "els => els.map(e => e.textContent)")
        check(S, "Plans are Starter, Basic, Premium, Enterprise", names == ["Starter", "Basic", "Premium", "Enterprise"], str(names))
        check(S, "MOST POPULAR badge only on Premium",
              page.eval_on_selector_all(".popular-badge", "els => els.map(e => e.closest('.plan-card').dataset.plan)") == ["premium"])
        check(S, "Every card has an icon, description, CTA and 8 feature rows",
              page.evaluate("""() => [...document.querySelectorAll('.plan-card')].every(c =>
                  c.querySelector('.plan-icon svg') && c.querySelector('.plan-desc').textContent.length > 10 &&
                  c.querySelector('.btn-plan') && c.querySelectorAll('.feature').length === 8)"""))
        check(S, "Feature availability indicators (included + excluded) present",
              page.query_selector(".feature.is-included") is not None and page.query_selector(".feature.is-excluded") is not None)
        check(S, "Nav has Features, Pricing and FAQ links",
              all(page.query_selector(f'.nav-link[href="#{h}"]') for h in ("features", "pricing", "faq")))
        check(S, "Header is sticky", page.evaluate("getComputedStyle(document.querySelector('.site-header')).position") == "sticky")

        # ---------------------------------------------------------- pricing engine
        S = "Pricing engine"
        expected_monthly = {"starter": "$9.00", "basic": "$19.00", "premium": "$49.00", "enterprise": "$99.00"}
        expected_yearly_pm = {"starter": "$7.20", "basic": "$15.20", "premium": "$39.20", "enterprise": "$79.20"}
        expected_yearly_total = {"starter": "$86.40", "basic": "$182.40", "premium": "$470.40", "enterprise": "$950.40"}
        expected_saving = {"starter": "$21.60", "basic": "$45.60", "premium": "$117.60", "enterprise": "$237.60"}

        for pid, val in expected_monthly.items():
            check(S, f"Monthly price {pid}", "$" + price_text(page, pid) == val, "$" + price_text(page, pid))

        page.click("#billing-switch")
        page.wait_for_timeout(1000)
        check(S, "Switch aria-checked is true after toggle", page.get_attribute("#billing-switch", "aria-checked") == "true")
        for pid, val in expected_yearly_pm.items():
            check(S, f"Yearly per-month price {pid}", "$" + price_text(page, pid) == val, "$" + price_text(page, pid))
        for pid in expected_yearly_total:
            note = page.inner_text(f'.plan-card[data-plan="{pid}"] [data-role=billing-note]')
            check(S, f"Yearly billing note {pid}", expected_yearly_total[pid] in note, note)
            save = page.inner_text(f'.plan-card[data-plan="{pid}"] [data-role=save-note]')
            check(S, f"Savings % and amount {pid}", "20%" in save and expected_saving[pid] in save, save)

        banner = page.inner_text("#savings-amount")
        check(S, "Combined annual savings for all four plans = $422.40", banner == "$422.40", banner)
        pm = page.inner_text('[data-compare-price="premium"]')
        check(S, "Comparison table price row follows billing period", "$39.20" in pm, pm)

        # number transition really animates (value is intermediate shortly after click)
        page.click('[data-billing="monthly"]')
        page.wait_for_timeout(120)
        mid = price_text(page, "premium")
        page.wait_for_timeout(1000)
        final = price_text(page, "premium")
        check(S, "Smooth number transition (intermediate value seen)", mid not in ("39.20", "49.00") and final == "49.00", f"mid={mid} final={final}")

        page.click('[data-billing="yearly"]')
        page.wait_for_timeout(900)
        check(S, "Clicking the 'Yearly' label switches billing", price_text(page, "premium") == "39.20")
        page.click('[data-billing="monthly"]')
        page.wait_for_timeout(900)
        check(S, "Clicking the 'Monthly' label switches back", price_text(page, "premium") == "49.00")

        # ---------------------------------------------------------- filters
        S = "Filters"
        page.click('[data-filter="basic"]')
        page.wait_for_timeout(900)
        check(S, "Basic → Starter + Basic", visible_plan_ids(page) == ["starter", "basic"], str(visible_plan_ids(page)))
        check(S, "Basic button highlighted + aria-pressed",
              page.get_attribute('[data-filter="basic"]', "aria-pressed") == "true" and "is-active" in page.get_attribute('[data-filter="basic"]', "class"))
        centred = page.evaluate("""() => {
            const cards = [...document.querySelectorAll('.plan-card')].filter(c => !c.hidden).map(c => c.getBoundingClientRect());
            const left = Math.min(...cards.map(r => r.left)), right = Math.max(...cards.map(r => r.right));
            const g = document.querySelector('#pricing-grid').getBoundingClientRect();
            const mid = (left + right) / 2, view = g.left + g.width / 2;
            return { diff: Math.abs(mid - view), rows: new Set(cards.map(r => Math.round(r.top))).size };
        }""")
        check(S, "Filtered cards are centred in the grid on a single row", centred["diff"] < 4 and centred["rows"] == 1, str(centred))
        check(S, "Other filter buttons not active", page.get_attribute('[data-filter="all"]', "aria-pressed") == "false")
        page.wait_for_timeout(400)  # banner count-up starts after the 280ms exit animation
        check(S, "Savings banner reflects 2 visible plans ($21.60 + $45.60)", page.inner_text("#savings-amount") == "$67.20", page.inner_text("#savings-amount"))
        check(S, "Status message updated", "2 of 4" in page.inner_text("#filter-status"), page.inner_text("#filter-status"))

        page.click('[data-filter="premium"]')
        page.wait_for_timeout(900)
        check(S, "Premium → Premium + Enterprise", visible_plan_ids(page) == ["premium", "enterprise"], str(visible_plan_ids(page)))

        page.click('[data-filter="all"]')
        page.wait_for_timeout(900)
        check(S, "All → four plans", visible_plan_ids(page) == ["starter", "basic", "premium", "enterprise"])

        # rapid clicking must settle correctly
        for f in ("basic", "premium", "all", "basic"):
            page.click(f'[data-filter="{f}"]')
            page.wait_for_timeout(60)
        page.wait_for_timeout(900)
        check(S, "Rapid filter clicks settle on last choice", visible_plan_ids(page) == ["starter", "basic"], str(visible_plan_ids(page)))
        page.click('[data-filter="all"]')
        page.wait_for_timeout(900)

        # filter + billing combine
        page.click('[data-filter="premium"]')
        page.click("#billing-switch")
        page.wait_for_timeout(1000)
        check(S, "Filter and billing work together",
              visible_plan_ids(page) == ["premium", "enterprise"] and price_text(page, "enterprise") == "79.20")
        page.click('[data-filter="all"]')
        page.click('[data-billing="monthly"]')
        page.wait_for_timeout(1000)

        # ---------------------------------------------------------- comparison table
        S = "Comparison table"
        cats = page.eval_on_selector_all(".cat-row th", "els => els.map(e => e.textContent.trim())")
        for needed in ("Storage", "Users", "Customer support", "Analytics", "Integrations", "Security", "Advanced features"):
            check(S, f"Category '{needed}' present", any(needed in c for c in cats))
        check(S, "Has checkmarks and unavailable indicators",
              page.query_selector(".cell-yes") is not None and page.query_selector(".cell-no") is not None)
        check(S, "Table has 4 plan columns", len(page.query_selector_all("#compare-table thead th")) == 5)

        # ---------------------------------------------------------- modal
        S = "Plan modal"
        page.click('.plan-card[data-plan="premium"] [data-select-plan]')
        page.wait_for_selector("#plan-modal.is-open")
        page.wait_for_timeout(500)
        check(S, "Modal opens", page.is_visible("#plan-modal") and "is-open" in page.get_attribute("#plan-modal", "class"))
        check(S, "Shows plan name", page.inner_text("#modal-plan") == "Premium")
        check(S, "Shows billing period (monthly)", page.inner_text("#modal-billing") == "Monthly")
        check(S, "Shows price", "$49.00" in page.inner_text("#modal-price"), page.inner_text("#modal-price"))
        check(S, "Focus moved into dialog", page.evaluate("document.activeElement.closest('.modal-dialog') !== null"))
        check(S, "Confirm and Cancel buttons exist", page.is_visible("#modal-confirm") and page.is_visible(".modal-actions [data-close-modal]"))

        page.click(".modal-actions [data-close-modal]")
        page.wait_for_timeout(500)
        check(S, "Cancel closes modal", page.is_hidden("#plan-modal"))
        check(S, "Cancel does not mark a selection", page.query_selector(".btn-plan.is-selected") is None)
        check(S, "Focus returns to trigger button", page.evaluate("document.activeElement.dataset.selectPlan") == "premium")

        page.click('.plan-card[data-plan="starter"] [data-select-plan]')
        page.wait_for_timeout(500)
        page.keyboard.press("Escape")
        page.wait_for_timeout(500)
        check(S, "Escape closes modal", page.is_hidden("#plan-modal"))

        page.click('.plan-card[data-plan="starter"] [data-select-plan]')
        page.wait_for_timeout(500)
        page.mouse.click(10, 10)
        page.wait_for_timeout(500)
        check(S, "Backdrop click closes modal", page.is_hidden("#plan-modal"))

        # focus trap
        page.click('.plan-card[data-plan="starter"] [data-select-plan]')
        page.wait_for_timeout(500)
        for _ in range(6):
            page.keyboard.press("Tab")
        check(S, "Focus trapped inside dialog", page.evaluate("document.activeElement.closest('.modal-dialog') !== null"))
        page.keyboard.press("Escape")
        page.wait_for_timeout(500)

        # yearly confirm flow
        page.click("#billing-switch")
        page.wait_for_timeout(900)
        page.click('.plan-card[data-plan="premium"] [data-select-plan]')
        page.wait_for_timeout(500)
        check(S, "Modal shows yearly period", "Yearly" in page.inner_text("#modal-billing"), page.inner_text("#modal-billing"))
        check(S, "Modal shows yearly price + total", "$39.20" in page.inner_text("#modal-price") and "$470.40" in page.inner_text("#modal-total"))
        page.click("#modal-confirm")
        page.wait_for_timeout(600)
        check(S, "Confirm closes modal", page.is_hidden("#plan-modal"))
        check(S, "Success toast appears", page.query_selector(".toast--success") is not None and "Premium" in page.inner_text(".toast-title"))
        check(S, "Selected state shown on card button", "Selected" in page.inner_text('.plan-card[data-plan="premium"] [data-select-plan]'))
        page.click(".toast-close")
        page.wait_for_timeout(600)
        check(S, "Toast can be dismissed", page.query_selector(".toast") is None)

        # table CTA opens modal too
        page.click('#compare-table [data-select-plan="enterprise"]')
        page.wait_for_timeout(500)
        check(S, "Comparison-table CTA opens modal", page.inner_text("#modal-plan") == "Enterprise")
        page.keyboard.press("Escape")
        page.wait_for_timeout(500)

        page.click('[data-billing="monthly"]')
        page.wait_for_timeout(900)

        # ---------------------------------------------------------- FAQ
        S = "FAQ"
        q1, q2 = "#faq-q1", "#faq-q2"
        page.click(q1)
        page.wait_for_timeout(600)
        check(S, "Click expands answer", page.get_attribute(q1, "aria-expanded") == "true" and page.is_visible("#faq-a1 p"))
        page.click(q2)
        page.wait_for_timeout(600)
        check(S, "Opening another closes the first", page.get_attribute(q1, "aria-expanded") == "false" and page.get_attribute(q2, "aria-expanded") == "true")
        page.click(q2)
        page.wait_for_function("document.querySelector('#faq-a2 p').offsetParent === null || getComputedStyle(document.querySelector('#faq-a2 > div')).visibility === 'hidden'", timeout=4000)
        check(S, "Click again collapses", page.get_attribute(q2, "aria-expanded") == "false" and not page.is_visible("#faq-a2 p"))
        page.focus(q1)
        page.keyboard.press("Enter")
        page.wait_for_timeout(500)
        check(S, "Keyboard (Enter) toggles", page.get_attribute(q1, "aria-expanded") == "true")

        # ---------------------------------------------------------- theme
        S = "Theme"
        check(S, "Default theme is dark", page.get_attribute("html", "data-theme") == "dark")
        page.click("#theme-toggle")
        check(S, "Toggle switches to light", page.get_attribute("html", "data-theme") == "light")
        check(S, "Saved in localStorage", page.evaluate("localStorage.getItem('lumora-theme')") == "light")
        page.reload()
        page.wait_for_selector(".plan-card")
        check(S, "Light theme persists after reload", page.get_attribute("html", "data-theme") == "light")
        page.click("#theme-toggle")
        page.reload()
        page.wait_for_selector(".plan-card")
        check(S, "Dark theme persists after reload", page.get_attribute("html", "data-theme") == "dark")

        # ---------------------------------------------------------- navigation & misc
        S = "Navigation"
        page.click('.nav-link[href="#faq"]')
        page.wait_for_timeout(1500)
        check(S, "Smooth scroll to FAQ", page.evaluate("document.querySelector('#faq').getBoundingClientRect().top < 200"))
        check(S, "FAQ nav link becomes active", "is-active" in page.get_attribute('.nav-link[href="#faq"]', "class"))
        check(S, "Header gets scrolled style", "is-scrolled" in page.get_attribute(".site-header", "class"))
        page.click('.nav-link[href="#pricing"]')
        page.wait_for_timeout(1500)
        check(S, "Smooth scroll to Pricing", page.evaluate("Math.abs(document.querySelector('#pricing').getBoundingClientRect().top) < 200"))

        page.click(".to-top")
        page.wait_for_timeout(1500)
        page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
        page.wait_for_timeout(400)
        page.click('[data-demo-link]')
        page.wait_for_timeout(400)
        check(S, "Placeholder footer links show an info toast", page.query_selector(".toast--info") is not None)

        # ---------------------------------------------------------- counters
        S = "Animated stats"
        page.evaluate("document.querySelector('#stats').scrollIntoView()")
        page.wait_for_timeout(2600)
        stats = page.eval_on_selector_all(".stat-num", "els => els.map(e => e.textContent)")
        check(S, "Counters finish at their target values", stats == ["12,500+", "99.99%", "4.9/5", "150+"], str(stats))

        # ---------------------------------------------------------- responsive
        S = "Responsive"
        for width, height, label in ((1920, 1080, "desktop"), (1440, 900, "laptop"), (1024, 768, "small laptop"),
                                     (820, 1180, "tablet"), (600, 900, "large phone"), (390, 844, "phone"), (320, 640, "small phone")):
            ctx = browser.new_context(viewport={"width": width, "height": height})
            pg = ctx.new_page()
            pg.goto(URL)
            pg.wait_for_selector(".plan-card")
            pg.wait_for_timeout(300)
            overflow = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            check(S, f"No horizontal overflow @ {width}px ({label})", overflow <= 0, f"overflow={overflow}")
            # body uses overflow-x: clip, so also verify that no visible block pokes out of the viewport
            leaking = pg.evaluate("""() => {
                const limit = document.documentElement.clientWidth + 1;
                return [...document.querySelectorAll('main *, header *, footer *')]
                  .filter(e => !e.closest('.table-wrap') && !e.closest('.cta-panel') && getComputedStyle(e).position !== 'fixed'
                               && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().right > limit)
                  .map(e => e.className || e.tagName).slice(0, 5);
            }""")
            check(S, f"No content clipped off-screen @ {width}px", not leaking, str(leaking))
            if width <= 860:
                pg.click("#menu-toggle")
                pg.wait_for_timeout(500)
                check(S, f"Mobile menu opens @ {width}px", pg.get_attribute("#primary-nav", "class").find("is-open") >= 0)
                pg.click('#primary-nav a[href="#pricing"]')
                pg.wait_for_timeout(1200)
                check(S, f"Mobile menu closes after navigation @ {width}px", "is-open" not in pg.get_attribute("#primary-nav", "class"))
            if width <= 639:
                disp = pg.evaluate("getComputedStyle(document.querySelector('#compare-table tbody tr.feature-row')).display")
                check(S, f"Comparison table stacks into cards @ {width}px", disp == "block", disp)
            cols = pg.evaluate("""() => new Set([...document.querySelectorAll('.plan-card')].map(c => Math.round(c.getBoundingClientRect().left))).size""")
            expected_cols = 4 if width >= 1180 else (2 if width >= 640 else 1)
            check(S, f"Pricing grid uses {expected_cols} column(s) @ {width}px", cols == expected_cols, f"columns={cols}")
            ctx.close()

        # ---------------------------------------------------------- console
        S = "Console"
        check(S, "No console errors, warnings, page errors or failed requests", not console_problems, "; ".join(console_problems))

        browser.close()

    write_report()
    failed = [r for r in results if not r[2]]
    print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
    raise SystemExit(1 if failed else 0)


def write_report():
    lines = ["# Test Report", "",
             "Automated end-to-end run (Playwright + Chromium) against `index.html` opened from disk.", ""]
    passed = sum(1 for r in results if r[2])
    lines += [f"**Result: {passed}/{len(results)} checks passed**", ""]
    section = None
    for sec, name, ok, detail in results:
        if sec != section:
            lines += ["", f"## {sec}", "", "| Status | Check | Detail |", "|---|---|---|"]
            section = sec
        lines.append(f"| {'✅ Pass' if ok else '❌ Fail'} | {name} | {detail.replace('|', '/')} |")
    REPORT.write_text("\n".join(lines) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
