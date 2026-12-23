// mystere.swift — prépare Mot mystère (macOS seulement, vecteurs de mots du système) :
//   swiftc -O scripts/mystere.swift -o /tmp/mystere && /tmp/mystere fr
// Écrit public/content/mystere/<langue>/mots.txt (vocabulaire) et <n>.txt : le mot
// caché puis ses 2 000 voisins, du plus proche au plus lointain. Ajouter un mot à la
// fin de la liste ; le nombre de mots est aussi dans src/mystere/game.ts.
import Foundation
import NaturalLanguage

let SECRETS: [String: String] = [
  "fr": "plage pain musique neige école cheval avion fromage montagne hôpital guitare chocolat forêt voiture mariage pluie café bateau livre soleil dentiste jardin train football vampire miel cinéma désert chat pirate volcan piscine médecin roi prison danse vélo château poisson bébé téléphone orage cuisine peinture vacances lune policier fleur camping sorcière horloge pizza robot soldat rivière parfum araignée avocat cirque glace fraise banane citron tomate carotte pomme beurre sel sucre salade soupe gâteau vin bière lait œuf couteau assiette verre table chaise miroir fenêtre escalier toit maison appartement salon lampe tapis clé montre bijou diamant robe chapeau chaussure manteau pantalon lunettes parapluie valise tigre lion éléphant singe serpent requin dauphin oiseau aigle poule vache cochon mouton lapin souris abeille papillon tortue grenouille ours loup lac île vent nuage étoile planète fusée astronaute jungle arbre rose herbe pierre sable feu métro moto camion hélicoptère ascenseur pont tunnel route usine banque marché magasin restaurant hôtel musée bibliothèque théâtre concert chanson violon piano batterie opéra télévision radio journal stylo ordinateur internet clavier échecs poker tennis rugby ski boxe natation marathon médaille arbitre stade professeur élève examen université juge voleur pompier infirmière chirurgien facteur boulanger coiffeur acteur photographe fantôme dragon ange princesse reine chevalier épée bouclier guerre drapeau hiver anniversaire cadeau famille grand-mère jumeau voisin ami secret mensonge rêve sommeil larme sourire cerveau cœur dent squelette fièvre",
  "en": "beach bread music snow school horse plane cheese mountain hospital guitar chocolate forest car wedding rain coffee boat book sun dentist garden train football vampire honey cinema desert cat pirate volcano doctor king prison dance bicycle castle fish baby telephone strawberry banana lemon tomato carrot apple butter salt sugar salad soup cake wine beer milk egg knife plate glass table chair bed mirror door window staircase roof house apartment kitchen lamp carpet key watch diamond dress hat shoe coat trousers umbrella suitcase tiger lion elephant monkey snake shark dolphin bird eagle chicken cow pig sheep rabbit mouse bee butterfly turtle frog bear wolf river lake island wind cloud star planet rocket astronaut jungle tree rose grass stone sand fire subway motorcycle truck helicopter elevator bridge tunnel road factory bank market restaurant hotel museum library theatre concert song violin piano drum opera television radio newspaper pencil computer internet keyboard chess poker tennis rugby skiing boxing swimming marathon medal referee stadium teacher student exam university lawyer judge policeman thief firefighter nurse surgeon baker hairdresser actor photographer ghost dragon angel princess queen knight sword shield war flag winter summer birthday gift family grandmother twin friend secret dream sleep smile brain heart tooth skeleton fever witch spider storm clock pizza robot soldier perfume circus moon flower",
  "es": "playa pan música nieve escuela perro avión queso montaña hospital guitarra chocolate bosque coche boda lluvia café barco libro sol dentista jardín tren fútbol fantasma miel cine desierto gato pirata volcán médico rey iglesia baile bicicleta castillo pez bebé teléfono fresa plátano limón tomate zanahoria manzana mantequilla azúcar ensalada sopa pastel vino cerveza leche huevo cuchillo plato vaso mesa silla cama espejo puerta ventana escalera techo casa apartamento cocina lámpara alfombra llave diamante vestido sombrero zapato abrigo pantalón paraguas maleta tigre león elefante mono serpiente tiburón delfín pájaro águila gallina vaca cerdo oveja ratón abeja mariposa tortuga rana oso lobo río lago isla viento nube estrella planeta cohete astronauta selva árbol rosa hierba piedra arena fuego motocicleta camión helicóptero ascensor puente túnel carretera fábrica banco mercado restaurante hotel museo biblioteca teatro concierto canción violín piano tambor ópera televisión radio periódico lápiz ordenador internet teclado ajedrez póker tenis rugby esquí boxeo natación maratón medalla árbitro estadio profesor alumno examen universidad abogado juez policía bombero enfermera cirujano panadero peluquero actor fotógrafo dragón ángel princesa reina caballero espada escudo guerra bandera invierno verano navidad cumpleaños regalo familia abuela gemelo vecino amigo secreto mentira sueño lágrima sonrisa cerebro corazón diente esqueleto fiebre bruja araña tormenta reloj pizza robot soldado perfume circo luna flor",
]
let lang = CommandLine.arguments[1]
let secrets = SECRETS[lang]!.split(separator: " ").map(String.init)
let model = NLEmbedding.wordEmbedding(for: NLLanguage(rawValue: lang))!

// Le système ne donne pas la liste des mots : on la parcourt de voisin en voisin.
var seen = Set(secrets), words = secrets, i = 0
while i < words.count {
  for (w, _) in model.neighbors(for: words[i], maximumCount: 50) where seen.insert(w).inserted { words.append(w) }
  i += 1
}
words = words.filter { $0.count > 1 && $0.allSatisfy { $0.isLetter || $0 == "-" || $0 == "'" } }
func unit(_ w: String) -> [Float]? {
  guard let v = model.vector(for: w) else { return nil }
  let n = sqrt(v.reduce(0) { $0 + $1 * $1 })
  return n > 0 ? v.map { Float($0 / n) } : nil
}
let known = words.compactMap { w in unit(w).map { (w, $0) } }
let dir = URL(fileURLWithPath: "public/content/mystere/\(lang)")
try! FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
try! known.map(\.0).sorted().joined(separator: "\n").write(to: dir.appendingPathComponent("mots.txt"), atomically: true, encoding: .utf8)
for (n, s) in secrets.enumerated() {
  guard let v = unit(s) else { fatalError("mot inconnu du modèle : \(s)") }
  let ranked = known.map { (w, u) -> (String, Float) in
    var d: Float = 0
    for k in 0..<v.count { d += v[k] * u[k] }
    return (w, d)
  }.sorted { $0.1 > $1.1 }
  try! ranked.prefix(2001).map(\.0).joined(separator: "\n").write(to: dir.appendingPathComponent("\(n).txt"), atomically: true, encoding: .utf8)
}
print(lang, known.count, "mots,", secrets.count, "mots cachés")
