// toutpile/questions.ts — questions chiffrées de Tout pile : réponse | français |
// anglais | espagnol. Uniquement des nombres exacts et stables, jamais une année
// (l'écart en pourcentage n'y voudrait rien dire).
// L'indice identifie la question dans les parties enregistrées : ajouter à la fin.
import type { Lang } from '../i18n';

const ROWS = `
1665|Combien de marches jusqu'au sommet de la tour Eiffel ?|How many steps to the top of the Eiffel Tower?|¿Cuántos escalones hay hasta la cima de la torre Eiffel?
330|Quelle est la hauteur de la tour Eiffel, en mètres ?|How tall is the Eiffel Tower, in metres?|¿Cuánto mide la torre Eiffel, en metros?
206|Combien d'os compte le corps d'un adulte ?|How many bones are in an adult human body?|¿Cuántos huesos tiene el cuerpo de un adulto?
32|Combien de dents a un adulte, dents de sagesse comprises ?|How many teeth does an adult have, wisdom teeth included?|¿Cuántos dientes tiene un adulto, con las muelas del juicio?
88|Combien de touches compte un piano classique ?|How many keys are on a standard piano?|¿Cuántas teclas tiene un piano clásico?
64|Combien de cases compte un échiquier ?|How many squares are on a chessboard?|¿Cuántas casillas tiene un tablero de ajedrez?
78|Combien de cartes compte un jeu de tarot ?|How many cards are in a tarot deck?|¿Cuántas cartas tiene una baraja de tarot?
193|Combien de pays sont membres de l'ONU ?|How many countries are members of the UN?|¿Cuántos países son miembros de la ONU?
50|Combien d'étoiles sur le drapeau des États-Unis ?|How many stars are on the US flag?|¿Cuántas estrellas tiene la bandera de Estados Unidos?
101|Combien de départements compte la France ?|How many departments does France have?|¿Cuántos departamentos tiene Francia?
8849|Quelle est l'altitude de l'Everest, en mètres ?|How high is Mount Everest, in metres?|¿Qué altitud tiene el Everest, en metros?
1440|Combien de minutes dans une journée ?|How many minutes are in a day?|¿Cuántos minutos tiene un día?
168|Combien d'heures dans une semaine ?|How many hours are in a week?|¿Cuántas horas tiene una semana?
86400|Combien de secondes dans une journée ?|How many seconds are in a day?|¿Cuántos segundos tiene un día?
42195|Quelle est la distance d'un marathon, en mètres ?|How long is a marathon, in metres?|¿Qué distancia tiene un maratón, en metros?
305|À quelle hauteur est un panier de basket, en centimètres ?|How high is a basketball hoop, in centimetres?|¿A qué altura está una canasta de baloncesto, en centímetros?
46|Combien de chromosomes dans une cellule humaine ?|How many chromosomes are in a human cell?|¿Cuántos cromosomas tiene una célula humana?
118|Combien d'éléments dans le tableau périodique ?|How many elements are in the periodic table?|¿Cuántos elementos tiene la tabla periódica?
299792|Quelle est la vitesse de la lumière, en kilomètres par seconde ?|What is the speed of light, in kilometres per second?|¿Cuál es la velocidad de la luz, en kilómetros por segundo?
384400|À quelle distance moyenne est la Lune, en kilomètres ?|How far away is the Moon on average, in kilometres?|¿A qué distancia media está la Luna, en kilómetros?
40075|Quel est le tour de la Terre à l'équateur, en kilomètres ?|How long is the Earth's equator, in kilometres?|¿Cuánto mide el ecuador de la Tierra, en kilómetros?
47|Combien de cordes compte une grande harpe de concert ?|How many strings does a concert harp have?|¿Cuántas cuerdas tiene un arpa de concierto?
41|Quel est le numéro de la dernière symphonie de Mozart ?|What is the number of Mozart's last symphony?|¿Qué número tiene la última sinfonía de Mozart?
24|Combien d'albums compte la série Tintin ?|How many albums are in the Tintin series?|¿Cuántos álbumes tiene la serie Tintín?
20|Combien de romans composent Les Rougon-Macquart de Zola ?|How many novels make up Zola's Rougon-Macquart series?|¿Cuántas novelas forman Los Rougon-Macquart de Zola?
33|Combien de lettres dans l'alphabet russe ?|How many letters are in the Russian alphabet?|¿Cuántas letras tiene el alfabeto ruso?
21|Combien de points au total sur les faces d'un dé ?|How many dots are on a die in total?|¿Cuántos puntos hay en total en un dado?
28|Combien de pièces dans un jeu de dominos classique ?|How many tiles are in a standard domino set?|¿Cuántas fichas tiene un dominó clásico?
40|Combien de cases sur un plateau de Monopoly ?|How many spaces are on a Monopoly board?|¿Cuántas casillas tiene un tablero de Monopoly?
108|Combien de cartes dans un jeu de Uno classique ?|How many cards are in a classic Uno deck?|¿Cuántas cartas tiene una baraja clásica de Uno?
37|Combien de numéros sur une roulette européenne ?|How many numbers are on a European roulette wheel?|¿Cuántos números tiene una ruleta europea?
26|Combien de cantons compte la Suisse ?|How many cantons does Switzerland have?|¿Cuántos cantones tiene Suiza?
116|Combien d'années a duré la guerre de Cent Ans ?|How many years did the Hundred Years' War last?|¿Cuántos años duró la guerra de los Cien Años?
35|À quel âge est mort Mozart ?|How old was Mozart when he died?|¿A qué edad murió Mozart?
46|À quel âge est mort John F. Kennedy ?|How old was John F. Kennedy when he died?|¿A qué edad murió John F. Kennedy?
72|Combien d'années a régné Louis XIV ?|How many years did Louis XIV reign?|¿Cuántos años reinó Luis XIV?
70|Combien d'années a régné Élisabeth II ?|How many years did Elizabeth II reign?|¿Cuántos años reinó Isabel II del Reino Unido?
20|Combien de canots de sauvetage y avait-il sur le Titanic ?|How many lifeboats did the Titanic carry?|¿Cuántos botes salvavidas llevaba el Titanic?
269|Quelle était la longueur du Titanic, en mètres ?|How long was the Titanic, in metres?|¿Cuánto medía el Titanic de largo, en metros?
93|Quelle est la hauteur de la statue de la Liberté avec son socle, en mètres ?|How tall is the Statue of Liberty with its pedestal, in metres?|¿Cuánto mide la Estatua de la Libertad con su pedestal, en metros?
828|Quelle est la hauteur du Burj Khalifa, en mètres ?|How tall is the Burj Khalifa, in metres?|¿Cuánto mide el Burj Khalifa, en metros?
777|Quelle est la longueur de la Seine, en kilomètres ?|How long is the river Seine, in kilometres?|¿Cuánto mide el río Sena, en kilómetros?
193|Quelle est la longueur du canal de Suez, en kilomètres ?|How long is the Suez Canal, in kilometres?|¿Cuánto mide el canal de Suez, en kilómetros?
50|Quelle est la longueur du tunnel sous la Manche, en kilomètres ?|How long is the Channel Tunnel, in kilometres?|¿Cuánto mide el túnel del canal de la Mancha, en kilómetros?
5895|Quelle est l'altitude du Kilimandjaro, en mètres ?|How high is Kilimanjaro, in metres?|¿Qué altitud tiene el Kilimanjaro, en metros?
3776|Quelle est l'altitude du mont Fuji, en mètres ?|How high is Mount Fuji, in metres?|¿Qué altitud tiene el monte Fuji, en metros?
273|De combien de degrés Celsius le zéro absolu est-il sous 0 °C ?|How many degrees Celsius below 0 °C is absolute zero?|¿Cuántos grados Celsius por debajo de 0 °C está el cero absoluto?
22|Combien de mois dure la gestation d'une éléphante ?|How many months does an elephant's pregnancy last?|¿Cuántos meses dura la gestación de una elefanta?
7|Combien de vertèbres dans le cou d'une girafe ?|How many vertebrae are in a giraffe's neck?|¿Cuántas vértebras tiene el cuello de una jirafa?
5|Combien d'yeux a une abeille ?|How many eyes does a bee have?|¿Cuántos ojos tiene una abeja?
10|Combien de pattes a un crabe, pinces comprises ?|How many legs does a crab have, claws included?|¿Cuántas patas tiene un cangrejo, pinzas incluidas?
673|Combien de panneaux de verre sur la pyramide du Louvre ?|How many glass panes are on the Louvre Pyramid?|¿Cuántos paneles de vidrio tiene la pirámide del Louvre?
21196|Quelle est la longueur officielle de la Grande Muraille, en kilomètres ?|What is the official length of the Great Wall of China, in kilometres?|¿Cuál es la longitud oficial de la Gran Muralla, en kilómetros?
54|Combien de pays africains sont membres de l'ONU ?|How many African countries are UN members?|¿Cuántos países africanos son miembros de la ONU?
24|Combien de langues officielles a l'Union européenne ?|How many official languages does the European Union have?|¿Cuántas lenguas oficiales tiene la Unión Europea?
54|Combien de carrés de couleur sur un Rubik's Cube ?|How many coloured squares are on a Rubik's Cube?|¿Cuántos cuadrados de color tiene un cubo de Rubik?
159|Combien de litres dans un baril de pétrole ?|How many litres are in a barrel of oil?|¿Cuántos litros tiene un barril de petróleo?
150|Combien de centilitres dans un magnum de champagne ?|How many centilitres are in a magnum of champagne?|¿Cuántos centilitros tiene una botella mágnum de champán?
1852|Combien de mètres dans un mille marin ?|How many metres are in a nautical mile?|¿Cuántos metros tiene una milla náutica?
161|Combien de kilomètres font 100 miles ?|How many kilometres are in 100 miles?|¿Cuántos kilómetros son 100 millas?
454|Combien de grammes dans une livre anglaise ?|How many grams are in a pound?|¿Cuántos gramos tiene una libra inglesa?
100|Combien de cases sur un damier international ?|How many squares are on an international draughts board?|¿Cuántas casillas tiene un tablero de damas internacionales?
180|Quel est le score maximum avec trois fléchettes ?|What is the maximum score with three darts?|¿Cuál es la puntuación máxima con tres dardos?
300|Quel est le score parfait au bowling ?|What is a perfect score in bowling?|¿Cuál es la puntuación perfecta en los bolos?
147|Quelle est la plus longue série possible au snooker, sans faute adverse ?|What is the maximum break in snooker, without a free ball?|¿Cuál es la tacada máxima en snooker, sin bola libre?
12|Combien d'étoiles sur le drapeau de l'Union européenne ?|How many stars are on the flag of the European Union?|¿Cuántas estrellas tiene la bandera de la Unión Europea?
13|Combien de bandes sur le drapeau des États-Unis ?|How many stripes are on the US flag?|¿Cuántas franjas tiene la bandera de Estados Unidos?
27|Combien de pays compte l'Union européenne ?|How many countries are in the European Union?|¿Cuántos países tiene la Unión Europea?
16|Combien de Länder compte l'Allemagne ?|How many federal states does Germany have?|¿Cuántos estados federados tiene Alemania?
17|Combien de communautés autonomes compte l'Espagne ?|How many autonomous communities does Spain have?|¿Cuántas comunidades autónomas tiene España?
20|Combien de régions compte l'Italie ?|How many regions does Italy have?|¿Cuántas regiones tiene Italia?
47|Combien de préfectures compte le Japon ?|How many prefectures does Japan have?|¿Cuántas prefecturas tiene Japón?
577|Combien de députés siègent à l'Assemblée nationale française ?|How many members sit in the French National Assembly?|¿Cuántos diputados tiene la Asamblea Nacional francesa?
348|Combien de sénateurs compte la France ?|How many senators does France have?|¿Cuántos senadores tiene Francia?
435|Combien de membres votants à la Chambre des représentants des États-Unis ?|How many voting members are in the US House of Representatives?|¿Cuántos miembros con voto tiene la Cámara de Representantes de Estados Unidos?
350|Combien de députés compte le Congrès espagnol ?|How many members does Spain's Congress of Deputies have?|¿Cuántos diputados tiene el Congreso español?
4806|Quelle est l'altitude officielle du mont Blanc relevée en 2023, en mètres ?|What was Mont Blanc's official height in 2023, in metres?|¿Qué altitud oficial tenía el Mont Blanc en 2023, en metros?
8611|Quelle est l'altitude du K2, en mètres ?|How high is K2, in metres?|¿Qué altitud tiene el K2, en metros?
6961|Quelle est l'altitude de l'Aconcagua, en mètres ?|How high is Aconcagua, in metres?|¿Qué altitud tiene el Aconcagua, en metros?
3715|Quelle est l'altitude du Teide, aux Canaries, en mètres ?|How high is Mount Teide, in the Canary Islands, in metres?|¿Qué altitud tiene el Teide, en metros?
4478|Quelle est l'altitude du Cervin, en mètres ?|How high is the Matterhorn, in metres?|¿Qué altitud tiene el Cervino, en metros?
979|Quelle est la hauteur des chutes Salto Ángel au Venezuela, en mètres ?|How tall is Angel Falls in Venezuela, in metres?|¿Cuánto mide el Salto Ángel de Venezuela, en metros?
82|Quelle est la longueur du canal de Panama, en kilomètres ?|How long is the Panama Canal, in kilometres?|¿Cuánto mide el canal de Panamá, en kilómetros?
2737|Quelle est la longueur du pont du Golden Gate, en mètres ?|How long is the Golden Gate Bridge, in metres?|¿Cuánto mide el puente Golden Gate, en metros?
343|Quelle est la hauteur maximale du viaduc de Millau, en mètres ?|How tall is the Millau Viaduct at its highest point, in metres?|¿Cuánto mide el viaducto de Millau en su punto más alto, en metros?
634|Quelle est la hauteur de la Tokyo Skytree, en mètres ?|How tall is the Tokyo Skytree, in metres?|¿Cuánto mide la Tokyo Skytree, en metros?
443|Quelle est la hauteur de l'Empire State Building avec son antenne, en mètres ?|How tall is the Empire State Building with its antenna, in metres?|¿Cuánto mide el Empire State Building con su antena, en metros?
38|Quelle est la hauteur du Christ Rédempteur de Rio avec son socle, en mètres ?|How tall is Rio's Christ the Redeemer with its pedestal, in metres?|¿Cuánto mide el Cristo Redentor de Río con su pedestal, en metros?
50|Quelle est la hauteur de l'Arc de triomphe à Paris, en mètres ?|How tall is the Arc de Triomphe in Paris, in metres?|¿Cuánto mide el Arco de Triunfo de París, en metros?
7|Combien de couleurs dans un arc-en-ciel, selon Newton ?|How many colours are in a rainbow, according to Newton?|¿Cuántos colores tiene el arcoíris, según Newton?
33|Combien de vertèbres a un bébé à la naissance ?|How many vertebrae does a baby have at birth?|¿Cuántas vértebras tiene un bebé al nacer?
24|Combien de côtes a un être humain ?|How many ribs does a human have?|¿Cuántas costillas tiene un ser humano?
27|Combien d'os compte une main, poignet compris ?|How many bones are in a hand, wrist included?|¿Cuántos huesos tiene una mano, muñeca incluida?
26|Combien d'os compte un pied, cheville comprise ?|How many bones are in a foot, ankle included?|¿Cuántos huesos tiene un pie, tobillo incluido?
20|Combien de dents de lait a un enfant ?|How many baby teeth does a child have?|¿Cuántos dientes de leche tiene un niño?
42|Combien de dents a un chien adulte ?|How many teeth does an adult dog have?|¿Cuántos dientes tiene un perro adulto?
30|Combien de dents a un chat adulte ?|How many teeth does an adult cat have?|¿Cuántos dientes tiene un gato adulto?
18|Combien d'orteils a un chat, en général ?|How many toes does a cat usually have?|¿Cuántos dedos suele tener un gato?
3|Combien de cœurs a une pieuvre ?|How many hearts does an octopus have?|¿Cuántos corazones tiene un pulpo?
8|Combien de pattes a une araignée ?|How many legs does a spider have?|¿Cuántas patas tiene una araña?
21|En combien de jours éclot un œuf de poule ?|How many days does a hen's egg take to hatch?|¿En cuántos días eclosiona un huevo de gallina?
11|Combien de mois dure la gestation d'une jument ?|How many months does a mare's pregnancy last?|¿Cuántos meses dura la gestación de una yegua?
365|En combien de jours la Terre fait-elle le tour du Soleil, à l'unité près ?|How many days does Earth take to orbit the Sun, to the nearest day?|¿En cuántos días da la Tierra la vuelta al Sol, redondeando?
88|En combien de jours Mercure fait-elle le tour du Soleil ?|How many days does Mercury take to orbit the Sun?|¿En cuántos días da Mercurio la vuelta al Sol?
687|En combien de jours terrestres Mars fait-elle le tour du Soleil ?|How many Earth days does Mars take to orbit the Sun?|¿En cuántos días terrestres da Marte la vuelta al Sol?
165|En combien d'années Neptune fait-elle le tour du Soleil ?|How many years does Neptune take to orbit the Sun?|¿En cuántos años da Neptuno la vuelta al Sol?
12742|Quel est le diamètre moyen de la Terre, en kilomètres ?|What is Earth's average diameter, in kilometres?|¿Cuál es el diámetro medio de la Tierra, en kilómetros?
3474|Quel est le diamètre de la Lune, en kilomètres ?|What is the Moon's diameter, in kilometres?|¿Cuál es el diámetro de la Luna, en kilómetros?
150|À combien de millions de kilomètres est le Soleil, en moyenne ?|How many million kilometres away is the Sun, on average?|¿A cuántos millones de kilómetros está el Sol, de media?
12|Combien d'hommes ont marché sur la Lune ?|How many people have walked on the Moon?|¿Cuántas personas han caminado sobre la Luna?
1064|À quelle température fond l'or, en degrés Celsius ?|At what temperature does gold melt, in degrees Celsius?|¿A qué temperatura se funde el oro, en grados Celsius?
1538|À quelle température fond le fer, en degrés Celsius ?|At what temperature does iron melt, in degrees Celsius?|¿A qué temperatura se funde el hierro, en grados Celsius?
79|Quel est le numéro atomique de l'or ?|What is the atomic number of gold?|¿Cuál es el número atómico del oro?
212|Combien de degrés Fahrenheit font 100 °C ?|How many degrees Fahrenheit is 100 °C?|¿Cuántos grados Fahrenheit son 100 °C?
52|Combien de cartes dans un jeu classique, sans les jokers ?|How many cards are in a standard deck, without jokers?|¿Cuántas cartas tiene una baraja francesa, sin comodines?
102|Combien de lettres dans une boîte de Scrabble français, jokers compris ?|How many tiles are in a French Scrabble set, blanks included?|¿Cuántas fichas tiene un Scrabble francés, comodines incluidos?
225|Combien de cases compte un plateau de Scrabble ?|How many squares are on a Scrabble board?|¿Cuántas casillas tiene un tablero de Scrabble?
81|Combien de cases compte une grille de sudoku ?|How many cells are in a sudoku grid?|¿Cuántas casillas tiene un sudoku?
30|Combien de pions dans une partie de backgammon ?|How many checkers are used in a game of backgammon?|¿Cuántas fichas se usan en una partida de backgammon?
361|Combien d'intersections compte un grand plateau de go ?|How many intersections are on a full-size Go board?|¿Cuántas intersecciones tiene un tablero grande de go?
151|Combien de Pokémon dans la première génération ?|How many Pokémon are in the first generation?|¿Cuántos Pokémon hay en la primera generación?
20|Combien de faces a un icosaèdre ?|How many faces does an icosahedron have?|¿Cuántas caras tiene un icosaedro?
720|Quelle est la somme des angles d'un hexagone, en degrés ?|What is the sum of the angles of a hexagon, in degrees?|¿Cuánto suman los ángulos de un hexágono, en grados?
5050|Combien font tous les nombres de 1 à 100 additionnés ?|What do all the numbers from 1 to 100 add up to?|¿Cuánto suman todos los números del 1 al 100?
1024|Combien font 2 multiplié par lui-même dix fois, soit 2 puissance 10 ?|What is 2 to the power of 10?|¿Cuánto es 2 elevado a 10?
25|Combien y a-t-il de nombres premiers entre 1 et 100 ?|How many prime numbers are there between 1 and 100?|¿Cuántos números primos hay entre 1 y 100?
8760|Combien d'heures dans une année de 365 jours ?|How many hours are in a 365-day year?|¿Cuántas horas tiene un año de 365 días?
10080|Combien de minutes dans une semaine ?|How many minutes are in a week?|¿Cuántos minutos tiene una semana?
3600|Combien de secondes dans une heure ?|How many seconds are in an hour?|¿Cuántos segundos tiene una hora?
24|Combien de lettres dans l'alphabet grec ?|How many letters are in the Greek alphabet?|¿Cuántas letras tiene el alfabeto griego?
27|Combien de lettres dans l'alphabet espagnol ?|How many letters are in the Spanish alphabet?|¿Cuántas letras tiene el alfabeto español?
39|Combien de livres dans l'Ancien Testament protestant ?|How many books are in the Protestant Old Testament?|¿Cuántos libros tiene el Antiguo Testamento protestante?
27|Combien de livres dans le Nouveau Testament ?|How many books are in the New Testament?|¿Cuántos libros tiene el Nuevo Testamento?
114|Combien de sourates compte le Coran ?|How many chapters are in the Quran?|¿Cuántas suras tiene el Corán?
154|Combien de sonnets compte le recueil de Shakespeare ?|How many sonnets are in Shakespeare's collection?|¿Cuántos sonetos tiene la colección de Shakespeare?
9|Combien de symphonies Beethoven a-t-il achevées ?|How many symphonies did Beethoven complete?|¿Cuántas sinfonías terminó Beethoven?
104|Combien de symphonies Haydn a-t-il numérotées, selon le catalogue classique ?|How many numbered symphonies did Haydn write?|¿Cuántas sinfonías numeradas escribió Haydn?
11|Combien d'Oscars a remportés le film Titanic ?|How many Oscars did the film Titanic win?|¿Cuántos Óscar ganó la película Titanic?
195|Combien de minutes dure le film Titanic, à une minute près ?|How many minutes long is the film Titanic, give or take one?|¿Cuántos minutos dura la película Titanic, minuto arriba o abajo?
236|Combien d'épisodes compte la série Friends ?|How many episodes of Friends are there?|¿Cuántos episodios tiene la serie Friends?
73|Combien d'épisodes compte la série Game of Thrones ?|How many episodes of Game of Thrones are there?|¿Cuántos episodios tiene la serie Juego de tronos?
62|Combien d'épisodes compte la série Breaking Bad ?|How many episodes of Breaking Bad are there?|¿Cuántos episodios tiene la serie Breaking Bad?
14|Combien de victoires Rafael Nadal compte-t-il à Roland-Garros ?|How many French Opens did Rafael Nadal win?|¿Cuántos Roland Garros ganó Rafael Nadal?
28|Combien de médailles olympiques Michael Phelps a-t-il gagnées ?|How many Olympic medals did Michael Phelps win?|¿Cuántas medallas olímpicas ganó Michael Phelps?
13|Combien de buts Just Fontaine a-t-il marqués au Mondial 1958 ?|How many goals did Just Fontaine score at the 1958 World Cup?|¿Cuántos goles marcó Just Fontaine en el Mundial de 1958?
100|Combien de points Wilt Chamberlain a-t-il marqués lors de son match record ?|How many points did Wilt Chamberlain score in his record game?|¿Cuántos puntos anotó Wilt Chamberlain en su partido récord?
245|Quel est le record du monde de saut en hauteur masculin, en centimètres ?|What is the men's high jump world record, in centimetres?|¿Cuál es el récord mundial masculino de salto de altura, en centímetros?
732|Quelle est la largeur d'un but de football, en centimètres ?|How wide is a football goal, in centimetres?|¿Qué anchura tiene una portería de fútbol, en centímetros?
11|À combien de mètres du but est le point de penalty ?|How many metres from the goal is the penalty spot?|¿A cuántos metros de la portería está el punto de penalti?
400|Quelle est la longueur d'une piste d'athlétisme, en mètres ?|How long is a running track, in metres?|¿Cuánto mide una pista de atletismo, en metros?
107|Quelle est la hauteur des haies au 110 mètres haies masculin, en centimètres, arrondie à l'unité ?|How high are the hurdles in the men's 110 m, in centimetres, rounded?|¿Qué altura tienen las vallas de los 110 metros masculinos, en centímetros, redondeando?
237|À quelle distance se tirent les fléchettes, en centimètres ?|How far is the throwing line from a dartboard, in centimetres?|¿A qué distancia se lanzan los dardos, en centímetros?
18|Combien de trous compte un parcours de golf complet ?|How many holes are on a full golf course?|¿Cuántos hoyos tiene un campo de golf completo?
75|Combien de centilitres dans une bouteille de vin classique ?|How many centilitres are in a standard wine bottle?|¿Cuántos centilitros tiene una botella de vino estándar?
31|Combien de grammes dans une once troy, arrondie à l'unité ?|How many grams are in a troy ounce, rounded?|¿Cuántos gramos tiene una onza troy, redondeando?
28|Combien de grammes dans une once, arrondie à l'unité ?|How many grams are in an ounce, rounded?|¿Cuántos gramos tiene una onza, redondeando?
254|Combien de millimètres font 10 pouces ?|How many millimetres are in 10 inches?|¿Cuántos milímetros son 10 pulgadas?
305|Combien de mètres font 1 000 pieds, arrondis à l'unité ?|How many metres are 1,000 feet, rounded?|¿Cuántos metros son 1000 pies, redondeando?
200|Combien de milligrammes dans un carat ?|How many milligrams are in a carat?|¿Cuántos miligramos tiene un quilate?
340|À combien de mètres par seconde le son se déplace-t-il dans l'air, à 15 °C ?|How many metres per second does sound travel in air, at 15 °C?|¿A cuántos metros por segundo viaja el sonido en el aire, a 15 °C?
51|À quel âge est mort Napoléon Ier ?|How old was Napoleon when he died?|¿A qué edad murió Napoleón?
36|À quel âge est morte Marilyn Monroe ?|How old was Marilyn Monroe when she died?|¿A qué edad murió Marilyn Monroe?
27|À quel âge est morte Amy Winehouse ?|How old was Amy Winehouse when she died?|¿A qué edad murió Amy Winehouse?
42|À quel âge est mort Elvis Presley ?|How old was Elvis Presley when he died?|¿A qué edad murió Elvis Presley?
50|À quel âge est mort Michael Jackson ?|How old was Michael Jackson when he died?|¿A qué edad murió Michael Jackson?
37|À quel âge est mort Vincent van Gogh ?|How old was Vincent van Gogh when he died?|¿A qué edad murió Vincent van Gogh?
122|À quel âge est morte Jeanne Calment ?|How old was Jeanne Calment, the oldest person ever, when she died?|¿A qué edad murió Jeanne Calment, la persona más longeva?
27|Combien d'années Nelson Mandela a-t-il passées en prison ?|How many years did Nelson Mandela spend in prison?|¿Cuántos años pasó Nelson Mandela en prisión?
28|Combien d'années le mur de Berlin est-il resté debout ?|How many years did the Berlin Wall stand?|¿Cuántos años estuvo en pie el muro de Berlín?
63|Combien d'années a régné la reine Victoria ?|How many years did Queen Victoria reign?|¿Cuántos años reinó la reina Victoria?
`;

export interface Question {
  answer: number;
  text: Record<Lang, string>;
}

export const QUESTIONS: readonly Question[] = ROWS.trim().split('\n').map((row) => {
  const [answer, fr, en, es] = row.split('|') as [string, string, string, string];
  return { answer: Number(answer), text: { fr, en, es } };
});
