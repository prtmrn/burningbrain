// Les réponses que tout le monde donne doivent être acceptées par le vrai moteur.
// Chaque ligne est née d'un refus à tort ou d'une question trop peu fournie ; en ajouter une
// à chaque nouveau refus signalé.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { validateAnswer } from '../packages/engine/src/domain/validate';
import type { RawPromptBank } from '../packages/engine/src/data/schemas';

const file = join(dirname(fileURLToPath(import.meta.url)), 'banks/general.json');
const bank = JSON.parse(readFileSync(file, 'utf8')) as RawPromptBank;

// sans la tolérance aux fautes : la réponse bien écrite doit suffire
const refusee = (id: string) => (a: string) =>
  validateAnswer(a, { ...bank.sheets[id]!, promptId: id } as never, { answerCorrections: false } as never).kind !== 'accept';

const EVIDENTES: Record<string, string> = {
  'ent-series-04': 'Friends, Seinfeld, The Big Bang Theory, Malcolm, Ma famille d’abord, Arnold et Willy',
  'gen-add-01': 'Marie, Julie, Camille, Léa, Emma, Chloé, Sandrine, Nathalie, Manon, Inès',
  'gen-add-02': 'Pierre, Paul, Jacques, Kevin, Lucas, Nicolas, Thomas, Mathieu, Hugo, Enzo',
  'gen-acteur-francais': 'Gérard Depardieu, Alain Delon, Belmondo, Louis de Funès, Bourvil, Brigitte Bardot',
  'gen-acteur-us': 'Brad Pitt, Tom Cruise, Leonardo DiCaprio, Will Smith, Johnny Depp, Tom Hanks',
  'gen-chanteur-us': 'Michael Jackson, Beyoncé, Elvis Presley, Taylor Swift, Lady Gaga, Bruce Springsteen',
  'gen-rappeur-fr': 'Booba, Jul, Nekfeu, Orelsan, PNL, Ninho, Kaaris, MC Solaar',
  'gen-animal-marin': 'requin, dauphin, baleine, pieuvre, crabe, méduse, thon, phoque',
  'gen-animal-afrique': 'lion, girafe, éléphant, zèbre, hyène, suricate, gorille',
  'gen-insecte': 'abeille, moustique, fourmi, mouche, puce, guêpe, cafard, papillon',
  'gen-oiseau': 'pigeon, moineau, corbeau, aigle, mouette, perdrix, canard',
  'gen-legume': 'carotte, poireau, courgette, tomate, pomme de terre, radis, maïs',
  'geo-detroit': 'Gibraltar, Ormuz, Béring, Pas de Calais, Bosphore, Magellan',
  'geo-volcan': 'Etna, Vésuve, Kilimandjaro, Fuji, Piton de la Fournaise, Puy de Dôme',
  'geo-fleuve-france': 'Seine, Loire, Rhône, Garonne, Dordogne, Marne, Oise, Tarn, Lot',
  'geo-pays-insulaire': 'Japon, Cuba, Indonésie, Philippines, Madagascar, Islande',
  'gen-fleur': 'rose, tulipe, marguerite, tournesol, orchidée, coquelicot',
  'gen-arbre': 'chêne, hêtre, platane, bouleau, cerisier, pommier, olivier',
  'gen-os': 'fémur, tibia, péroné, crâne, clavicule, côte, coccyx, rotule',
  'gen-muscle': 'biceps, triceps, quadriceps, abdominaux, mollet, fessier, trapèze',
  'gen-maladie': 'grippe, covid, sida, rougeole, varicelle, rhume, Ebola',
  'gen-instrument': 'violon, flûte, trompette, piano, triangle, harpe',
  'gen-sport-balle': 'football, basket, tennis, rugby, handball, volley, golf, ping-pong',
  'gen-saint': 'saint Nicolas, saint Valentin, saint Patrick, sainte Catherine, Jeanne d’Arc',
  'gen-expression-corps': 'coup de main, avoir un poil dans la main, demander la main',
  'art-mythes-02': 'boum, miaou, plouf, cocorico, bang, atchoum',
  'art-mythes-09': 'week-end, parking, football, shopping, email, sandwich',
  'art-archi-11': 'casquette, bonnet, béret, sombrero, casque',
  'art-archi-13': 'basket, bottes, sandales, tongs, talons, claquettes',
  'spo-loisirs-01': 'sushi, maki, ramen, sashimi, mochi, wasabi',
  'spo-loisirs-02': 'pizza, risotto, tiramisu, burrata, gnocchi',
  'gen-plat-francais': 'bœuf bourguignon, blanquette de veau, raclette, pot-au-feu, cassoulet',
  'gen-dessert-monde': 'éclair, mille-feuille, tarte aux pommes, croissant, macaron, crêpe',
  'gen-bd-franco-belge': 'Astérix, Obélix, Idéfix, Panoramix, Falbala',
  'sci-techno-01': 'Facebook, Instagram, TikTok, Twitter, Snapchat, YouTube',
  'sci-techno-04': 'pdf, jpg, mp3, docx, zip, exe',
  'his-moyenage-02': 'roi, chevalier, serf, paysan, moine, bouffon',
  'his-moyenage-13': 'épée, arc, arbalète, bouclier, hache, catapulte',
  'his-dictateur': 'Hitler, Staline, Mussolini, Franco, Pinochet, Saddam Hussein',
  'gen-add-09': 'boulanger, boulangère, infirmière, pompier, professeur, avocat, plombier, coiffeuse',
  'ent-cinema-04': 'À bout de souffle, Le Professionnel, La Piscine, Le Samouraï, L’As des as, Borsalino',
  'ent-cinema-05': 'Les Valseuses, Cyrano de Bergerac, Jean de Florette, Le Dernier Métro, La Chèvre',
  'ent-comedie-fr': 'Intouchables, La Grande Vadrouille, Les Visiteurs, Le Dîner de cons, Les Bronzés',
  'ent-film-horreur': 'L’Exorciste, Shining, Scream, Saw, Halloween, Ça',
  'ent-film-sf': 'Star Wars, Matrix, Avatar, Interstellar, Alien, E.T.',
  'ent-series-08': 'Naruto, One Piece, Dragon Ball, Pokémon, Death Note',
  'ent-series-12': 'Friends, Breaking Bad, Lost, Prison Break, Dexter, Les Simpson',
  'gen-manga': 'Naruto, One Piece, Dragon Ball, Bleach, Death Note',
  'geo-villes-01': 'Rome, Milan, Naples, Turin, Venise, Florence, Pise',
  'geo-villes-02': 'Madrid, Barcelone, Séville, Valence, Bilbao, Malaga',
  'geo-villes-04': 'Londres, Manchester, Liverpool, Oxford, Édimbourg, Glasgow',
  'geo-monde-04': 'New York, Los Angeles, Chicago, Miami, Las Vegas, Boston',
  'geo-monde-10': 'Bruxelles, Anvers, Liège, Gand, Bruges, Charleroi, Namur',
  'spo-football-09': 'Mbappé, Neymar, Messi, Ibrahimovic, Beckham, Ronaldinho',
  'spo-football-11': 'Zidane, Ronaldo, Cristiano Ronaldo, Benzema, Raúl, Beckham',
  'sci-techno-11': 'Clio, Twingo, 2 CV, Coccinelle, 206, Mustang, Golf',
  'spo-meca-10': 'Yamaha, Honda, Suzuki, Ducati, Kawasaki, Harley-Davidson',
};

