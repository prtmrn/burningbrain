// ─────────────────────────────────────────────────────────────
// foot/lineups.ts — onze de départ de matchs célèbres. Compositions, dates et
// scores contrôlés un à un avec la page Wikipédia de chaque match.
// ─────────────────────────────────────────────────────────────
import type { Lang } from '../i18n';
import { plain } from './letters';

type Text = Record<Lang, string>;
const tr = (fr: string, en = fr, es = en): Text => ({ fr, en, es });

export interface Starter {
  /** Nom à trouver. */
  name: string;
  /** Nom complet, montré à la fin. */
  full: string;
  /** Le nom en lettres A-Z. */
  secret: string;
}
export interface Lineup {
  id: string;
  date: string;
  event: Text;
  /** « Brésil 0-3 France » */
  match: Text;
  /** Tirs au but, dans l'ordre du match. */
  pens: string | undefined;
  team: Text;
  /** Du gardien à l'attaque, de gauche à droite. */
  lines: readonly (readonly Starter[])[];
}

const TEAMS = {
  arg: tr('Argentine', 'Argentina'),
  arsenal: tr('Arsenal'),
  atletico: tr('Atlético de Madrid', 'Atlético Madrid', 'Atlético de Madrid'),
  barca: tr('Barcelone', 'Barcelona'),
  bayern: tr('Bayern Munich', 'Bayern Munich', 'Bayern de Múnich'),
  bra: tr('Brésil', 'Brazil', 'Brasil'),
  bul: tr('Bulgarie', 'Bulgaria'),
  chelsea: tr('Chelsea'),
  city: tr('Manchester City'),
  cro: tr('Croatie', 'Croatia', 'Croacia'),
  dortmund: tr('Borussia Dortmund'),
  eng: tr('Angleterre', 'England', 'Inglaterra'),
  esp: tr('Espagne', 'Spain', 'España'),
  fra: tr('France', 'France', 'Francia'),
  frg: tr("Allemagne de l'Ouest", 'West Germany', 'Alemania Occidental'),
  ger: tr('Allemagne', 'Germany', 'Alemania'),
  inter: tr('Inter Milan', 'Inter Milan', 'Inter de Milán'),
  ita: tr('Italie', 'Italy', 'Italia'),
  juve: tr('Juventus'),
  leverkusen: tr('Bayer Leverkusen'),
  liverpool: tr('Liverpool'),
  milan: tr('AC Milan'),
  monaco: tr('Monaco', 'Monaco', 'Mónaco'),
  ned: tr('Pays-Bas', 'Netherlands', 'Países Bajos'),
  om: tr('Marseille', 'Marseille', 'Marsella'),
  por: tr('Portugal'),
  porto: tr('Porto', 'Porto', 'Oporto'),
  psg: tr('Paris Saint-Germain'),
  rapid: tr('Rapid Vienne', 'Rapid Wien', 'Rapid de Viena'),
  real: tr('Real Madrid'),
  spurs: tr('Tottenham'),
  united: tr('Manchester United'),
  urs: tr('URSS', 'Soviet Union', 'URSS'),
} satisfies Record<string, Text>;

const EVENTS = {
  wc: (y: string) => tr(`Finale de la Coupe du monde ${y}`, `${y} World Cup final`, `Final del Mundial ${y}`),
  wcSemi: (y: string) => tr(`Demi-finale de la Coupe du monde ${y}`, `${y} World Cup semi-final`, `Semifinal del Mundial ${y}`),
  wcQuarter: (y: string) => tr(`Quart de finale de la Coupe du monde ${y}`, `${y} World Cup quarter-final`, `Cuartos de final del Mundial ${y}`),
  euro: (y: string) => tr(`Finale de l'Euro ${y}`, `Euro ${y} final`, `Final de la Eurocopa ${y}`),
  euro2020: () => tr("Finale de l'Euro 2020", 'Euro 2020 final', 'Final de la Eurocopa 2020'),
  ucl: (y: string) => tr(`Finale de la Ligue des champions ${y}`, `${y} Champions League final`, `Final de la Champions ${y}`),
  uclLast16: (y: string) => tr(`Huitième de finale retour de la Ligue des champions ${y}`, `${y} Champions League round of 16, second leg`, `Vuelta de octavos de la Champions ${y}`),
  cupWinners: (y: string) => tr(`Finale de la Coupe des coupes ${y}`, `${y} Cup Winners' Cup final`, `Final de la Recopa ${y}`),
  wcQualifier: () => tr('Éliminatoires de la Coupe du monde 1994', '1994 World Cup qualifier', 'Clasificación para el Mundial 1994'),
};

