#!/usr/bin/env python3
"""Parse the vocabulary, validate it, and bundle everything into dist/index.html."""
import json, re, sys, unicodedata, pathlib

ROOT = pathlib.Path(__file__).parent
LANGS = ["it", "hr"]
POS = {"nm", "nf", "nn", "nmp", "nfp", "nnp", "v", "a", "ai", "x", "p", "num"}
JS = ["text.js", "listen.js"] + [f"lessons-{x}.js" for x in LANGS] + [f"lang-{x}.js" for x in LANGS] + ["core.js", "ui.js"]
ARTS = ["il ", "lo ", "la ", "i ", "gli ", "le ", "l'"]


def fold(s):
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def slug(s):
    s = fold(s).replace("'", "-").replace("đ", "d")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


def split_article(it):
    for a in ARTS:
        if it.startswith(a):
            return a.strip(), it[len(a):]
    return "", it


def expected_article(noun, pos):
    n = fold(noun)
    vowel = n[0] in "aeiou"
    impure = bool(re.match(r"(s[^aeiou]|z|gn|ps|x|y)", n))
    if pos == "nm":
        return "l'" if vowel else ("lo" if impure else "il")
    if pos == "nf":
        return "l'" if vowel else "la"
    if pos == "nmp":
        return "gli" if (vowel or impure) else "i"
    return "le"


# Croatian nouns whose ending does not show their gender.
HR_ODD = {"plan grada", "tata", "kolega", "posao", "ugao", "auto", "euro", "radio", "kilo", "taksi", "studeni", "hrvatski", "engleski",
          "obitelj", "kći", "sol", "večer", "noć", "jesen", "bol", "riječ", "momčad", "kokoš"}


def noun_problem(lang, it, pos):
    """What the ending or the article says about a noun, when that disagrees with its gender in the list."""
    if lang == "it":
        art, noun = split_article(it)
        exp = expected_article(noun, pos) if art else ""
        return f"article '{art}' but rule gives '{exp}'" if art != exp else ""
    last = it.split()[-1]
    if it in HR_ODD or last in HR_ODD:
        return ""
    if len(pos) == 3:
        exp = {"a": "nnp", "e": "nfp", "i": "nmp"}.get(last[-1])
    else:
        exp = {"a": "nf", "o": "nn", "e": "nn"}.get(last[-1], "nm")
    return f"ending suggests {exp}" if exp != pos else ""


def parse(lang):
    units, problems, seen = [], [], {}
    for f in sorted((ROOT / "data" / lang).glob("v*.txt")):
        for ln, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            line = line.rstrip()
            if not line:
                continue
            where = f"{lang}/{f.name}:{ln}"
            if line.startswith("## "):
                uid, en, it = line[3:].split("|")
                units.append({"id": uid, "en": en, "it": it, "words": []})
                continue
            parts = line.split("|")
            if len(parts) != 7:
                problems.append(f"{where}: {len(parts)} fields: {line[:50]}")
                continue
            pos, it, en, pic, s_it, s_en, note = [p.strip() for p in parts]
            if pos not in POS:
                problems.append(f"{where}: unknown pos {pos}")
            wid = slug(it) + "." + ("n" if pos.startswith("n") and pos != "num" else pos[0] if pos != "num" else "num")
            if wid in seen:
                problems.append(f"{where}: duplicate id {wid} (also {seen[wid]})")
            seen[wid] = where
            if pos in ("nm", "nf", "nmp", "nfp"):
                p = noun_problem(lang, it, pos)
                if p:
                    problems.append(f"{where}: {p} for {it} ({pos})")
            if s_it:
                m = re.findall(r"\{([^}]*)\}", s_it)
                if len(m) != 1:
                    problems.append(f"{where}: sentence needs exactly one {{target}}: {s_it}")
                if re.search(r"\s/|/\s|//|^/|/$", s_it):
                    problems.append(f"{where}: stray space or slash: {s_it}")
                if not s_en:
                    problems.append(f"{where}: sentence without translation")
            units[-1]["words"].append([wid, pos, it, en, pic, s_it, s_en, note])
    return units, problems


def main():
    courses, problems = {}, []
    for lang in LANGS:
        units, bad = parse(lang)
        problems += bad
        courses[lang] = {"units": units}
        print(f"{lang}: {len(units)} units, {sum(len(u['words']) for u in units)} words, {sum(1 for u in units for w in u['words'] if w[4])} with a picture")
    for p in problems:
        print("PROBLEM", p)
    if problems:
        sys.exit(1)
    if "--check" in sys.argv:
        return
    src = ROOT / "src"
    html = (src / "template.html").read_text(encoding="utf-8")
    data = json.dumps(courses, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    js = "\n".join((src / n).read_text(encoding="utf-8") for n in JS)
    assert "</script" not in js.lower()
    html = html.replace("/*__CSS__*/", (src / "styles.css").read_text(encoding="utf-8"))
    html = html.replace("/*__DATA__*/", data)
    html = html.replace("/*__JS__*/", js)
    out = ROOT / "dist"
    out.mkdir(exist_ok=True)
    (out / "index.html").write_text(html, encoding="utf-8")
    print(f"wrote dist/index.html ({len(html.encode('utf-8')) // 1024} KB)")


if __name__ == "__main__":
    main()
