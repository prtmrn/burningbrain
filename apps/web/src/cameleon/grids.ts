// cameleon/grids.ts — grilles du Caméléon : thème : 16 mots. Les mots d'une
// grille se ressemblent assez pour qu'un indice trop précis trahisse le mot.
import type { Lang } from '../i18n';

const parse = (s: string) => s.trim().split('\n').map((l) => {
  const [title, words] = l.split(' : ') as [string, string];
  return { title, words: words.split(', ') };
});

export interface Grid {
  title: string;
  words: readonly string[];
}

export const GRIDS: Record<Lang, readonly Grid[]> = {
  fr: parse(`
Animaux : Lion, Éléphant, Girafe, Singe, Crocodile, Zèbre, Loup, Ours, Renard, Kangourou, Panda, Koala, Serpent, Hibou, Requin, Pingouin
Plats : Pizza, Raclette, Couscous, Sushi, Burger, Crêpe, Lasagnes, Paella, Kebab, Quiche, Fondue, Tacos, Ratatouille, Omelette, Hot-dog, Soupe
Desserts : Tiramisu, Éclair, Crème brûlée, Tarte aux pommes, Glace, Mousse au chocolat, Macaron, Brownie, Gaufre, Flan, Cookie, Donut, Mille-feuille, Cheesecake, Île flottante, Beignet
Métiers : Pompier, Médecin, Boulanger, Professeur, Policier, Coiffeur, Astronaute, Plombier, Avocat, Fleuriste, Dentiste, Acteur, Facteur, Pilote, Cuisinier, Vétérinaire
Lieux : Plage, Hôpital, École, Aéroport, Musée, Prison, Cinéma, Église, Piscine, Supermarché, Zoo, Bibliothèque, Gare, Stade, Hôtel, Cimetière
Sports : Football, Tennis, Natation, Boxe, Ski, Golf, Rugby, Escalade, Surf, Basket, Judo, Cyclisme, Équitation, Escrime, Handball, Pétanque
Objets de la maison : Canapé, Lampe, Miroir, Tapis, Horloge, Télévision, Aspirateur, Frigo, Lit, Four, Balai, Rideau, Coussin, Machine à laver, Bougie, Poubelle
Pays : Italie, Japon, Brésil, Égypte, Canada, Australie, Inde, Mexique, Espagne, Chine, Grèce, Maroc, Russie, Allemagne, Suisse, États-Unis
Transports : Avion, Vélo, Métro, Bateau, Voiture, Hélicoptère, Train, Trottinette, Bus, Moto, Fusée, Tramway, Montgolfière, Camion, Taxi, Sous-marin
Vêtements : Écharpe, Chaussettes, Cravate, Robe, Jean, Maillot de bain, Pyjama, Bonnet, Gants, Costume, Short, Bottes, Manteau, Ceinture, Casquette, Tongs
Personnages : Batman, Mario, Harry Potter, Shrek, Dark Vador, Cendrillon, Obélix, Tintin, Pikachu, Père Noël, Dracula, Zorro, Peter Pan, Bob l'éponge, King Kong, Sherlock Holmes
Films : Titanic, Avatar, Star Wars, Le Roi lion, Jurassic Park, Matrix, Intouchables, Shining, Les Dents de la mer, Alien, Gladiator, Rocky, Ratatouille, E.T., Indiana Jones, Rasta Rockett
Fêtes et événements : Noël, Mariage, Anniversaire, Halloween, Nouvel An, Pâques, Saint-Valentin, Enterrement, Carnaval, Baptême, Fête nationale, Rentrée, Poisson d'avril, Fête de la musique, Pendaison de crémaillère, Remise de diplôme
Musique : Piano, Guitare, Batterie, Violon, Flûte, Trompette, Harpe, Saxophone, Accordéon, Micro, Tambour, Triangle, Orgue, Violoncelle, Ukulélé, Cornemuse
Nature : Montagne, Forêt, Volcan, Rivière, Désert, Île, Cascade, Grotte, Lac, Océan, Jungle, Glacier, Falaise, Dune, Prairie, Marais
Le corps : Main, Pied, Nez, Oreille, Genou, Coude, Bouche, Œil, Cheveux, Ventre, Dos, Épaule, Doigt, Dent, Cœur, Cerveau
Loisirs : Lecture, Jardinage, Tricot, Jeux vidéo, Cuisine, Peinture, Randonnée, Pêche, Photo, Danse, Camping, Bricolage, Échecs, Chant, Yoga, Puzzle
À l'école : Récréation, Cantine, Cartable, Tableau, Contrôle, Gomme, Devoirs, Bulletin, Cahier, Trousse, Dictée, Punition, Craie, Bibliothèque, Vacances, Directeur
Météo et ciel : Pluie, Neige, Orage, Soleil, Vent, Brouillard, Arc-en-ciel, Lune, Étoile, Nuage, Tornade, Grêle, Canicule, Verglas, Éclipse, Comète
Peurs : Araignée, Noir, Vide, Clown, Serpent, Dentiste, Fantôme, Orage, Foule, Avion, Piqûre, Solitude, Requin, Examen, Ascenseur, Cauchemar
`),
  en: parse(`
Animals : Lion, Elephant, Giraffe, Monkey, Crocodile, Zebra, Wolf, Bear, Fox, Kangaroo, Panda, Koala, Snake, Owl, Shark, Penguin
Food : Pizza, Curry, Sushi, Burger, Pancake, Lasagne, Paella, Kebab, Tacos, Omelette, Hot dog, Soup, Fish and chips, Salad, Sandwich, Noodles
Desserts : Tiramisu, Ice cream, Apple pie, Brownie, Waffle, Doughnut, Cheesecake, Cookie, Jelly, Trifle, Pudding, Muffin, Macaroon, Sorbet, Carrot cake, Fudge
Jobs : Firefighter, Doctor, Baker, Teacher, Police officer, Hairdresser, Astronaut, Plumber, Lawyer, Florist, Dentist, Actor, Postman, Pilot, Chef, Vet
Places : Beach, Hospital, School, Airport, Museum, Prison, Cinema, Church, Swimming pool, Supermarket, Zoo, Library, Station, Stadium, Hotel, Cemetery
Sports : Football, Tennis, Swimming, Boxing, Skiing, Golf, Rugby, Climbing, Surfing, Basketball, Judo, Cycling, Cricket, Fencing, Darts, Bowling
Around the house : Sofa, Lamp, Mirror, Rug, Clock, Television, Vacuum cleaner, Fridge, Bed, Oven, Broom, Curtain, Cushion, Washing machine, Candle, Bin
Countries : Italy, Japan, Brazil, Egypt, Canada, Australia, India, Mexico, Spain, China, Greece, Morocco, Russia, Germany, France, Ireland
Transport : Plane, Bicycle, Underground, Boat, Car, Helicopter, Train, Scooter, Bus, Motorbike, Rocket, Tram, Hot-air balloon, Lorry, Taxi, Submarine
Clothes : Scarf, Socks, Tie, Dress, Jeans, Swimsuit, Pyjamas, Hat, Gloves, Suit, Shorts, Boots, Coat, Belt, Cap, Flip-flops
Characters : Batman, Mario, Harry Potter, Shrek, Darth Vader, Cinderella, Pikachu, Santa Claus, Dracula, Zorro, Peter Pan, SpongeBob, King Kong, Sherlock Holmes, James Bond, Robin Hood
Films : Titanic, Avatar, Star Wars, The Lion King, Jurassic Park, The Matrix, The Shining, Jaws, Alien, Gladiator, Rocky, Ratatouille, E.T., Indiana Jones, Grease, Frozen
Music : Piano, Guitar, Drums, Violin, Flute, Trumpet, Harp, Saxophone, Accordion, Microphone, Triangle, Organ, Cello, Ukulele, Bagpipes, Harmonica
Nature : Mountain, Forest, Volcano, River, Desert, Island, Waterfall, Cave, Lake, Ocean, Jungle, Glacier, Cliff, Dune, Meadow, Swamp
`),
  es: parse(`
Animales : León, Elefante, Jirafa, Mono, Cocodrilo, Cebra, Lobo, Oso, Zorro, Canguro, Panda, Koala, Serpiente, Búho, Tiburón, Pingüino
Comida : Pizza, Paella, Tortilla, Sushi, Hamburguesa, Gazpacho, Lasaña, Croquetas, Kebab, Tacos, Fabada, Perrito caliente, Sopa, Ensalada, Empanada, Cocido
Dulces : Churros, Helado, Flan, Turrón, Tarta de queso, Brownie, Gofre, Natillas, Galleta, Donut, Torrija, Arroz con leche, Polvorón, Tiramisú, Magdalena, Roscón
Oficios : Bombero, Médico, Panadero, Profesor, Policía, Peluquero, Astronauta, Fontanero, Abogado, Florista, Dentista, Actor, Cartero, Piloto, Cocinero, Veterinario
Lugares : Playa, Hospital, Escuela, Aeropuerto, Museo, Cárcel, Cine, Iglesia, Piscina, Supermercado, Zoo, Biblioteca, Estación, Estadio, Hotel, Cementerio
Deportes : Fútbol, Tenis, Natación, Boxeo, Esquí, Golf, Rugby, Escalada, Surf, Baloncesto, Judo, Ciclismo, Equitación, Esgrima, Balonmano, Petanca
En casa : Sofá, Lámpara, Espejo, Alfombra, Reloj, Televisión, Aspiradora, Nevera, Cama, Horno, Escoba, Cortina, Cojín, Lavadora, Vela, Basura
Países : Italia, Japón, Brasil, Egipto, Canadá, Australia, India, México, Francia, China, Grecia, Marruecos, Rusia, Alemania, Suiza, Argentina
Transportes : Avión, Bicicleta, Metro, Barco, Coche, Helicóptero, Tren, Patinete, Autobús, Moto, Cohete, Tranvía, Globo, Camión, Taxi, Submarino
Ropa : Bufanda, Calcetines, Corbata, Vestido, Vaqueros, Bañador, Pijama, Gorro, Guantes, Traje, Pantalón corto, Botas, Abrigo, Cinturón, Gorra, Chanclas
Personajes : Batman, Mario, Harry Potter, Shrek, Darth Vader, Cenicienta, Pikachu, Papá Noel, Drácula, El Zorro, Peter Pan, Bob Esponja, King Kong, Sherlock Holmes, Don Quijote, Tintín
Películas : Titanic, Avatar, Star Wars, El rey león, Parque Jurásico, Matrix, El resplandor, Tiburón, Alien, Gladiator, Rocky, Ratatouille, E.T., Indiana Jones, Grease, Frozen
Música : Piano, Guitarra, Batería, Violín, Flauta, Trompeta, Arpa, Saxofón, Acordeón, Micrófono, Triángulo, Órgano, Violonchelo, Ukelele, Gaita, Castañuelas
Naturaleza : Montaña, Bosque, Volcán, Río, Desierto, Isla, Cascada, Cueva, Lago, Océano, Selva, Glaciar, Acantilado, Duna, Prado, Pantano
`),
};
