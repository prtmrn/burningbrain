#!/usr/bin/env python3
"""Ajoute des questions aux banques traduites (EN, ES), sans toucher aux réponses déjà là.

- extra/shared.txt : « id|texte EN|texte ES » ; fiches françaises de noms propres, valables
  telles quelles dans les trois langues (extra/names.txt donne les noms qui changent).
- extra/en.txt, extra/es.txt : « @id|difficulté|question », puis « palier: réponse=alias, réponse ».
Rejouable sans effet : une question ajoutée ici est refaite à neuf à la même place.

Usage : python3 content/i18n/add_extra.py
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "build"))
from apply_additions import key  # noqa: E402

FR = json.loads((HERE.parent / "banks/general.json").read_text())
QUIPS = {
    "en": {"t2": "A well-known trap: lots of people think of it first.", "t6": "Didn't see that one coming."},
    "es": {"t2": "Una trampa conocida: mucha gente lo piensa primero.", "t6": "Esa no la esperábamos."},
}
FAMOUS = {  # connues de tous : « facile » même si la fiche française est classée plus dure
    "gen-super-heros", "gen-tennis", "gen-starwars-perso", "gen-got-perso", "gen-acteur-us", "gen-chanteur-us",
    "gen-pilote-f1", "gen-marque-sport", "gen-rock-70", "ent-metal", "ent-musique-03", "ent-jeux-09", "ent-jeux-13",
    "ent-jeux-14", "spo-nba-joueur", "spo-foot-sudam", "geo-monde-04", "sci-techno-02",
}
PERSON = re.compile(r"un (o una tenista|superhéroe|personaje|director|actor|piloto|ganador|músico|DJ|futbolista|jugador|nadador|cantante)|una modelo")
ES_HP = [("Moaning Myrtle", "Myrtle la Llorona"), ("Mad-Eye Moody", "Ojoloco Moody"), ("Wormtail", "Colagusano"),
         ("Nearly Headless Nick", "Nick Casi Decapitado"), ("Bloody Baron", "Barón Sanguinario"), ("Fat Lady", "Dama Gorda"),
         ("Fat Friar", "Fraile Gordo"), ("Grey Lady", "Dama Gris"), ("Tom the barman", "Tom el tabernero"), ("Mrs ", "Señora "),
         ("Mr ", "Señor "), ("Professor McGonagall", "Profesora McGonagall"), ("Professor Sprout", "Profesora Sprout"),
         ("Professor Trelawney", "Profesora Trelawney"), ("Professor Sinistra", "Profesora Sinistra"),
         ("Professor Burbage", "Profesora Burbage"), ("Professor Grubbly", "Profesora Grubbly"), ("Professor ", "Profesor "),
         ("Madame ", "Madame "), ("Madam ", "Señora "), ("Uncle ", "Tío "), ("Aunt ", "Tía ")]


def sheet(pid: str, rows: list, lang: str) -> dict:
    """rows : (palier, [réponse, alias…]) ; une réponse déjà vue ne fait que donner ses alias."""
    entries, seen = [], {}
    for tier, names in rows:
        e = seen.get(key(names[0]))
        if e is None:
            e = {"answer": names[0][0].upper() + names[0][1:], "tier": tier, "aliases": []}
            if tier in QUIPS[lang]:
                e["quip"] = QUIPS[lang][tier]
            entries.append(e)
            seen[key(names[0])] = e
        for n in names[1:]:
            if key(n) and key(n) not in seen:
                seen[key(n)] = e
                e["aliases"].append(n)
    return {"promptId": pid, "contentVersion": 2, "entries": entries}


def shared(lang: str):
    col = ("en", "es").index(lang) + 1
    names = {c[0]: c[col].split("=") for c in (l.split("|") for l in (HERE / "extra/names.txt").read_text().splitlines())}
    level = {p["id"]: p["difficulty"] for p in FR["prompts"]}
    for line in (HERE / "extra/shared.txt").read_text().splitlines():
        pid, *texts = line.split("|")
        rows = []
        for e in FR["sheets"][pid]["entries"]:
            new = names.get(e["answer"])
            aliases = list(e["aliases"])
            if new is None and pid in ("ent-jeux-12", "ent-jeux-15") and aliases and re.search(r"[éèêàç]| : |\b(le|la|les|du|des|et)\b", e["answer"], re.I):
                new = [aliases.pop(0)]  # titre français : le titre d'origine est le premier alias
            rows.append((e["tier"], [*(new or []), e["answer"], *aliases]))
        verb = "Name " if lang == "en" else "Nombra a " if PERSON.match(texts[1]) else "Nombra "
        yield pid, "easy" if pid in FAMOUS else level[pid], verb + texts[col - 1], rows


def written(lang: str):
    blocks = {}
    for f in ("en", lang):
        pid = None
        for n, line in enumerate((HERE / f"extra/{f}.txt").read_text().splitlines(), 1):
            if line.startswith("@"):
                pid, level, text = line[1:].split("|")
                old = blocks.get((f, pid)) or ("", "", [])
                blocks[f, pid] = (level, text, old[2])
            elif line.strip():
                m = re.match(r"([1-6]): (.+)", line) or sys.exit(f"{f}.txt:{n} illisible")
                blocks[f, pid][2].extend((f"t{m[1]}", [x.strip() for x in a.split("=")]) for a in m[2].split(", "))
    for (f, pid), (level, text, rows) in blocks.items():
        if f != lang:
            continue
        if not rows:  # mêmes noms qu'en anglais
            rows = [(t, list(names)) for t, names in blocks["en", pid][2]]
            if pid == "x-hp":
                for _, names in rows:
                    tr = []
                    for x in names:
                        y = x
                        for a, b in ES_HP:
                            y = y.replace(a, b)
                        tr += [y] if y == x else [y, x]
                    names[:] = tr
        yield pid, level, text, rows


for lang in ("en", "es"):
    path = HERE / f"banks/general-{lang}.json"
    bank = json.loads(path.read_text())
    for s in bank["sheets"].values():  # ces deux phrases étaient restées en français
        for e in s["entries"]:
            if "quip" in e:
                e["quip"] = QUIPS[lang][e["tier"]]
    prompts = {p["id"]: p for p in bank["prompts"]}
    for pid, level, text, rows in [*shared(lang), *written(lang)]:
        s = sheet(pid, rows, lang)
        tiers = [e["tier"] for e in s["entries"]]
        assert tiers.count("t2") == tiers.count("t6") == 1, (lang, pid, tiers.count("t2"), tiers.count("t6"))
        prompts[pid] = {"id": pid, "theme": bank["theme"], "text": text, "difficulty": level}
        bank["sheets"][pid] = s
    bank["prompts"] = list(prompts.values())
    path.write_text(json.dumps(bank, ensure_ascii=False, indent=2) + "\n")
    print(lang, len(prompts), "questions,", sum(len(s["entries"]) for s in bank["sheets"].values()), "réponses")
