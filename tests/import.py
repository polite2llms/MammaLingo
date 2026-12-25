from playwright.sync_api import sync_playwright
URL = "file:///home/claude/italiano/dist/index.html"
SAMPLE = """ciao\thello
arrivederci\tgoodbye
ragazzi\tboys
mangio\tI eat
le mele\tthe apples
l’acqua\tthe water
bianche\twhite
sono\tI am / they are
la camera da letto\tthe bedroom
amiche;uova;città;laghi;capisco;ci alziamo;venerdì;perché;diciassette;buon appetito
"vado","parliamo","stanchi","vecchie","occhiali","zii"
"""
ENGLISH = "The quick brown fox jumps over the lazy dog. I do not know what to do, so I state the date and take a note."
def block(route): route.abort() if route.request.url.startswith("http") else route.continue_()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); ctx.route("**/*", block)
    pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(300)
    print("matches in sample:", pg.evaluate("t => IPP.findKnown(t).map(w => w.it)", SAMPLE))
    print("matches in plain English:", pg.evaluate("t => IPP.findKnown(t).map(w => w.it)", ENGLISH))
    print("everything matches itself:", pg.evaluate("() => IPP.ALL.filter(w => IPP.findKnown(w.it).indexOf(w) < 0).map(w => w.it)"))
    pg.goto(URL + "#progress"); pg.wait_for_timeout(300)
    pg.fill("#import-text", SAMPLE); pg.click("button:has-text('Find matching words')"); pg.wait_for_timeout(150)
    print("summary:", pg.locator(".import-result p").first.inner_text())
    pg.locator(".import").scroll_into_view_if_needed(); pg.screenshot(path="/home/claude/shots/i-import.png", full_page=False)
    pg.locator(".checklist input").first.uncheck(); pg.wait_for_timeout(50)
    label = pg.locator(".import-result .btn.primary").inner_text(); print("button:", label)
    pg.locator(".import-result .btn.primary").click(); pg.wait_for_timeout(200)
    print("flash:", pg.locator(".import .fb").inner_text()[:60], "| met now:", pg.evaluate("IPP.counts(IPP.ALL).met"))
    days = pg.evaluate("() => Object.values(IPP.S().items).map(r => Math.round((r.d - Date.now()) / 864e5))")
    print("levels:", sorted(set(pg.evaluate("() => Object.values(IPP.S().items).map(r => r.b)"))), "| first check in days: min", min(days), "max", max(days))
    # sorting a unit
    pg.goto(URL + "#unit-cibo"); pg.wait_for_timeout(200)
    pg.click("button:has-text('Sort the new words')"); pg.wait_for_timeout(100)
    n = 0
    while not pg.locator("h1:has-text('Fatto.')").count():
        pg.click("button:has-text('Show the meaning')")
        if n == 0: pg.screenshot(path="/home/claude/shots/i-sort.png")
        pg.click("button:has-text('I knew it')" if n % 3 else "button:has-text('New to me')"); n += 1
    print("sorted", n, "|", pg.locator(".lede").inner_text())
    print("unit now:", pg.evaluate("IPP.counts(IPP.UNIT_BY_ID.cibo.words)"), "| buttons:", pg.locator(".stack .btn span").all_inner_texts())
    print("errors:", errs)
    b.close()
