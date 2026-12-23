#!/usr/bin/env python3
"""Complète les fiches françaises : questions jumelles, puis content/verify/additions/*.txt et wikidata.json.

Format des fichiers : « @promptId », puis des lignes « palier: réponse=alias=alias, réponse ».
Règles : rien n'est jamais retiré ; une réponse déjà connue garde son palier et reçoit les
alias manquants ; jamais de nouveau t2 ni t6 (une fiche n'en a qu'un). Rejouable sans effet.

Usage : python3 content/build/apply_additions.py [--write]
"""
import json
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from apply_closed import BANKS_DIR, ROOT, norm

MAX_KEYS = 1900  # le moteur est prévu pour 2 000 clés par question

# fiche à compléter <- fiches dont toute réponse est aussi valable ici
SAME = [
    ("gen-fruit", "sci-plantes-01"), ("gen-legume", "sci-plantes-02"), ("gen-champignon", "sci-plantes-05"),
    ("gen-metal", "sci-physchim-13"), ("gen-element-chimique", "sci-physchim-02"), ("gen-pierre-precieuse", "sci-terre-11"),
    ("sci-mineral", "sci-terre-10"), ("gen-pokemon-gen1", "ent-jeux-02"), ("gen-simpson-perso", "ent-series-02"),
    ("gen-got-perso", "ent-series-03"), ("art-musee", "geo-reliefs-08"), ("gen-opera", "ent-celebs-10"),
    ("art-dramaturge", "art-classique-09"), ("gen-sport-combat", "spo-jo-12"), ("ent-serie-fr", "ent-series-13"),
    ("gen-manga", "ent-jeux-07"), ("art-archi-10", "gen-add-10"), ("art-archi-12", "spo-loisirs-12"),
    ("art-archi-13", "spo-loisirs-09"), ("art-archi-15", "gen-add-11"), ("gen-add-03", "spo-loisirs-15"),
    ("gen-add-04", "spo-loisirs-08"), ("gen-add-04", "sci-techno-05"), ("spo-loisirs-08", "sci-techno-05"),
    ("gen-add-06", "ent-anim-02"), ("gen-add-12", "spo-loisirs-05"), ("gen-add-13", "spo-loisirs-07"),
    ("his-france-03", "his-xxe-04"), ("his-france-12", "his-moyenage-10"), ("sci-terre-04", "his-xxe-05"),
    ("sci-terre-02", "geo-ocean-ou-mer"), ("gen-ecrivain-russe", "art-littetr-01"),
]
SUBSET = {
    "gen-fruit": ["gen-add-15"], "sci-plantes-01": ["gen-add-15"], "ent-series-11": ["gen-serie-us"],
    "ent-celebs-09": ["art-classique-08", "art-littfr-02", "his-antiquite-07"], "gen-rappeur-fr": ["ent-celebs-15"],
    "ent-series-12": ["ent-series-04", "ent-series-09", "gen-serie-us"], "ent-jeux-08": ["gen-super-heros"],
    "ent-celebs-06": ["gen-emission-tele-fr"], "art-archi-08": ["his-france-04", "his-moyenage-08"],
    "art-archi-09": ["sci-techno-06"], "spo-loisirs-10": ["art-archi-02", "gen-add-16"], "gen-add-16": ["art-archi-02"],
    "gen-add-05": ["sci-techno-08", "sci-techno-15"], "gen-animal-marin": ["gen-add-08"], "sci-animaux-02": ["gen-add-14"],
    "his-modernes-02": ["art-renaissance-peintre"], "his-modernes-08": ["his-france-14"], "art-archi-04": ["his-france-08"],
    "his-xxe-06": ["sci-terre-05"], "sci-physicien": ["sci-nobel-physique"], "spo-jo-11": ["spo-collectifs-14"],
    "ent-jeux-06": ["spo-jo-05", "spo-jo-06", "gen-jeu-societe"], "gen-sport-olympique": ["spo-jo-01", "spo-jo-02"],
    "spo-athlete-olympique": ["spo-jo-04"], "spo-stade": ["spo-collectifs-12"],
    "geo-reliefs-15": ["art-archi-05", "his-moyenage-15"], "sci-techno-12": ["gen-appli-site", "sci-techno-01"],
    "his-xixe-12": ["gen-peintre"], "sci-plantes-03": ["gen-fleur"], "sci-plantes-06": ["gen-epice"], "sci-plantes-04": ["gen-arbre"],
}

