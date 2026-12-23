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
-3300|Naissance de l'écriture en Mésopotamie|Writing is born in Mesopotamia|Nace la escritura en Mesopotamia
-490|Bataille de Marathon|Battle of Marathon|Batalla de Maratón
-399|Mort de Socrate|Death of Socrates|Muerte de Sócrates
-331|Alexandre le Grand fonde Alexandrie|Alexander the Great founds Alexandria|Alejandro Magno funda Alejandría
-218|Hannibal franchit les Alpes|Hannibal crosses the Alps|Aníbal cruza los Alpes
-73|Révolte de Spartacus|Spartacus's revolt|Rebelión de Espartaco
-30|Mort de Cléopâtre|Death of Cleopatra|Muerte de Cleopatra
64|Grand incendie de Rome sous Néron|Great Fire of Rome under Nero|Gran incendio de Roma bajo Nerón
80|Inauguration du Colisée|The Colosseum is inaugurated|Inauguración del Coliseo
313|L'édit de Milan autorise le christianisme|The Edict of Milan allows Christianity|El Edicto de Milán permite el cristianismo
537|Achèvement de la basilique Sainte-Sophie|Hagia Sophia is completed|Se termina la basílica de Santa Sofía
622|Départ de Mahomet pour Médine, l'Hégire|Muhammad leaves for Medina, the Hijra|Mahoma parte hacia Medina, la Hégira
711|Les musulmans débarquent en Espagne|Muslim armies land in Spain|Los musulmanes desembarcan en España
732|Bataille de Poitiers|Battle of Tours|Batalla de Poitiers
987|Hugues Capet devient roi|Hugh Capet becomes king of France|Hugo Capeto se convierte en rey de Francia
1099|Les croisés prennent Jérusalem|Crusaders capture Jerusalem|Los cruzados toman Jerusalén
1206|Gengis Khan prend la tête des Mongols|Genghis Khan becomes ruler of the Mongols|Gengis Kan se convierte en líder de los mongoles
1271|Marco Polo part pour la Chine|Marco Polo sets off for China|Marco Polo parte hacia China
1307|Arrestation des Templiers|Arrest of the Knights Templar|Detención de los templarios
1337|Début de la guerre de Cent Ans|The Hundred Years' War begins|Empieza la guerra de los Cien Años
1347|La peste noire arrive en Europe|The Black Death reaches Europe|La peste negra llega a Europa
1415|Bataille d'Azincourt|Battle of Agincourt|Batalla de Azincourt
1455|Gutenberg imprime sa Bible|Gutenberg prints his Bible|Gutenberg imprime su Biblia
1498|Vasco de Gama atteint l'Inde|Vasco da Gama reaches India|Vasco da Gama llega a la India
1504|Michel-Ange termine son David|Michelangelo finishes his David|Miguel Ángel termina su David
1517|Luther publie ses 95 thèses|Luther publishes his 95 Theses|Lutero publica sus 95 tesis
1521|Chute de l'Empire aztèque|Fall of the Aztec Empire|Caída del Imperio azteca
1534|Jacques Cartier explore le Canada|Jacques Cartier explores Canada|Jacques Cartier explora Canadá
1543|Copernic place le Soleil au centre|Copernicus puts the Sun at the centre|Copérnico coloca el Sol en el centro
1572|Massacre de la Saint-Barthélemy|St Bartholomew's Day massacre|Matanza de San Bartolomé
1588|Défaite de l'Invincible Armada|Defeat of the Spanish Armada|Derrota de la Armada Invencible
1633|Galilée est condamné par l'Église|Galileo is condemned by the Church|Galileo es condenado por la Iglesia
1637|Descartes publie le Discours de la méthode|Descartes publishes the Discourse on the Method|Descartes publica el Discurso del método
1642|Rembrandt peint La Ronde de nuit|Rembrandt paints The Night Watch|Rembrandt pinta La ronda de noche
1656|Vélasquez peint Les Ménines|Velázquez paints Las Meninas|Velázquez pinta Las meninas
1673|Mort de Molière|Death of Molière|Muerte de Molière
1687|Newton publie la loi de la gravitation|Newton publishes the law of gravitation|Newton publica la ley de la gravitación
1703|Fondation de Saint-Pétersbourg|Saint Petersburg is founded|Fundación de San Petersburgo
1751|Premier volume de l'Encyclopédie de Diderot|First volume of Diderot's Encyclopédie|Primer tomo de la Enciclopedia de Diderot
1755|Tremblement de terre de Lisbonne|Lisbon earthquake|Terremoto de Lisboa
1769|James Watt brevette sa machine à vapeur|James Watt patents his steam engine|James Watt patenta su máquina de vapor
1770|James Cook atteint la côte est de l'Australie|James Cook reaches Australia's east coast|James Cook llega a la costa este de Australia
1793|Louis XVI est guillotiné|Louis XVI is guillotined|Luis XVI es guillotinado
1796|Jenner réalise le premier vaccin contre la variole|Jenner gives the first smallpox vaccine|Jenner realiza la primera vacuna contra la viruela
1799|Découverte de la pierre de Rosette|The Rosetta Stone is discovered|Descubrimiento de la piedra de Rosetta
1805|Bataille de Trafalgar|Battle of Trafalgar|Batalla de Trafalgar
1818|Publication de Frankenstein|Frankenstein is published|Se publica Frankenstein
1822|Champollion déchiffre les hiéroglyphes|Champollion deciphers hieroglyphs|Champollion descifra los jeroglíficos
1830|Trois Glorieuses à Paris|July Revolution in Paris|Revolución de Julio en París
1848|Abolition définitive de l'esclavage en France|France permanently abolishes slavery|Francia elimina definitivamente la esclavitud
1851|Première Exposition universelle, à Londres|First World's Fair, in London|Primera Exposición Universal, en Londres
1861|Début de la guerre de Sécession|The American Civil War begins|Empieza la guerra de Secesión
1863|Ouverture du métro de Londres|The London Underground opens|Abre el metro de Londres
1871|Commune de Paris|Paris Commune|Comuna de París
1872|Monet peint Impression, soleil levant|Monet paints Impression, Sunrise|Monet pinta Impresión, sol naciente
1882|Jules Ferry rend l'école obligatoire|France makes school compulsory|Francia hace obligatoria la escuela
1893|Première version du Cri de Munch|First version of Munch's The Scream|Primera versión de El grito de Munch
1894|Début de l'affaire Dreyfus|The Dreyfus affair begins|Empieza el caso Dreyfus
1901|Premiers prix Nobel|First Nobel Prizes|Primeros Premios Nobel
1905|Loi française de séparation des Églises et de l'État|France separates Church and State|Francia separa la Iglesia y el Estado
1909|Blériot traverse la Manche en avion|Blériot flies across the English Channel|Blériot cruza el canal de la Mancha en avión
1911|Amundsen atteint le pôle Sud|Amundsen reaches the South Pole|Amundsen llega al polo sur
1916|Bataille de Verdun|Battle of Verdun|Batalla de Verdún
1918|Armistice de la Première Guerre mondiale|World War I armistice|Armisticio de la Primera Guerra Mundial
1924|Premiers Jeux olympiques d'hiver, à Chamonix|First Winter Olympics, in Chamonix|Primeros Juegos Olímpicos de Invierno, en Chamonix
1929|Krach de Wall Street|Wall Street Crash|Crac de Wall Street
1931|Inauguration de l'Empire State Building|The Empire State Building opens|Inauguración del Empire State Building
1933|Hitler devient chancelier|Hitler becomes chancellor|Hitler se convierte en canciller
1936|Premiers congés payés en France|First paid holidays in France|Primeras vacaciones pagadas en Francia
1938|Création de Superman|Superman is created|Creación de Superman
1940|Appel du général de Gaulle à Londres|De Gaulle's radio appeal from London|Llamamiento del general De Gaulle desde Londres
1941|Attaque de Pearl Harbor|Attack on Pearl Harbor|Ataque a Pearl Harbor
1944|Débarquement de Normandie|Normandy landings|Desembarco de Normandía
1946|Apparition du bikini|The bikini is launched|Aparece el bikini
1948|Assassinat de Gandhi|Assassination of Gandhi|Asesinato de Gandhi
1950|Début de la guerre de Corée|The Korean War begins|Empieza la guerra de Corea
1954|Fin de la guerre d'Indochine|End of the First Indochina War|Fin de la guerra de Indochina
1955|Ouverture du premier Disneyland|The first Disneyland opens|Abre el primer Disneyland
1956|Premier concours Eurovision|First Eurovision Song Contest|Primer Festival de Eurovisión
1960|Sortie du film Psychose|Psycho is released|Estreno de la película Psicosis
1962|Indépendance de l'Algérie|Independence of Algeria|Independencia de Argelia
1964|Nelson Mandela est condamné à perpétuité|Nelson Mandela is jailed for life|Nelson Mandela es condenado a cadena perpetua
1965|Première sortie dans l'espace|First spacewalk|Primer paseo espacial
1966|Diffusion du premier épisode de Star Trek|First Star Trek episode airs|Se emite el primer episodio de Star Trek
1968|Assassinat de Martin Luther King|Assassination of Martin Luther King|Asesinato de Martin Luther King
1970|Séparation annoncée des Beatles|The Beatles' split is announced|Se anuncia la separación de los Beatles
1972|Scandale du Watergate|Watergate scandal breaks|Estalla el escándalo Watergate
1973|Inauguration de l'opéra de Sydney|The Sydney Opera House opens|Inauguración de la Ópera de Sídney
1976|Premier vol commercial du Concorde|Concorde's first commercial flight|Primer vuelo comercial del Concorde
1978|Naissance du premier bébé-éprouvette|Birth of the first test-tube baby|Nace el primer bebé probeta
1979|Margaret Thatcher devient Première ministre|Margaret Thatcher becomes Prime Minister|Margaret Thatcher se convierte en primera ministra
1982|Sortie de l'album Thriller|The album Thriller is released|Sale el álbum Thriller
1983|Identification du virus du sida|The AIDS virus is identified|Identificación del virus del sida
1984|Apple lance le Macintosh|Apple launches the Macintosh|Apple lanza el Macintosh
1985|Découverte de l'épave du Titanic|The wreck of the Titanic is found|Hallazgo de los restos del Titanic
1987|Diffusion des premiers Simpson|The Simpsons first appear on TV|Primera aparición de Los Simpson
1988|Inauguration de la pyramide du Louvre|The Louvre Pyramid is inaugurated|Inauguración de la pirámide del Louvre
1992|Ouverture de Disneyland Paris|Disneyland Paris opens|Abre Disneyland París
1993|Sortie de Jurassic Park|Jurassic Park is released|Estreno de Parque Jurásico
1995|Sortie du premier Toy Story|The first Toy Story is released|Estreno de la primera Toy Story
1999|Éclipse totale de soleil en Europe|Total solar eclipse over Europe|Eclipse total de sol en Europa
2000|Sortie de la PlayStation 2|The PlayStation 2 is released|Sale la PlayStation 2
2003|Séquençage complet du génome humain|The human genome is fully mapped|Se completa el genoma humano
2006|Coup de tête de Zidane en finale de Coupe du monde|Zidane's headbutt in the World Cup final|Cabezazo de Zidane en la final del Mundial
2009|Mort de Michael Jackson|Death of Michael Jackson|Muerte de Michael Jackson
2011|Accident nucléaire de Fukushima|Fukushima nuclear accident|Accidente nuclear de Fukushima
2012|Gangnam Style devient un succès mondial|Gangnam Style becomes a worldwide hit|Gangnam Style se convierte en éxito mundial
2013|Élection du pape François|Pope Francis is elected|Elección del papa Francisco
2018|La France gagne sa deuxième Coupe du monde|France wins its second football World Cup|Francia gana su segundo Mundial de fútbol
2021|Lancement du télescope spatial James Webb|The James Webb Space Telescope is launched|Lanzamiento del telescopio espacial James Webb
2023|Couronnement de Charles III|Coronation of Charles III|Coronación de Carlos III
`;

export interface Event {
  year: number;
  text: Record<Lang, string>;
}

export const EVENTS: readonly Event[] = ROWS.trim().split('\n').map((row) => {
  const [year, fr, en, es] = row.split('|') as [string, string, string, string];
  return { year: Number(year), text: { fr, en, es } };
});
