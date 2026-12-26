// foot/cameleon-foot.ts — grilles de football du Caméléon : titre : 16 mots.
// Un mot qui change selon la langue s'écrit français/anglais/espagnol.
import type { Lang } from '../i18n';
import type { Grid } from '../cameleon/grids';

const ROWS = `
Attaquants des années 2000/Strikers of the 2000s/Delanteros de los 2000 : Thierry Henry, Ronaldo, Didier Drogba, Samuel Eto'o, Andriy Shevchenko, Ruud van Nistelrooy, Wayne Rooney, Fernando Torres, David Trezeguet, Raúl, Adriano, Luca Toni, Miroslav Klose, David Villa, Michael Owen, Pauleta
Gardiens/Goalkeepers/Porteros : Gianluigi Buffon, Iker Casillas, Fabien Barthez, Manuel Neuer, Hugo Lloris, Oliver Kahn, Peter Schmeichel, Petr Čech, Edwin van der Sar, Thibaut Courtois, Gianluigi Donnarumma, Alisson, Keylor Navas, Lev Yachine/Lev Yashin/Lev Yashin, Dino Zoff, Emiliano Martínez
Défenseurs/Defenders/Defensas : Paolo Maldini, Sergio Ramos, Lilian Thuram, Fabio Cannavaro, Carles Puyol, Gerard Piqué, Virgil van Dijk, Raphaël Varane, Roberto Carlos, Cafu, Marcelo, Marcel Desailly, Bixente Lizarazu, Franco Baresi, Thiago Silva, John Terry
Milieux de terrain/Midfielders/Centrocampistas : Xavi, Andrés Iniesta, Andrea Pirlo, Claude Makélélé, N'Golo Kanté, Patrick Vieira, Steven Gerrard, Frank Lampard, Paul Pogba, Toni Kroos, Sergio Busquets, Gennaro Gattuso, Luka Modrić, Casemiro, Kevin De Bruyne, Clarence Seedorf
Ballons d'Or/Ballon d'Or winners/Balones de Oro : Lionel Messi, Cristiano Ronaldo, Zinedine Zidane, Michel Platini, Ronaldinho, Luka Modrić, Karim Benzema, Kaká, George Weah, Johan Cruyff, Franz Beckenbauer, Marco van Basten, Jean-Pierre Papin, Rodri, Pavel Nedvěd, Ousmane Dembélé
Champions du monde français/French world champions/Campeones del mundo franceses : Fabien Barthez, Lilian Thuram, Laurent Blanc, Marcel Desailly, Bixente Lizarazu, Didier Deschamps, Emmanuel Petit, Zinedine Zidane, Thierry Henry, David Trezeguet, Hugo Lloris, Raphaël Varane, Paul Pogba, Antoine Griezmann, Kylian Mbappé, Olivier Giroud
Brésiliens/Brazilians/Brasileños : Pelé, Ronaldo, Ronaldinho, Rivaldo, Romário, Neymar, Kaká, Roberto Carlos, Cafu, Zico, Sócrates, Garrincha, Bebeto, Marcelo, Dani Alves, Vinícius Júnior
Stars africaines/African stars/Estrellas africanas : Didier Drogba, Samuel Eto'o, Mohamed Salah, Sadio Mané, Riyad Mahrez, George Weah, Yaya Touré, Michael Essien, Jay-Jay Okocha, Achraf Hakimi, Emmanuel Adebayor, Pierre-Emerick Aubameyang, Victor Osimhen, Roger Milla, Frédéric Kanouté, El Hadji Diouf
Stars des années 2020/Stars of the 2020s/Estrellas de los años 2020 : Kylian Mbappé, Erling Haaland, Lamine Yamal, Jude Bellingham, Vinícius Júnior, Ousmane Dembélé, Mohamed Salah, Harry Kane, Pedri, Bukayo Saka, Jamal Musiala, Florian Wirtz, Victor Osimhen, Michael Olise, Raphinha, Khvicha Kvaratskhelia
Entraîneurs/Managers/Entrenadores : Pep Guardiola, José Mourinho, Carlo Ancelotti, Didier Deschamps, Zinedine Zidane, Jürgen Klopp, Arsène Wenger, Alex Ferguson, Luis Enrique, Thomas Tuchel, Diego Simeone, Marcelo Bielsa, Antonio Conte, Unai Emery, Aimé Jacquet, Johan Cruyff
Clubs français/French clubs/Clubes franceses : Paris Saint-Germain, Marseille/Marseille/Marsella, Lyon, Monaco/Monaco/Mónaco, Lille, Nantes, Bordeaux/Bordeaux/Burdeos, Saint-Étienne, Lens, Rennes, Strasbourg/Strasbourg/Estrasburgo, Nice/Nice/Niza, Toulouse, Montpellier, Auxerre, Guingamp
Clubs anglais/English clubs/Clubes ingleses : Arsenal, Chelsea, Liverpool, Manchester United, Manchester City, Tottenham, Everton, Newcastle, Aston Villa, West Ham, Leeds, Leicester, Crystal Palace, Nottingham Forest, Southampton, Fulham
Clubs espagnols/Spanish clubs/Clubes españoles : Real Madrid, Barcelone/Barcelona/Barcelona, Atlético de Madrid/Atlético Madrid/Atlético de Madrid, Séville/Sevilla/Sevilla, Valence/Valencia/Valencia, Villarreal, Betis, Athletic Bilbao/Athletic Bilbao/Athletic Club, Real Sociedad, Celta Vigo/Celta Vigo/Celta de Vigo, Espanyol, Getafe, Osasuna, Majorque/Mallorca/Mallorca, Gérone/Girona/Girona, La Corogne/Deportivo La Coruña/Deportivo de La Coruña
Clubs italiens/Italian clubs/Clubes italianos : Juventus, AC Milan, Inter Milan/Inter Milan/Inter de Milán, Naples/Napoli/Nápoles, Roma, Lazio, Fiorentina, Atalanta, Torino, Sampdoria, Genoa, Parme/Parma/Parma, Bologne/Bologna/Bolonia, Udinese, Cagliari, Hellas Vérone/Hellas Verona/Hellas Verona
Stades/Stadiums/Estadios : Stade de France, Parc des Princes/Parc des Princes/Parque de los Príncipes, Vélodrome, Camp Nou, Santiago Bernabéu, Wembley, Old Trafford, Anfield, San Siro, Maracanã/Maracanã/Maracaná, Allianz Arena, Signal Iduna Park, La Bombonera, Stamford Bridge, Geoffroy-Guichard, Azteca
Sélections/National teams/Selecciones : France/France/Francia, Brésil/Brazil/Brasil, Argentine/Argentina/Argentina, Allemagne/Germany/Alemania, Italie/Italy/Italia, Espagne/Spain/España, Angleterre/England/Inglaterra, Portugal, Pays-Bas/Netherlands/Países Bajos, Croatie/Croatia/Croacia, Maroc/Morocco/Marruecos, Sénégal/Senegal/Senegal, Belgique/Belgium/Bélgica, Uruguay, Japon/Japan/Japón, Mexique/Mexico/México
Sur le terrain/On the pitch/En el campo : Penalty/Penalty/Penalti, Corner/Corner/Córner, Coup franc/Free kick/Tiro libre, Hors-jeu/Offside/Fuera de juego, Carton rouge/Red card/Tarjeta roja, Tête/Header/Cabezazo, Tacle/Tackle/Entrada, Dribble/Dribble/Regate, Petit pont/Nutmeg/Caño, Lob/Lob/Vaselina, Une-deux/One-two/Pared, Retourné acrobatique/Bicycle kick/Chilena, Touche/Throw-in/Saque de banda, Arrêt/Save/Parada, Centre/Cross/Centro, Prolongation/Extra time/Prórroga
Au stade/At the stadium/En el estadio : Arbitre/Referee/Árbitro, Vestiaire/Dressing room/Vestuario, Banc/Bench/Banquillo, Supporters/Fans/Aficionados, Écharpe/Scarf/Bufanda, Hymne/Anthem/Himno, Mascotte/Mascot/Mascota, Arbitrage vidéo/VAR/VAR, Sifflet/Whistle/Silbato, Brassard/Armband/Brazalete, Crampons/Studs/Tacos, Maillot/Shirt/Camiseta, Ballon/Ball/Balón, Trophée/Trophy/Trofeo, Tribune/Stand/Grada, Pelouse/Grass/Césped`;

const pick = (s: string, i: number): string => {
  const parts = s.split('/');
  return parts[i] ?? parts[0]!;
};
const grids = (i: number): Grid[] => ROWS.trim().split('\n').map((row) => {
  const [title, words] = row.split(' : ') as [string, string];
  return { title: pick(title, i), words: words.split(', ').map((w) => pick(w, i)) };
});

export const FOOT_GRIDS: Record<Lang, readonly Grid[]> = { fr: grids(0), en: grids(1), es: grids(2) };