# relevés à la relecture : leur fiche Wikidata les classe là, mais ce n'est pas une bonne réponse
FAUX = {"Albert Einstein", "George Clooney"}
FAUX_ICI = {k: set(v.split("|")) for k, v in {
    "ent-metal": "Queen|Duran Duran|Red Hot Chili Peppers",
    "ent-jeu-role": "Spore|FarmVille|World of Warplanes|Shadow of the Tomb Raider|Dying Light",
    "ent-jeux-15": "Grand Theft Auto V|Mafia: The City of Lost Heaven|Umbrella Corps",
    "ent-film-sf": "Les Dents de la mer|Les Looney Tunes passent à l'action",
    "ent-western": "Eddington|Resident Evil: Extinction",
    "ent-film-horreur": "Eddington",
    "ent-series-13": "On n'est pas couché|De Nuremberg à Nuremberg",
    "spo-football-09": "Bixente Lizarazu",
    "spo-meca-10": "Construction automobile",
    "gen-add-09": "Khatun",
    "geo-reliefs-07": "X-Seed 4000",
    "geo-france-08": "Belleville",
    "geo-villes-02": "Segrià",
    "geo-villes-04": "Élections générales britanniques de 2019|Sefton|Harrow",
    "geo-villes-10": "Communauté urbaine de Toronto|Communauté métropolitaine de Québec",
    "geo-villes-11": "Louhansk",
    "geo-villes-12": "Mexico-Tenochtitlan|Centro|Juárezville",
    "geo-villes-14": "Territoire de la capitale australienne",
    "geo-monde-12": "Ameur|Ménara|Harbile",
    "geo-monde-15": "Poméranie|Poméranie-Occidentale",
    "geo-monde-01": "Solidus|Sesterce|As|Obole|Antoninien|Statère|Hyperpérion|Tétradrachme|Dupondius|Quadrans|Silique|Semis|Tremissis|Eco|Gros|Pièce de huit|Dinar or",
    "geo-monde-02": "Quenya|Sindarin|Novlangue|Indo-européen commun|Akkadien|Hittite|Phénicien|Dalmate|Polabe|Norne|Turc ottoman|Chinois classique|Ancien français|Ougaritique|Proto-germanique|Proto-slave|Hébreu biblique|Sanskrit védique|Parthe|Bactrien|Thrace|Vandale|Galate|Mycénien|Lydien|Prakrit|Basic English",
    "geo-monde-04": "San Juan",
    "geo-desert": "Parc national Los Médanos de Coro|Arabie déserte|Sahara algérien",
    "geo-golfe": "Détroit Scoresby|Port de New York|Lac Donouzlav|Parc national d'Ao Phang Nga",
    "geo-pont": "Pont métro|Pont romain",
    "geo-volcan": "Syrtis Major Planum|Albor Tholus|Plateau Tamu",
    "geo-chaine": "Dorsale est-Pacifique|Dorsale de Lomonossov|Désert de Bayouda|Twelve Apostles",
    "gen-langage-prog": "Sass|XAML|SMIL|XML-based User interface Language|Printer Command Language|Extended Backus-Naur Form",
}.items()}
# saisons isolées, divisions administratives, volcans de Mars, langues mortes ou groupes de langues
PAS_UNE_REPONSE = re.compile(r"(Saison|Cycle) \d|.* Mons$|geo-\S+ ((Zone|Aire|District|Conseil|Sous-préfecture|Comté|Province|Voïvodie|Cité|Moyen|Langues) |(Vieux|Vieil)[ -])")

# « Détroit d'Ormuz » : « Ormuz » suffit
GENERIQUE = re.compile(r"^(?:Détroit|Désert|Golfe|Baie|Monts?|Îles?|Archipel|Pont|Volcan|Chaîne|Massif|Montagnes) (?:de la |de l'|des |du |de |d'|)(?=\S{4})")
COURTS = {"geo-detroit", "geo-desert", "geo-golfe", "geo-volcan", "geo-chaine", "geo-archipel", "geo-ile-francaise", "geo-pont"}

ARTICLES = ("the ", "le ", "la ", "les ", "un ", "une ")


def key(s: str) -> str:
    k = norm(re.sub(r"[^\w\s\-‐-―'’`´ʼ]", "", s))  # comme le moteur : « U.S. » = « US », « E/R » = « ER »
    return next((k[len(a):] for a in ARTICLES if k.startswith(a) and len(k) > len(a)), k)


def plain(k: str) -> str:
    """Singulier approximatif : « huîtres » et « huître » ne font qu'une réponse."""
    return " ".join(re.sub(r"(?<=\w\w\w)[sx]$", "", w) for w in k.split())


