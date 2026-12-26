// ─────────────────────────────────────────────────────────────
// foot/toplists.ts — listes fermées du Top 10, contrôlées une à une avec les
// palmarès de Wikipédia. Une ligne : nom | indice | autres façons de le dire.
// Un nom qui change selon la langue s'écrit français/anglais/espagnol. L'année
// d'un championnat ou d'une coupe est celle de la fin de saison.
// ─────────────────────────────────────────────────────────────
import type { Lang } from '../i18n';
import type { Name } from './db';

export interface TopItem {
  name: Name;
  /** Année(s), ou « × 7 » : le nombre de fois. */
  hint: string;
  aliases: readonly string[];
}
export interface TopList {
  id: string;
  /** Joueur ou entraîneur (le nom de famille suffit), sélection, club. */
  kind: 'person' | 'nation' | 'club';
  question: Record<Lang, string>;
  items: readonly TopItem[];
}

function list(id: string, kind: TopList['kind'], fr: string, en: string, es: string, rows: string): TopList {
  const items = rows.trim().split('\n').map((row): TopItem => {
    const [name, hint = '', aliases] = row.split('|').map((s) => s.trim()) as [string, string?, string?];
    const names = name.split('/');
    return { name: names.length === 3 ? (names as [string, string, string]) : name, hint, aliases: aliases ? aliases.split(', ') : [] };
  });
  return { id, kind, question: { fr, en, es }, items };
}

