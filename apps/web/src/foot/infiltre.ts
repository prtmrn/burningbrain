// foot/infiltre.ts — L'Infiltré foot (pur) : paires de joueurs proches ; et la partie en ligne, où chacun écrit ses indices puis vote sur son écran.
import { normalize } from '@hotbrain/engine';
import type { Pair } from '../infiltre/game';
import { pick, type Rng } from '../party/draw';
import type { Db } from './db';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 10;
export const TOURS = 2;

/** Deux joueurs que tout le monde connaît, assez proches pour partager des indices, assez différents pour se trahir. */
export const FOOT_PAIRS: readonly Pair[] = `
Lionel Messi, Diego Maradona
Cristiano Ronaldo, Zlatan Ibrahimović
Zinedine Zidane, Michel Platini
Kylian Mbappé, Thierry Henry
Neymar, Ronaldinho
Pelé, Garrincha
Andrés Iniesta, Xavi
Luka Modrić, Toni Kroos
Sergio Ramos, Gerard Piqué
Iker Casillas, Gianluigi Buffon
Manuel Neuer, Oliver Kahn
Paolo Maldini, Franco Baresi
Karim Benzema, Olivier Giroud
Paul Pogba, N'Golo Kanté
Antoine Griezmann, Ousmane Dembélé
Didier Drogba, Samuel Eto'o
Mohamed Salah, Sadio Mané
Steven Gerrard, Frank Lampard
Wayne Rooney, Michael Owen
David Beckham, Luís Figo
Erling Haaland, Robert Lewandowski
Vinícius Júnior, Rodrygo
Jude Bellingham, Phil Foden
Lamine Yamal, Pedri
Harry Kane, Alan Shearer
Fabien Barthez, Hugo Lloris
Lilian Thuram, Marcel Desailly
Laurent Blanc, Didier Deschamps
Patrick Vieira, Claude Makélélé
David Trezeguet, Nicolas Anelka
Franck Ribéry, Arjen Robben
Ronaldo, Romário
Roberto Carlos, Marcelo
Cafu, Dani Alves
Kaká, Rivaldo
Andrea Pirlo, Gennaro Gattuso
Francesco Totti, Alessandro Del Piero
Fabio Cannavaro, Giorgio Chiellini
Filippo Inzaghi, Christian Vieri
Edinson Cavani, Luis Suárez
Carlos Tévez, Sergio Agüero
Gonzalo Higuaín, Gabriel Batistuta
Ángel Di María, Javier Pastore
Fernando Torres, David Villa
Carles Puyol, Fernando Hierro
Sergio Busquets, Xabi Alonso
Cesc Fàbregas, David Silva
Miroslav Klose, Thomas Müller
Philipp Lahm, Bastian Schweinsteiger
Mesut Özil, Mario Götze
Ruud van Nistelrooy, Robin van Persie
Dennis Bergkamp, Marco van Basten
Ruud Gullit, Frank Rijkaard
Virgil van Dijk, Rio Ferdinand
John Terry, Nemanja Vidić
Petr Čech, Edwin van der Sar
Kevin De Bruyne, Eden Hazard
Thibaut Courtois, Keylor Navas
Riyad Mahrez, Achraf Hakimi
George Weah, Pierre-Emerick Aubameyang
Eric Cantona, David Ginola
Ryan Giggs, Paul Scholes
Gareth Bale, Raheem Sterling
Jamie Vardy, Peter Crouch
Pavel Nedvěd, Andriy Shevchenko
Raúl, Fernando Morientes
Johan Cruijff, Franz Beckenbauer
Raphaël Varane, Samuel Umtiti
Blaise Matuidi, Adrien Rabiot
Dimitri Payet, Mathieu Valbuena`.trim().split('\n').map((row) => row.split(', ') as [string, string]);

export interface Game {
  players: string[];
  /** Nom de tous, puis celui de l'infiltré. */
  words: [string, string];
  intruder: number;
  first: number;
  turn: number;
  clues: { player: number; text: string }[];
  /** Vote de chacun, dans l'ordre des places. */
  votes: (number | null)[];
}

// shortcut: le tirage est le même sur tous les écrans, un joueur peut le lire en fouillant la page ; à distribuer côté serveur si des salons publics arrivent
export function createGame(_db: Db, players: string[], rng: Rng): Game {
  const [a, b] = FOOT_PAIRS[pick(FOOT_PAIRS.length, rng)]!;
  const first = pick(players.length, rng);
  return { players, words: rng() < 0.5 ? [a, b] : [b, a], intruder: pick(players.length, rng), first, turn: first, clues: [], votes: players.map(() => null) };
}

export const wordOf = (g: Game, i: number): string => g.words[i === g.intruder ? 1 : 0];
export const voting = (g: Game): boolean => g.clues.length >= g.players.length * TOURS;
export const isOver = (g: Game): boolean => g.votes.every((v) => v !== null);
const pass = (g: Game): number => (g.turn + 1) % g.players.length;

/** Un indice ne reprend pas un bout du nom secret. */
export function gives(g: Game, i: number, text: string): boolean {
  const said = normalize(text).split(' ');
  return normalize(wordOf(g, i)).split(' ').some((part) => part.length > 2 && said.includes(part));
}
export function clue(g: Game, text: string): Game {
  const said = text.trim().slice(0, 30);
  return voting(g) || said === '' || gives(g, g.turn, said) ? g : { ...g, clues: [...g.clues, { player: g.turn, text: said }], turn: pass(g) };
}
export const vote = (g: Game, i: number): Game => (!voting(g) || isOver(g) || i === g.turn || !g.players[i] ? g : { ...g, votes: g.votes.map((v, k) => (k === g.turn ? i : v)), turn: pass(g) });

/** Joueur le plus désigné ; null à égalité : l'infiltré s'en sort. */
export function accused(g: Game): number | null {
  const count = g.players.map((_, i) => g.votes.filter((v) => v === i).length);
  const top = Math.max(...count);
  return top > 0 && count.filter((n) => n === top).length === 1 ? count.indexOf(top) : null;
}
export const caught = (g: Game): boolean => accused(g) === g.intruder;
