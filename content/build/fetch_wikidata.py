#!/usr/bin/env python3
"""Va chercher sur Wikidata (CC0) les réponses des questions à noms propres ou à listes.

Garde seulement ce qui a une page Wikipédia en français ; la notoriété (nombre de langues,
population ou nombre de porteurs) donne le palier. Écrit content/verify/additions/wikidata.json,
appliqué ensuite par apply_additions.py.

Usage : python3 content/build/fetch_wikidata.py [promptId…]   (sans argument : toutes)
"""
import http.client
import json
import pathlib
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from threading import Lock

OUT = pathlib.Path(__file__).resolve().parents[1] / "verify" / "additions" / "wikidata.json"
FR, UK, US, IT, DE, ES, BE, JP = "Q142", "Q145", "Q30", "Q38", "Q183", "Q29", "Q31", "Q17"


def person(jobs: str, countries: str = "", extra: str = "") -> str:
    c = f"VALUES ?c {{ {' '.join('wd:' + x for x in countries.split())} }} ?x wdt:P27 ?c ." if countries else ""
    return f"VALUES ?j {{ {' '.join('wd:' + x for x in jobs.split())} }} ?x wdt:P106 ?j . {c} {extra}"


def born(a: int, b: int) -> str:
    return f"?x wdt:P569 ?b . FILTER(YEAR(?b) >= {a} && YEAR(?b) < {b})"


def film(extra: str) -> str:
    return f"?x wdt:P31/wdt:P279* wd:Q11424 . {extra}"


def genre(q: str) -> str:
    return f"?x wdt:P136 wd:{q} ."  # genre exact : par les sous-genres, « John Wick » devient un film d'horreur


def series(extra: str) -> str:
    return f"?x wdt:P31/wdt:P279* wd:Q5398426 . {extra}"


def city(q: str, pop: int) -> str:
    return f"?x wdt:P1082 ?p . hint:Prior hint:rangeSafe true . FILTER(?p > {pop}) ?x wdt:P17 wd:{q} ."


def typed(types: str, q: str, pop: int, up: str = "P17") -> str:
    """Pays trop vastes pour city() : on part du type de ville, pas de la population."""
    return f"VALUES ?t {{ {' '.join('wd:' + x for x in types.split())} }} ?x wdt:P31 ?t ; wdt:{up} wd:{q} ; wdt:P1082 ?p . FILTER(?p > {pop})"


def commune(q: str, pop: int) -> str:
    where = "" if q == FR else f"wdt:P131+ wd:{q} ;"
    return f"?x wdt:P31 wd:Q484170 ; {where} wdt:P1082 ?p . FILTER(?p > {pop})"


def club(q: str) -> str:
    return f"?x p:P54 ?s . ?s ps:P54 wd:{q} ; pq:P1350 ?m . FILTER(?m > 0)"  # au moins un match : écarte les centres de formation


