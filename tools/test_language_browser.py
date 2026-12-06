from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(headless=True, args=['--no-sandbox'])
 for locale,expected in [('zh-TW','zh-Hant'),('en-US','en'),('ja-JP','en')]:
  c=b.new_context(locale=locale,viewport={'width':390,'height':844})
  page=c.new_page(); page.add_init_script("localStorage.setItem('tsl-guided','1')"); page.goto('http://127.0.0.1:18765/', wait_until='domcontentloaded'); page.wait_for_timeout(1500)
  assert page.locator('html').get_attribute('lang') == expected, (locale,page.locator('html').get_attribute('lang'))
  page.locator('#langToggle').click(); wanted='en' if expected=='zh-Hant' else 'zh-Hant'
  assert page.locator('html').get_attribute('lang')==wanted
  page.reload(wait_until='domcontentloaded'); assert page.locator('html').get_attribute('lang')==wanted
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  c.close()
 b.close()
