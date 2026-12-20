"""
Captures the screenshots stored in /screenshots.

Requirements:  pip install playwright && playwright install chromium
Run:           python tests/take_screenshots.py
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = (ROOT / "index.html").as_uri()
OUT = ROOT / "screenshots"
OUT.mkdir(exist_ok=True)


def scroll_to(page, selector, offset=90):
    page.evaluate(
        """([sel, off]) => { const el = document.querySelector(sel);
            window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - off, behavior: 'instant' }); }""",
        [selector, offset],
    )
    page.wait_for_timeout(1300)  # let reveal animations finish


def reveal_everything(page):
    """Scrolls through the page so every reveal animation and counter has run."""
    height = page.evaluate("document.documentElement.scrollHeight")
    y = 0
    while y < height:
        page.evaluate(f"window.scrollTo({{top: {y}, behavior: 'instant'}})")
        page.wait_for_timeout(250)
        y += 500
    page.wait_for_timeout(2200)
    page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
    page.wait_for_timeout(600)


def shot(page, name, **kwargs):
    page.screenshot(path=str(OUT / name), **kwargs)
    print("saved", name)


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()

        # ------------------------------------------------------------ desktop (dark)
        ctx = browser.new_context(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
        page = ctx.new_page()
        page.goto(URL)
        page.wait_for_selector(".plan-card")
        page.wait_for_timeout(1200)
        shot(page, "01-hero-desktop-dark.png")

        scroll_to(page, ".pricing-controls")
        shot(page, "02-pricing-monthly-dark.png")

        page.hover('.plan-card[data-plan="premium"]')
        page.wait_for_timeout(700)
        shot(page, "03-card-hover-glow.png")
        page.mouse.move(5, 5)

        page.click("#billing-switch")
        page.wait_for_timeout(1300)
        scroll_to(page, ".pricing-controls")
        shot(page, "04-pricing-yearly-savings.png")

        page.click('[data-filter="basic"]')
        page.wait_for_timeout(1500)
        scroll_to(page, ".pricing-controls")
        shot(page, "05-filter-basic.png")
        page.click('[data-filter="premium"]')
        page.wait_for_timeout(1500)
        scroll_to(page, ".pricing-controls")
        shot(page, "06-filter-premium.png")
        page.click('[data-filter="all"]')
        page.wait_for_timeout(1200)

        page.click('.plan-card[data-plan="premium"] [data-select-plan]')
        page.wait_for_timeout(900)
        shot(page, "07-plan-modal-yearly.png")
        page.click("#modal-confirm")
        page.wait_for_timeout(900)
        scroll_to(page, ".pricing-controls")
        shot(page, "08-success-toast.png")
        page.click(".toast-close")

        scroll_to(page, "#compare", 80)
        shot(page, "09-comparison-table.png")
        scroll_to(page, "#features", 80)
        shot(page, "10-features.png")
        scroll_to(page, "#testimonials", 80)
        shot(page, "11-testimonials.png")
        scroll_to(page, "#faq", 80)
        page.click("#faq-q2")
        page.wait_for_timeout(800)
        shot(page, "12-faq-accordion.png")

        reveal_everything(page)
        shot(page, "13-full-page-dark.png", full_page=True)

        # ------------------------------------------------------------ light theme
        page.click("#theme-toggle")
        page.wait_for_timeout(600)
        shot(page, "14-hero-desktop-light.png")
        scroll_to(page, ".pricing-controls")
        shot(page, "15-pricing-light.png")
        reveal_everything(page)
        shot(page, "16-full-page-light.png", full_page=True)
        ctx.close()

        # ------------------------------------------------------------ tablet
        ctx = browser.new_context(viewport={"width": 820, "height": 1180})
        page = ctx.new_page()
        page.goto(URL)
        page.wait_for_selector(".plan-card")
        page.wait_for_timeout(800)
        scroll_to(page, ".pricing-controls", 90)
        shot(page, "17-tablet-pricing.png")
        ctx.close()

        # ------------------------------------------------------------ mobile
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = ctx.new_page()
        page.goto(URL)
        page.wait_for_selector(".plan-card")
        page.wait_for_timeout(1000)
        shot(page, "18-mobile-hero.png")
        page.tap("#menu-toggle")
        page.wait_for_timeout(700)
        shot(page, "19-mobile-menu.png")
        page.tap('#primary-nav a[href="#pricing"]')
        page.wait_for_timeout(1500)
        page.tap("#billing-switch")
        page.wait_for_timeout(1200)
        scroll_to(page, ".pricing-controls", 80)
        shot(page, "20-mobile-pricing.png")
        scroll_to(page, "#compare", 70)
        page.evaluate("window.scrollBy(0, 250)")
        page.wait_for_timeout(900)
        shot(page, "21-mobile-comparison.png")
        reveal_everything(page)
        shot(page, "22-mobile-full-page.png", full_page=True)
        ctx.close()
        browser.close()


if __name__ == "__main__":
    main()
