#!/usr/bin/env python3
"""Va chercher les footballeurs des jeux de foot.

Wikidata (CC0) : noms, naissance, sélection, poste, clubs et dates. Wikipédia en anglais : seulement
l'appartenance aux catégories (championnats joués, trophées gagnés).
Garde les joueurs présents dans au moins 30 langues de Wikipédia. Écrit content/foot/raw.json,
transformé ensuite par build_footballers.py.

Usage : python3 content/build/fetch_footballers.py
"""
import collections
import json
import pathlib

from fetch_wikidata import ask

OUT = pathlib.Path(__file__).resolve().parents[1] / "foot" / "raw.json"
CACHE = OUT.parent / "cache" / "complet"
MIN_LANGS = 30
WOMAN = "Q6581072"  # football masculin seulement : décision du 2026-12-26
CATEGORIES = {
    "epl": "Premier League players", "liga": "La Liga players", "seriea": "Serie A players", "bundes": "Bundesliga players",
    "ligue1": "Ligue 1 players", "erediv": "Eredivisie players", "liganos": "Primeira Liga players", "superlig": "Süper Lig players",
    "mls": "Major League Soccer players", "saudi": "Saudi Pro League players", "brasil": "Campeonato Brasileiro Série A players",
    "argentina": "Argentine Primera División players", "china": "Chinese Super League players",
    "wc": "FIFA World Cup–winning players", "euro": "UEFA European Championship–winning players", "copa": "Copa América–winning players",
    "can": "Africa Cup of Nations–winning players", "ucl": "UEFA Champions League–winning players", "uel": "UEFA Europa League–winning players",
    "ballon": "Ballon d'Or winners", "goldenboy": "Golden Boy winners", "pichichi": "Pichichi Trophy winners",
    "eplboot": "First Division/Premier League top scorers", "afoty": "African Footballer of the Year winners",
}


def members(title: str) -> list[str]:
    """Fiches Wikidata des pages d'une catégorie de Wikipédia en anglais."""
    return [last(b["i"]["value"]) for b in ask(
        'SELECT DISTINCT ?i WHERE { SERVICE wikibase:mwapi { bd:serviceParam wikibase:endpoint "en.wikipedia.org" ; wikibase:api "Generator" ; mwapi:generator "categorymembers" ; '
        f'mwapi:gcmtitle "Category:{title}" ; mwapi:gcmnamespace "0" ; mwapi:gcmlimit "max" . ?i wikibase:apiOutputItem mwapi:item . }} FILTER(BOUND(?i)) }}')]


def kept(name: str, make):
    """Résultat gardé sur le disque : après une coupure, on repart de là."""
    f = CACHE / f"{name}.json"
    if not f.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        data = json.dumps(make(), ensure_ascii=False)
        f.write_text(data)
        print(name, flush=True)
    return json.loads(f.read_text())


def chunks(ids: list[str], n: int):
    return [(i, ids[i:i + n]) for i in range(0, len(ids), n)]


def entities(kind: str, ids: list[str]) -> dict:
    """Noms et autres noms."""
    out = {q: {"labels": {}, "aliases": {}} for q in ids}
    for i, part in chunks(ids, 500):
        for x, p, v, l in kept(f"{kind}-{i}", lambda: [[last(b["x"]["value"]), last(b["p"]["value"]), b["v"]["value"], b["v"]["xml:lang"]] for b in ask(
                f"SELECT ?x ?p ?v WHERE {{ VALUES ?x {{ {listed(part)} }} VALUES ?p {{ rdfs:label skos:altLabel }} ?x ?p ?v FILTER(LANG(?v) IN ('fr', 'en', 'es', 'mul')) }}")]):
            if p.endswith("label"):
                out[x]["labels"][l] = v
            else:
                out[x]["aliases"].setdefault(l, []).append(v)
    return out


