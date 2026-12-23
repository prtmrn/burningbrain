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
Acédie : Dégoût de l'action, torpeur de l'âme
Anachorète : Religieux qui vit seul, retiré du monde
Apophtegme : Parole mémorable à valeur de maxime
Atrabilaire : Porté à la mauvaise humeur
Barguigner : Hésiter avant de se décider
Béjaune : Jeune homme sot et inexpérimenté
Cacochyme : De santé fragile, maladif
Calembredaine : Propos extravagant et vain
Capilotade : État de ce qui est mis en pièces
Chafouin : Qui a l'air rusé et sournois
Chantepleure : Entonnoir à long tuyau percé de trous
Clepsydre : Horloge à eau
Compendieusement : En peu de mots
Déréliction : Sentiment d'abandon et de solitude morale
Ergastule : Cachot souterrain pour esclaves romains
Faquin : Homme méprisable et impertinent
Fesse-mathieu : Usurier, avare
Fuligineux : Couleur de suie
Galimatias : Discours confus et incompréhensible
Gandin : Jeune homme élégant et ridicule
Gibbeux : En forme de bosse
Hapax : Mot rencontré une seule fois dans un ensemble de textes
Histrion : Mauvais comédien
Hypnagogique : Qui précède immédiatement le sommeil
Icoglan : Page au service du sultan ottoman
Immarcescible : Qui ne peut pas se flétrir
Jobard : Naïf, facile à tromper
Jocrisse : Benêt qui se laisse mener
Logorrhée : Flot de paroles intarissable
Matutinal : Qui appartient au matin
Mascaret : Vague qui remonte un fleuve à marée montante
Marmoréen : Qui a l'aspect du marbre
Mithridatiser : Habituer à un poison par petites doses
Nyctalope : Capable de voir la nuit
Odonyme : Nom d'une rue ou d'une route
Oaristys : Entretien tendre entre amoureux
Paltoquet : Homme insignifiant et prétentieux
Panégyrique : Discours à la louange de quelqu'un
Parangon : Modèle, exemple parfait
Pédiluve : Bassin où l'on se lave les pieds
Pusillanime : Qui manque de courage
Psittacisme : Répétition mécanique de mots, comme un perroquet
Ratiociner : Raisonner de façon trop subtile
Rodomontade : Propos de fanfaron
Stochastique : Qui relève du hasard
Superfétatoire : Qui s'ajoute inutilement
Stipe : Tronc des palmiers
Sybarite : Personne qui recherche le luxe et les plaisirs
Taroupe : Poils entre les deux sourcils
Térébrant : Qui creuse des trous
Vésanie : Folie
Vibrisse : Moustache sensible du chat
Vulnéraire : Qui soigne les blessures
Xylophage : Qui se nourrit de bois
Zoïle : Critique injuste et envieux
Uchronie : Récit où l'histoire a pris un autre cours
Obsidional : Relatif au siège d'une ville
Ophicléide : Gros instrument à vent en cuivre
Mouscaille : Misère, gros ennuis
Limicole : Qui vit dans la vase
Leucosélophobie : Peur de la page blanche
Kinkajou : Petit mammifère nocturne d'Amérique tropicale
Haruspice : Devin qui lit l'avenir dans les entrailles
Flagorneur : Flatteur servile
Étique : D'une extrême maigreur
Estafier : Laquais armé qui escortait son maître
Épigone : Disciple sans originalité
Drageoir : Coupe où l'on sert les bonbons
Cynorhodon : Petit fruit rouge de l'églantier
Cuistre : Pédant ridicule
Coquefredouille : Pauvre benêt
Brimborion : Petit objet sans valeur
Brouillamini : Grande confusion
Argousin : Surveillant des galériens
Alacrité : Vivacité joyeuse
Abstème : Qui ne boit pas d'alcool
Aménité : Amabilité pleine de charme
Escogriffe : Homme grand et mal bâti
Quérulent : Qui se plaint sans cesse d'injustices
Pétuner : Fumer du tabac
Potamologie : Étude des cours d'eau
Sigillographie : Étude des sceaux
Héliciculture : Élevage des escargots
Cuniculture : Élevage des lapins
Philuménie : Collection de boîtes d'allumettes
Fibulanomiste : Collectionneur de boutons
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
Absquatulate : To leave in a hurry
Bumfuzzle : To confuse or fluster
Cattywampus : Askew, not lined up
Flibbertigibbet : A frivolous, chatty person
Lollygag : To waste time idly
Bloviate : To speak pompously and at length
Crapulous : Sick from too much eating or drinking
Ferrule : The metal band that holds a pencil's eraser
Tmesis : Splitting a word by putting another inside it
Phosphene : A light you see when you rub your eyes
Paraesthesia : The feeling of pins and needles
Punt : The dent in the bottom of a wine bottle
Gnomon : The part of a sundial that casts the shadow
Interrobang : A question mark and exclamation mark combined
Octothorpe : The # symbol
Pilcrow : The symbol that marks a paragraph
Muntin : A strip of wood between window panes
Zarf : A holder for a hot coffee cup
Clinomania : An excessive desire to stay in bed
Vagitus : The cry of a newborn baby
Overmorrow : The day after tomorrow
Sennight : A period of one week
Apricity : The warmth of the sun in winter
Psithurism : The sound of wind in the trees
Agelast : A person who never laughs
Abibliophobia : Fear of running out of things to read
Arachibutyrophobia : Fear of peanut butter sticking to the roof of your mouth
Nomophobia : Fear of being without your phone
Bibliopole : A person who sells books
Tyrotoxism : Poisoning from cheese
Groak : To stare at someone eating, hoping for a share
Jentacular : Relating to breakfast
Pauciloquent : Using very few words
Quockerwodger : A wooden puppet on strings
Slubberdegullion : A filthy, slovenly person
Scurryfunge : To rush around cleaning before visitors arrive
Lickspittle : A person who flatters the powerful
Mugwump : A person who stays neutral in politics
Obelus : The division sign
Selcouth : Strange and wonderful
Ulotrichous : Having woolly or curly hair
Xertz : To gulp something down quickly
Yclept : Named or called
Vomitorium : An exit passage in a Roman theatre
Uxorious : Excessively fond of one's wife
Tatterdemalion : A person in ragged clothes
Susurrus : A whispering or rustling sound
Sialoquent : Spitting while speaking
Rhinotillexis : The act of picking one's nose
Eructation : A belch
Deipnosophist : A person skilled at dinner conversation
Crepuscular : Active at dawn and dusk
Aposiopesis : Breaking off in the middle of a sentence
Acersecomic : A person whose hair has never been cut
Spanghew : To fling a frog or toad into the air
Cordwainer : A shoemaker
Fletcher : A maker of arrows
Ostler : A person who looked after horses at an inn
Murmuration : A flock of starlings
Exaugural : Marking the end of a term of office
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
Abstemio : Que no bebe alcohol
Ínclito : Ilustre, famoso
Alfeñique : Persona delicada de cuerpo
Ataraxia : Serenidad total del ánimo
Baladí : De poca importancia
Conticinio : Hora de la noche en que todo está en silencio
Cuchipanda : Comida alegre entre varias personas
Entelequia : Cosa que solo existe en la imaginación
Epítome : Resumen de una obra extensa
Escuchimizado : Muy flaco y débil
Filibustero : Pirata del mar de las Antillas
Fárrago : Conjunto de cosas desordenadas
Fruslería : Cosa de poco valor
Inmarcesible : Que no se puede marchitar
Jitanjáfora : Texto sin sentido que juega con los sonidos
Lipotimia : Pérdida súbita y pasajera del sentido
Logorrea : Ganas incontenibles de hablar
Mequetrefe : Hombre entrometido y de poco provecho
Nictálope : Que ve mejor de noche que de día
Onicofagia : Costumbre de morderse las uñas
Orate : Persona que ha perdido el juicio
Pánfilo : Cándido, fácil de engañar
Paparrucha : Noticia falsa y disparatada
Patidifuso : Muy sorprendido
Petimetre : Persona demasiado preocupada por su aspecto
Pintiparado : Que viene muy a propósito
Plañidera : Mujer contratada para llorar en los entierros
Pusilánime : Falto de ánimo y valor
Serendipia : Hallazgo valioso que se produce por casualidad
Tarambana : Persona alocada y de poco juicio
Turiferario : Persona que lleva el incensario
Ucronía : Relato de una historia que pudo haber sido
Vituperio : Censura dura contra alguien
Zahorí : Persona que busca agua subterránea
Zurriburri : Barullo, confusión
Abubilla : Ave con un penacho de plumas
Aljófar : Perla pequeña e irregular
Azogue : Mercurio, el metal líquido
Badulaque : Persona necia
Clepsidra : Reloj de agua
Dipsómano : Que no puede dejar de beber
Dédalo : Laberinto
Gárrulo : Muy hablador
Helicicultura : Cría de caracoles
Cunicultura : Cría de conejos
Hápax : Palabra que aparece una sola vez en un conjunto de textos
Nomofobia : Miedo a estar sin el móvil
Ailurofobia : Miedo a los gatos
Filumenia : Colección de cajas de cerillas
Pediluvio : Baño de pies
Regüeldo : Eructo
Soponcio : Desmayo
Trasgo : Duende travieso
Vibrisa : Bigote sensible del gato
Xilófago : Que come madera
Zalamero : Que hace cariños exagerados
Hipogeo : Tumba excavada bajo tierra
Lisonja : Alabanza para ganarse a alguien
Acúfeno : Pitido que se oye dentro del oído
Papahuevos : Persona simple y crédula
`),
};
