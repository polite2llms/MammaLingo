import sys, json
from playwright.sync_api import sync_playwright
URL = "file:///home/claude/italiano/dist/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 390, "height": 844})
    errs = []
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errs.append("PAGEERROR " + str(e)))
    pg.goto(URL); pg.wait_for_timeout(500)
    print("errors:", [e for e in errs if "fonts.g" not in e and "ERR_" not in e])
    verbs = pg.evaluate("IPP.VERBS.filter(w=>w.it!=='piovere').map(w=>[w.it, IPP.conj(w.it).join(', '), IPP.verbInfo(w.it).kind])")
    for v in verbs: print(f"{v[0]:<14}{v[2]:<10}{v[1]}")
    print("groups:", json.dumps(pg.evaluate("IPP.VERB_GROUPS"), ensure_ascii=False))
    adjs = pg.evaluate("IPP.ALL.filter(w=>w.cls==='a').map(w=>[w.it, (IPP.adjForms(w)||{forms:['(invariable)']}).forms.join(' ')])")
    for a in adjs: print(f"{a[0]:<14}{a[1]}")
    b.close()
