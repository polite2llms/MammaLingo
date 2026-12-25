from playwright.sync_api import sync_playwright
URL = "file:///home/claude/italiano/dist/index.html"
MOCK = """
window.__spoken = []; window.__reject = null;
window.claude = { use: async name => name === 'tts' ? Object.freeze({
  languages: async () => ['en', 'it', 'fr'],
  speak: (text, opts) => { window.__spoken.push([text, JSON.stringify(opts)]); return window.__reject ? Promise.reject({code: window.__reject, message: 'x'}) : Promise.resolve({playedMs: 500}); }
}) : null };
"""
def block(route): route.abort() if route.request.url.startswith("http") else route.continue_()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2); ctx.route("**/*", block); ctx.add_init_script(MOCK)
    pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(URL + "#progress"); pg.wait_for_timeout(500)
    print("device state:", pg.evaluate("IPP.speech.state"), "| engine:", pg.evaluate("IPP.speech.engine()"), "| claude offered:", pg.evaluate("!!IPP.speech.claude"))
    print("voice-from select present:", pg.locator("#opt-engine").count())
    pg.select_option("#opt-engine", "claude"); pg.wait_for_timeout(100)
    print("engine now:", pg.evaluate("IPP.speech.engine()"))
    pg.click("button:has-text('Test the voice')"); pg.wait_for_timeout(100)
    pg.goto(URL + "#today"); pg.wait_for_timeout(200)
    pg.click("button:has-text('Learn 6 new words')"); pg.wait_for_timeout(100)
    print("spoken after opening a new card (should be only the test phrase):", pg.evaluate("window.__spoken"))
    pg.locator(".card .say").first.click(); pg.wait_for_timeout(100)
    pg.locator(".card .slow").first.click(); pg.wait_for_timeout(100)
    print("spoken after tapping:", pg.evaluate("window.__spoken.slice(1)"))
    pg.evaluate("window.__reject = 'rate_limited'"); pg.locator(".card .say").first.click(); pg.wait_for_timeout(150)
    print("toast:", pg.locator("#toast").inner_text())
    pg.screenshot(path="/home/claude/shots/v-toast.png")
    # device engine: a tap that never produces sound should raise the hint once
    pg.evaluate("() => { window.__reject = null; IPP.setOpt('engine', 'device'); document.getElementById('toast').hidden = true; }")
    pg.locator(".card .say").first.click(); pg.wait_for_timeout(4600)
    print("device hint visible:", pg.locator("#toast").is_visible(), "|", pg.locator("#toast").inner_text()[:70])
    print("errors:", errs)
    # without Claude at all
    ctx2 = b.new_context(viewport={"width": 390, "height": 844}); ctx2.route("**/*", block); pg2 = ctx2.new_page(); e2 = []
    pg2.on("pageerror", lambda e: e2.append(str(e)))
    pg2.goto(URL + "#progress"); pg2.wait_for_timeout(500)
    print("standalone: engine", pg2.evaluate("IPP.speech.engine()"), "| voice-from select:", pg2.locator("#opt-engine").count(), "| errors:", e2)
    b.close()
