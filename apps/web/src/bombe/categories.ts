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
Une chose qu'on met dans une salade
Un aliment vert
Un gâteau ou une pâtisserie
Un plat de fast-food
Une spécialité régionale
Un aliment qu'on détestait enfant
Un petit-déjeuner possible
Une chose qu'on trouve à la boulangerie
Un animal domestique
Un animal qui vit la nuit
Un animal avec des cornes
Un animal qui pond des œufs
Un animal de la forêt
Un animal de dessin animé
Un poisson
Une chose qu'on voit dans le ciel
Une chose qu'on trouve en forêt
Une chose qu'on trouve sur la plage
Une chose qu'on trouve dans un hôtel
Une chose qu'on trouve dans un avion
Une chose qu'on trouve à l'hôpital
Une chose qu'on trouve dans une école
Une chose qu'on trouve dans un salon
Une chose qu'on trouve sur un bureau
Une chose qu'on trouve dans un cirque
Une chose qu'on trouve dans un château
Un lieu où l'on fait la queue
Un lieu où il faut se taire
Un commerce du centre-ville
Une destination de vacances
Un lieu où l'on fait du sport
Une épreuve des Jeux olympiques
Un film avec un animal
Un film de science-fiction
Un film qui fait peur
Un personnage de Disney
Un personnage de film ou de série
Un humoriste
Un animateur ou une animatrice de télé
Un titre de livre
Un gros succès des années 2000
Un style de musique
Un roi, une reine ou un empereur
Une invention
Une chose qui n'existait pas il y a 50 ans
Un objet de chez les grands-parents
Une chose qui a des touches
Une chose qui a un écran
Une chose qui fonctionne avec des piles
Une chose qui s'ouvre et se ferme
Une chose qui sent bon
Une chose qui tourne
Une chose qui fond
Une chose qui brûle
Une chose molle
Une chose en bois
Une chose en verre
Une chose en métal
Une chose blanche
Une chose noire
Une chose bleue
Une chose minuscule
Une chose qui coûte très cher
Une chose qu'on collectionne
Une chose qu'on offre à une naissance
Une chose qu'on fait le dimanche
Une chose qu'on fait quand on s'ennuie
Une chose qu'on fait dans les transports
Une chose qu'on fait avant de dormir
Une première fois d'adolescent
Une chose qu'on dit au téléphone
Une chose qu'on dit à un bébé
Une chose qui énerve en voiture
Une chose qui énerve au bureau
Une chose qui rend heureux
Une chose qui empêche de dormir
Une raison de quitter une soirée
Une raison d'être en retard au travail
Une façon de dire bonjour
Une façon de dire non
Une insulte de cour de récré
Un prénom qui commence par A
Un prénom qui commence par L
Un prénom de personnage célèbre
Un mot de cinq lettres
Un mot qui commence par Z
Un mot qui rime avec « café »
Un mot qui rime avec « patin »
Un mot qui finit par « -age »
Un mot qui finit par « -eur »
Un objet qui commence par C
Un verbe qui commence par D
Une ville qui commence par B
Un animal qui commence par C
Un aliment qui commence par P
Une expression avec une partie du corps
Un proverbe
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
Something you put in a salad
A green food
A cake or a pastry
A fast food dish
A breakfast food
Something you buy at a bakery
A type of pasta
A fish
A pet
A nocturnal animal
An animal with horns
An animal that lays eggs
A forest animal
A baby animal's name
A country in South America
A city in the USA
A British town or city
A city by the sea
A river
A holiday destination
Something you see in the sky
Something you find in a forest
Something you find in a hotel
Something you find in a hospital
Something you find in a classroom
Something you find in a living room
Something you find on a desk
Something you find in a garage
Something you find in a castle
Something you find in a pencil case
A place where you queue
A place where you must be quiet
A shop on the high street
An Olympic event
A footballer
A football club
A film that makes you cry
A horror film
A science fiction film
A Disney character
A comedian
A TV presenter
A video game character
A comic book hero
A song from the 1980s
A style of music
A king, a queen or an emperor
A god or goddess
An invention
Something that did not exist 50 years ago
Something with buttons
Something with a screen
Something that uses batteries
Something that opens and closes
Something that smells good
Something that smells bad
Something that melts
Something that spins
Something that breaks easily
Something sharp
Something soft
Something made of wood
Something made of glass
Something made of metal
Something white
Something black
Something blue
Something yellow
Something cold
Something bigger than a house
Something smaller than a coin
Something that costs less than £5
Something very expensive
Something people collect
Something you never lend
Something you do on a Sunday
Something you do in the shower
Something you do when you are bored
Something you do before bed
Something you say on the phone
Something not allowed at school
Something that makes people angry
Something that makes people happy
Something that keeps you awake
A reason to leave a party early
A reason to cry
A reason to call the fire brigade
A way to say hello
A way to say no
A pet name for someone you love
A fashion accessory
A fabric or a material
A shape
A bone or a muscle
An emotion
A festival or a holiday
A name that starts with J
An old person's name
A five-letter word
A word that starts with Z
A word that rhymes with “day”
A word that rhymes with “tree”
A word that ends in “-tion”
An object that starts with C
A food that starts with P
A city that starts with B
An animal that starts with C
An adjective that starts with G
An idiom with an animal
An idiom with a body part
A proverb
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
Algo que se pone en una ensalada
Un alimento verde
Un dulce de Navidad
Un plato de comida rápida
Algo que se desayuna
Un plato típico español
Algo que se compra en una panadería
Un tipo de pasta
Un pescado o un marisco
Una mascota
Un animal nocturno
Un animal con cuernos
Un animal que pone huevos
Un animal del bosque
Una ciudad de América
Una ciudad con mar
Un río
Un destino de vacaciones
Algo que se ve en el cielo
Algo que hay en un bosque
Algo que hay en un hotel
Algo que hay en un hospital
Algo que hay en una clase
Algo que hay en un salón
Algo que hay en un escritorio
Algo que hay en un garaje
Algo que hay en un castillo
Algo que hay en un estuche
Un lugar donde se hace cola
Un lugar donde hay que callarse
Una tienda del centro
Una prueba olímpica
Un deportista español
Una película que hace llorar
Una película de miedo
Una película de ciencia ficción
Una película española
Un personaje de Disney
Un humorista
Un presentador o una presentadora
Un personaje de videojuego
Un héroe de cómic
Una canción del verano
Un estilo de música
Un rey, una reina o un emperador
Un dios o una diosa
Un invento
Algo que no existía hace 50 años
Algo con botones
Algo con pantalla
Algo que funciona con pilas
Algo que se abre y se cierra
Algo que huele bien
Algo que huele mal
Algo que se derrite
Algo que gira
Algo que se rompe fácilmente
Algo que corta
Algo blando
Algo de madera
Algo de cristal
Algo de metal
Algo blanco
Algo negro
Algo azul
Algo amarillo
Algo frío
Algo más grande que una casa
Algo más pequeño que una moneda
Algo que cuesta menos de 5 €
Algo muy caro
Algo que se colecciona
Algo que nunca se presta
Algo que se hace el domingo
Algo que se hace en la ducha
Algo que se hace cuando uno se aburre
Algo que se hace antes de dormir
Algo que se dice por teléfono
Algo prohibido en el colegio
Algo que pone de mal humor
Algo que hace feliz
Algo que no deja dormir
Un motivo para irse de una fiesta
Un motivo para llorar
Un motivo para llamar a los bomberos
Una forma de saludar
Una forma de decir que no
Un apodo cariñoso
Un complemento de moda
Una tela o un material
Una forma geométrica
Un hueso o un músculo
Una emoción
Una fiesta del año
Un nombre que empieza por A
Un nombre de abuela
Una palabra de cinco letras
Una palabra que empieza por Z
Una palabra que rima con «casa»
Una palabra que rima con «amor»
Una palabra que termina en «-ción»
Un objeto que empieza por C
Un alimento que empieza por P
Una ciudad que empieza por B
Un animal que empieza por C
Un adjetivo que empieza por G
Una expresión con un animal
Una expresión con una parte del cuerpo
Un refrán
`),
};
