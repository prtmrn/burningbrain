// mystere.swift — prépare Mot mystère (macOS seulement, vecteurs de mots du système) :
//   swiftc -O scripts/mystere.swift -o /tmp/mystere && /tmp/mystere fr
// Écrit public/content/mystere/<langue>/mots.txt (vocabulaire) et <n>.txt : le mot
// caché puis ses 2 000 voisins, du plus proche au plus lointain. Ajouter un mot à la
// fin de la liste ; le nombre de mots est aussi dans src/mystere/game.ts.
import Foundation
import NaturalLanguage

let SECRETS: [String: String] = [
  "fr": "plage pain musique neige école cheval avion fromage montagne hôpital guitare chocolat forêt voiture mariage pluie café bateau livre soleil dentiste jardin train football vampire miel cinéma désert chat pirate volcan piscine médecin roi prison danse vélo château poisson bébé téléphone orage cuisine peinture vacances lune policier fleur camping sorcière horloge pizza robot soldat rivière parfum araignée avocat cirque glace",
  "en": "beach bread music snow school horse plane cheese mountain hospital guitar chocolate forest car wedding rain coffee boat book sun dentist garden train football vampire honey cinema desert cat pirate volcano doctor king prison dance bicycle castle fish baby telephone",
  "es": "playa pan música nieve escuela perro avión queso montaña hospital guitarra chocolate bosque coche boda lluvia café barco libro sol dentista jardín tren fútbol fantasma miel cine desierto gato pirata volcán médico rey iglesia baile bicicleta castillo pez bebé teléfono",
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