# promptId: (nature, langues Wikipédia minimum, motif SPARQL). Nature : P personne, T titre, C lieu, N nom.
Q = {
    "gen-acteur-francais": ("P", 14, person("Q33999 Q10800557 Q2259451", FR, born(1850, 1950))),
    "ent-cinema-13": ("P", 12, person("Q33999 Q10800557", FR, "?x wdt:P21 wd:Q6581072 . " + born(1961, 2012))),
    "gen-acteur-us": ("P", 38, person("Q33999 Q10800557", US)),
    "ent-acteur-uk": ("P", 28, person("Q33999 Q10800557", UK)),
    "gen-real-us": ("P", 28, person("Q2526255", US)),
    "ent-cinema-15": ("P", 14, person("Q2526255", FR)),
    "gen-chanteur-us": ("P", 40, person("Q177220", US)),
    "gen-artiste-fr": ("P", 10, person("Q177220", FR, born(1850, 1970))),
    "ent-celebs-02": ("P", 12, person("Q177220", FR, "?x wdt:P21 wd:Q6581097 .")),
    "ent-celebs-03": ("P", 10, person("Q177220", FR, "?x wdt:P21 wd:Q6581072 .")),
    "gen-rappeur-fr": ("P", 3, person("Q2252262", FR)),
    "ent-celebs-15": ("P", 3, person("Q2252262", FR)),
    "ent-humoriste-fr": ("P", 3, person("Q245068", FR)),
    "ent-celebs-01": ("P", 3, person("Q947873", FR)),
    "ent-celebs-04": ("P", 25, person("Q4610556")),
    "ent-celebs-05": ("P", 8, person("Q17125263")),
    "ent-celebs-12": ("P", 20, person("Q5716684 Q2490358")),
    "ent-celebs-14": ("P", 18, person("Q2865819")),
    "ent-jazz": ("P", 20, person("Q15981151")),
    "gen-auteur-francais": ("P", 1, "?x wdt:P166 wd:Q187300 ; wdt:P31 wd:Q5 ."),
    "art-ecrivain-uk": ("P", 30, person("Q36180 Q6625963", UK)),
    "art-ecrivain-us": ("P", 32, person("Q36180 Q6625963", US)),
    "art-auteur-sf": ("P", 14, person("Q18844224")),
    "art-poete-anglophone": ("P", 28, person("Q49757", f"{UK} {US} Q27")),
    "art-littetr-02": ("P", 30, person("Q36180 Q49757 Q6625963", f"{DE} Q40 Q41304 Q43287")),
    "art-littetr-03": ("P", 25, person("Q36180 Q49757", f"{IT} Q172579")),
    "art-littetr-04": ("P", 22, person("Q36180 Q49757", ES)),
    "art-littetr-05": ("P", 22, person("Q36180 Q49757", "Q414 Q155 Q298 Q739 Q419 Q96 Q77 Q241 Q774 Q717 Q750 Q733 Q811 Q736 Q800 Q804")),
    "art-littetr-06": ("P", 1, "?x wdt:P166 wd:Q37922 ; wdt:P31 wd:Q5 ."),
    "art-littetr-11": ("P", 32, "?x wdt:P106 wd:Q36180 ; wdt:P21 wd:Q6581072 . FILTER NOT EXISTS { ?x wdt:P27 wd:Q142 }"),
    "art-littetr-13": ("P", 20, person("Q36180 Q49757", "Q35 Q20 Q34 Q33 Q189")),
    "art-littfr-10": ("P", 5, person("Q36180", BE, "?x wdt:P1412 wd:Q150 .")),
    "art-littfr-11": ("P", 2, person("Q36180", "Q16", "?x wdt:P1412 wd:Q150 ; wdt:P19/wdt:P131* wd:Q176 .")),
    "art-littfr-14": ("P", 1, "?x wdt:P463 wd:Q161806 ; wdt:P106 wd:Q36180 ."),
    "his-xixe-11": ("P", 14, person("Q36180", FR, born(1775, 1878))),
    "gen-ecrivain-russe": ("P", 25, person("Q36180", "Q159 Q34266 Q15180")),
    "gen-philo-europe": ("P", 40, person("Q4964182", f"{FR} {DE} {UK} {IT} {ES} Q40 Q39 Q55 Q35 Q36 Q27 Q174193 Q12548 Q170072 Q41304 Q43287 Q27306 {BE} Q28 Q213")),
    "gen-peintre": ("P", 14, person("Q1028181", FR, born(1801, 1901))),
    "his-xixe-12": ("P", 28, person("Q1028181 Q1281618", "", born(1780, 1875))),
    "art-sculpteur": ("P", 35, person("Q1281618")),
    "art-photographe": ("P", 22, person("Q33231")),
    "art-architecte": ("P", 28, person("Q42973")),
    "art-peinture-01": ("P", 16, person("Q1028181", ES)),
    "art-peinture-02": ("P", 22, person("Q1028181", f"{DE} Q40 Q12548 Q41304 Q43287")),
    "art-peinture-03": ("P", 20, person("Q1028181", US)),
    "art-peinture-04": ("P", 18, person("Q1028181", f"{UK} Q174193")),
    "art-peinture-05": ("P", 20, person("Q1028181", "Q159 Q34266 Q15180")),
    "art-peinture-08": ("P", 20, person("Q1028181", "", "?x wdt:P21 wd:Q6581072 .")),
    "art-peinture-09": ("P", 12, person("Q1028181", JP)),
    "art-peinture-14": ("P", 14, person("Q1028181", "Q35 Q20 Q34 Q33 Q189")),
    "art-peintre-flamand": ("P", 22, person("Q1028181", f"{BE} Q55 Q170072 Q6581823 Q29999")),
    "gen-compositeur-fr": ("P", 18, person("Q36834", FR)),
    "his-xixe-13": ("P", 32, person("Q36834", "", born(1770, 1876))),
    "art-classique-02": ("P", 18, person("Q36834", f"{IT} Q172579", born(1500, 1950))),
    "art-classique-14": ("P", 18, person("Q1415090")),
    "art-archi-01": ("P", 10, person("Q3501317")),
    "art-dramaturge": ("P", 35, person("Q214917")),
    "sci-physicien": ("P", 35, person("Q169470")),
    "sci-chimiste": ("P", 30, person("Q593644")),
    "sci-physchim-04": ("P", 40, person("Q170790")),
    "sci-inventeur": ("P", 25, person("Q205375")),
    "sci-nobel-physique": ("P", 1, "?x wdt:P166 wd:Q38104 ; wdt:P31 wd:Q5 ."),
    "his-xxe-10": ("P", 1, "?x wdt:P166 wd:Q35637 ; wdt:P31 wd:Q5 ."),
    "gen-scientifique": ("P", 20, person("Q169470 Q593644 Q170790 Q864503 Q11063 Q901", FR, born(1500, 1900))),
    "sci-terre-04": ("P", 12, person("Q11631")),
    "gen-pape": ("P", 1, "?x wdt:P39 wd:Q19546 ; wdt:P31 wd:Q5 ."),
    "his-xxe-07": ("P", 12, person("Q82955", FR, "?x p:P39 ?o . ?o ps:P39/wdt:P279* wd:Q83307 ; pq:P580 ?d . FILTER(YEAR(?d) >= 1959)")),
    "spo-individuels-11": ("P", 5, person("Q10833314", FR)),
    "spo-nba-joueur": ("P", 25, "?x wdt:P118 wd:Q155223 ; wdt:P31 wd:Q5 ."),
    "spo-foot-sudam": ("P", 35, person("Q937857", "Q155 Q414")),
    "spo-entraineur-foot": ("P", 38, person("Q628099")),
    "spo-rugby": ("P", 10, person("Q14089670")),
    "spo-nageur": ("P", 22, person("Q10843402")),
    "spo-skieur": ("P", 18, person("Q4144610")),
    "spo-individuels-14": ("P", 25, person("Q11338576")),
    "gen-pilote-f1": ("P", 10, person("Q10841764")),
    "spo-meca-01": ("P", 10, person("Q10842936", "", born(1935, 2012))),
    "spo-meca-04": ("P", 9, person("Q2309784", FR)),
    "spo-meca-12": ("P", 24, "?x wdt:P106 wd:Q2309784 ; wdt:P31 wd:Q5 . FILTER NOT EXISTS { ?x wdt:P27 wd:Q142 }"),
    "spo-football-09": ("P", 14, club("Q483020")),
    "spo-football-10": ("P", 14, club("Q132885")),
    "spo-football-05": ("P", 12, club("Q704")),
    "spo-football-03": ("P", 14, club("Q18656")),
    "spo-football-04": ("P", 14, club("Q1422")),
    "spo-football-11": ("P", 14, club("Q8682")),
    "spo-football-12": ("P", 14, club("Q7156")),
    "ent-film-horreur": ("T", 24, film(genre("Q200092") + " FILTER NOT EXISTS { ?x wdt:P136 wd:Q188473 }")),  # sans les films d'action : « Terminator »
    "ent-film-sf": ("T", 38, film(genre("Q471839"))),
    "ent-western": ("T", 15, film(genre("Q172980"))),
    "ent-comedie-fr": ("T", 12, film(f"?x wdt:P495 wd:{FR} ; wdt:P364 wd:Q150 . " + genre("Q157443"))),
    "ent-comedie-musicale": ("T", 22, film(genre("Q842256"))),
    "ent-anime-film": ("T", 14, f"?x wdt:P31/wdt:P279* wd:Q202866 ; wdt:P495 wd:{JP} ."),
    "ent-cinema-14": ("T", 18, film(f"?x wdt:P495 wd:{IT} ; wdt:P577 ?d . FILTER(YEAR(?d) < 2000)")),
    "ent-cinema-04": ("T", 6, film("VALUES ?a { wd:Q106255 wd:Q106529 } ?x wdt:P161 ?a .")),
    "ent-cinema-05": ("T", 6, film("?x wdt:P161 wd:Q106508 .")),
    "ent-series-04": ("T", 6, series(f"?x wdt:P495 wd:{US} . " + genre("Q170238"))),
    "ent-series-06": ("T", 18, series("VALUES ?g { wd:Q140472311 wd:Q98526245 wd:Q24925 wd:Q132311 } ?x wdt:P136 ?g .")),
    "ent-series-07": ("T", 15, series("?x wdt:P449 wd:Q907311 .")),
    "ent-series-08": ("T", 10, "?x wdt:P31 wd:Q63952888 ."),
    "ent-series-12": ("T", 25, series(f"?x wdt:P495 wd:{US} . FILTER NOT EXISTS {{ ?x wdt:P495 ?o . FILTER(?o != wd:{US}) }}")),
    "ent-series-13": ("T", 4, series(f"?x wdt:P495 wd:{FR} ; wdt:P364 wd:Q150 .")),
    "ent-series-14": ("T", 12, series(f"?x wdt:P495 wd:{UK} . FILTER NOT EXISTS {{ ?x wdt:P495 ?o . FILTER(?o != wd:{UK}) }}")),
    "ent-series-01": ("T", 16, f"VALUES ?c {{ wd:{US} wd:{FR} wd:{UK} wd:Q16 wd:{BE} wd:{IT} }} ?x wdt:P31/wdt:P279* wd:Q581714 ; wdt:P495 ?c ."),
    "gen-manga": ("T", 12, "?x wdt:P31 wd:Q21198342 ."),
    "ent-jeu-role": ("T", 16, "VALUES ?g { wd:Q744038 wd:Q1422746 wd:Q175173 wd:Q1529437 } ?x wdt:P31 wd:Q7889 ; wdt:P136 ?g ."),
    "ent-jeux-15": ("T", 16, "?x wdt:P31 wd:Q7889 . " + genre("Q185029")),
    "ent-jeux-12": ("T", 12, "?x wdt:P31 wd:Q7889 . " + genre("Q860750")),
    "ent-jeux-05": ("T", 12, "VALUES ?k { wd:Q210167 wd:Q1137109 } ?x wdt:P31 ?k ."),
    "ent-metal": ("T", 22, "?x wdt:P31/wdt:P279* wd:Q215380 . " + genre("Q38848")),
    "ent-musique-08": ("T", 4, f"?x wdt:P31/wdt:P279* wd:Q215380 ; wdt:P495 wd:{FR} . " + genre("Q11399")),
    "ent-musique-09": ("T", 14, genre("Q213665")),
    "ent-musique-02": ("T", 4, "?x wdt:P175 wd:Q11036 . VALUES ?k { wd:Q7366 wd:Q134556 wd:Q105543609 } ?x wdt:P31 ?k ."),
    "ent-musique-03": ("T", 4, "?x wdt:P175 wd:Q15862 . VALUES ?k { wd:Q7366 wd:Q134556 wd:Q105543609 } ?x wdt:P31 ?k ."),
    "ent-musique-07": ("T", 5, "?x wdt:P175 wd:Q1744 . VALUES ?k { wd:Q7366 wd:Q134556 wd:Q105543609 } ?x wdt:P31 ?k ."),
    "art-peinture-12": ("T", 3, "?x wdt:P170 wd:Q5582 ; wdt:P31 wd:Q3305213 ."),
    "geo-villes-01": ("C", 0, city(IT, 40000)), "geo-villes-02": ("C", 0, city(ES, 45000)), "geo-villes-03": ("C", 0, typed("Q42744322 Q22865 Q1549591 Q707813", DE, 50000)),
    "geo-villes-04": ("C", 0, city(UK, 70000)), "geo-villes-06": ("C", 0, city(JP, 200000)), "geo-villes-07": ("C", 0, city("Q155", 220000)),
    "geo-villes-08": ("C", 0, typed("Q748149 Q1549591 Q1637706 Q515 Q12131640", "Q148", 1000000)), "geo-villes-09": ("C", 0, typed("Q1549591 Q515 Q1637706 Q1907114 Q174844", "Q668", 300000)), "geo-villes-10": ("C", 0, city("Q16", 40000)),
    "geo-villes-11": ("C", 0, city("Q159", 170000)), "geo-villes-12": ("C", 0, city("Q96", 170000)), "geo-villes-13": ("C", 0, city("Q55", 45000)),
    "geo-monde-04": ("C", 0, typed("Q1093829 Q1549591", US, 90000)), "geo-villes-05": ("C", 0, typed("Q1093829 Q1549591", "Q99", 30000, "P131/wdt:P131")),
    "geo-monde-11": ("C", 0, typed("Q70208 Q54935504", "Q39", 7000)),
    "geo-villes-14": ("C", 0, city("Q408", 25000)), "geo-monde-10": ("C", 0, city(BE, 18000)),
    "geo-monde-12": ("C", 0, city("Q1028", 60000)), "geo-monde-13": ("C", 12, city("Q45", 20000)),
    "geo-monde-14": ("C", 15, city("Q43", 100000)), "geo-monde-15": ("C", 0, city("Q36", 50000)),
    "geo-france-03": ("C", 0, commune("Q12130", 4000)), "geo-france-04": ("C", 0, commune("Q18677875", 4000)),
    "geo-france-06": ("C", 0, commune("Q15104", 6000)), "geo-france-07": ("C", 0, commune("Q18678265", 6000)),
    "geo-france-08": ("C", 0, commune(FR, 50000)), "geo-france-14": ("C", 0, commune("Q14112", 700)),
    "geo-france-05": ("C", 0, "VALUES ?d { wd:Q12543 wd:Q12761 wd:Q12788 } ?x wdt:P31 wd:Q484170 ; wdt:P131+ ?d ."),
    "geo-france-15": ("C", 0, commune(FR, 6000) + " ?x rdfs:label ?s . FILTER(LANG(?s) = 'fr' && REGEX(?s, '^Sainte?-'))"),
    "geo-volcan": ("N", 22, "?x wdt:P31/wdt:P279* wd:Q8072 ."), "geo-archipel": ("N", 22, "?x wdt:P31 wd:Q33837 ."),
    "geo-detroit": ("N", 20, "?x wdt:P31 wd:Q37901 ."), "geo-golfe": ("N", 20, "?x wdt:P31 wd:Q39594 ."),
    "geo-pont": ("N", 20, "?x wdt:P31/wdt:P279* wd:Q12280 ."), "geo-desert": ("N", 14, "?x wdt:P31 wd:Q8514 ."),
    "geo-chaine": ("N", 28, "?x wdt:P31 wd:Q46831 ."), "geo-ile-francaise": ("N", 9, "?x wdt:P31 wd:Q23442 ; wdt:P17 wd:Q142 ."),
    "geo-fleuve-france": ("N", 9, "?x wdt:P31 wd:Q4022 ; wdt:P17 wd:Q142 ."),
    "geo-lac": ("N", 25, "?x wdt:P31 wd:Q23397 ."),
    "sci-terre-01": ("N", 18, "VALUES ?k { wd:Q8072 wd:Q169358 wd:Q212057 } ?x wdt:P31 ?k ."),
    "sci-terre-03": ("N", 15, "?x wdt:P31 wd:Q8514 ."),
    "geo-reliefs-07": ("N", 14, "?x wdt:P31 wd:Q11303 ."),
    "art-musee": ("N", 24, "?x wdt:P31/wdt:P279* wd:Q33506 ."),
    "spo-stade": ("N", 16, "?x wdt:P31/wdt:P279* wd:Q483110 ."),
    "geo-monde-01": ("N", 20, "?x wdt:P31/wdt:P279* wd:Q8142 ."),
    "geo-monde-02": ("N", 35, "?x wdt:P31/wdt:P279* wd:Q34770 ."),
    "gen-langage-prog": ("T", 12, "?x wdt:P31/wdt:P279* wd:Q9143 ."),
    "gen-marque-auto": ("T", 8, "?x wdt:P31 wd:Q786820 ; wdt:P17 ?c . ?c wdt:P30 wd:Q46 ."),
    "spo-meca-10": ("T", 4, "?x wdt:P1056 wd:Q34493 ."),
    "sci-techno-11": ("T", 14, "?x wdt:P31 wd:Q3231690 ."),
    "spo-loisirs-06": ("T", 4, "?x wdt:P31 wd:Q15075508 ."),
    "spo-loisirs-11": ("T", 6, "?x wdt:P31/wdt:P279* wd:Q194195 ."),
    "gen-cepage": ("N", 6, "?x wdt:P31 wd:Q958314 ."),
    "sci-mineral": ("N", 28, "?x wdt:P31/wdt:P279* wd:Q12089225 ."),
    "gen-add-09": ("N", 12, "?x wdt:P31 wd:Q28640 ."),
}

