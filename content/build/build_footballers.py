#!/usr/bin/env python3
"""Met en forme content/foot/raw.json pour les jeux de foot (voir fetch_footballers.py).

Écrit apps/web/public/content/foot/players.v1.json, au format RawDb de apps/web/src/foot/db.ts.
Usage : python3 content/build/build_footballers.py
"""
import collections
import json
import pathlib
import re
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parents[2]
RAW = json.loads((ROOT / "content/foot/raw.json").read_text())
OUT = ROOT / "apps/web/public/content/foot/players.v1.json"
LANGS = ("fr", "en", "es")
TROPHIES = {"wc", "euro", "copa", "can", "ucl", "uel", "ballon"}
AWARDS = {"goldenboy", "pichichi", "eplboot", "afoty"}  # non utilisés par les jeux
NATIONAL = re.compile(r"national|équipe d|selecci|sélection", re.I)
YOUTH = re.compile(r"under-?\s?\d|\bU-?\d\d|moins de|sub-?\s?\d|espoirs|youth|juvenil [ab]|Olympic (?=.*team)|olympique de football|olímpic|A'|\bB national|selección B|academy|centre de formation|cantera", re.I)
RESERVE = re.compile(r"\b(B|C|II|III|2|Castilla|Atlètic|Jong .*|réserve|reserves?|Primavera)$|^Jong ", re.I)
LEGAL = re.compile(r"\b(?:Football Club|Fútbol Club|Futbol Club|Club de Fútbol|Futebol Clube|Fußball-Club|Association Football Club|A\.?F\.?C\.?|F\.?C\.?|C\.?F\.?)(?=\s|$)")
# Noms d'usage des clubs les plus cités, quand le nom officiel est lourd ou ambigu.
CLUBS = json.loads((ROOT / "content/foot/clubs.json").read_text()) if (ROOT / "content/foot/clubs.json").exists() else {}
POS = json.loads((ROOT / "content/foot/positions.json").read_text())


def labels(e: dict) -> list[str]:
    lab = e["labels"]
    base = lab.get("mul") or lab.get("en") or lab.get("fr") or lab.get("es") or ""
    return [lab.get(l) or base for l in LANGS]


def pack(three: list[str]):
    return three[0] if len(set(three)) == 1 else three


def tidy(club: str) -> str:
    if re.match(r"\d", club):
        return club
    out = re.sub(r"\s+", " ", LEGAL.sub("", club)).strip(" -,.")
    return out if len(out) > 3 else club


def fold(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if c.isalnum())


UK = "Q145"
SAME = {"Q756617": "Q35", "Q29999": "Q55", "Q713750": "Q183", "Q37024": "Q403"}  # royaumes de Danemark et des Pays-Bas, RFA, Serbie-et-Monténégro
JAPAN = "Q17"
# Connus pour autre chose que le football : Bohr, Orbán, Iglesias, Borissov, Beneš, Nesbø, et deux fiches gonflées par des robots.
OTHERS = {"Q7085", "Q57641", "Q122003", "Q57775", "Q152274", "Q202693", "Q108153171", "Q107674650"}
# « Wing half » désigne presque toujours un ailier dans Wikidata, sauf ici : Ryan Giggs, David Silva, Clarence Seedorf, Santiago Cazorla, Georginio Wijnaldum, Rodrigo de Paul, Javier Pastore, Bill Shankly, Bernardo Silva.
FIX_POS = dict.fromkeys(("Q10524", "Q161069", "Q484909", "Q185225", "Q372379", "Q6110670", "Q276434", "Q207457", "Q15521306"), "M")
teams, countries = RAW["clubs"], RAW["countries"]
by_name = {fold(v): q for q, e in countries.items() for v in e["labels"].values()}


def is_national(q: str) -> bool:
    return bool(NATIONAL.search(" ".join(teams[q]["labels"].values()))) and "Q476028" not in teams[q]["kind"]


def senior_nation(q: str):
    """Pays d'une sélection A : l'Angleterre et non le Royaume-Uni, mais l'Espagne et non la Catalogne."""
    if not is_national(q) or YOUTH.search(" ".join(teams[q]["labels"].values())):
        return None
    text = teams[q]["labels"].get("en") or ""
    named = by_name.get(fold(re.sub(r"\s+(men's |women's )?national.*$", "", text)))
    of = teams[q]["country"]
    if named and (named in of or UK in of):
        return None if named == UK else named  # l'équipe olympique britannique
    return next((c for c in of if fold(countries[c]["labels"].get("en") or "?") in fold(text)), None)


def nation(p: dict):
    """Sélection A la plus portée (à défaut la dernière), sinon celle déclarée, sinon la nationalité."""
    caps = lambda x: int(x) if x and x.lstrip("+").isdigit() else 0
    seniors = [(caps(t[3]), t[1] or "", n) for t in p["teams"] if t[0] in teams for n in [senior_nation(t[0])] if n]
    if not all(s[0] for s in seniors):
        seniors = [(0, *s[1:]) for s in seniors]
    return max(seniors)[-1] if seniors else (p["nation"] or p["citizen"] or [None])[0]


def is_club(q: str) -> bool:
    e = teams.get(q)
    text = labels(e) if e else [""]
    return bool(text[0]) and not is_national(q) and not YOUTH.search(" ".join(text)) and (not any(RESERVE.search(x) for x in text) or "Willem II" in text[1]) and "Q2412834" not in e["kind"]