export const TOPLISTS: readonly TopList[] = [
  // ── Récompenses individuelles ──
  list('ballon-1975', 'person', "Les lauréats du Ballon d'Or de 1975 à 1989", "Ballon d'Or winners from 1975 to 1989", 'Los ganadores del Balón de Oro de 1975 a 1989', `
Oleg Blokhin | 1975 | Oleh Blokhin, Blokhine
Franz Beckenbauer | 1976 |
Allan Simonsen | 1977 |
Kevin Keegan | 1978, 1979 |
Karl-Heinz Rummenigge | 1980, 1981 |
Paolo Rossi | 1982 |
Michel Platini | 1983, 1984, 1985 |
Igor Belanov | 1986 | Belanoff
Ruud Gullit | 1987 |
Marco van Basten | 1988, 1989 | Basten`),
  list('ballon-1990', 'person', "Les lauréats du Ballon d'Or de 1990 à 1999", "Ballon d'Or winners from 1990 to 1999", 'Los ganadores del Balón de Oro de 1990 a 1999', `
Lothar Matthäus | 1990 | Matthaeus
Jean-Pierre Papin | 1991 | JPP
Marco van Basten | 1992 | Basten
Roberto Baggio | 1993 |
Hristo Stoichkov | 1994 | Stoitchkov, Hristo Stoitchkov
George Weah | 1995 |
Matthias Sammer | 1996 |
Ronaldo | 1997 | Ronaldo Nazario, R9
Zinedine Zidane | 1998 | Zizou
Rivaldo | 1999 |`),
  list('ballon-2000', 'person', "Les lauréats du Ballon d'Or de 2000 à 2009", "Ballon d'Or winners from 2000 to 2009", 'Los ganadores del Balón de Oro de 2000 a 2009', `
Luís Figo | 2000 |
Michael Owen | 2001 |
Ronaldo | 2002 | Ronaldo Nazario, R9
Pavel Nedvěd | 2003 |
Andriy Shevchenko | 2004 | Chevtchenko, Andrei Shevchenko
Ronaldinho | 2005 |
Fabio Cannavaro | 2006 |
Kaká | 2007 |
Cristiano Ronaldo | 2008 | CR7, Cristiano
Lionel Messi | 2009 | Leo Messi`),
  list('ballon-2005', 'person', "Les lauréats du Ballon d'Or de 2005 à 2025", "Ballon d'Or winners from 2005 to 2025", 'Los ganadores del Balón de Oro de 2005 a 2025', `
Ronaldinho | 2005 |
Fabio Cannavaro | 2006 |
Kaká | 2007 |
Cristiano Ronaldo | × 5 | CR7, Cristiano
Lionel Messi | × 8 | Leo Messi
Luka Modrić | 2018 |
Karim Benzema | 2022 |
Rodri | 2024 | Rodrigo Hernandez
Ousmane Dembélé | 2025 |`),
  list('african-2000', 'person', "Les Ballons d'Or africains de la CAF de 2000 à 2024", 'CAF African Footballers of the Year from 2000 to 2024', 'Los Futbolistas Africanos del Año de la CAF de 2000 a 2024', `
Patrick Mboma | 2000 | M'Boma
El Hadji Diouf | 2001, 2002 | Diouf, El-Hadji Diouf
Samuel Eto'o | × 4 | Etoo
Didier Drogba | 2006, 2009 |
Frédéric Kanouté | 2007 |
Emmanuel Adebayor | 2008 |
Yaya Touré | × 4 |
Pierre-Emerick Aubameyang | 2015 |
Riyad Mahrez | 2016 |
Mohamed Salah | 2017, 2018 | Mo Salah
Sadio Mané | 2019, 2022 |
Victor Osimhen | 2023 |
Ademola Lookman | 2024 |`),
  list('golden-boy-2003', 'person', 'Les lauréats du Golden Boy (meilleur jeune en Europe) de 2003 à 2015', 'Golden Boy winners (best young player in Europe) from 2003 to 2015', 'Los ganadores del Golden Boy (mejor joven en Europa) de 2003 a 2015', `
Rafael van der Vaart | 2003 | Vaart
Wayne Rooney | 2004 |
Lionel Messi | 2005 | Leo Messi
Cesc Fàbregas | 2006 | Cesc
Sergio Agüero | 2007 | Kun Aguero, Kun
Anderson | 2008 |
Alexandre Pato | 2009 |
Mario Balotelli | 2010 |
Mario Götze | 2011 | Goetze
Isco | 2012 |
Paul Pogba | 2013 |
Raheem Sterling | 2014 |
Anthony Martial | 2015 |`),
  list('golden-boy-2016', 'person', 'Les lauréats du Golden Boy (meilleur jeune en Europe) de 2016 à 2025', 'Golden Boy winners (best young player in Europe) from 2016 to 2025', 'Los ganadores del Golden Boy (mejor joven en Europa) de 2016 a 2025', `
Renato Sanches | 2016 |
Kylian Mbappé | 2017 |
Matthijs de Ligt | 2018 | Ligt
João Félix | 2019 | Joao Felix
Erling Haaland | 2020 |
Pedri | 2021 |
Gavi | 2022 |
Jude Bellingham | 2023 |
Lamine Yamal | 2024 | Lamine
Désiré Doué | 2025 |`),
  list('golden-shoe-2000', 'person', "Les Souliers d'or européens (meilleur buteur des championnats d'Europe) de 2000 à 2021", 'European Golden Shoe winners from 2000 to 2021', 'Los ganadores de la Bota de Oro europea de 2000 a 2021', `
Kevin Phillips | 2000 |
Henrik Larsson | 2001 | Larson
Mário Jardel | 2002 |
Roy Makaay | 2003 |
Thierry Henry | 2004, 2005 |
Diego Forlán | 2005, 2009 |
Luca Toni | 2006 |
Francesco Totti | 2007 |
Cristiano Ronaldo | × 4 | CR7, Cristiano
Lionel Messi | × 6 | Leo Messi
Luis Suárez | 2014, 2016 |
Ciro Immobile | 2020 |
Robert Lewandowski | 2021 |`),
  // ── Coupe du monde ──
  list('wc-boot', 'person', "Les Souliers d'or de la Coupe du monde, de 1986 à 2022 (deux lauréats en 1994)", 'World Cup Golden Boot winners, 1986 to 2022 (two winners in 1994)', 'Las Botas de Oro del Mundial, de 1986 a 2022 (dos ganadores en 1994)', `
Gary Lineker | 1986 |
Salvatore Schillaci | 1990 | Toto Schillaci
Hristo Stoichkov | 1994 | Stoitchkov, Hristo Stoitchkov
Oleg Salenko | 1994 |
Davor Šuker | 1998 |
Ronaldo | 2002 | Ronaldo Nazario, R9
Miroslav Klose | 2006 |
Thomas Müller | 2010 | Mueller
James Rodríguez | 2014 | James
Harry Kane | 2018 |
Kylian Mbappé | 2022 |`),
  list('wc-ball', 'person', "Les Ballons d'or de la Coupe du monde (meilleur joueur du tournoi), de 1982 à 2022", 'World Cup Golden Ball winners (best player of the tournament), 1982 to 2022', 'Los Balones de Oro del Mundial (mejor jugador del torneo), de 1982 a 2022', `
Paolo Rossi | 1982 |
Diego Maradona | 1986 | Diego Armando Maradona
Salvatore Schillaci | 1990 | Toto Schillaci
Romário | 1994 |
Ronaldo | 1998 | Ronaldo Nazario, R9
Oliver Kahn | 2002 |
Zinedine Zidane | 2006 | Zizou
Diego Forlán | 2010 |
Lionel Messi | 2014, 2022 | Leo Messi
Luka Modrić | 2018 |`),
  list('wc-final-scorers', 'person', 'Les joueurs qui ont marqué en finale de Coupe du monde de 1998 à 2022 (hors tirs au but)', 'Players who scored in a World Cup final from 1998 to 2022 (shoot-outs excluded)', 'Los jugadores que marcaron en una final del Mundial de 1998 a 2022 (sin contar las tandas de penaltis)', `
Zinedine Zidane | 1998, 2006 | Zizou
Emmanuel Petit | 1998 | Manu Petit
Ronaldo | 2002 | Ronaldo Nazario, R9
Marco Materazzi | 2006 |
Andrés Iniesta | 2010 |
Mario Götze | 2014 | Goetze
Mario Mandžukić | 2018 |
Ivan Perišić | 2018 |
Antoine Griezmann | 2018 |
Paul Pogba | 2018 |
Kylian Mbappé | 2018, 2022 |
Lionel Messi | 2022 | Leo Messi
Ángel Di María | 2022 | Maria`),
  list('france-98', 'person', 'Les buteurs français de la Coupe du monde 1998', "France's goalscorers at the 1998 World Cup", 'Los goleadores de Francia en el Mundial de 1998', `
Thierry Henry | × 3 |
Zinedine Zidane | × 2 | Zizou
Emmanuel Petit | × 2 | Manu Petit
Lilian Thuram | × 2 |
Laurent Blanc | × 1 |
Youri Djorkaeff | × 1 |
Christophe Dugarry | × 1 |
Bixente Lizarazu | × 1 |
David Trezeguet | × 1 |`),
  list('wc-coaches', 'person', 'Les sélectionneurs champions du monde de 1978 à 2022', 'World Cup-winning coaches from 1978 to 2022', 'Los seleccionadores campeones del mundo de 1978 a 2022', `
César Luis Menotti | 1978 | Menotti
Enzo Bearzot | 1982 |
Carlos Bilardo | 1986 |
Franz Beckenbauer | 1990 |
Carlos Alberto Parreira | 1994 | Parreira
Aimé Jacquet | 1998 |
Luiz Felipe Scolari | 2002 | Scolari, Felipao
Marcello Lippi | 2006 |
Vicente del Bosque | 2010 | Bosque
Joachim Löw | 2014 | Loew, Jogi Low
Didier Deschamps | 2018 | DD
Lionel Scaloni | 2022 |`),
  list('wc-winners', 'nation', 'Les nations championnes du monde, de 1930 à 2022', 'World Cup-winning nations, 1930 to 2022', 'Las selecciones campeonas del mundo, de 1930 a 2022', `
Brésil/Brazil/Brasil | × 5 |
Allemagne/Germany/Alemania | × 4 | RFA, West Germany, Alemania Occidental, Allemagne de l'Ouest
Italie/Italy/Italia | × 4 |
Argentine/Argentina/Argentina | × 3 |
Uruguay | × 2 |
France/France/Francia | × 2 |
Angleterre/England/Inglaterra | × 1 |
Espagne/Spain/España | × 1 |`),
  list('wc-runners-up', 'nation', 'Les nations vice-championnes du monde, de 1930 à 2022', 'Nations that finished World Cup runners-up, 1930 to 2022', 'Las selecciones subcampeonas del mundo, de 1930 a 2022', `
Allemagne/Germany/Alemania | × 4 | RFA, West Germany, Alemania Occidental, Allemagne de l'Ouest
Argentine/Argentina/Argentina | × 3 |
Pays-Bas/Netherlands/Países Bajos | × 3 | Hollande, Holland, Holanda
Brésil/Brazil/Brasil | × 2 |
Italie/Italy/Italia | × 2 |
France/France/Francia | × 2 |
Hongrie/Hungary/Hungría | × 2 |
Tchécoslovaquie/Czechoslovakia/Checoslovaquia | × 2 | Tchéquie, Czech Republic, République tchèque, Czechia, Chequia, República Checa
Suède/Sweden/Suecia | 1958 |
Croatie/Croatia/Croacia | 2018 |`),
  list('wc-semis', 'nation', 'Les nations demi-finalistes de la Coupe du monde de 2006 à 2022', 'World Cup semi-finalists from 2006 to 2022', 'Las selecciones semifinalistas del Mundial de 2006 a 2022', `
Italie/Italy/Italia | 2006 |
France/France/Francia | 2006, 2018, 2022 |
Allemagne/Germany/Alemania | 2006, 2010, 2014 |
Portugal | 2006 |
Espagne/Spain/España | 2010 |
Pays-Bas/Netherlands/Países Bajos | 2010, 2014 | Hollande, Holland, Holanda
Uruguay | 2010 |
Argentine/Argentina/Argentina | 2014, 2022 |
Brésil/Brazil/Brasil | 2014 |
Croatie/Croatia/Croacia | 2018, 2022 |
Belgique/Belgium/Bélgica | 2018 |
Angleterre/England/Inglaterra | 2018 |
Maroc/Morocco/Marruecos | 2022 |`),
  list('wc-hosts', 'nation', 'Les pays organisateurs de la Coupe du monde de 1990 à 2022', 'World Cup host countries from 1990 to 2022', 'Los países anfitriones del Mundial de 1990 a 2022', `
Italie/Italy/Italia | 1990 |
États-Unis/United States/Estados Unidos | 1994 | USA, US, EEUU, EE UU, Etats Unis d'Amérique, United States of America, America
France/France/Francia | 1998 |
Corée du Sud/South Korea/Corea del Sur | 2002 | Corée, Korea, Corea
Japon/Japan/Japón | 2002 |
Allemagne/Germany/Alemania | 2006 |
Afrique du Sud/South Africa/Sudáfrica | 2010 |
Brésil/Brazil/Brasil | 2014 |
Russie/Russia/Rusia | 2018 |
Qatar/Qatar/Catar | 2022 |`),
  list('wc-1930', 'nation', 'Les 13 participants de la première Coupe du monde, en 1930', 'The 13 teams at the first World Cup, in 1930', 'Los 13 participantes del primer Mundial, en 1930', `
Uruguay | |
Argentine/Argentina/Argentina | |
États-Unis/United States/Estados Unidos | | USA, US, EEUU, EE UU, Etats Unis d'Amérique, United States of America, America
Yougoslavie/Yugoslavia/Yugoslavia | | Serbie, Serbia
Chili/Chile/Chile | |
Brésil/Brazil/Brasil | |
France/France/Francia | |
Roumanie/Romania/Rumania | |
Paraguay | |
Pérou/Peru/Perú | |
Belgique/Belgium/Bélgica | |
Bolivie/Bolivia/Bolivia | |
Mexique/Mexico/México | | Méjico`),
  // ── Continents ──
  list('euro-winners', 'nation', "Les nations championnes d'Europe jusqu'en 2024", 'European Championship-winning nations up to 2024', 'Las selecciones campeonas de Europa hasta 2024', `
Espagne/Spain/España | × 4 |
Allemagne/Germany/Alemania | × 3 | RFA, West Germany, Alemania Occidental, Allemagne de l'Ouest
Italie/Italy/Italia | 1968, 2020 |
France/France/Francia | 1984, 2000 |
URSS/Soviet Union/URSS | 1960 | Union soviétique, USSR, Unión Soviética, Russie, Russia, Rusia
Tchécoslovaquie/Czechoslovakia/Checoslovaquia | 1976 | Tchéquie, Czech Republic, République tchèque, Czechia, Chequia, República Checa
Pays-Bas/Netherlands/Países Bajos | 1988 | Hollande, Holland, Holanda
Danemark/Denmark/Dinamarca | 1992 |
Grèce/Greece/Grecia | 2004 |
Portugal | 2016 |`),
  list('euro-1984', 'nation', "Les 8 participants de l'Euro 1984", 'The 8 teams at Euro 1984', 'Los 8 participantes de la Eurocopa 1984', `
France/France/Francia | |
Espagne/Spain/España | |
Danemark/Denmark/Dinamarca | |
Portugal | |
Belgique/Belgium/Bélgica | |
Yougoslavie/Yugoslavia/Yugoslavia | | Serbie, Serbia
Allemagne de l'Ouest/West Germany/Alemania Occidental | | RFA, Allemagne, Germany, Alemania
Roumanie/Romania/Rumania | |`),
  list('copa-winners', 'nation', 'Les nations victorieuses de la Copa América de 1916 à 2024', 'Copa América-winning nations, 1916 to 2024', 'Las selecciones campeonas de la Copa América de 1916 a 2024', `
Argentine/Argentina/Argentina | × 16 |
Uruguay | × 15 |
Brésil/Brazil/Brasil | × 9 |
Paraguay | 1953, 1979 |
Chili/Chile/Chile | 2015, 2016 |
Pérou/Peru/Perú | 1939, 1975 |
Colombie/Colombia/Colombia | 2001 |
Bolivie/Bolivia/Bolivia | 1963 |`),
  list('conmebol', 'nation', 'Les 10 sélections membres de la confédération sud-américaine, la CONMEBOL', 'The 10 members of CONMEBOL, the South American confederation', 'Las 10 selecciones de la CONMEBOL, la confederación sudamericana', `
Argentine/Argentina/Argentina | |
Bolivie/Bolivia/Bolivia | |
Brésil/Brazil/Brasil | |
Chili/Chile/Chile | |
Colombie/Colombia/Colombia | |
Équateur/Ecuador/Ecuador | |
Paraguay | |
Pérou/Peru/Perú | |
Uruguay | |
Venezuela | |`),
  list('afcon-1990', 'nation', "Les nations victorieuses de la Coupe d'Afrique des nations, des éditions 1990 à 2023", 'Africa Cup of Nations winners, 1990 to 2023 editions', 'Las selecciones campeonas de la Copa África, ediciones de 1990 a 2023', `
Égypte/Egypt/Egipto | × 4 |
Cameroun/Cameroon/Camerún | × 3 |
Côte d'Ivoire/Ivory Coast/Costa de Marfil | × 3 |
Algérie/Algeria/Argelia | 1990, 2019 |
Nigeria | 1994, 2013 | Nigéria
Afrique du Sud/South Africa/Sudáfrica | 1996 |
Tunisie/Tunisia/Túnez | 2004 |
Zambie/Zambia/Zambia | 2012 |
Sénégal/Senegal/Senegal | 2021 |`),
  // ── Clubs, coupes d'Europe et Libertadores ──
  list('ucl-1956', 'club', "Les clubs vainqueurs de la Coupe d'Europe des clubs champions de 1956 à 1980", 'European Cup-winning clubs from 1956 to 1980', 'Los clubes campeones de la Copa de Europa de 1956 a 1980', `
Real Madrid | × 6 | Real, Madrid
Benfica | 1961, 1962 | Benfica Lisbonne, Benfica Lisbon, SL Benfica
AC Milan | 1963, 1969 | Milan, Milan AC
Inter Milan/Inter Milan/Inter de Milán | 1964, 1965 | Inter, Internazionale
Celtic | 1967 | Celtic Glasgow, Glasgow Celtic
Manchester United | 1968 | Man United, Man U, Man Utd, MU
Feyenoord | 1970 | Feyenoord Rotterdam
Ajax | × 3 | Ajax Amsterdam
Bayern Munich/Bayern Munich/Bayern de Múnich | × 3 | Bayern
Liverpool | 1977, 1978 |
Nottingham Forest | 1979, 1980 | Nottingham, Forest`),
  list('ucl-2000', 'club', 'Les clubs vainqueurs de la Ligue des champions de 2000 à 2025', 'Champions League-winning clubs from 2000 to 2025', 'Los clubes campeones de la Champions de 2000 a 2025', `
Real Madrid | × 8 | Real, Madrid
Barcelone/Barcelona/Barcelona | × 4 | Barça, FC Barcelone, FC Barcelona
Bayern Munich/Bayern Munich/Bayern de Múnich | × 3 | Bayern
AC Milan | 2003, 2007 | Milan, Milan AC
Liverpool | 2005, 2019 |
Chelsea | 2012, 2021 |
Porto/Porto/Oporto | 2004 | FC Porto
Manchester United | 2008 | Man United, Man U, Man Utd, MU
Inter Milan/Inter Milan/Inter de Milán | 2010 | Inter, Internazionale
Manchester City | 2023 | Man City, City
Paris Saint-Germain | 2025 | PSG, Paris, Paris SG`),
  list('uel-2005', 'club', 'Les clubs vainqueurs de la Coupe UEFA puis de la Ligue Europa de 2005 à 2025', 'UEFA Cup and Europa League-winning clubs from 2005 to 2025', 'Los clubes campeones de la Copa de la UEFA y la Europa League de 2005 a 2025', `
CSKA Moscou/CSKA Moscow/CSKA Moscú | 2005 | CSKA
Séville/Sevilla/Sevilla | × 7 | FC Séville, Sevilla FC, Seville
Zénith Saint-Pétersbourg/Zenit Saint Petersburg/Zenit de San Petersburgo | 2008 | Zénith, Zenit, Zenit St Petersburg
Chakhtar Donetsk/Shakhtar Donetsk/Shakhtar Donetsk | 2009 | Shakhtar, Chakhtar, Shaktar, Donetsk
Atlético de Madrid/Atlético Madrid/Atlético de Madrid | × 3 | Atlético, Atleti
Porto/Porto/Oporto | 2011 | FC Porto
Chelsea | 2013, 2019 |
Manchester United | 2017 | Man United, Man U, Man Utd, MU
Villarreal | 2021 | Villareal
Eintracht Francfort/Eintracht Frankfurt/Eintracht de Fráncfort | 2022 | Eintracht, Francfort, Frankfurt, Fráncfort
Atalanta | 2024 | Atalanta Bergame, Atalanta Bergamo, Bergame, Bergamo
Tottenham | 2025 | Tottenham Hotspur, Spurs`),
  list('libertadores-2010', 'club', 'Les clubs vainqueurs de la Copa Libertadores de 2010 à 2025', 'Copa Libertadores-winning clubs from 2010 to 2025', 'Los clubes campeones de la Copa Libertadores de 2010 a 2025', `
Internacional | 2010 | Inter, Internacional Porto Alegre, Inter Porto Alegre
Santos | 2011 | Santos FC
Corinthians | 2012 |
Atlético Mineiro | 2013 | Mineiro
San Lorenzo | 2014 | San Lorenzo de Almagro
River Plate | 2015, 2018 | River
Atlético Nacional | 2016 | Nacional, Atlético Nacional Medellin
Grêmio | 2017 |
Flamengo | 2019, 2022, 2025 |
Palmeiras | 2020, 2021 |
Fluminense | 2023 |
Botafogo | 2024 |`),
  // ── Championnats ──
  list('ligue1-1990', 'club', 'Les clubs champions de France de 1990 à 2025', 'French league champions from 1990 to 2025', 'Los clubes campeones de Francia de 1990 a 2025', `
Paris Saint-Germain | × 12 | PSG, Paris, Paris SG
Lyon | × 7 | OL, Olympique lyonnais
Marseille/Marseille/Marsella | × 4 | OM, Olympique de Marseille
Monaco/Monaco/Mónaco | 1997, 2000, 2017 | AS Monaco, ASM
Bordeaux/Bordeaux/Burdeos | 1999, 2009 | Girondins de Bordeaux, Girondins
Nantes | 1995, 2001 | FC Nantes
Lille | 2011, 2021 | LOSC, Lille OSC
Auxerre | 1996 | AJ Auxerre, AJA
Lens | 1998 | RC Lens
Montpellier | 2012 | Montpellier HSC, MHSC`),
  list('england-1980', 'club', "Les clubs champions d'Angleterre de 1980 à 2025", 'English league champions from 1980 to 2025', 'Los clubes campeones de Inglaterra de 1980 a 2025', `
Manchester United | × 13 | Man United, Man U, Man Utd, MU
Liverpool | × 9 |
Manchester City | × 8 | Man City, City
Arsenal | × 5 |
Chelsea | × 5 |
Everton | 1985, 1987 |
Aston Villa | 1981 | Villa
Leeds United | 1992 | Leeds
Blackburn Rovers | 1995 | Blackburn
Leicester City | 2016 | Leicester`),
  list('spain-all', 'club', "Les clubs champions d'Espagne de 1929 à 2025", 'Spanish league champions, 1929 to 2025', 'Los clubes campeones de Liga en España de 1929 a 2025', `
Real Madrid | × 36 | Real, Madrid
Barcelone/Barcelona/Barcelona | × 28 | Barça, FC Barcelone, FC Barcelona
Atlético de Madrid/Atlético Madrid/Atlético de Madrid | × 11 | Atlético, Atleti
Athletic Bilbao/Athletic Bilbao/Athletic Club | × 8 | Athletic, Bilbao, Athletic de Bilbao
Valence/Valencia/Valencia | × 6 | Valence CF, Valencia CF
Real Sociedad | 1981, 1982 | Sociedad, Real Sociedad de San Sebastian
La Corogne/Deportivo La Coruña/Deportivo de La Coruña | 2000 | Deportivo, Depor, La Coruna, Deportivo La Corogne
Séville/Sevilla/Sevilla | 1946 | FC Séville, Sevilla FC, Seville
Betis Séville/Real Betis/Real Betis | 1935 | Betis, Real Betis Balompié, Bétis Séville`),
  list('bundesliga', 'club', 'Les clubs champions de la Bundesliga de 1964 à 2025', 'Bundesliga champions from 1964 to 2025', 'Los clubes campeones de la Bundesliga de 1964 a 2025', `
Bayern Munich/Bayern Munich/Bayern de Múnich | × 33 | Bayern
Borussia Dortmund | × 5 | Dortmund, BVB
Borussia Mönchengladbach | × 5 | Mönchengladbach, Gladbach, Moenchengladbach, Borussia M'gladbach
Werder Brême/Werder Bremen/Werder Bremen | × 4 | Werder, Brême, Bremen
Hambourg/Hamburg/Hamburgo | × 3 | HSV, Hamburger SV, SV Hambourg
Stuttgart | × 3 | VfB Stuttgart
Cologne/Cologne/Colonia | 1964, 1978 | FC Cologne, 1 FC Köln, FC Köln, Köln, Koln
Kaiserslautern | 1991, 1998 | FC Kaiserslautern, 1 FC Kaiserslautern
Munich 1860/1860 Munich/Múnich 1860 | 1966 | TSV 1860 Munich, 1860, TSV Munich 1860, 1860 München
Eintracht Brunswick/Eintracht Braunschweig/Eintracht Braunschweig | 1967 | Brunswick, Braunschweig
Nuremberg/Nuremberg/Núremberg | 1968 | FC Nuremberg, 1 FC Nürnberg, FC Nürnberg, Nürnberg
Wolfsburg | 2009 | VfL Wolfsburg, Wolfsbourg
Bayer Leverkusen | 2024 | Leverkusen`),
  list('italy-1960', 'club', "Les clubs champions d'Italie de 1960 à 2025", 'Italian league champions from 1960 to 2025', 'Los clubes campeones de Italia de 1960 a 2025', `
Juventus | × 26 | Juve, Juventus Turin, Juventus de Turin
AC Milan | × 12 | Milan, Milan AC
Inter Milan/Inter Milan/Inter de Milán | × 13 | Inter, Internazionale
Naples/Napoli/Nápoles | × 4 | SSC Napoli, SSC Naples
Rome/Roma/Roma | 1983, 2001 | AS Rome, AS Roma
Lazio | 1974, 2000 | Lazio Rome, Lazio Roma, Lazio de Rome
Bologne/Bologna/Bolonia | 1964 | FC Bologne, Bologna FC
Fiorentina | 1969 | Florence, AC Fiorentina
Cagliari | 1970 |
Torino | 1976 | Turin, Torino FC, FC Turin
Hellas Vérone/Hellas Verona/Hellas Verona | 1985 | Vérone, Verona, Hellas
Sampdoria | 1991 | Sampdoria Gênes, Sampdoria de Gênes, Samp`),
  // ── Coupes nationales ──
  list('coupe-de-france-2000', 'club', 'Les clubs vainqueurs de la Coupe de France de 2000 à 2025', 'Coupe de France-winning clubs from 2000 to 2025', 'Los clubes campeones de la Copa de Francia de 2000 a 2025', `
Paris Saint-Germain | × 11 | PSG, Paris, Paris SG
Nantes | 2000, 2022 | FC Nantes
Auxerre | 2003, 2005 | AJ Auxerre, AJA
Lyon | 2008, 2012 | OL, Olympique lyonnais
Guingamp | 2009, 2014 | EA Guingamp, En Avant Guingamp
Strasbourg/Strasbourg/Estrasburgo | 2001 | RC Strasbourg, Racing Strasbourg
Lorient | 2002 | FC Lorient
Sochaux | 2007 | FC Sochaux
Lille | 2011 | LOSC, Lille OSC
Bordeaux/Bordeaux/Burdeos | 2013 | Girondins de Bordeaux, Girondins
Rennes | 2019 | Stade rennais
Toulouse | 2023 | TFC, Toulouse FC`),
  list('coupe-de-la-ligue', 'club', 'Les clubs vainqueurs de la Coupe de la Ligue, en France, de 1995 à 2020', 'Coupe de la Ligue (French League Cup) winners from 1995 to 2020', 'Los clubes campeones de la Copa de la Liga francesa de 1995 a 2020', `
Paris Saint-Germain | × 9 | PSG, Paris, Paris SG
Bordeaux/Bordeaux/Burdeos | 2002, 2007, 2009 | Girondins de Bordeaux, Girondins
Marseille/Marseille/Marsella | 2010, 2011, 2012 | OM, Olympique de Marseille
Strasbourg/Strasbourg/Estrasburgo | 1997, 2005, 2019 | RC Strasbourg, Racing Strasbourg
Metz | 1996 | FC Metz
Lens | 1999 | RC Lens
Gueugnon | 2000 | FC Gueugnon
Lyon | 2001 | OL, Olympique lyonnais
Monaco/Monaco/Mónaco | 2003 | AS Monaco, ASM
Sochaux | 2004 | FC Sochaux
Nancy | 2006 | AS Nancy, AS Nancy Lorraine, ASNL
Saint-Étienne | 2013 | ASSE, AS Saint-Étienne, St Etienne, Sainté`),
  list('fa-cup-2005', 'club', "Les clubs vainqueurs de la Coupe d'Angleterre (FA Cup) de 2005 à 2025", 'FA Cup winners from 2005 to 2025', 'Los clubes campeones de la FA Cup inglesa de 2005 a 2025', `
Arsenal | × 5 |
Chelsea | × 5 |
Manchester City | 2011, 2019, 2023 | Man City, City
Liverpool | 2006, 2022 |
Manchester United | 2016, 2024 | Man United, Man U, Man Utd, MU
Portsmouth | 2008 | Pompey
Wigan Athletic | 2013 | Wigan
Leicester City | 2021 | Leicester
Crystal Palace | 2025 | Palace`),
  list('copa-del-rey-2000', 'club', "Les clubs vainqueurs de la Coupe d'Espagne (Copa del Rey) de 2000 à 2025", 'Copa del Rey winners from 2000 to 2025', 'Los clubes campeones de la Copa del Rey de 2000 a 2025', `
Barcelone/Barcelona/Barcelona | × 8 | Barça, FC Barcelone, FC Barcelona
Real Madrid | 2011, 2014, 2023 | Real, Madrid
Espanyol | 2000, 2006 | Espanyol Barcelone, Espanyol Barcelona, Espanyol de Barcelona, Español
Saragosse/Zaragoza/Zaragoza | 2001, 2004 | Real Saragosse, Real Zaragoza
Betis Séville/Real Betis/Real Betis | 2005, 2022 | Betis, Real Betis Balompié, Bétis Séville
Séville/Sevilla/Sevilla | 2007, 2010 | FC Séville, Sevilla FC, Seville
Valence/Valencia/Valencia | 2008, 2019 | Valence CF, Valencia CF
La Corogne/Deportivo La Coruña/Deportivo de La Coruña | 2002 | Deportivo, Depor, La Coruna, Deportivo La Corogne
Majorque/Mallorca/Mallorca | 2003 | Real Majorque, Real Mallorca, RCD Mallorca, Majorca
Atlético de Madrid/Atlético Madrid/Atlético de Madrid | 2013 | Atlético, Atleti
Real Sociedad | 2020 | Sociedad, Real Sociedad de San Sebastian
Athletic Bilbao/Athletic Bilbao/Athletic Club | 2024 | Athletic, Bilbao, Athletic de Bilbao`),
  // ── Buteurs de championnat ──
  list('ligue1-scorers', 'person', 'Les meilleurs buteurs du championnat de France de 2005 à 2018 (deux ex æquo en 2012)', 'French league top scorers from 2005 to 2018 (two tied in 2012)', 'Los máximos goleadores de la liga francesa de 2005 a 2018 (dos empatados en 2012)', `
Alexander Frei | 2005 | Alex Frei
Pauleta | 2006, 2007 | Pedro Pauleta
Karim Benzema | 2008 |
André-Pierre Gignac | 2009 | APG
Mamadou Niang | 2010 |
Moussa Sow | 2011 |
Olivier Giroud | 2012 |
Nenê | 2012 |
Zlatan Ibrahimović | 2013, 2014, 2016 | Zlatan, Ibra
Alexandre Lacazette | 2015 |
Edinson Cavani | 2017, 2018 |`),
  list('epl-scorers-2000', 'person', 'Les meilleurs buteurs de la Premier League de 2000 à 2011 (deux ex æquo en 2011)', 'Premier League top scorers from 2000 to 2011 (two tied in 2011)', 'Los máximos goleadores de la Premier League de 2000 a 2011 (dos empatados en 2011)', `
Kevin Phillips | 2000 |
Jimmy Floyd Hasselbaink | 2001 | Hasselbaink
Thierry Henry | × 4 |
Ruud van Nistelrooy | 2003 | Nistelrooy, van Nistelrooij
Didier Drogba | 2007, 2010 |
Cristiano Ronaldo | 2008 | CR7, Cristiano
Nicolas Anelka | 2009 |
Dimitar Berbatov | 2011 |
Carlos Tevez | 2011 |`),
  list('epl-scorers-2012', 'person', 'Les meilleurs buteurs de la Premier League de 2012 à 2025 (ex æquo compris)', 'Premier League top scorers from 2012 to 2025 (ties included)', 'Los máximos goleadores de la Premier League de 2012 a 2025 (empates incluidos)', `
Robin van Persie | 2012, 2013 | Persie, RVP
Luis Suárez | 2014 |
Sergio Agüero | 2015 | Kun Aguero, Kun
Harry Kane | 2016, 2017, 2021 |
Mohamed Salah | × 4 | Mo Salah
Sadio Mané | 2019 |
Pierre-Emerick Aubameyang | 2019 |
Jamie Vardy | 2020 |
Son Heung-min | 2022 | Son, Heung-min Son
Erling Haaland | 2023, 2024 |`),
  // ── Entraîneurs ──
  list('ucl-coaches-1995', 'person', 'Les entraîneurs vainqueurs de la Ligue des champions de 1995 à 2009', 'Champions League-winning managers from 1995 to 2009', 'Los entrenadores campeones de la Champions de 1995 a 2009', `
Louis van Gaal | 1995 | Gaal
Marcello Lippi | 1996 |
Ottmar Hitzfeld | 1997, 2001 |
Jupp Heynckes | 1998 |
Alex Ferguson | 1999, 2008 | Sir Alex Ferguson, Fergie
Vicente del Bosque | 2000, 2002 | Bosque
Carlo Ancelotti | 2003, 2007 |
José Mourinho | 2004 | Mou
Rafael Benítez | 2005 | Rafa Benitez
Frank Rijkaard | 2006 |
Pep Guardiola | 2009 | Josep Guardiola, Pep`),
  list('ucl-coaches-2010', 'person', 'Les entraîneurs vainqueurs de la Ligue des champions de 2010 à 2021', 'Champions League-winning managers from 2010 to 2021', 'Los entrenadores campeones de la Champions de 2010 a 2021', `
José Mourinho | 2010 | Mou
Pep Guardiola | 2011 | Josep Guardiola, Pep
Roberto Di Matteo | 2012 | Matteo
Jupp Heynckes | 2013 |
Carlo Ancelotti | 2014 |
Luis Enrique | 2015 |
Zinedine Zidane | 2016, 2017, 2018 | Zizou
Jürgen Klopp | 2019 | Jurgen Klopp
Hansi Flick | 2020 | Hans-Dieter Flick
Thomas Tuchel | 2021 |`),
  list('ligue1-coaches', 'person', 'Les entraîneurs champions de France de 2008 à 2022', 'French league-winning managers from 2008 to 2022', 'Los entrenadores campeones de Francia de 2008 a 2022', `
Alain Perrin | 2008 |
Laurent Blanc | × 4 |
Didier Deschamps | 2010 | DD
Rudi Garcia | 2011 |
René Girard | 2012 |
Carlo Ancelotti | 2013 |
Leonardo Jardim | 2017 |
Unai Emery | 2018 |
Thomas Tuchel | 2019, 2020 |
Christophe Galtier | 2021 |
Mauricio Pochettino | 2022 |`),
  list('epl-coaches', 'person', 'Les entraîneurs vainqueurs de la Premier League de 1993 à 2025', 'Premier League-winning managers from 1993 to 2025', 'Los entrenadores campeones de la Premier League de 1993 a 2025', `
Alex Ferguson | × 13 | Sir Alex Ferguson, Fergie
Pep Guardiola | × 6 | Josep Guardiola, Pep
Arsène Wenger | 1998, 2002, 2004 |
José Mourinho | 2005, 2006, 2015 | Mou
Kenny Dalglish | 1995 |
Carlo Ancelotti | 2010 |
Roberto Mancini | 2012 |
Manuel Pellegrini | 2014 |
Claudio Ranieri | 2016 |
Antonio Conte | 2017 |
Jürgen Klopp | 2020 | Jurgen Klopp
Arne Slot | 2025 |`),
  list('france-coaches', 'person', "Les sélectionneurs de l'équipe de France nommés de 1984 à 2012", 'France national team managers appointed from 1984 to 2012', 'Los seleccionadores de Francia nombrados de 1984 a 2012', `
Henri Michel | 1984 |
Michel Platini | 1988 |
Gérard Houllier | 1992 |
Aimé Jacquet | 1994 |
Roger Lemerre | 1998 |
Jacques Santini | 2002 |
Raymond Domenech | 2004 |
Laurent Blanc | 2010 |
Didier Deschamps | 2012 | DD`),
  list('england-coaches', 'person', "Les sélectionneurs de l'Angleterre nommés de 1990 à 2025, hors intérimaires", 'England managers appointed from 1990 to 2025, caretakers excluded', 'Los seleccionadores de Inglaterra nombrados de 1990 a 2025, sin contar interinos', `
Graham Taylor | 1990 |
Terry Venables | 1994 |
Glenn Hoddle | 1996 |
Kevin Keegan | 1999 |
Sven-Göran Eriksson | 2001 | Ericsson
Steve McClaren | 2006 | MacClaren
Fabio Capello | 2008 |
Roy Hodgson | 2012 |
Sam Allardyce | 2016 | Big Sam
Gareth Southgate | 2016 |
Thomas Tuchel | 2025 |`),
];