# La description française (« acteur français ») doit dire le métier et le pays demandés :
# c'est ce qui écarte les activités secondaires et les doubles nationalités trompeuses.
WRITER = "écrivain|romanci|poète|poétesse|auteur(?!-| de la | de l.|.compositeur)|autrice(?!-|.compositrice)|dramaturge|essayiste|nouvelliste|lettres"
ACTOR, PAINTER, DANCER = "acteur|actrice|comédien", "peintre", "danseu|chorégraphe|ballerine"
SAYS = {
    "Q33999": ACTOR, "Q10800557": ACTOR, "Q2259451": ACTOR, "Q2526255": "réalisat|cinéaste", "Q177220": "chanteu|interprète|rappeu",
    "Q2252262": "rappeu", "Q245068": "humoriste|comique", "Q947873": "animat|présentat", "Q4610556": "mannequin|top.?model|modèle",
    "Q17125263": "youtub|vidéaste|streameu", "Q5716684": DANCER, "Q2490358": DANCER,
    "Q2865819": "lyrique|opéra|ténor|soprano|baryton|basse|cantatrice", "Q15981151": "jazz", "Q36180": WRITER, "Q6625963": WRITER,
    "Q18844224": WRITER, "Q49757": "poète|poétesse", "Q4964182": "philosophe", "Q1028181": PAINTER, "Q1281618": "sculpt",
    "Q33231": "photographe", "Q42973": "architecte", "Q36834": "composit", "Q1415090": "composit", "Q3501317": "styliste|couturi|mode",
    "Q214917": "dramaturge|théâtre", "Q169470": "physicien", "Q593644": "chimiste", "Q170790": "mathématicien", "Q205375": "invent|ingénieur",
    "Q864503": "biologiste|naturaliste", "Q11063": "astronome", "Q901": "scientifique|savant", "Q11631": "astronaute|spationaute|cosmonaute",
    "Q82955": "politique|homme d.État|ministre|président", "Q10833314": "tennis", "Q937857": "football", "Q628099": "football|entraîn",
    "Q14089670": "rugby", "Q10843402": "nag", "Q4144610": "ski", "Q11338576": "box", "Q10841764": "pilote", "Q10842936": "pilote|moto",
    "Q2309784": "cycliste|coureur", "Q142": "français", "Q145": "britanni|anglais|écossais|gallois", "Q30": "américain",
    "Q38": "italien", "Q172579": "italien", "Q183": "allemand", "Q41304": "allemand", "Q43287": "allemand|prussien", "Q40": "autrichien",
    "Q29": "espagnol", "Q31": "belge", "Q17": "japonais", "Q27": "irlandais", "Q35": "danois", "Q20": "norvégien", "Q34": "suédois",
    "Q33": "finlandais", "Q189": "islandais", "Q159": "russe", "Q34266": "russe", "Q15180": "russe|soviétique", "Q16": "canadien|québécois",
    "Q55": "néerlandais|hollandais", "Q170072": "néerlandais|hollandais", "Q6581823": "flamand", "Q39": "suisse", "Q36": "polonais",
    "Q28": "hongrois", "Q213": "tchèque", "Q12548": "allemand", "Q174193": "britanni|anglais|écossais|gallois", "Q414": "argentin",
    "Q155": "brésilien", "Q298": "chilien", "Q739": "colombien", "Q419": "péruvien", "Q96": "mexicain", "Q77": "uruguayen",
    "Q241": "cubain", "Q774": "guatémaltèque", "Q717": "vénézuélien", "Q733": "paraguayen", "Q811": "nicaraguayen", "Q736": "équatorien",
}