/** « Zinedine Zidane » → Zidane ; « *Roberto Carlos » → le nom entier ; « Emerson Palmieri|Emerson » → Emerson. */
function starter(s: string): Starter {
  const [full, short] = s.replace('*', '').split('|') as [string, string?];
  const name = short ?? (s.startsWith('*') ? full : full.split(' ').slice(1).join(' ') || full);
  // Espaces retirés d'abord : normalize() ôterait l'article de « Le Guen ».
  return { name, full, secret: plain(name.replace(/ /g, '')) };
}

type Team = keyof typeof TEAMS;
function lineup(event: keyof typeof EVENTS, date: string, home: Team, score: string, away: Team, team: Team, lines: string): Lineup {
  const [goals, pens] = score.split(' ') as [string, string?];
  const h = TEAMS[home];
  const a = TEAMS[away];
  const match = (l: Lang): string => `${h[l]} ${goals} ${a[l]}`;
  return {
    id: `${date}-${team}`,
    date,
    event: EVENTS[event](date.slice(0, 4)),
    match: { fr: match('fr'), en: match('en'), es: match('es') },
    pens,
    team: TEAMS[team],
    lines: lines.split(' / ').map((l) => l.split(', ').map(starter)),
  };
}

export const LINEUPS: readonly Lineup[] = [
  lineup('wc', '1970-06-21', 'bra', '4-1', 'ita', 'bra', 'Félix / Everaldo, Wilson Piazza, Brito, *Carlos Alberto / Gérson, Clodoaldo / Rivellino, Pelé, Jairzinho / Tostão'),
  lineup('wcSemi', '1982-07-08', 'frg', '3-3 5-4', 'fra', 'fra', 'Jean-Luc Ettori / Maxime Bossis, Marius Trésor, Gérard Janvion, Manuel Amoros / Bernard Genghini, Jean Tigana, Alain Giresse / Michel Platini / Didier Six, Dominique Rocheteau'),
  lineup('wc', '1982-07-11', 'ita', '3-1', 'frg', 'ita', 'Dino Zoff / Antonio Cabrini, Fulvio Collovati, Gaetano Scirea, Claudio Gentile, Giuseppe Bergomi / Marco Tardelli, Gabriele Oriali / Francesco Graziani, Paolo Rossi, Bruno Conti'),
  lineup('euro', '1984-06-27', 'fra', '2-0', 'esp', 'fra', 'Joël Bats / Jean-François Domergue, Yvon Le Roux, Maxime Bossis, Patrick Battiston / Jean Tigana, Luis Fernandez, Alain Giresse / Michel Platini / Bruno Bellone, Bernard Lacombe'),
  lineup('wcQuarter', '1986-06-21', 'bra', '1-1 3-4', 'fra', 'fra', 'Joël Bats / Thierry Tusseau, Patrick Battiston, Maxime Bossis, Manuel Amoros / Jean Tigana, Luis Fernandez, Alain Giresse / Michel Platini / Yannick Stopyra, Dominique Rocheteau'),
  lineup('wc', '1986-06-29', 'arg', '3-2', 'frg', 'arg', 'Nery Pumpido / Oscar Ruggeri, José Luis Brown|Brown, José Luis Cuciuffo|Cuciuffo / Julio Olarticoechea, Héctor Enrique, Sergio Batista, Jorge Burruchaga, Ricardo Giusti / Diego Maradona / Jorge Valdano'),
  lineup('euro', '1988-06-25', 'urs', '0-2', 'ned', 'ned', 'Hans van Breukelen / Adri van Tiggelen, Ronald Koeman, Frank Rijkaard, Berry van Aerle / Erwin Koeman, Arnold Mühren, Jan Wouters, Gerald Vanenburg / Ruud Gullit, Marco van Basten'),
  lineup('wc', '1990-07-08', 'frg', '1-0', 'arg', 'frg', 'Bodo Illgner / Jürgen Kohler, Klaus Augenthaler, Guido Buchwald / Andreas Brehme, Thomas Häßler, Lothar Matthäus, Pierre Littbarski, Thomas Berthold / Rudi Völler, Jürgen Klinsmann'),
  lineup('ucl', '1993-05-26', 'om', '1-0', 'milan', 'om', 'Fabien Barthez / Éric Di Meco, Marcel Desailly, Basile Boli, Jocelyn Angloma / Jean-Jacques Eydelie, Franck Sauzée, Didier Deschamps / Rudi Völler, Alen Bokšić, *Abedi Pele'),
  lineup('wcQualifier', '1993-11-17', 'fra', '1-2', 'bul', 'fra', 'Bernard Lama / Emmanuel Petit, Laurent Blanc, Alain Roche, Marcel Desailly / Reynald Pedros, Paul Le Guen, Didier Deschamps, Franck Sauzée / Jean-Pierre Papin, Éric Cantona'),
  lineup('wc', '1994-07-17', 'bra', '0-0 3-2', 'ita', 'bra', 'Cláudio Taffarel / Branco, *Márcio Santos, Aldair, Jorginho / Zinho, Dunga, *Mauro Silva, Mazinho / Romário, Bebeto'),
  lineup('cupWinners', '1996-05-08', 'psg', '1-0', 'rapid', 'psg', 'Bernard Lama / Alain Roche, Paul Le Guen, Bruno Ngotty, Patrick Colleter / Vincent Guérin, Daniel Bravo, Laurent Fournier / Raí / Patrice Loko, Youri Djorkaeff'),
  lineup('wcSemi', '1998-07-08', 'fra', '2-1', 'cro', 'fra', "Fabien Barthez / Bixente Lizarazu, Marcel Desailly, Laurent Blanc, Lilian Thuram / Emmanuel Petit, Didier Deschamps, Christian Karembeu / Zinedine Zidane / Youri Djorkaeff, Stéphane Guivarc'h"),
  lineup('wc', '1998-07-12', 'bra', '0-3', 'fra', 'fra', "Fabien Barthez / Bixente Lizarazu, Marcel Desailly, Frank Leboeuf, Lilian Thuram / Emmanuel Petit, Didier Deschamps, Christian Karembeu / Zinedine Zidane / Youri Djorkaeff, Stéphane Guivarc'h"),
  lineup('wc', '1998-07-12', 'bra', '0-3', 'fra', 'bra', 'Cláudio Taffarel / *Roberto Carlos, Aldair, *Júnior Baiano, Cafu / *César Sampaio, Dunga / Leonardo, Rivaldo / Bebeto, Ronaldo'),
  lineup('ucl', '1999-05-26', 'united', '2-1', 'bayern', 'united', 'Peter Schmeichel / Denis Irwin, Jaap Stam, Ronny Johnsen, Gary Neville / Jesper Blomqvist, Nicky Butt, David Beckham, Ryan Giggs / Dwight Yorke, Andy Cole'),
  lineup('euro', '2000-07-02', 'fra', '2-1', 'ita', 'fra', 'Fabien Barthez / Bixente Lizarazu, Marcel Desailly, Laurent Blanc, Lilian Thuram / Didier Deschamps, Patrick Vieira / Thierry Henry, Zinedine Zidane, Youri Djorkaeff / Christophe Dugarry'),
  lineup('ucl', '2002-05-15', 'leverkusen', '1-2', 'real', 'real', 'César / *Roberto Carlos, Iván Helguera, Fernando Hierro, Míchel Salgado / Santiago Solari, Claude Makélélé, Luís Figo / Zinedine Zidane / Raúl, Fernando Morientes'),
  lineup('wc', '2002-06-30', 'ger', '0-2', 'bra', 'bra', 'Marcos / *Roque Júnior, Edmílson, Lúcio / *Roberto Carlos, *Gilberto Silva, Kléberson, Cafu / Ronaldinho / Rivaldo, Ronaldo'),
  lineup('ucl', '2004-05-26', 'monaco', '0-3', 'porto', 'monaco', 'Flavio Roma / Patrice Evra, Gaël Givet, Julien Rodriguez, Hugo Ibarra / Akis Zikos, Lucas Bernardi, Édouard Cissé / Jérôme Rothen, Fernando Morientes, Ludovic Giuly'),
  lineup('ucl', '2005-05-25', 'milan', '3-3 2-3', 'liverpool', 'liverpool', 'Jerzy Dudek / Djimi Traoré, Sami Hyypiä, Jamie Carragher, Steve Finnan / John Arne Riise|Riise, Steven Gerrard, Xabi Alonso, *Luis García / Harry Kewell / Milan Baroš'),
  lineup('ucl', '2005-05-25', 'milan', '3-3 2-3', 'liverpool', 'milan', 'Dida / Paolo Maldini, Alessandro Nesta, Jaap Stam, Cafu / Clarence Seedorf, Andrea Pirlo, Gennaro Gattuso / Kaká / Andriy Shevchenko, Hernán Crespo'),
  lineup('ucl', '2006-05-17', 'barca', '2-1', 'arsenal', 'arsenal', 'Jens Lehmann / Ashley Cole, Sol Campbell, Kolo Touré, Emmanuel Eboué / Alexander Hleb, Cesc Fàbregas, *Gilberto Silva, Robert Pires / Freddie Ljungberg / Thierry Henry'),
  lineup('wc', '2006-07-09', 'ita', '1-1 5-3', 'fra', 'ita', 'Gianluigi Buffon / Fabio Grosso, Marco Materazzi, Fabio Cannavaro, Gianluca Zambrotta / Simone Perrotta, Andrea Pirlo, Gennaro Gattuso, Mauro Camoranesi / Francesco Totti / Luca Toni'),
  lineup('wc', '2006-07-09', 'ita', '1-1 5-3', 'fra', 'fra', 'Fabien Barthez / Eric Abidal, William Gallas, Lilian Thuram, Willy Sagnol / Patrick Vieira, Claude Makélélé / Florent Malouda, Zinedine Zidane, Franck Ribéry / Thierry Henry'),
  lineup('ucl', '2008-05-21', 'united', '1-1 6-5', 'chelsea', 'united', 'Edwin van der Sar / Patrice Evra, Nemanja Vidić, Rio Ferdinand, Wes Brown / Cristiano Ronaldo, Michael Carrick, Paul Scholes, Owen Hargreaves / Wayne Rooney, Carlos Tevez'),
  lineup('ucl', '2008-05-21', 'united', '1-1 6-5', 'chelsea', 'chelsea', 'Petr Čech / Ashley Cole, John Terry, Ricardo Carvalho, Michael Essien / Frank Lampard, Claude Makélélé, Michael Ballack / Florent Malouda, Didier Drogba, Joe Cole'),
  lineup('euro', '2008-06-29', 'ger', '0-1', 'esp', 'esp', 'Iker Casillas / Joan Capdevila, Carles Puyol, Carlos Marchena, Sergio Ramos / Marcos Senna / David Silva, Cesc Fàbregas, Xavi, Andrés Iniesta / Fernando Torres'),
  lineup('ucl', '2009-05-27', 'barca', '2-0', 'united', 'barca', "Víctor Valdés / Sylvinho, Gerard Piqué, Yaya Touré, Carles Puyol / Andrés Iniesta, Sergio Busquets, Xavi / Thierry Henry, Samuel Eto'o, Lionel Messi"),
  lineup('ucl', '2010-05-22', 'bayern', '0-2', 'inter', 'inter', "*Júlio César / Cristian Chivu, Walter Samuel, Lúcio, Maicon / Esteban Cambiasso, Javier Zanetti / Goran Pandev, Wesley Sneijder, Samuel Eto'o / Diego Milito"),
  lineup('wc', '2010-07-11', 'ned', '0-1', 'esp', 'esp', 'Iker Casillas / Joan Capdevila, Carles Puyol, Gerard Piqué, Sergio Ramos / Sergio Busquets, Xabi Alonso / Pedro, Xavi, Andrés Iniesta / David Villa'),
  lineup('ucl', '2011-05-28', 'barca', '3-1', 'united', 'barca', 'Víctor Valdés / Eric Abidal, Gerard Piqué, Javier Mascherano, Dani Alves / Andrés Iniesta, Sergio Busquets, Xavi / Pedro, Lionel Messi, David Villa'),
  lineup('ucl', '2012-05-19', 'bayern', '1-1 3-4', 'chelsea', 'chelsea', 'Petr Čech / Ashley Cole, Gary Cahill, *David Luiz, José Bosingwa / Frank Lampard, Mikel John Obi|Mikel / Ryan Bertrand, Juan Mata, Salomon Kalou / Didier Drogba'),
  lineup('euro', '2012-07-01', 'esp', '4-0', 'ita', 'esp', 'Iker Casillas / Jordi Alba, Sergio Ramos, Gerard Piqué, Álvaro Arbeloa / Xavi, Sergio Busquets, Xabi Alonso / Andrés Iniesta, Cesc Fàbregas, David Silva'),
  lineup('ucl', '2013-05-25', 'dortmund', '1-2', 'bayern', 'bayern', 'Manuel Neuer / David Alaba, Dante, Jérôme Boateng, Philipp Lahm / Bastian Schweinsteiger, Javi Martínez / Franck Ribéry, Thomas Müller, Arjen Robben / Mario Mandžukić'),
  lineup('ucl', '2014-05-24', 'real', '4-1', 'atletico', 'real', 'Iker Casillas / Fábio Coentrão, Sergio Ramos, Raphaël Varane, Dani Carvajal / Ángel Di María, Sami Khedira, Luka Modrić / Cristiano Ronaldo, Karim Benzema, Gareth Bale'),
  lineup('wcSemi', '2014-07-08', 'bra', '1-7', 'ger', 'bra', '*Júlio César / Marcelo, Dante, *David Luiz, Maicon / Fernandinho, *Luiz Gustavo / Bernard, Oscar, Hulk / Fred'),
  lineup('wc', '2014-07-13', 'ger', '1-0', 'arg', 'ger', 'Manuel Neuer / Benedikt Höwedes, Mats Hummels, Jérôme Boateng, Philipp Lahm / Toni Kroos, Bastian Schweinsteiger, Christoph Kramer / Mesut Özil, Miroslav Klose, Thomas Müller'),
  lineup('ucl', '2015-06-06', 'juve', '1-3', 'barca', 'barca', 'Marc-André ter Stegen / Jordi Alba, Javier Mascherano, Gerard Piqué, Dani Alves / Andrés Iniesta, Sergio Busquets, Ivan Rakitić / Neymar, Luis Suárez, Lionel Messi'),
  lineup('euro', '2016-07-10', 'por', '1-0', 'fra', 'por', '*Rui Patrício / Raphaël Guerreiro, José Fonte, Pepe, Cédric / William Carvalho / *João Mário, Adrien Silva, Renato Sanches / Nani, Cristiano Ronaldo'),
  lineup('euro', '2016-07-10', 'por', '1-0', 'fra', 'fra', 'Hugo Lloris / Patrice Evra, Samuel Umtiti, Laurent Koscielny, Bacary Sagna / Blaise Matuidi, Paul Pogba / Dimitri Payet, Antoine Griezmann, Moussa Sissoko / Olivier Giroud'),
  lineup('uclLast16', '2017-03-08', 'barca', '6-1', 'psg', 'psg', 'Kevin Trapp / Layvin Kurzawa, *Thiago Silva, Marquinhos, Thomas Meunier / Blaise Matuidi, Marco Verratti, Adrien Rabiot / Julian Draxler, Edinson Cavani, Lucas Moura'),
  lineup('ucl', '2017-06-03', 'juve', '1-4', 'real', 'real', 'Keylor Navas / Marcelo, Sergio Ramos, Raphaël Varane, Dani Carvajal / Toni Kroos, Casemiro, Luka Modrić / Isco / Karim Benzema, Cristiano Ronaldo'),
  lineup('wc', '2018-07-15', 'fra', '4-2', 'cro', 'fra', "Hugo Lloris / Lucas Hernandez, Samuel Umtiti, Raphaël Varane, Benjamin Pavard / Paul Pogba, N'Golo Kanté / Blaise Matuidi, Antoine Griezmann, Kylian Mbappé / Olivier Giroud"),
  lineup('wc', '2018-07-15', 'fra', '4-2', 'cro', 'cro', 'Danijel Subašić / Ivan Strinić, Domagoj Vida, Dejan Lovren, Šime Vrsaljko / Ivan Rakitić, Marcelo Brozović / Ivan Perišić, Luka Modrić, Ante Rebić / Mario Mandžukić'),
  lineup('ucl', '2019-06-01', 'spurs', '0-2', 'liverpool', 'liverpool', 'Alisson / Andy Robertson, Virgil van Dijk, Joël Matip, Trent Alexander-Arnold / Georginio Wijnaldum, Fabinho, Jordan Henderson / Sadio Mané, Roberto Firmino, Mohamed Salah'),
  lineup('ucl', '2020-08-23', 'psg', '0-1', 'bayern', 'psg', 'Keylor Navas / Juan Bernat, Presnel Kimpembe, *Thiago Silva, Thilo Kehrer / Leandro Paredes, Marquinhos, Ander Herrera / Neymar, Kylian Mbappé, Ángel Di María'),
  lineup('ucl', '2021-05-29', 'city', '0-1', 'chelsea', 'chelsea', "Édouard Mendy / Antonio Rüdiger, *Thiago Silva, César Azpilicueta / Ben Chilwell, N'Golo Kanté, Jorginho, Reece James / Mason Mount, Kai Havertz / Timo Werner"),
  lineup('euro2020', '2021-07-11', 'ita', '1-1 3-2', 'eng', 'ita', 'Gianluigi Donnarumma / Emerson Palmieri|Emerson, Giorgio Chiellini, Leonardo Bonucci, Giovanni Di Lorenzo / Marco Verratti, Jorginho, Nicolò Barella / Lorenzo Insigne, Ciro Immobile, Federico Chiesa'),
  lineup('ucl', '2022-05-28', 'liverpool', '0-1', 'real', 'real', 'Thibaut Courtois / Ferland Mendy, David Alaba, Éder Militão, Dani Carvajal / Toni Kroos, Casemiro, Luka Modrić / Vinícius Júnior|Vinícius, Karim Benzema, Federico Valverde'),
  lineup('wc', '2022-12-18', 'arg', '3-3 4-2', 'fra', 'arg', 'Emiliano Martínez / Nicolás Tagliafico, Nicolás Otamendi, Cristian Romero, Nahuel Molina / Alexis Mac Allister, Enzo Fernández, Rodrigo De Paul / Ángel Di María, Julián Alvarez, Lionel Messi'),
  lineup('wc', '2022-12-18', 'arg', '3-3 4-2', 'fra', 'fra', 'Hugo Lloris / Théo Hernandez, Dayot Upamecano, Raphaël Varane, Jules Koundé / Adrien Rabiot, Aurélien Tchouaméni / Kylian Mbappé, Antoine Griezmann, Ousmane Dembélé / Olivier Giroud'),
  lineup('ucl', '2023-06-10', 'city', '1-0', 'inter', 'city', 'Ederson / Nathan Aké, Rúben Dias, Manuel Akanji / Rodri, John Stones / Jack Grealish, İlkay Gündoğan, Kevin De Bruyne, *Bernardo Silva / Erling Haaland'),
  lineup('euro', '2024-07-14', 'esp', '2-1', 'eng', 'esp', 'Unai Simón / Marc Cucurella, Aymeric Laporte, Robin Le Normand, Dani Carvajal / Fabián Ruiz, Rodri / Nico Williams, Dani Olmo, Lamine Yamal / Álvaro Morata'),
  lineup('ucl', '2025-05-31', 'psg', '5-0', 'inter', 'psg', 'Gianluigi Donnarumma / Nuno Mendes, Willian Pacho, Marquinhos, Achraf Hakimi / Fabián Ruiz, Vitinha, João Neves / Khvicha Kvaratskhelia, Ousmane Dembélé, Désiré Doué'),
  lineup('wc', '2026-07-19', 'esp', '1-0', 'arg', 'esp', 'Unai Simón / Marc Cucurella, Aymeric Laporte, Pau Cubarsí, Pedro Porro / Fabián Ruiz, Rodri, Dani Olmo / Álex Baena, Mikel Oyarzabal, Lamine Yamal'),
];
