#!/usr/bin/env python3
"""Parse the vocabulary, validate it, and bundle everything into dist/index.html."""
import json, re, sys, unicodedata, pathlib

ROOT = pathlib.Path(__file__).parent
POS = {"nm", "nf", "nmp", "nfp", "v", "a", "ai", "x", "p", "num"}
ARTS = ["il ", "lo ", "la ", "i ", "gli ", "le ", "l'"]


def fold(s):
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def slug(s):
    s = fold(s).replace("'", "-")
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


def parse():
    units, problems, seen = [], [], {}
    for f in sorted((ROOT / "data").glob("v*.txt")):
        for ln, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            line = line.rstrip()
            if not line:
                continue
            where = f"{f.name}:{ln}"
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
                art, noun = split_article(it)
                if art:
                    exp = expected_article(noun, pos)
                    if art != exp:
                        problems.append(f"{where}: article '{art}' but rule gives '{exp}' for {it} ({pos})")
            if s_it:
                m = re.findall(r"\{([^}]*)\}", s_it)
                if len(m) != 1:
                    problems.append(f"{where}: sentence needs exactly one {{target}}: {s_it}")
                if not s_en:
                    problems.append(f"{where}: sentence without translation")
            units[-1]["words"].append([wid, pos, it, en, pic, s_it, s_en, note])
    return units, problems


def main():
    units, problems = parse()
    total = sum(len(u["words"]) for u in units)
    with_pic = sum(1 for u in units for w in u["words"] if w[4])
    print(f"{len(units)} units, {total} words, {with_pic} with a picture")
    for u in units:
        print(f"  {u['id']:<18} {len(u['words']):>3}  {u['en']}")
    for p in problems:
        print("PROBLEM", p)
    if problems:
        sys.exit(1)
    if "--check" in sys.argv:
        return
    src = ROOT / "src"
    html = (src / "template.html").read_text(encoding="utf-8")
    data = json.dumps({"units": units}, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    js = "\n".join((src / n).read_text(encoding="utf-8") for n in ["lessons.js", "core.js", "ui.js"])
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
