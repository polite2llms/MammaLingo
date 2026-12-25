import sys, json, random
from playwright.sync_api import sync_playwright
URL = "file:///home/claude/italiano/dist/index.html"
SH = "/home/claude/shots/"
random.seed(4)

def block(route):
    u = route.request.url
    route.abort() if u.startswith("http") else route.continue_()

def answer_all(pg, shots=None, tag="", correct_bias=0.7, limit=200):
    """Drive a session to its summary. Returns number of steps."""
    n = 0
    while n < limit:
        n += 1
        if pg.locator("h1:has-text('Fatto.')").count(): return n
        if pg.locator("button:has-text('Show the meaning')").count():
            pg.click("button:has-text('Show the meaning')")
            if shots is not None and "intro" not in shots:
                shots["intro"] = True; pg.screenshot(path=SH + tag + "intro.png")
            pg.click("button:has-text('Learn this word')"); continue
        if pg.locator(".optb").count():
            opts = pg.locator(".optb")
            pg.wait_for_timeout(20)
            # find the right one through the page's own data, to steer the mix of right and wrong
            idx = pg.evaluate("""() => { const b=[...document.querySelectorAll('.optb')]; return b.length; }""")
            pick = random.randrange(idx)
            opts.nth(pick).click()
            kind = "mc"
        elif pg.locator("#answer").count():
            if random.random() < 0.5:
                pg.fill("#answer", "xyz"); pg.click("button:has-text('Check')")
            else:
                pg.click("button:has-text('Show me')")
            kind = "type"
        elif pg.locator(".bank .tile").count():
            while pg.locator(".bank .tile").count():
                pg.locator(".bank .tile").first.click()
            pg.click("button:has-text('Check')")
            kind = "build"
        else:
            raise RuntimeError("unknown state: " + pg.inner_text("#app")[:300])
        if shots is not None and kind not in shots:
            shots[kind] = True; pg.screenshot(path=SH + tag + kind + ".png", full_page=True)
        pg.locator(".after .btn.primary").click()
    raise RuntimeError("session did not end")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    ctx.route("**/*", block)
    pg = ctx.new_page()
    errs = []
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "ERR_FAILED" not in m.text else None)
    pg.on("pageerror", lambda e: errs.append("PAGEERROR " + str(e)))
    pg.goto(URL); pg.wait_for_timeout(400)

    # ---- judging typed answers ----
    cases = pg.evaluate("""() => {
      const W = IPP.WORDS, out = [];
      const t = (id, type, given) => { const q = IPP.makeQ(W[id], type); const r = q.check(given); out.push([id, given, r.ok, (r.soft||r.why||'').replace(/<[^>]+>/g,'')]); };
      ['il cane','cane','la cane','un cane','il canne','il gatto','il cano','hund'].forEach(g => t('il-cane.n','type_it',g));
      ['la città','la citta',"citta'"].forEach(g => t('la-citta.n','type_it',g));
      ["l'acqua",'l acqua','lacqua','la acqua','acqua'].forEach(g => t('l-acqua.n','type_it',g));
      ['lo zio','il zio','zio'].forEach(g => t('lo-zio.n','type_it',g));
      ['fra','tra'].forEach(g => t('tra.x','type_it',g));
      ['la strada'].forEach(g => t('la-via.n','type_it',g));
      ['il problema','la problema'].forEach(g => t('il-problema.n','type_it',g));
      ['gli occhiali','i occhiali'].forEach(g => t('gli-occhiali.n','type_it',g));
      ['nono','nonno'].forEach(g => t('il-nonno.n','type_it',g));
      const v = (inf,i,g) => { const q = IPP.verbQ(inf,i,true); const r = q.check(g); out.push([inf+'/'+i, g, r.ok, (r.soft||r.why||'').replace(/<[^>]+>/g,'')]); };
      v('andare',0,'vado'); v('andare',0,'va'); v('andare',0,'ando'); v('alzarsi',0,'alzo'); v('potere',2,'puo'); v('cercare',1,'cerci'); v('mangiare',3,'mangiiamo'); v('capire',0,'capo'); v('parlare',4,'parlete'); v('vestirsi',5,'si vestono');
      const bq = IPP.makeQ(W['non.x'],'build'); out.push(['build', bq.solution.join('|'), bq.check(bq.solution).ok, bq.check(bq.solution.slice().reverse()).why.replace(/<[^>]+>/g,'')]);
      return out; }""")
    for c in cases: print("  ", c)

    # ---- every word can produce every question type without throwing ----
    probs = pg.evaluate("""() => { const bad=[]; const types=['mc_it_en','mc_en_it','listen_mc','cloze_mc','cloze_type','type_it','listen_type','build','listen_build'];
      IPP.ALL.forEach(w => types.forEach(t => { try { const q=IPP.makeQ(w,t); if(q.mode==='mc'){ if(q.options.length<4) bad.push([w.id,t,'only '+q.options.length+' options']); const labs=q.options.map(o=>IPP.clean(o.label)); if(new Set(labs).size!==labs.length) bad.push([w.id,t,'duplicate option '+labs.join('/')]); if(q.options.filter(o=>o.ok).length!==1) bad.push([w.id,t,'ok count']); } } catch(e){ bad.push([w.id,t,String(e)]); } }));
      return bad; }""")
    print("question problems:", probs[:20], len(probs))
    stats = pg.evaluate("""() => { let b=0,ct=0,cm=0; IPP.ALL.forEach(w=>{ if(IPP.tilesOf(w)) b++; if(w.target) cm++; if(w.target && IPP.clean(w.target)===IPP.clean(w.bare)) ct++; }); return {build:b, cloze:cm, clozeType:ct}; }""")
    print("exercise coverage:", stats)

    # ---- first-run screen, then a learn session ----
    pg.screenshot(path=SH + "p-today-first.png", full_page=True)
    shots = {}
    pg.click("button:has-text('Learn 6 new words')")
    pg.screenshot(path=SH + "p-newword.png")
    steps = answer_all(pg, shots, "p-")
    pg.screenshot(path=SH + "p-summary.png", full_page=True)
    print("learn session steps:", steps, "| met:", pg.evaluate("IPP.counts(IPP.ALL).met"))
    pg.click("button:has-text('Done for now')"); pg.wait_for_timeout(100)

    # ---- make everything due, then review ----
    pg.evaluate("() => { const it=IPP.S().items; for (const k in it) it[k].d = Date.now()-1000; }")
    pg.goto(URL + "#words"); pg.wait_for_timeout(200); pg.goto(URL + "#today"); pg.wait_for_timeout(200)
    pg.screenshot(path=SH + "p-today-due.png", full_page=True)
    before = pg.evaluate("Object.values(IPP.S().items).map(r=>r.b).join('')")
    pg.click("button:has-text('Review')"); steps = answer_all(pg)
    after = pg.evaluate("Object.values(IPP.S().items).map(r=>r.b).join('')")
    print("review steps:", steps, "levels", before, "->", after)
    pg.click("button:has-text('Done for now')")

    # ---- units, a unit page, an open word ----
    pg.goto(URL + "#words"); pg.wait_for_timeout(200); pg.screenshot(path=SH + "p-words.png")
    pg.goto(URL + "#unit-cibo"); pg.wait_for_timeout(200)
    pg.locator(".wbtn").nth(1).click(); pg.screenshot(path=SH + "p-unit.png", full_page=False)
    pg.click("button:has-text('I already know this unit')"); pg.click("button:has-text('Yes, mark them')"); pg.wait_for_timeout(100)
    print("after marking unit known:", pg.evaluate("IPP.counts(IPP.UNIT_BY_ID.cibo.words)"))
    pg.fill  # no-op

    # ---- search ----
    pg.goto(URL + "#words"); pg.wait_for_timeout(150); pg.fill("#word-search", "citta"); pg.wait_for_timeout(100)
    print("search 'citta':", pg.locator(".wlist:not([hidden]) .w-it").all_inner_texts()[:5])

    # ---- verbs ----
    pg.goto(URL + "#verbs"); pg.wait_for_timeout(200); pg.screenshot(path=SH + "p-verbs.png", full_page=True)
    pg.goto(URL + "#verbo-ire"); pg.wait_for_timeout(200); pg.screenshot(path=SH + "p-verb-lesson.png", full_page=True)
    shots = {}
    pg.click("button:has-text('Practise these verbs')"); steps = answer_all(pg, shots, "p-verb-")
    print("verb drill steps:", steps, "| verb records:", pg.evaluate("Object.keys(IPP.S().verbs).length"))
    pg.click("button:has-text('Done for now')")
    pg.goto(URL + "#verbs"); pg.wait_for_timeout(100); pg.click("button:has-text('Mixed drill')"); answer_all(pg); pg.click("button:has-text('Done for now')")

    # ---- grammar ----
    pg.goto(URL + "#regola-preposizioni"); pg.wait_for_timeout(200); pg.screenshot(path=SH + "p-grammar-lesson.png", full_page=True)
    shots = {}
    pg.click("button:has-text('Practise')"); steps = answer_all(pg, shots, "p-gram-")
    print("grammar steps:", steps, "| score:", pg.evaluate("JSON.stringify(IPP.S().gram)"))
    pg.click("button:has-text('Done for now')")
    for l in ["nomi","articoli","un-una","aggettivi","negazione","domande"]:
        pg.goto(URL + "#regola-" + l); pg.wait_for_timeout(80); pg.click("button:has-text('Practise')"); answer_all(pg); pg.click("button:has-text('Done for now')")
    pg.goto(URL + "#verbo-piacere"); pg.wait_for_timeout(80); pg.click("button:has-text('Practise')"); answer_all(pg); pg.click("button:has-text('Done for now')")

    # ---- progress, backup round trip, reset ----
    pg.goto(URL + "#progress"); pg.wait_for_timeout(200); pg.screenshot(path=SH + "p-progress.png", full_page=True)
    code = pg.evaluate("IPP.exportCode()"); met = pg.evaluate("IPP.counts(IPP.ALL).met")
    pg.click("button:has-text('Erase all Italian progress')"); pg.click("button:has-text('Erase everything')"); pg.wait_for_timeout(100)
    print("after reset met:", pg.evaluate("IPP.counts(IPP.ALL).met"))
    pg.evaluate("() => { IPP.S().resetAt = 0; }")
    pg.fill("#backup", code); pg.click("button:has-text('Restore from the box')"); pg.wait_for_timeout(100)
    print("after restore met:", pg.evaluate("IPP.counts(IPP.ALL).met"), "expected", met)
    pg.reload(); pg.wait_for_timeout(300)
    print("after reload met:", pg.evaluate("IPP.counts(IPP.ALL).met"))

    # ---- more learn sessions in other units to exercise every exercise type ----
    for u in ["verbi-essenziali", "aggettivi", "frasi", "numeri", "dove"]:
        pg.goto(URL + "#unit-" + u); pg.wait_for_timeout(100)
        pg.locator("button:has-text('Learn')").first.click(); answer_all(pg); pg.click("button:has-text('Done for now')")
    pg.evaluate("() => { const it=IPP.S().items; for (const k in it) { it[k].d = Date.now()-1000; it[k].b = 4; } }")
    pg.goto(URL + "#progress"); pg.wait_for_timeout(100); pg.goto(URL + "#today"); pg.wait_for_timeout(100)
    shots = {}
    pg.click("button:has-text('Review')"); answer_all(pg, shots, "p-rev-"); pg.click("button:has-text('Done for now')")
    print("ERRORS:", errs)

    # ---- desktop, dark ----
    d = b.new_context(viewport={"width": 1280, "height": 860}, color_scheme="dark", storage_state=ctx.storage_state())
    d.route("**/*", block)
    dp = d.new_page(); derr = []
    dp.on("pageerror", lambda e: derr.append(str(e)))
    dp.goto(URL); dp.wait_for_timeout(300); dp.screenshot(path=SH + "d-today.png")
    dp.goto(URL + "#unit-natura"); dp.wait_for_timeout(200); dp.locator(".wbtn").nth(17).click(); dp.screenshot(path=SH + "d-unit.png")
    dp.goto(URL + "#verbo-essere-avere"); dp.wait_for_timeout(200); dp.screenshot(path=SH + "d-lesson.png")
    print("desktop errors:", derr)
    b.close()