def merge(sheet: dict, new: list[dict]) -> int:
    index = {}
    keys = [(key(raw), e) for e in sheet["entries"] for raw in [e["answer"], *e["aliases"]]]
    for k, e in keys + [(plain(k), e) for k, e in keys]:  # l'orthographe exacte passe avant le singulier
        index.setdefault(k, e)
    answers = {k: e for e in reversed(sheet["entries"]) for k in (plain(key(e["answer"])), key(e["answer"]))}
    size = sum(1 + len(e["aliases"]) for e in sheet["entries"])
    added = 0
    for v in new:
        names = [v["answer"], *v["aliases"]]
        # un nom de famille seul ne prouve rien : Liam Williams n'est pas Shane Williams
        hit = next((known[k] for n in names for known in [answers if key(names[0]).endswith(" " + key(n)) else index]
                    for k in (key(n), plain(key(n))) if k in known), None)
        if hit is None:
            if size + len(names) > MAX_KEYS:
                continue
            tier = {"t2": "t3", "t6": "t5"}.get(v["tier"], v["tier"])
            hit = {"answer": v["answer"], "tier": tier, "aliases": []}
            sheet["entries"].append(hit)
            index[key(v["answer"])] = answers[key(v["answer"])] = hit
            size += 1
            added += 1
        for n in names:
            if size < MAX_KEYS and key(n) and index.get(key(n), hit) is hit and index.get(plain(key(n)), hit) is hit and key(n) not in {key(x) for x in [hit["answer"], *hit["aliases"]]}:
                hit["aliases"].append(n)
                size += 1
            index.setdefault(key(n), hit)
            index.setdefault(plain(key(n)), hit)
    return added


def read_additions() -> dict[str, list[dict]]:
    out: dict[str, list[dict]] = {}
    for f in sorted((ROOT / "content/verify/additions").glob("*.txt")):
        pid = None
        for n, line in enumerate(f.read_text().splitlines(), 1):
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("@"):
                pid = line[1:].strip()
                continue
            m = re.match(r"([1345]): *(.+)", line)
            if not m or pid is None:
                sys.exit(f"{f.name}:{n} illisible : {line[:60]}")
            for item in m[2].split(", "):
                names = [x.strip() for x in item.strip(" ,").split("=") if x.strip()]
                if names:
                    out.setdefault(pid, []).append({"answer": names[0][0].upper() + names[0][1:], "tier": f"t{m[1]}", "aliases": names[1:]})
    wiki = json.loads((ROOT / "content/verify/additions/wikidata.json").read_text())
    for i in wiki["geo-villes-08"]:
        i["answer"] = i["answer"].replace("Préfecture de ", "")
    for pid in COURTS & wiki.keys():
        for i in wiki[pid]:
            short = GENERIQUE.sub("", i["answer"])
            if short != i["answer"]:
                i["aliases"].append(short)
    # après les fichiers écrits à la main, qui gardent ainsi la main sur les paliers
    for pid, items in wiki.items():
        out.setdefault(pid, []).extend(i for i in items if i["answer"] not in FAUX | FAUX_ICI.get(pid, set()) and not any(PAS_UNE_REPONSE.match(t) for t in (i["answer"], f"{pid} {i['answer']}")))
    return out


def main() -> None:
    banks = {f: json.loads(f.read_text()) for f in sorted(BANKS_DIR.glob("*.json"))}
    general = banks[BANKS_DIR / "general.json"]["sheets"]
    additions = read_additions()
    if unknown := additions.keys() - general.keys():
        sys.exit(f"questions inconnues : {sorted(unknown)}")
    total: dict[str, int] = {}
    for pid, new in additions.items():
        total[pid] = merge(general[pid], new)
    pairs = [p for a, b in SAME for p in ((a, b), (b, a))] + [(t, s) for t, ss in SUBSET.items() for s in ss]
    for _ in range(2):  # deux passes : une fiche complétée en complète une autre
        for target, source in pairs:
            total[target] = total.get(target, 0) + merge(general[target], general[source]["entries"])
    for f, bank in banks.items():
        for pid in total.keys() & bank["sheets"].keys():
            bank["sheets"][pid] = general[pid]  # même question, même fiche dans les thèmes
        if "--write" in sys.argv:
            f.write_text(json.dumps(bank, ensure_ascii=False, indent=2) + "\n")
    for pid, n in sorted(total.items(), key=lambda x: -x[1]):
        if n:
            print(f"{pid} +{n} = {len(general[pid]['entries'])}", end=" ; ")
    print(f"\n{sum(total.values())} réponses ajoutées, {sum(1 for n in total.values() if n)} questions")


if __name__ == "__main__":
    main()
