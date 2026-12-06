from pathlib import Path
from playwright.sync_api import sync_playwright

URL = 'http://127.0.0.1:18765/'
SHOTS = Path('/workspace/ui-polish-2026-12/shots/tsl')
SHOTS.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=['--no-sandbox'])
    for locale, expected in [('zh-TW', 'zh-Hant'), ('en-US', 'en'), ('ja-JP', 'en')]:
        context = browser.new_context(locale=locale, viewport={'width': 390, 'height': 844})
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(URL, wait_until='domcontentloaded')
        page.wait_for_function("document.documentElement.lang === 'en' || document.documentElement.lang === 'zh-Hant'")
        assert page.locator('html').get_attribute('lang') == expected, locale
        assert page.locator('#guideLangToggle').is_visible()
        page.wait_for_timeout(350)
        page.screenshot(path=str(SHOTS / f'lang-{locale}-guide.png'))
        page.locator('#guideLangToggle').click()
        wanted = 'en' if expected == 'zh-Hant' else 'zh-Hant'
        assert page.locator('html').get_attribute('lang') == wanted
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function("document.documentElement.lang === 'en' || document.documentElement.lang === 'zh-Hant'")
        assert page.locator('html').get_attribute('lang') == wanted
        page.locator('#guideSkip').click()
        page.locator('#langToggle').click()
        assert page.locator('html').get_attribute('lang') == expected
        for route in ['talk', 'corpus', 'add', 'settings']:
            page.evaluate('(route) => location.hash = route', route)
            page.wait_for_timeout(500)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (locale, route)
            assert page.locator('#langToggle').is_visible()
            if route == 'corpus' and expected == 'en':
                page.locator('#wordList .word').first.click()
                assert 'Dictionary' in page.locator('#wordTitle a').inner_text()
            if route == 'talk':
                page.screenshot(path=str(SHOTS / f'lang-{locale}-mobile.png'))
        # Recognized and typed content remains Chinese even when it matches UI vocabulary.
        if expected == 'en':
            page.evaluate("location.hash = 'talk'; document.querySelector('#signSentence').textContent = '你好';")
            page.wait_for_timeout(100)
            assert page.locator('#signSentence').inner_text() == '你好'
            page.evaluate("document.querySelector('#colProg').textContent = '聚會（單詞）・第 2／10 個（大家已錄 3 次、2 人）'")
            page.wait_for_timeout(100)
            assert 'Meetings' in page.locator('#colProg').text_content()
            page.evaluate("document.querySelector('#toast').textContent = '3D 人像載入失敗，先用 2D 人像：WebGL unavailable'")
            page.wait_for_timeout(100)
            assert 'WebGL unavailable' in page.locator('#toast').text_content()
            assert '3D interpreter' in page.locator('#toast').text_content()
        assert not errors, errors
        context.close()
    context = browser.new_context(locale='en-US', viewport={'width': 1280, 'height': 800})
    page = context.new_page()
    page.add_init_script("localStorage.setItem('tsl-guided', '1')")
    page.goto(URL, wait_until='domcontentloaded')
    page.wait_for_timeout(1200)
    page.screenshot(path=str(SHOTS / 'lang-en-desktop.png'))
    context.close()
    browser.close()
print('Language, guide, persistence, data preservation and mobile layout passed')