# Même contrôle pour les listes : (la description doit dire, elle ne doit pas dire).
TOWN = ("ville|commune|municipalité|capitale|localité|métropole|chef-lieu", "province|district|région|comté|agglomération|aire urbaine|arrondissement|quartier|division|zone|ficti|borough|canton d|département")
SHOW = ("", "talk|jeu télé|émission|réalité|document|divertissement|magazine")
DESC = {
    "ent-series-12": SHOW, "ent-series-13": SHOW, "ent-series-14": SHOW,
    "art-musee": ("musée|muséum|museum|galerie|pinacothèque", "ancien camp|site "),
    "spo-stade": ("stade|arena|aréna|stadium|enceinte|terrain", "amphithéâtre|glace|salle|monument|antique"),
    "geo-monde-01": ("monnaie|devise|unité monétaire", "crypto|ancien|historique|virtuel|disparu|numérique|remplac|jusqu"),
    "geo-monde-02": ("langue|dialecte|créole", "mort|éteint|disparu|ancien|programm|balisage|famille|groupe|construit|antiq|médiév|moyen âge|données"),
    "gen-langage-prog": ("langage|programmation", "balisage|feuille|style|données|format|requête"),
    "ent-jeux-05": ("jeu|studio", "école|université|console de"),
    "ent-musique-09": ("groupe|chanteu|rappeu|artiste|idole|girl|boys", "album|chanson|single|acteur|actrice"),
    "ent-musique-02": ("Rolling Stones", "album"), "ent-musique-03": ("Queen", "album"), "ent-musique-07": ("Madonna", "album|liste|page"),
    "spo-meca-10": ("moto|cyclomoteur|scooter|deux.roues", "pilote"),
}