def career(p: dict) -> list[list[int]]:
    born = int(p["born"][:4])
    out = []
    for q, start, end, games in p["teams"]:
        if not is_club(q) or games in ("0", "+0"):
            continue
        a, b = (int(x[:4]) if x and x[:4].isdigit() else 0 for x in (start, end))
        if a and a < born + 14:
            continue  # école de foot
        out.append([int(q[1:]), a, b])
    dated = {s[0] for s in out if s[1] or s[2]}
    out = [s for s in out if s[1] or s[2] or s[0] not in dated]
    out.sort(key=lambda s: s[1] or s[2] or 9998)
    for i, s in enumerate(out):
        later = out[i + 1][1] if i + 1 < len(out) else 0
        if s[1] and not s[2]:
            s[2] = later or (9999 if born >= 1984 else s[1])
        if s[2] and not s[1]:
            s[1] = s[2]
    merged = []
    for s in out:  # prêt puis achat : un seul passage
        if merged and merged[-1][0] == s[0] and (not s[1] or s[1] <= merged[-1][2] + 1):
            merged[-1][2] = max(merged[-1][2], s[2])
        elif s not in merged:
            merged.append(s)
    return merged


tags = collections.defaultdict(list)
for tag, ids in RAW["cats"].items():
    if tag not in AWARDS:
        for q in ids:
            tags[q].append(tag.replace("_f", ""))

# Des robots ont écrit la fiche de presque tous les Japonais dans trente langues : 25 de moins sans titre ni grand championnat.
players, dropped = [], collections.Counter()
for q, p in RAW["players"].items():
    if not re.match(r"\d{4}-", p["born"] or ""):
        p["born"] = None  # « valeur inconnue » dans Wikidata
    kinds = [POS[x] for x in p["position"] if x in POS]
    pos = max(kinds, key=lambda k: (kinds.count(k), "GDMA".index(k)), default=None)  # à égalité, le plus offensif
    n = nation(p) if p["born"] else None
    n = SAME.get(n, n)
    clubs = career(p) if p["born"] else []
    pos = FIX_POS.get(q, pos)
    why = "autre métier" if q in OTHERS else "naissance" if not p["born"] else "poste" if not pos else "pays" if n not in countries else "clubs" if not clubs else None
    if why:
        dropped[why] += 1
        continue
    name = [re.sub(r"\s*\(.*\)$", "", x) for x in labels(p)]
    seen, alias = {fold(x) for x in name}, []
    if " " not in name[1]:  # « Francisco Román Alarcón » : tout le monde dit Isco
        alias += [x for x in dict.fromkeys(name) if x != name[1]]
        name = [name[1] if " " in x else x for x in name]
    for a in [x for l in ("fr", "en", "es", "mul") for x in p["aliases"].get(l, [])]:
        if fold(a) and fold(a) not in seen and len(a.split()) <= 3 and len(a) <= 28 and re.match(r"^[\w\s.'’-]+$", a) and a.isascii() | bool(re.search(r"[À-ž]", a)):
            seen.add(fold(a))
            alias.append(a)
    players.append([int(q[1:]), pack(name), alias[:6], int(p["born"][:4]), int(n[1:]), pos, clubs, sorted(set(tags[q])), p["langs"] - (25 if n == JAPAN and not tags[q] else 0)])
players.sort(key=lambda p: -p[8])

used = collections.Counter(c for p in players for c in {s[0] for s in p[6]})
names, taken = {}, {}
for c, _ in used.most_common():
    full = labels(teams[f"Q{c}"])
    short = CLUBS.get(f"Q{c}") or [tidy(x) for x in full]
    short = [short] * 3 if isinstance(short, str) else short
    names[c] = [f if taken.get((l, fold(s)), c) != c else s for l, s, f in zip(LANGS, short, full)]
    for l, s in zip(LANGS, names[c]):
        taken.setdefault((l, fold(s)), c)
nations = collections.Counter(p[4] for p in players)
top = players[:1200]  # un critère doit parler à tous : on compte parmi les joueurs les plus connus
known = lambda ok, n, m: sum(map(ok, top)) >= n and sum(map(ok, players)) >= m
cats = [f"c:{c}" for c, _ in used.most_common(200) if JAPAN not in teams[f"Q{c}"]["country"] and known(lambda p: any(s[0] == c for s in p[6]), 18, 45)]
cats += [f"n:{n}" for n, _ in nations.most_common(60) if known(lambda p: p[4] == n, 7, 30)]
cats += [f"t:{t}" for t in sorted({t for p in players for t in p[7]}) if known(lambda p: t in p[7], 15, 30)]

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps({"clubs": [[c, pack(n)] for c, n in names.items()], "nations": [[n, pack(labels(countries[f"Q{n}"]))] for n in nations], "cats": cats, "players": players}, ensure_ascii=False, separators=(",", ":")))
print(len(players), "joueurs ;", dict(dropped), "écartés ;", len(names), "clubs ;", len(cats), "critères ;", OUT.stat().st_size // 1024, "Ko")

if __name__ == "__main__":
    show = {c: n for c, n in names.items()}
    print("clubs :", ", ".join(f"{show[int(c[2:])][0]}|{show[int(c[2:])][1]}|{show[int(c[2:])][2]}={c[2:]}" for c in cats if c[0] == "c"))
    print("sélections :", ", ".join(labels(countries["Q" + c[2:]])[0] for c in cats if c[0] == "n"), "| autres :", [c for c in cats if c[0] == "t"])
