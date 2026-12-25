import json
from playwright.sync_api import sync_playwright
URL = "file:///home/claude/italiano/dist/index.html"
OLD = {"v": 1, "items": {"ciao.p": {"b": 3, "d": 1, "t": 5, "n": 2, "l": 0}, "il-cane.n": {"b": 5, "d": 9e15, "t": 6, "n": 4, "l": 1}}, "verbs": {}, "gram": {}, "resetAt": 0, "opts": {"newPer": 8}}
def block(route): route.abort() if route.request.url.startswith("http") else route.continue_()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2); ctx.route("**/*", block)
    ctx.add_init_script("localStorage.setItem('italiano-piano-piano.v1', %s);" % json.dumps(json.dumps(OLD)))
    pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(400)
    print("title:", pg.title(), "| brand:", pg.locator(".brand").inner_text(), "| progress kept:", pg.evaluate("IPP.counts(IPP.ALL)"), "| option kept:", pg.evaluate("IPP.opt('newPer')"), "| errors:", errs)
    pg.screenshot(path="/home/claude/shots/r-today.png", clip={"x": 0, "y": 0, "width": 390, "height": 300})
    b.close()