def says(where: str) -> list[str]:
    """Motifs que la description doit contenir : un pour le métier, un pour le pays."""
    out = []
    for var in ("j", "c"):
        m = re.search(r"VALUES \?%s \{([^}]*)\}" % var, where)
        words = [SAYS[q] for q in re.findall(r"Q\d+", m[1]) if q in SAYS] if m else []
        if words:
            out.append("|".join(words))
    return out


def split(where: str) -> list[str]:
    """Une requête par métier et par pays : une demi-seconde chacune, contre un délai dépassé d'un bloc."""
    m = re.search(r"VALUES \?([a-z]) \{([^}]*)\}", where)
    if not m:
        return [where]
    rest = where.replace(m[0], "", 1)
    return [w for v in m[2].split() for w in split(re.sub(r"\?%s\b" % m[1], v, rest))]


def call(url: str, params: dict) -> dict:
    body = urllib.parse.urlencode({**params, "format": "json"}).encode()
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, body, {"User-Agent": "quiz-content-check/1.0"})
            return json.load(urllib.request.urlopen(req, timeout=62))
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504) or attempt == 2:
                raise
            time.sleep(int(e.headers.get("Retry-After") or 5) + 1)
        except (OSError, http.client.HTTPException):  # coupure en pleine réponse
            if attempt == 2:
                raise
            time.sleep(5)
    return {}


