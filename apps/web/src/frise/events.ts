// frise/events.ts — événements de La Frise : année | français | anglais | espagnol.
// L'indice dans la liste identifie l'événement dans les parties enregistrées :
// ajouter à la fin, ne jamais retirer ni réordonner.
import type { Lang } from '../i18n';

const ROWS = `
-2560|Achèvement de la grande pyramide de Khéops|The Great Pyramid of Giza is completed|Se termina la gran pirámide de Keops
-776|Premiers Jeux olympiques antiques|First ancient Olympic Games|Primeros Juegos Olímpicos antiguos
-753|Fondation légendaire de Rome|Legendary founding of Rome|Fundación legendaria de Roma
-52|Bataille d'Alésia|Battle of Alesia|Batalla de Alesia
-44|Assassinat de Jules César|Assassination of Julius Caesar|Asesinato de Julio César
79|Le Vésuve détruit Pompéi|Vesuvius destroys Pompeii|El Vesubio destruye Pompeya
476|Chute de l'Empire romain d'Occident|Fall of the Western Roman Empire|Caída del Imperio romano de Occidente
800|Charlemagne est couronné empereur|Charlemagne is crowned emperor|Carlomagno es coronado emperador
1066|Bataille d'Hastings|Battle of Hastings|Batalla de Hastings
1163|Début du chantier de Notre-Dame de Paris|Work begins on Notre-Dame de Paris|Empieza la construcción de Notre-Dame de París
1215|Signature de la Magna Carta|Magna Carta is sealed|Firma de la Carta Magna
1431|Mort de Jeanne d'Arc|Death of Joan of Arc|Muerte de Juana de Arco
1453|Chute de Constantinople|Fall of Constantinople|Caída de Constantinopla
1492|Christophe Colomb atteint l'Amérique|Christopher Columbus reaches the Americas|Cristóbal Colón llega a América
1515|Bataille de Marignan|Battle of Marignano|Batalla de Marignano
1519|Départ de l'expédition de Magellan|Magellan's expedition sets sail|Zarpa la expedición de Magallanes
1564|Naissance de William Shakespeare|Birth of William Shakespeare|Nace William Shakespeare
1598|Édit de Nantes|Edict of Nantes|Edicto de Nantes
1605|Publication de Don Quichotte|Don Quixote is published|Se publica Don Quijote
1610|Assassinat d'Henri IV|Assassination of Henry IV of France|Asesinato de Enrique IV de Francia
1666|Grand incendie de Londres|Great Fire of London|Gran incendio de Londres
1682|Louis XIV s'installe à Versailles|Louis XIV moves to Versailles|Luis XIV se instala en Versalles
1776|Déclaration d'indépendance des États-Unis|US Declaration of Independence|Declaración de Independencia de Estados Unidos
1783|Premier vol habité en montgolfière|First manned hot-air balloon flight|Primer vuelo tripulado en globo
1789|Prise de la Bastille|Storming of the Bastille|Toma de la Bastilla
1791|Mort de Mozart|Death of Mozart|Muerte de Mozart
1804|Sacre de Napoléon|Coronation of Napoleon|Coronación de Napoleón
1815|Bataille de Waterloo|Battle of Waterloo|Batalla de Waterloo
1824|Première de la 9e symphonie de Beethoven|Premiere of Beethoven's Ninth Symphony|Estreno de la Novena de Beethoven
1839|Présentation du daguerréotype|The daguerreotype is unveiled|Presentación del daguerrotipo
1859|Darwin publie L'Origine des espèces|Darwin publishes On the Origin of Species|Darwin publica El origen de las especies
1862|Publication des Misérables|Les Misérables is published|Se publica Los miserables
1865|Assassinat d'Abraham Lincoln|Assassination of Abraham Lincoln|Asesinato de Abraham Lincoln
1869|Inauguration du canal de Suez|The Suez Canal opens|Inauguración del canal de Suez
1876|Bell dépose le brevet du téléphone|Bell patents the telephone|Bell patenta el teléfono
1879|Edison met au point son ampoule électrique|Edison develops his light bulb|Edison desarrolla su bombilla
1885|Pasteur vaccine un enfant contre la rage|Pasteur vaccinates a child against rabies|Pasteur vacuna a un niño contra la rabia
1886|Inauguration de la statue de la Liberté|The Statue of Liberty is dedicated|Inauguración de la Estatua de la Libertad
1889|Inauguration de la tour Eiffel|The Eiffel Tower opens|Inauguración de la torre Eiffel
1895|Première séance publique du cinéma des frères Lumière|The Lumière brothers' first public film screening|Primera proyección pública de los hermanos Lumière
1896|Premiers Jeux olympiques modernes, à Athènes|First modern Olympic Games, in Athens|Primeros Juegos Olímpicos modernos, en Atenas
1898|Pierre et Marie Curie découvrent le radium|Pierre and Marie Curie discover radium|Pierre y Marie Curie descubren el radio
1900|Ouverture du métro de Paris|The Paris Métro opens|Abre el metro de París
1903|Premier vol des frères Wright|The Wright brothers' first flight|Primer vuelo de los hermanos Wright
1912|Naufrage du Titanic|Sinking of the Titanic|Hundimiento del Titanic
1914|Début de la Première Guerre mondiale|World War I begins|Empieza la Primera Guerra Mundial
1917|Révolution russe|Russian Revolution|Revolución rusa
1922|Découverte du tombeau de Toutânkhamon|Tutankhamun's tomb is discovered|Descubrimiento de la tumba de Tutankamón
1927|Lindbergh traverse l'Atlantique en avion|Lindbergh flies across the Atlantic|Lindbergh cruza el Atlántico en avión
1928|Découverte de la pénicilline|Discovery of penicillin|Descubrimiento de la penicilina
1930|Première Coupe du monde de football|First football World Cup|Primer Mundial de fútbol
1937|Picasso peint Guernica|Picasso paints Guernica|Picasso pinta el Guernica
1939|Début de la Seconde Guerre mondiale|World War II begins|Empieza la Segunda Guerra Mundial
1943|Publication du Petit Prince|The Little Prince is published|Se publica El principito
1945|Bombe atomique sur Hiroshima|Atomic bomb on Hiroshima|Bomba atómica sobre Hiroshima
1947|Indépendance de l'Inde|Independence of India|Independencia de la India
1949|Naissance de la République populaire de Chine|The People's Republic of China is founded|Nace la República Popular China
1953|Première ascension de l'Everest|First ascent of Everest|Primera ascensión al Everest
1957|Lancement de Spoutnik 1|Sputnik 1 is launched|Lanzamiento del Sputnik 1
1958|Début de la Ve République|France's Fifth Republic begins|Empieza la Quinta República francesa
1959|Sortie de la poupée Barbie|The Barbie doll is launched|Sale a la venta la muñeca Barbie
1961|Gagarine, premier homme dans l'espace|Gagarin, first human in space|Gagarin, primer hombre en el espacio
1963|Assassinat de John F. Kennedy|Assassination of John F. Kennedy|Asesinato de John F. Kennedy
1967|Première greffe de cœur|First human heart transplant|Primer trasplante de corazón
1969|Premiers pas sur la Lune|First steps on the Moon|Primeros pasos en la Luna
1974|Invention du Rubik's Cube|The Rubik's Cube is invented|Invención del cubo de Rubik
1975|Création de Microsoft|Microsoft is founded|Fundación de Microsoft
1977|Sortie du premier Star Wars|The first Star Wars film is released|Estreno de la primera Star Wars
1980|Sortie du jeu Pac-Man|Pac-Man is released|Sale el videojuego Pac-Man
1981|Abolition de la peine de mort en France|France abolishes the death penalty|Francia elimina la pena de muerte
1986|Catastrophe de Tchernobyl|Chernobyl disaster|Accidente de Chernóbil
1989|Chute du mur de Berlin|Fall of the Berlin Wall|Caída del muro de Berlín
1990|Libération de Nelson Mandela|Nelson Mandela is freed|Liberación de Nelson Mandela
1991|Fin de l'URSS|End of the Soviet Union|Fin de la URSS
1994|Ouverture du tunnel sous la Manche|The Channel Tunnel opens|Abre el túnel del canal de la Mancha
1996|Naissance de la brebis clonée Dolly|Dolly the cloned sheep is born|Nace la oveja clonada Dolly
1997|Publication du premier Harry Potter|The first Harry Potter book is published|Se publica el primer Harry Potter
1998|La France gagne sa première Coupe du monde|France wins its first football World Cup|Francia gana su primer Mundial de fútbol
2001|Création de Wikipédia|Wikipedia is launched|Nace Wikipedia
2002|Arrivée des pièces et billets en euros|Euro coins and notes arrive|Llegan las monedas y billetes de euro
2004|Création de Facebook|Facebook is founded|Nace Facebook
2005|Création de YouTube|YouTube is founded|Nace YouTube
2007|Sortie du premier iPhone|The first iPhone is released|Sale el primer iPhone
2008|Barack Obama est élu président|Barack Obama is elected president|Barack Obama es elegido presidente
2010|Inauguration de la tour Burj Khalifa|The Burj Khalifa opens|Inauguración del Burj Khalifa
2015|Accord de Paris sur le climat|Paris climate agreement|Acuerdo de París sobre el clima
2016|Sortie de Pokémon Go|Pokémon Go is released|Sale Pokémon Go
2019|Incendie de Notre-Dame de Paris|Notre-Dame de Paris fire|Incendio de Notre-Dame de París
2020|Premiers confinements en Europe contre le Covid-19|First Covid-19 lockdowns in Europe|Primeros confinamientos en Europa por la covid-19
2022|Lancement de ChatGPT|ChatGPT is launched|Lanzamiento de ChatGPT
2024|Jeux olympiques d'été à Paris|Summer Olympics in Paris|Juegos Olímpicos de verano en París
`;

export interface Event {
  year: number;
  text: Record<Lang, string>;
}

export const EVENTS: readonly Event[] = ROWS.trim().split('\n').map((row) => {
  const [year, fr, en, es] = row.split('|') as [string, string, string, string];
  return { year: Number(year), text: { fr, en, es } };
});