// relevées dans une première collecte Wikidata : l'indulgence s'arrête aux réponses fausses
const FAUSSES: Record<string, string> = {
  'spo-football-03': 'Jason Statham',
  'ent-cinema-05': 'Le Samouraï, La Piscine',
  'ent-cinema-04': 'Le Mécano de la « General »',
  'ent-comedie-fr': 'La dolce vita, Amarcord',
  'ent-western': 'Resident Evil: Extinction',
  'ent-metal': 'Queen, Duran Duran',
  'ent-series-08': 'Futurama, Rick et Morty',
  'ent-film-sf': 'Les Dents de la mer',
  'geo-villes-11': 'Louhansk',
  'spo-football-09': 'Bixente Lizarazu',
  'his-xxe-07': 'Joseph Darnand, Jean Zay',
  'ent-jeux-05': 'École polytechnique fédérale de Zurich',
  'geo-monde-02': 'JavaScript Object Notation, Quenya, Vieux-slave',
};

describe('réponses évidentes', () => {
  it('sont toutes connues de leur fiche', () => {
    expect(Object.entries(EVIDENTES).flatMap(([id, list]) => list.split(', ').filter(refusee(id)).map((a) => `${id} : ${a}`))).toEqual([]);
  });

  it('les réponses fausses restent refusées', () => {
    expect(Object.entries(FAUSSES).flatMap(([id, list]) => list.split(', ').filter((a) => !refusee(id)(a)).map((a) => `${id} : ${a}`))).toEqual([]);
  });

  it('le vocabulaire du golf accepte « club » (refus signalé le 23 décembre 2026)', () => {
    const golf = bank.prompts.find((p) => JSON.stringify(p).includes('vocabulaire du golf'))!;
    expect(['club', 'balle', 'trou', 'green', 'swing', 'parcours'].filter(refusee(golf.id))).toEqual([]);
  });
});