def ask(query: str) -> list[dict]:
    return call("https://query.wikidata.org/sparql", {"query": query})["results"]["bindings"]


ONE_AT_A_TIME = Lock()  # règle de politesse de l'API ; au-delà, elle fait patienter


def entities(ids: list[str]) -> dict:
    """Noms, description et page Wikipédia en français : 50 fiches par appel."""
    with ONE_AT_A_TIME:
        return call("https://www.wikidata.org/w/api.php", {"action": "wbgetentities", "ids": "|".join(ids), "props": "labels|descriptions|sitelinks",
                                                           "languages": "fr|en", "sitefilter": "frwiki"}).get("entities", {})


def tier(kind: str, links: int, pop: float) -> str:
    big, mid = {"C": (150000, 60000), "G": (60, 15)}.get(kind, (75, 30))
    v = pop if kind in "CG" else links
    return "t3" if v >= big else "t4" if v >= mid else "t5"


def fetch(pid: str):
    kind, minimum, where = Q[pid]
    has_pop = "?p " in where or "?p)" in where
    # Deux requêtes : le serveur dépasse son délai s'il doit filtrer et étiqueter en même temps.
    try:
        ids: dict[str, dict] = {}
        for part in split(where):
            for r in ask(f"SELECT DISTINCT ?x (?l AS ?n) {'(?p AS ?pop)' if has_pop else ''} WHERE {{ {part} ?x wikibase:sitelinks ?l . FILTER(?l >= {minimum}) }}"):
                q = r["x"]["value"].rsplit("/", 1)[1]
                if q not in ids or float(r.get("pop", {}).get("value", 0)) > float(ids[q].get("pop", {}).get("value", 0)):
                    ids[q] = r
        fame = "pop" if kind in "CG" else "n"
        names = sorted(ids, key=lambda q: -float(ids[q].get(fame, {}).get("value", 0)))[:600]  # une fiche n'en prend guère plus
        rows = []
        for i in range(0, len(names), 50):
            for q, e in entities(names[i:i + 50]).items():
                if "fr" in e.get("labels", {}) and (kind == "G" or "frwiki" in e.get("sitelinks", {})):
                    text = {"label": e["labels"]["fr"], "en": e["labels"].get("en", {}), "d": e["descriptions"].get("fr", {})}
                    rows.append({**ids[q], **{k: {"value": v.get("value", "")} for k, v in text.items()}})
    except Exception as e:  # une question en échec n'arrête pas les autres
        return pid, f"{type(e).__name__} {getattr(e, 'code', '')}"
    if kind == "P":
        need = says(where)
        rows = [r for r in rows if all(re.search(w, r.get("d", {}).get("value", ""), re.I) for w in need)]
    must, never = DESC.get(pid) or (TOWN if pid.startswith(("geo-villes", "geo-monde")) else ("", "$^"))
    rows = [r for r in rows if re.search(must, r.get("d", {}).get("value", ""), re.I) and not re.search(never, r.get("d", {}).get("value", ""), re.I)]
    rows = [r for r in rows if not re.search("pornograph|hentai|érotique", r.get("d", {}).get("value", ""), re.I)]
    out = []
    for r in sorted(rows, key=lambda r: -int(r["n"]["value"])):
        name = re.sub(r"\s*\(.*?\)$", "", r["label"]["value"]).strip()
        if not name or re.fullmatch(r"Q\d+", name) or len(name) > 60:
            continue
        # « acteur ou actrice », « directeur ou directrice artistique »
        both = re.fullmatch(r"(\S+) ou (\S+)( .+)?", name) if pid == "gen-add-09" else None
        aliases = [both[2] + (both[3] or "")] if both else []
        name = both[1] + (both[3] or "") if both else name
        en = re.sub(r"\s*\(.*?\)$", "", r.get("en", {}).get("value", "")).strip()
        if kind in "TPN" and en and en.lower() != name.lower() and len(en) <= 60 and en.isascii():
            aliases.append(en)
        words = name.split()
        if pid == "sci-techno-11" and len(words) > 1:  # « Citroën 2 CV » : la question demande « 2 CV »
            aliases.append(" ".join(words[2 if name.startswith(("Alfa ", "Aston ", "Land ", "Rolls ")) and len(words) > 2 else 1:]))
        if kind == "P" and 2 <= len(words) <= 4 and len(" ".join(words[1:])) > 3 and not re.search(r"\b[IVX]+$|\d", name):
            aliases.append(" ".join(words[1:]))
        out.append({"answer": name[0].upper() + name[1:], "tier": tier(kind, int(r["n"]["value"]), float(r.get("pop", {}).get("value", 0))), "aliases": aliases})
    return pid, out


def main() -> None:
    wanted = [w for w in sys.argv[1:] if w in Q] or list(Q)
    data = json.loads(OUT.read_text()) if OUT.exists() else {}
    with ThreadPoolExecutor(3) as pool:
        for pid, res in (f.result() for f in as_completed([pool.submit(fetch, w) for w in wanted])):
            if isinstance(res, str):
                print(f"✗ {pid} : {res}", flush=True)
            else:
                data[pid] = res
                print(f"{pid} {len(res)} : {', '.join(x['answer'] for x in res[:3])} … {', '.join(x['answer'] for x in res[-2:])}", flush=True)
            OUT.write_text(json.dumps(data, ensure_ascii=False, indent=0) + "\n")


if __name__ == "__main__":
    main()
