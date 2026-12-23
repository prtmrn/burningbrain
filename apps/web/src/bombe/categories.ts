// ─────────────────────────────────────────────────────────────
// bombe/categories.ts — catégories de La Bombe. Les joueurs jugent eux-mêmes
// les réponses : une catégorie doit donc se lire d'un coup d'œil et offrir au
// moins une trentaine de réponses que tout le monde connaît.
// ─────────────────────────────────────────────────────────────
import type { Lang } from '../i18n';

const split = (s: string): string[] => s.trim().split('\n');

export const CATEGORIES: Record<Lang, readonly string[]> = {
  fr: split(`
Un fruit
Un légume
Un fromage
Une boisson
Un dessert
Une sauce
Un parfum de glace
Un bonbon
Un plat italien
Un ingrédient de pizza
Une chose qu'on met dans un sandwich
Un plat qu'on mange en hiver
Une chose qu'on trouve dans un frigo
Une chose qu'on mange avec les doigts
Un aliment qui sent fort
Une épice ou une herbe
Un animal de la ferme
Un animal de la savane
Un animal marin
Un oiseau
Un insecte
Une race de chien
Un animal à quatre pattes
Un animal qui fait peur
Un animal plus petit qu'une main
Un cri d'animal
Une fleur
Un arbre
Un pays d'Europe
Un pays d'Afrique
Un pays d'Asie
Un pays d'Amérique
Une capitale
Une grande ville française
Un département français
Une ville au bord de la mer
Une île
Un fleuve ou une rivière
Un monument célèbre
Une langue parlée dans le monde
Un métier
Un métier avec un uniforme
Un métier qui commence par P
Un sport
Un sport avec un ballon
Un sport qui se joue à deux
Un footballeur
Un sportif français
Un club de football
Un film d'animation
Un super-héros
Un méchant de film
Un film qui fait pleurer
Un film français
Un film qui a une suite
Un acteur ou une actrice
Une série télé
Une émission de télé
Un chanteur ou une chanteuse
Un groupe de musique
Une chanson que tout le monde connaît
Un instrument de musique
Un personnage de dessin animé
Un personnage de jeu vidéo
Un jeu vidéo
Un jeu de société
Un personnage de conte
Un personnage historique
Un héros de bande dessinée
Un écrivain
Une marque de voiture
Une marque de vêtements
Une marque de téléphone ou d'ordinateur
Une enseigne de magasin
Une application de téléphone
Une couleur
Une forme géométrique
Une partie du corps
Un os ou un muscle
Une maladie
Un vêtement
Une chose qu'on porte sur la tête
Un accessoire de mode
Un prénom de fille
Un prénom de garçon
Un prénom qui commence par M
Un prénom de grand-mère
Un surnom affectueux
Un meuble
Une chose dans une salle de bains
Une chose dans une cuisine
Une chose dans un sac à main
Une chose dans une trousse
Une chose dans un garage
Une chose qu'on emporte à la plage
Une chose qu'on emporte en camping
Un outil
Un appareil électrique
Un moyen de transport
Une chose qui a des roues
Une chose qui vole
Une chose qui fait du bruit
Une chose qui coupe
Une chose qui se casse facilement
Une chose ronde
Une chose rouge
Une chose jaune
Une chose verte
Une chose froide
Une chose qui colle
Une chose qui pique
Une chose plus grande qu'une maison
Une chose qui coûte moins de 5 €
Une chose qu'on perd tout le temps
Une chose qu'on ne prête pas
Une chose qu'on fait le matin
Une chose qu'on fait sous la douche
Une chose interdite en avion
Une chose interdite à l'école
Une matière scolaire
Une excuse pour arriver en retard
Une raison de pleurer
Une raison d'appeler les pompiers
Une phobie
Un cadeau de Noël
Un déguisement
Une fête de l'année
Une danse
Un loisir
Une qualité
Un défaut
Une émotion
Un mot qui rime avec « chat »
Un mot qui rime avec « maison »
Un mot qui rime avec « bouteille »
Un mot qui finit par « -ette »
Un mot de trois lettres
Un verbe qui commence par R
Un adjectif qui commence par G
Une expression avec un animal
Un mot anglais utilisé en français
Un gros mot gentil
`),
  en: split(`
A fruit
A vegetable
A cheese
A drink
A dessert
A sauce
An ice cream flavour
A pizza topping
Something you put in a sandwich
Something you find in a fridge
Something you eat with your fingers
A herb or a spice
A farm animal
An animal you see on safari
A sea creature
A bird
An insect
A dog breed
An animal that scares people
A flower
A tree
A country in Europe
A country in Africa
A country in Asia
A capital city
A US state
An island
A famous landmark
A language
A job
A job with a uniform
A sport
A sport played with a ball
A famous athlete
An animated film
A superhero
A film villain
A film with a sequel
An actor or actress
A TV series
A singer
A band
A song everybody knows
A musical instrument
A cartoon character
A video game
A board game
A fairy tale character
A historical figure
A writer
A car brand
A clothing brand
A phone app
A colour
A body part
An illness
An item of clothing
Something you wear on your head
A girl's name
A boy's name
A name that starts with M
A piece of furniture
Something in a bathroom
Something in a kitchen
Something in a handbag
Something you take to the beach
Something you take camping
A tool
A means of transport
Something with wheels
Something that flies
Something that makes a noise
Something round
Something red
Something green
Something sticky
Something you always lose
Something you do in the morning
Something not allowed on a plane
A school subject
An excuse for being late
A phobia
A Christmas present
A fancy dress costume
A dance
A hobby
A good quality in a person
A bad habit
A word that rhymes with “cat”
A word that rhymes with “light”
A three-letter word
A verb that starts with S
`),
  es: split(`
Una fruta
Una verdura
Un queso
Una bebida
Un postre
Una salsa
Un sabor de helado
Un ingrediente de pizza
Algo que se pone en un bocadillo
Algo que hay en una nevera
Algo que se come con las manos
Una tapa
Una especia o una hierba
Un animal de granja
Un animal de la sabana
Un animal marino
Un ave
Un insecto
Una raza de perro
Un animal que da miedo
Una flor
Un árbol
Un país de Europa
Un país de África
Un país de Asia
Un país de América
Una capital
Una ciudad española
Una isla
Un monumento famoso
Un idioma
Un oficio
Un trabajo con uniforme
Un deporte
Un deporte con pelota
Un futbolista
Un equipo de fútbol
Una película de animación
Un superhéroe
Un villano de película
Una película con segunda parte
Un actor o una actriz
Una serie de televisión
Un cantante o una cantante
Un grupo de música
Una canción que todos conocen
Un instrumento musical
Un personaje de dibujos animados
Un videojuego
Un juego de mesa
Un personaje de cuento
Un personaje histórico
Un escritor
Una marca de coche
Una marca de ropa
Una aplicación de móvil
Un color
Una parte del cuerpo
Una enfermedad
Una prenda de ropa
Algo que se lleva en la cabeza
Un nombre de chica
Un nombre de chico
Un nombre que empieza por M
Un mueble
Algo que hay en un baño
Algo que hay en una cocina
Algo que hay en un bolso
Algo que se lleva a la playa
Algo que se lleva de acampada
Una herramienta
Un medio de transporte
Algo con ruedas
Algo que vuela
Algo que hace ruido
Algo redondo
Algo rojo
Algo verde
Algo que se pega
Algo que siempre se pierde
Algo que se hace por la mañana
Algo prohibido en un avión
Una asignatura
Una excusa para llegar tarde
Una fobia
Un regalo de Navidad
Un disfraz
Un baile
Una afición
Una virtud
Un defecto
Una palabra que rima con «gato»
Una palabra que rima con «canción»
Una palabra de tres letras
Un verbo que empieza por S
`),
};