def facts(kind: str, ids: list[str], props: str) -> dict:
    """{fiche: {propriété: [valeurs]}}, valeurs préférées seules s'il y en a."""
    out = collections.defaultdict(lambda: collections.defaultdict(list))
    for i, part in chunks(ids, 500):
        for x, p, v in kept(f"{kind}-faits-{i}", lambda: [[last(b[k]["value"]) for k in "xpv"] for b in ask(
                f"SELECT ?x ?p ?v WHERE {{ VALUES ?x {{ {listed(part)} }} VALUES ?p {{ {props} }} ?x ?p ?v }}")]):
            out[x][p].append(v)
    return out


def stints(ids: list[str]) -> dict:
    """{joueur: [[équipe, début, fin, matchs]]}"""
    out = collections.defaultdict(list)
    for i, part in chunks(ids, 500):
        for q, *team in kept(f"equipes-{i}", lambda: [[last(b[k]["value"]) if k in b else None for k in ("x", "v", "a", "z", "g")] for b in ask(
                "SELECT ?x ?s (SAMPLE(?t) AS ?v) (MIN(?d) AS ?a) (MAX(?e) AS ?z) (MAX(?n) AS ?g) WHERE { VALUES ?x { " + listed(part) + " } "
                "?x p:P54 ?s . ?s ps:P54 ?t ; wikibase:rank ?r . FILTER(?r != wikibase:DeprecatedRank && isIRI(?t)) "
                "OPTIONAL { ?s pq:P580 ?d } OPTIONAL { ?s pq:P582 ?e } OPTIONAL { ?s pq:P1350 ?n } } GROUP BY ?x ?s")]):
            out[q].append(team)
    return out


def last(uri: str) -> str:
    return uri.split("/")[-1]


def listed(ids: list[str]) -> str:
    return " ".join("wd:" + q for q in ids)


def main() -> None:
    langs = kept("langues", lambda: {b["x"]["value"].split("/")[-1]: int(b["s"]["value"]) for b in ask(
        "SELECT DISTINCT ?x ?s WHERE { hint:Query hint:optimizer 'None'. ?x wikibase:sitelinks ?s . hint:Prior hint:rangeSafe true . "
        f"FILTER(?s >= {MIN_LANGS}) ?x wdt:P106 wd:Q937857 ; wdt:P31 wd:Q5 }}")})
    print(len(langs), "joueurs", flush=True)
    ids = sorted(langs, key=lambda q: (-langs[q], q))
    known, about, teams = entities("joueurs", ids), facts("joueurs", ids, "wdt:P569 wdt:P1532 wdt:P27 wdt:P413"), stints(ids)
    players = {q: {**known[q], "langs": langs[q], "born": next(iter(about[q]["P569"]), None), "nation": about[q]["P1532"], "citizen": about[q]["P27"],
                   "position": about[q]["P413"], "teams": teams[q]} for q in ids}
    sides = sorted({t[0] for p in players.values() for t in p["teams"]})
    print(len(sides), "équipes", flush=True)
    known, about = entities("clubs", sides), facts("clubs", sides, "wdt:P31 wdt:P17")
    clubs = {q: {**e, "kind": about[q]["P31"], "country": about[q]["P17"]} for q, e in known.items()}
    countries = entities("pays", sorted({c for p in players.values() for c in p["nation"] + p["citizen"]} | {c for t in clubs.values() for c in t["country"]}))
    gender = facts("genre", ids, "wdt:P21")
    women = {q for q, c in clubs.items() if "women's" in c["labels"].get("en", "")}
    players = {q: p for q, p in players.items() if WOMAN not in gender[q]["P21"] and not women & {t[0] for t in p["teams"]}}
    print(len(players), "joueurs après retrait du football féminin", flush=True)
    cats = {k: [q for q in kept("cat-" + k, lambda: members(t)) if q in players] for k, t in CATEGORIES.items()}
    print({k: len(v) for k, v in cats.items()})
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps({"players": players, "clubs": clubs, "countries": countries, "cats": cats}, ensure_ascii=False, separators=(",", ":")))


if __name__ == "__main__":
    main()
