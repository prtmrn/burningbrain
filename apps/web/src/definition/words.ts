// definition/words.ts — mots rares et vraie définition (Fausse définition).
// Le mot doit être inconnu de presque tous ; la définition tient en une ligne.
import type { Lang } from '../i18n';

export type RareWord = readonly [string, string];
const parse = (s: string): RareWord[] => s.trim().split('\n').map((l) => l.split(' : ') as unknown as RareWord);

export const WORDS: Record<Lang, readonly RareWord[]> = {
  fr: parse(`
Nycthémère : Durée d'un jour et d'une nuit, soit vingt-quatre heures
Zythologie : Étude de la bière et de sa fabrication
Callipyge : Qui a de belles fesses
Coruscant : Qui brille d'un vif éclat
Géophagie : Fait de manger de la terre
Nidoreux : Qui a une odeur d'œuf pourri
Pandiculation : Fait de s'étirer en bâillant
Borborygme : Bruit que fait le ventre quand il gargouille
Lagotriche : Singe laineux d'Amérique du Sud
Escarbille : Petit morceau de charbon mal brûlé qui s'échappe d'un foyer
Farigoule : Nom provençal du thym
Gargoulette : Cruche poreuse qui garde l'eau fraîche
Halieutique : Qui concerne la pêche
Impécunieux : Qui manque d'argent
Jaquemart : Personnage de métal qui frappe les heures sur une horloge
Kakémono : Peinture japonaise suspendue à la verticale
Mirliflore : Jeune homme élégant et très content de lui
Palimpseste : Parchemin gratté pour écrire un nouveau texte par-dessus
Pétrichor : Odeur de la terre après la pluie
Copocléphile : Collectionneur de porte-clés
Tyrosémiophile : Collectionneur d'étiquettes de fromage
Quinaud : Tout honteux après un échec
Smaragdin : D'un vert émeraude
Sycophante : Personne qui dénonce les autres par intérêt
Thuriféraire : Personne qui porte l'encensoir, ou flatteur
Valétudinaire : Qui est souvent malade
Zinzinuler : Chanter, en parlant de la mésange
Blatérer : Crier, en parlant du chameau
Glabelle : Espace situé entre les deux sourcils
Philtrum : Petit creux entre le nez et la lèvre supérieure
Lunule : Tache blanche à la base de l'ongle
Ferret : Embout rigide d'un lacet
Ailurophobe : Qui a peur des chats
Coulrophobie : Peur des clowns
Nomophobie : Peur d'être séparé de son téléphone
Triskaïdékaphobie : Peur du nombre treize
Pogonophobie : Peur des barbes
Vexillologie : Étude des drapeaux
Campanologie : Étude des cloches
Oologie : Étude des œufs d'oiseaux
Flavescent : Dont la couleur tire sur le jaune
Céruléen : Bleu comme le ciel
Amphigouri : Discours embrouillé et incompréhensible
Billevesée : Parole vide de sens
Coquecigrue : Animal imaginaire, ou propos absurde
Godelureau : Jeune homme qui joue les séducteurs
Dipsomane : Personne prise par crises d'un besoin irrésistible d'alcool
Ripopée : Mélange de restes de vins, mauvaise boisson
`),
  en: parse(`
Petrichor : The smell of earth after rain
Defenestration : The act of throwing someone out of a window
Borborygmus : The rumbling sound of a stomach
Philtrum : The groove between the nose and the upper lip
Aglet : The hard tip of a shoelace
Lunula : The white crescent at the base of a fingernail
Glabella : The space between the eyebrows
Callipygian : Having beautiful buttocks
Zythology : The study of beer and brewing
Vexillology : The study of flags
Campanology : The study of bells
Coulrophobia : The fear of clowns
Triskaidekaphobia : The fear of the number thirteen
Pogonophobia : The fear of beards
Ailurophobe : Someone who is afraid of cats
Mumpsimus : Someone who sticks to a mistake even after being corrected
Gardyloo : A warning shout before emptying slops out of a window
Tittynope : A small amount of something left over
Collywobbles : A nervous or upset stomach
Widdershins : Anticlockwise
Kakorrhaphiophobia : The fear of failure
Nudiustertian : Relating to the day before yesterday
Ultracrepidarian : Someone who gives opinions on things they know nothing about
Snollygoster : A clever person with no principles
Taradiddle : A small lie
Erinaceous : Relating to hedgehogs
Palimpsest : A parchment scraped clean and written on again
Nycthemeron : A full period of a day and a night
Smaragdine : Emerald green
Pandiculation : Stretching while yawning
`),
  es: parse(`
Petricor : Olor de la tierra después de la lluvia
Borborigmo : Ruido que hacen las tripas
Glabela : Espacio situado entre las cejas
Lúnula : Mancha blanca en la base de la uña
Herrete : Punta rígida de un cordón
Vexilología : Estudio de las banderas
Campanología : Estudio de las campanas
Oología : Estudio de los huevos de las aves
Coulrofobia : Miedo a los payasos
Triscaidecafobia : Miedo al número trece
Pogonofobia : Miedo a las barbas
Nictémero : Período de un día y una noche
Zangolotino : Muchacho que quiere pasar por niño
Zascandil : Persona inquieta y enredadora
Gaznápiro : Persona simple y torpe
Nefelibata : Persona soñadora que vive en las nubes
Ajorca : Aro de adorno para la muñeca o el tobillo
Arrebol : Color rojo de las nubes al salir o ponerse el sol
Ósculo : Beso
Palimpsesto : Pergamino borrado para escribir otro texto encima
Sicofante : Persona que calumnia o delata
Vagido : Llanto de un recién nacido
Burdégano : Cría de caballo y burra
Limerencia : Enamoramiento obsesivo
Melifluo : Dulce y suave como la miel
Perendengue : Pendiente o adorno de poco valor
Trebejo : Utensilio, o pieza del juego de ajedrez
Cerúleo : Azul como el cielo
Esmaragdino : De color verde esmeralda
Pandiculación : Acción de estirarse bostezando
`),
};
