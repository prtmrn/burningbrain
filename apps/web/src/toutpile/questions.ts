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
`;

export interface Question {
  answer: number;
  text: Record<Lang, string>;
}

export const QUESTIONS: readonly Question[] = ROWS.trim().split('\n').map((row) => {
  const [answer, fr, en, es] = row.split('|') as [string, string, string, string];
  return { answer: Number(answer), text: { fr, en, es } };
});
