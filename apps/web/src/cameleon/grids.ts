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
Fruits : Banane, Fraise, Ananas, Citron, Pastèque, Cerise, Kiwi, Raisin, Orange, Poire, Mangue, Noix de coco, Framboise, Pêche, Melon, Avocat
Légumes : Carotte, Tomate, Courgette, Poireau, Aubergine, Brocoli, Chou-fleur, Oignon, Radis, Concombre, Salade, Betterave, Maïs, Poivron, Artichaut, Petits pois
Boissons : Café, Thé, Coca, Bière, Champagne, Limonade, Jus d'orange, Chocolat chaud, Vin rouge, Smoothie, Cidre, Sirop, Eau gazeuse, Whisky, Mojito, Lait
Petit-déjeuner : Croissant, Tartine, Confiture, Céréales, Café, Beurre, Miel, Yaourt, Œuf, Bacon, Jus d'orange, Pain au chocolat, Brioche, Lait, Compote, Pâte à tartiner
Dans la cuisine : Casserole, Poêle, Fourchette, Couteau, Louche, Passoire, Mixeur, Grille-pain, Micro-ondes, Planche, Tablier, Rouleau, Cafetière, Fouet, Évier, Tire-bouchon
Salle de bains : Savon, Douche, Baignoire, Dentifrice, Serviette, Rasoir, Peigne, Parfum, Miroir, Shampoing, Coton-tige, Balance, Toilettes, Sèche-cheveux, Lavabo, Maquillage
Villes du monde : Paris, Londres, New York, Tokyo, Rome, Venise, Moscou, Le Caire, Rio, Barcelone, Berlin, Sydney, Dubaï, Pékin, Las Vegas, Amsterdam
Monuments : Tour Eiffel, Colisée, Big Ben, Taj Mahal, Statue de la Liberté, Pyramides, Grande Muraille, Tour de Pise, Machu Picchu, Arc de triomphe, Notre-Dame, Stonehenge, Mont Saint-Michel, Sagrada Família, Acropole, Pont du Gard
Jeux : Monopoly, Cluedo, Uno, Scrabble, Échecs, Poker, Dames, Jenga, Puzzle, Cache-cache, Marelle, Loto, Billes, Mikado, Dominos, Memory
Jeux vidéo : Mario, Tetris, Pac-Man, Minecraft, Fortnite, Les Sims, Zelda, Sonic, FIFA, GTA, Pokémon, Candy Crush, Street Fighter, Mario Kart, Snake, Call of Duty
Contes : Cendrillon, Blanche-Neige, Le Petit Chaperon rouge, Pinocchio, Aladdin, Raiponce, Le Petit Poucet, Les Trois Petits Cochons, Hansel et Gretel, La Petite Sirène, Peter Pan, Alice, Le Chat botté, La Belle et la Bête, Barbe bleue, Le Vilain Petit Canard
À la ferme : Vache, Cochon, Poule, Tracteur, Grange, Cheval, Foin, Mouton, Chèvre, Coq, Épouvantail, Fermier, Œufs, Puits, Âne, Blé
À la plage : Sable, Parasol, Serviette, Coquillage, Vague, Mouette, Crème solaire, Château de sable, Bouée, Glace, Méduse, Palmier, Lunettes, Maillot, Crabe, Pelle
À la montagne : Ski, Luge, Chalet, Raclette, Télésiège, Bonhomme de neige, Avalanche, Marmotte, Sapin, Randonnée, Moufles, Igloo, Refuge, Vin chaud, Snowboard, Glacier
À l'hôpital : Piqûre, Ambulance, Chirurgien, Plâtre, Infirmière, Pansement, Radio, Brancard, Thermomètre, Urgences, Béquilles, Perfusion, Blouse, Lit, Opération, Médicament
Dans un sac : Clés, Portefeuille, Téléphone, Mouchoirs, Chewing-gum, Rouge à lèvres, Stylo, Lunettes, Parapluie, Chargeur, Écouteurs, Carte bancaire, Livre, Goûter, Ticket, Agenda
Outils : Marteau, Tournevis, Scie, Perceuse, Clou, Échelle, Pinceau, Pelle, Râteau, Arrosoir, Tondeuse, Brouette, Hache, Mètre, Colle, Pince
L'espace : Soleil, Lune, Mars, Saturne, Fusée, Astronaute, Étoile filante, Trou noir, Satellite, Alien, Galaxie, Télescope, Comète, Terre, Soucoupe volante, Station spatiale
Moyen Âge : Chevalier, Château, Roi, Princesse, Épée, Dragon, Armure, Donjon, Pont-levis, Bouffon, Catapulte, Tournoi, Sorcière, Couronne, Bouclier, Trésor
Mariage : Robe blanche, Alliance, Bouquet, Gâteau, Témoin, Maire, Discours, Voile, Champagne, DJ, Invités, Dragées, Photographe, Belle-mère, Demande en mariage, Lune de miel
Émotions : Colère, Joie, Peur, Tristesse, Jalousie, Honte, Surprise, Amour, Ennui, Fierté, Dégoût, Stress, Nostalgie, Timidité, Espoir, Culpabilité
Sur la route : Feu rouge, Péage, Rond-point, Radar, Bouchon, Passage piéton, Autoroute, Station-service, Panneau, Parking, Tunnel, Volant, Klaxon, Ceinture, Coffre, Pont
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
Fruit : Banana, Strawberry, Pineapple, Lemon, Watermelon, Cherry, Kiwi, Grape, Orange, Pear, Mango, Coconut, Raspberry, Peach, Melon, Avocado
Vegetables : Carrot, Tomato, Courgette, Leek, Aubergine, Broccoli, Cauliflower, Onion, Radish, Cucumber, Lettuce, Beetroot, Sweetcorn, Pepper, Artichoke, Peas
Drinks : Coffee, Tea, Cola, Beer, Champagne, Lemonade, Orange juice, Hot chocolate, Red wine, Smoothie, Cider, Milkshake, Sparkling water, Whisky, Mojito, Milk
Breakfast : Croissant, Toast, Jam, Cereal, Coffee, Butter, Honey, Yoghurt, Egg, Bacon, Orange juice, Porridge, Sausage, Milk, Pancake, Baked beans
In the kitchen : Saucepan, Frying pan, Fork, Knife, Ladle, Colander, Blender, Toaster, Microwave, Chopping board, Apron, Rolling pin, Kettle, Whisk, Sink, Corkscrew
Bathroom : Soap, Shower, Bath, Toothpaste, Towel, Razor, Comb, Perfume, Mirror, Shampoo, Cotton bud, Scales, Toilet, Hairdryer, Sponge, Make-up
World cities : Paris, London, New York, Tokyo, Rome, Venice, Moscow, Cairo, Rio, Barcelona, Berlin, Sydney, Dubai, Beijing, Las Vegas, Amsterdam
Landmarks : Eiffel Tower, Colosseum, Big Ben, Taj Mahal, Statue of Liberty, Pyramids, Great Wall, Tower of Pisa, Machu Picchu, Golden Gate, Notre-Dame, Stonehenge, Tower Bridge, Sagrada Família, Acropolis, Mount Rushmore
Games : Monopoly, Cluedo, Uno, Scrabble, Chess, Poker, Draughts, Jenga, Jigsaw, Hide and seek, Hopscotch, Bingo, Marbles, Charades, Dominoes, Twister
Video games : Mario, Tetris, Pac-Man, Minecraft, Fortnite, The Sims, Zelda, Sonic, FIFA, GTA, Pokémon, Candy Crush, Street Fighter, Mario Kart, Snake, Call of Duty
Fairy tales : Cinderella, Snow White, Little Red Riding Hood, Pinocchio, Aladdin, Rapunzel, Goldilocks, The Three Little Pigs, Hansel and Gretel, The Little Mermaid, Peter Pan, Alice, Puss in Boots, Beauty and the Beast, Sleeping Beauty, The Ugly Duckling
On the farm : Cow, Pig, Hen, Tractor, Barn, Horse, Hay, Sheep, Goat, Cockerel, Scarecrow, Farmer, Eggs, Well, Donkey, Wheat
At the beach : Sand, Parasol, Towel, Seashell, Wave, Seagull, Sun cream, Sandcastle, Rubber ring, Ice cream, Jellyfish, Palm tree, Sunglasses, Swimsuit, Crab, Spade
In the mountains : Skiing, Sledge, Chalet, Chairlift, Snowman, Avalanche, Marmot, Fir tree, Hiking, Mittens, Igloo, Snowboard, Glacier, Goat, Cable car, Eagle
At the hospital : Injection, Ambulance, Surgeon, Plaster cast, Nurse, Bandage, X-ray, Stretcher, Thermometer, Emergency, Crutches, Drip, Scrubs, Bed, Operation, Medicine
In a bag : Keys, Wallet, Phone, Tissues, Chewing gum, Lipstick, Pen, Glasses, Umbrella, Charger, Earphones, Bank card, Book, Snack, Ticket, Diary
Tools : Hammer, Screwdriver, Saw, Drill, Nail, Ladder, Paintbrush, Shovel, Rake, Watering can, Lawnmower, Wheelbarrow, Axe, Tape measure, Glue, Pliers
Space : Sun, Moon, Mars, Saturn, Rocket, Astronaut, Shooting star, Black hole, Satellite, Alien, Galaxy, Telescope, Comet, Earth, Flying saucer, Space station
Middle Ages : Knight, Castle, King, Princess, Sword, Dragon, Armour, Dungeon, Drawbridge, Jester, Catapult, Joust, Witch, Crown, Shield, Treasure
Wedding : White dress, Ring, Bouquet, Cake, Best man, Vicar, Speech, Veil, Champagne, DJ, Guests, Confetti, Photographer, Bridesmaid, Proposal, Honeymoon
Emotions : Anger, Joy, Fear, Sadness, Jealousy, Shame, Surprise, Love, Boredom, Pride, Disgust, Stress, Nostalgia, Shyness, Hope, Guilt
On the road : Red light, Toll, Roundabout, Speed camera, Traffic jam, Zebra crossing, Motorway, Petrol station, Road sign, Car park, Tunnel, Steering wheel, Horn, Seat belt, Boot, Bridge
At school : Playground, Canteen, Schoolbag, Blackboard, Test, Rubber, Homework, Report card, Notebook, Pencil case, Spelling test, Detention, Chalk, Library, Holidays, Head teacher
Fears : Spider, Darkness, Heights, Clown, Snake, Dentist, Ghost, Thunder, Crowd, Flying, Needle, Loneliness, Shark, Exam, Lift, Nightmare
Hobbies : Reading, Gardening, Knitting, Video games, Cooking, Painting, Hiking, Fishing, Photography, Dancing, Camping, DIY, Chess, Singing, Yoga, Jigsaws
The body : Hand, Foot, Nose, Ear, Knee, Elbow, Mouth, Eye, Hair, Stomach, Back, Shoulder, Finger, Tooth, Heart, Brain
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
Frutas : Plátano, Fresa, Piña, Limón, Sandía, Cereza, Kiwi, Uva, Naranja, Pera, Mango, Coco, Frambuesa, Melocotón, Melón, Aguacate
Verduras : Zanahoria, Tomate, Calabacín, Puerro, Berenjena, Brócoli, Coliflor, Cebolla, Rábano, Pepino, Lechuga, Remolacha, Maíz, Pimiento, Alcachofa, Guisantes
Bebidas : Café, Té, Cola, Cerveza, Champán, Limonada, Zumo de naranja, Chocolate caliente, Vino tinto, Batido, Sidra, Horchata, Agua con gas, Whisky, Mojito, Leche
Desayuno : Cruasán, Tostada, Mermelada, Cereales, Café, Mantequilla, Miel, Yogur, Huevo, Beicon, Zumo de naranja, Churros, Magdalena, Leche, Galletas, Crema de cacao
En la cocina : Olla, Sartén, Tenedor, Cuchillo, Cucharón, Colador, Batidora, Tostadora, Microondas, Tabla, Delantal, Rodillo, Cafetera, Cuchara, Fregadero, Sacacorchos
En el baño : Jabón, Ducha, Bañera, Dentífrico, Toalla, Cuchilla, Peine, Perfume, Espejo, Champú, Bastoncillo, Báscula, Váter, Secador, Lavabo, Maquillaje
Ciudades del mundo : París, Londres, Nueva York, Tokio, Roma, Venecia, Moscú, El Cairo, Río, Barcelona, Berlín, Sídney, Dubái, Pekín, Las Vegas, Ámsterdam
Monumentos : Torre Eiffel, Coliseo, Big Ben, Taj Mahal, Estatua de la Libertad, Pirámides, Gran Muralla, Torre de Pisa, Machu Picchu, Alhambra, Notre-Dame, Stonehenge, Acueducto de Segovia, Sagrada Familia, Acrópolis, Puerta de Alcalá
Juegos : Monopoly, Cluedo, Uno, Scrabble, Ajedrez, Póker, Damas, Jenga, Puzle, Escondite, Rayuela, Bingo, Canicas, Parchís, Dominó, La oca
Videojuegos : Mario, Tetris, Pac-Man, Minecraft, Fortnite, Los Sims, Zelda, Sonic, FIFA, GTA, Pokémon, Candy Crush, Street Fighter, Mario Kart, Snake, Call of Duty
Cuentos : Cenicienta, Blancanieves, Caperucita Roja, Pinocho, Aladino, Rapunzel, Pulgarcito, Los tres cerditos, Hansel y Gretel, La sirenita, Peter Pan, Alicia, El gato con botas, La bella y la bestia, La bella durmiente, El patito feo
En la granja : Vaca, Cerdo, Gallina, Tractor, Granero, Caballo, Heno, Oveja, Cabra, Gallo, Establo, Granjero, Huevos, Pozo, Burro, Trigo
En la playa : Arena, Sombrilla, Toalla, Concha, Ola, Gaviota, Crema solar, Castillo de arena, Flotador, Helado, Medusa, Palmera, Gafas de sol, Bañador, Cangrejo, Pala
En la montaña : Esquí, Trineo, Cabaña, Telesilla, Muñeco de nieve, Avalancha, Marmota, Abeto, Senderismo, Manoplas, Iglú, Refugio, Snowboard, Glaciar, Águila, Teleférico
En el hospital : Inyección, Ambulancia, Cirujano, Escayola, Enfermera, Venda, Radiografía, Camilla, Termómetro, Urgencias, Muletas, Suero, Bata, Cama, Operación, Medicina
En el bolso : Llaves, Cartera, Teléfono, Pañuelos, Chicle, Pintalabios, Bolígrafo, Gafas, Paraguas, Cargador, Auriculares, Tarjeta, Libro, Merienda, Billete, Agenda
Herramientas : Martillo, Tenazas, Sierra, Taladro, Clavo, Escalera, Pincel, Pala, Rastrillo, Regadera, Cortacésped, Carretilla, Hacha, Metro, Pegamento, Alicates
El espacio : Sol, Luna, Marte, Saturno, Cohete, Astronauta, Estrella fugaz, Agujero negro, Satélite, Alien, Galaxia, Telescopio, Cometa, Tierra, Platillo volante, Estación espacial
Edad Media : Caballero, Castillo, Rey, Princesa, Espada, Dragón, Armadura, Mazmorra, Puente levadizo, Bufón, Catapulta, Torneo, Bruja, Corona, Escudo, Tesoro
Boda : Vestido blanco, Anillo, Ramo, Tarta, Padrino, Cura, Discurso, Velo, Champán, DJ, Invitados, Arroz, Fotógrafo, Suegra, Pedida de mano, Luna de miel
Emociones : Ira, Alegría, Miedo, Tristeza, Celos, Vergüenza, Sorpresa, Amor, Aburrimiento, Orgullo, Asco, Estrés, Nostalgia, Timidez, Esperanza, Culpa
En la carretera : Semáforo, Peaje, Rotonda, Radar, Atasco, Paso de cebra, Autopista, Gasolinera, Señal, Parking, Túnel, Volante, Claxon, Cinturón, Maletero, Puente
En el colegio : Recreo, Comedor, Mochila, Pizarra, Examen, Goma, Deberes, Notas, Cuaderno, Estuche, Dictado, Castigo, Tiza, Biblioteca, Vacaciones, Director
Miedos : Araña, Oscuridad, Alturas, Payaso, Serpiente, Dentista, Fantasma, Tormenta, Multitud, Avión, Aguja, Soledad, Tiburón, Examen, Ascensor, Pesadilla
Aficiones : Lectura, Jardinería, Punto, Videojuegos, Cocina, Pintura, Senderismo, Pesca, Fotografía, Baile, Acampada, Bricolaje, Ajedrez, Canto, Yoga, Puzles
El cuerpo : Mano, Pie, Nariz, Oreja, Rodilla, Codo, Boca, Ojo, Pelo, Barriga, Espalda, Hombro, Dedo, Diente, Corazón, Cerebro
`),
};
