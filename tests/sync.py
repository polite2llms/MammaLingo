import json
from playwright.sync_api import sync_playwright
URL = "file:///home/claude/italiano/dist/index.html"
MOCK = """
(() => {
  const deepFreeze = o => { if (o && typeof o === 'object') { Object.values(o).forEach(deepFreeze); Object.freeze(o); } return o; };
  const copy = o => JSON.parse(JSON.stringify(o));
  window.__store = __STORE__; window.__writes = []; window.__failSet = __FAIL__;
  const snap = (id, v) => ({id, exists: v !== undefined, data: () => v === undefined ? undefined : deepFreeze(copy(v)), metadata: {fromCache: false, hasPendingWrites: false}});
  const db = {
    collection: path => ({ get: async () => { const docs = Object.keys(window.__store).filter(k => k.startsWith(path + '/')).map(k => snap(k.slice(path.length + 1), window.__store[k])); return {docs, size: docs.length, empty: !docs.length, metadata: {fromCache: false}}; } }),
    doc: path => { if (path.split('/').length % 2) throw new TypeError('odd path ' + path); return {
      get: async () => snap(path.split('/').pop(), window.__store[path]),
      set: async data => { if (window.__failSet) throw {code: 'invalid_argument', message: 'no'}; if (Object.isFrozen(data)) throw new Error('frozen body'); window.__store[path] = copy(data); window.__writes.push(path.split('/').pop()); } }; }
  };
  window.claude = { use: async name => name === 'db' ? Object.freeze(db) : name === 'user' ? Object.freeze({id: async () => 'u_test'}) : null };
})();
"""
def block(route):
    route.abort() if route.request.url.startswith("http") else route.continue_()

def run(p, store, fail=False, local=None, label=""):
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}); ctx.route("**/*", block)
    ctx.add_init_script(MOCK.replace("__STORE__", json.dumps(store)).replace("__FAIL__", "true" if fail else "false"))
    if local is not None:
        ctx.add_init_script("if (!localStorage.getItem('italiano-piano-piano.v1')) localStorage.setItem('italiano-piano-piano.v1', %s);" % json.dumps(json.dumps(local)))
    pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "ERR_FAILED" not in m.text else None)
    pg.goto(URL); pg.wait_for_timeout(800)
    return b, pg, errs

NOW = 1797370000000
P = "data/users/u_test/"
with sync_playwright() as p:
    # 1+2: fresh device, account already has progress; then learn a word and grade a synced one
    store = {P + "w-saluti": {"items": {"ciao.p": {"b": 3, "d": NOW - 5, "t": NOW - 1000, "n": 2, "l": 0}, "grazie.p": {"b": 2, "d": NOW + 9e8, "t": NOW - 900, "n": 1, "l": 1}}},
             P + "verbs": {"verbs": {"andare|0": {"c": 2, "w": 1, "t": NOW - 500}}}, P + "misc": {"gram": {"nomi": {"best": 7, "last": 7, "total": 10, "t": NOW - 400}}, "resetAt": 0}}
    b, pg, errs = run(p, store)
    print("1 state:", pg.evaluate("IPP.sync.state"), "| met:", pg.evaluate("IPP.counts(IPP.ALL).met"), "| verbs:", pg.evaluate("Object.keys(IPP.S().verbs)"), "| gram:", pg.evaluate("Object.keys(IPP.S().gram)"), "| writes:", pg.evaluate("window.__writes"))
    print("  today text:", pg.inner_text(".lede")[:90])
    pg.evaluate("() => { IPP.gradeRight('ciao.p'); IPP.learn('prego.p'); IPP.verbMark('andare', 0, true); }")
    pg.wait_for_timeout(2600)
    print("2 writes:", pg.evaluate("window.__writes"), "| remote saluti:", pg.evaluate("Object.entries(window.__store['%sw-saluti'].items).map(([k,v])=>k+':'+v.b)" % P), "| errors:", errs)
    b.close()

    # 3: device with local progress, empty account
    local = {"v": 1, "items": {"il-cane.n": {"b": 2, "d": NOW, "t": NOW - 100, "n": 1, "l": 0}}, "verbs": {}, "gram": {}, "resetAt": 0, "opts": {}}
    b, pg, errs = run(p, {}, local=local); pg.wait_for_timeout(2500)
    print("3 state:", pg.evaluate("IPP.sync.state"), "| writes:", pg.evaluate("window.__writes"), "| errors:", errs)
    b.close()

    # 4: account was reset on another device after this device's records were made
    store = {P + "misc": {"gram": {}, "resetAt": NOW}}
    b, pg, errs = run(p, store, local=local)
    print("4 met after remote reset:", pg.evaluate("IPP.counts(IPP.ALL).met"), "| errors:", errs)
    b.close()

    # 5: a viewer who is not allowed to write
    b, pg, errs = run(p, {}, fail=True, local=local); pg.wait_for_timeout(2500)
    pg.evaluate("() => { IPP.learn('ciao.p'); }"); pg.wait_for_timeout(300)
    print("5 state:", pg.evaluate("IPP.sync.state"), "| met:", pg.evaluate("IPP.counts(IPP.ALL).met"), "| errors:", errs)
    pg.goto(URL + "#progress"); pg.wait_for_timeout(200)
    print("  storage line:", pg.locator("h2:has-text('Where your progress is kept') + p").inner_text()[:80])
    b.close()
