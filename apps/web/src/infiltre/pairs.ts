// ─────────────────────────────────────────────────────────────
// infiltre/pairs.ts — paires de mots de L'Infiltré, par langue.
// Une bonne paire : deux choses que tout le monde connaît, assez proches
// pour partager beaucoup d'indices, assez différentes pour se trahir.
// Le premier mot de chaque paire est unique (il sert à ne pas la retirer).
// ─────────────────────────────────────────────────────────────
import type { Lang } from '../i18n';
import type { Pair } from './game';

export const PAIRS: Record<Lang, readonly Pair[]> = {
  fr: [
    // À table
    ['Croissant', 'Pain au chocolat'], ['Raclette', 'Fondue'], ['Crêpe', 'Gaufre'], ['Ketchup', 'Mayonnaise'],
    ['Thé', 'Café'], ['Vin rouge', 'Champagne'], ['Pizza', 'Quiche'], ['Sushi', 'Tartare'], ['Burger', 'Kebab'],
    ['Nutella', 'Confiture'], ['Camembert', 'Roquefort'], ['Citron', 'Pamplemousse'], ['Fraise', 'Framboise'],
    ['Carotte', 'Radis'], ['Oignon', 'Ail'], ['Riz', 'Pâtes'], ['Frites', 'Chips'], ['Glace', 'Sorbet'],
    ['Miel', 'Sirop d\'érable'], ['Pastèque', 'Melon'], ['Bière', 'Cidre'], ['Biscuit', 'Gâteau'],
    ['Pop-corn', 'Barbe à papa'], ['Petit-déjeuner', 'Goûter'], ['Restaurant', 'Cantine'], ['Barbecue', 'Pique-nique'],
    // Animaux
    ['Chien', 'Loup'], ['Chat', 'Lapin'], ['Abeille', 'Guêpe'], ['Crocodile', 'Requin'], ['Pingouin', 'Mouette'],
    ['Cheval', 'Âne'], ['Papillon', 'Libellule'], ['Escargot', 'Tortue'], ['Dauphin', 'Baleine'], ['Lion', 'Tigre'],
    ['Araignée', 'Scorpion'], ['Moustique', 'Mouche'], ['Hibou', 'Chauve-souris'], ['Poule', 'Canard'],
    ['Singe', 'Koala'], ['Serpent', 'Ver de terre'], ['Hérisson', 'Porc-épic'], ['Girafe', 'Autruche'],
    ['Cochon', 'Sanglier'], ['Perroquet', 'Paon'], ['Souris', 'Hamster'], ['Dragon', 'Dinosaure'],
    // Maison et objets
    ['Canapé', 'Lit'], ['Douche', 'Piscine'], ['Couteau', 'Ciseaux'], ['Fourchette', 'Peigne'], ['Miroir', 'Fenêtre'],
    ['Bougie', 'Lampe torche'], ['Oreiller', 'Couette'], ['Frigo', 'Congélateur'], ['Four', 'Cheminée'],
    ['Balai', 'Aspirateur'], ['Parapluie', 'Parasol'], ['Montre', 'Réveil'], ['Lunettes', 'Jumelles'],
    ['Valise', 'Sac à dos'], ['Clé', 'Mot de passe'], ['Stylo', 'Crayon'], ['Livre', 'Magazine'], ['Marteau', 'Hache'],
    ['Télécommande', 'Manette'], ['Brosse à dents', 'Brosse à cheveux'], ['Savon', 'Dentifrice'], ['Ascenseur', 'Escalator'],
    ['Échelle', 'Escalier'], ['Placard', 'Tiroir'], ['Cadeau', 'Colis'], ['Briquet', 'Allumette'],
    ['Ballon de baudruche', 'Bulle de savon'], ['Puzzle', 'Lego'], ['Masque', 'Perruque'], ['Plaid', 'Écharpe'],
    // Vêtements
    ['Chaussettes', 'Gants'], ['Chapeau', 'Casque'], ['Jupe', 'Short'], ['Cravate', 'Collier'], ['Pyjama', 'Peignoir'],
    ['Tongs', 'Pantoufles'], ['Maillot de bain', 'Sous-vêtements'], ['Bague', 'Boucle d\'oreille'], ['Tatouage', 'Piercing'],
    // Lieux et voyages
    ['Plage', 'Désert'], ['Hôtel', 'Camping'], ['Aéroport', 'Gare'], ['Hôpital', 'Pharmacie'], ['Prison', 'Caserne'],
    ['Musée', 'Galerie d\'art'], ['Cinéma', 'Théâtre'], ['Boîte de nuit', 'Concert'], ['Église', 'Château'],
    ['Zoo', 'Aquarium'], ['Bibliothèque', 'Librairie'], ['Supermarché', 'Marché'], ['Paris', 'Londres'],
    ['Tour Eiffel', 'Statue de la Liberté'], ['Île déserte', 'Oasis'], ['Montagne', 'Volcan'], ['Forêt', 'Jungle'],
    ['Lac', 'Rivière'], ['Ferme', 'Jardin'], ['Pôle Nord', 'Station de ski'], ['Coiffeur', 'Esthéticienne'], ['École', 'Colonie de vacances'],
    // Transports
    ['Vélo', 'Trottinette'], ['Avion', 'Hélicoptère'], ['Métro', 'Bus'], ['Bateau', 'Sous-marin'], ['Moto', 'Quad'],
    ['Ambulance', 'Camion de pompiers'], ['Fusée', 'Montgolfière'], ['Taxi', 'Limousine'], ['Tracteur', 'Tank'],
    // Métiers et personnages
    ['Policier', 'Vigile'], ['Médecin', 'Vétérinaire'], ['Professeur', 'Entraîneur'], ['Magicien', 'Clown'],
    ['Pirate', 'Voleur'], ['Roi', 'Président'], ['Vampire', 'Zombie'], ['Sorcière', 'Fée'], ['Fantôme', 'Ange'],
    ['Père Noël', 'Petite Souris'], ['Sirène', 'Licorne'], ['Batman', 'Zorro'], ['Astronaute', 'Plongeur'],
    ['Boulanger', 'Pâtissier'], ['Serveur', 'Barman'], ['Juge', 'Arbitre'], ['Espion', 'Détective'], ['Robot', 'Extraterrestre'],
    ['Princesse', 'Mariée'], ['Ninja', 'Samouraï'], ['Voisin', 'Colocataire'], ['Belle-mère', 'Grand-mère'],
    // Sports et loisirs
    ['Football', 'Rugby'], ['Tennis', 'Ping-pong'], ['Ski', 'Patinage'], ['Boxe', 'Escrime'], ['Pétanque', 'Bowling'],
    ['Surf', 'Skateboard'], ['Yoga', 'Méditation'], ['Échecs', 'Dames'], ['Poker', 'Loto'], ['Guitare', 'Violon'],
    ['Karaoké', 'Chorale'], ['Tir à l\'arc', 'Fléchettes'], ['Parachute', 'Saut à l\'élastique'], ['Pêche', 'Chasse'],
    ['Danse', 'Gymnastique'], ['Marathon', 'Randonnée'], ['Manège', 'Balançoire'],
    // Fêtes et moments
    ['Mariage', 'Enterrement'], ['Anniversaire', 'Nouvel An'], ['Noël', 'Pâques'], ['Halloween', 'Carnaval'],
    ['Premier baiser', 'Premier rendez-vous'], ['Vacances', 'Week-end'], ['Examen', 'Entretien d\'embauche'],
    ['Déménagement', 'Grand ménage'], ['Coup de foudre', 'Amour de vacances'], ['Rêve', 'Souvenir'], ['Secret', 'Mensonge'],
    // Nature et corps
    ['Pluie', 'Neige'], ['Orage', 'Feu d\'artifice'], ['Soleil', 'Lune'], ['Arc-en-ciel', 'Aurore boréale'],
    ['Étoile', 'Planète'], ['Rose', 'Tulipe'], ['Cactus', 'Sapin'], ['Barbe', 'Moustache'], ['Hoquet', 'Éternuement'],
    ['Rhume', 'Allergie'], ['Larme', 'Goutte de pluie'],
    // Écrans
    ['Instagram', 'TikTok'], ['Netflix', 'YouTube'], ['SMS', 'Mail'], ['Selfie', 'Photo d\'identité'], ['Wifi', 'Bluetooth'],
    ['Dessin animé', 'Bande dessinée'], ['Harry Potter', 'Le Seigneur des anneaux'], ['Star Wars', 'Star Trek'],
    ['Mario', 'Sonic'], ['Pikachu', 'Totoro'], ['Titanic', 'Pirates des Caraïbes'], ['Télé-réalité', 'Jeu télévisé'],
  ],
  en: [
    ['Tea', 'Coffee'], ['Pancake', 'Waffle'], ['Ketchup', 'Mayonnaise'], ['Pizza', 'Pie'], ['Burger', 'Hot dog'],
    ['Lemon', 'Grapefruit'], ['Strawberry', 'Raspberry'], ['Rice', 'Pasta'], ['Ice cream', 'Milkshake'], ['Honey', 'Maple syrup'],
    ['Beer', 'Cider'], ['Popcorn', 'Candy floss'], ['Barbecue', 'Picnic'], ['Dog', 'Wolf'], ['Cat', 'Rabbit'],
    ['Bee', 'Wasp'], ['Crocodile', 'Shark'], ['Penguin', 'Seagull'], ['Horse', 'Donkey'], ['Snail', 'Tortoise'],
    ['Dolphin', 'Whale'], ['Lion', 'Tiger'], ['Spider', 'Scorpion'], ['Owl', 'Bat'], ['Dragon', 'Dinosaur'],
    ['Sofa', 'Bed'], ['Shower', 'Swimming pool'], ['Knife', 'Scissors'], ['Mirror', 'Window'], ['Candle', 'Torch'],
    ['Pillow', 'Teddy bear'], ['Umbrella', 'Parasol'], ['Watch', 'Alarm clock'], ['Suitcase', 'Backpack'], ['Key', 'Password'],
    ['Lift', 'Escalator'], ['Present', 'Parcel'], ['Socks', 'Gloves'], ['Hat', 'Helmet'], ['Pyjamas', 'Dressing gown'],
    ['Tattoo', 'Piercing'], ['Beach', 'Desert'], ['Hotel', 'Campsite'], ['Airport', 'Train station'], ['Hospital', 'Pharmacy'],
    ['Cinema', 'Theatre'], ['Zoo', 'Aquarium'], ['Mountain', 'Volcano'], ['Forest', 'Jungle'], ['Hairdresser', 'Dentist'],
    ['Bicycle', 'Scooter'], ['Plane', 'Helicopter'], ['Boat', 'Submarine'], ['Police officer', 'Security guard'], ['Magician', 'Clown'],
    ['Pirate', 'Thief'], ['King', 'President'], ['Vampire', 'Zombie'], ['Witch', 'Fairy'], ['Ghost', 'Angel'],
    ['Santa Claus', 'Tooth fairy'], ['Mermaid', 'Unicorn'], ['Batman', 'Zorro'], ['Astronaut', 'Diver'], ['Judge', 'Referee'],
    ['Spy', 'Detective'], ['Football', 'Rugby'], ['Tennis', 'Table tennis'], ['Skiing', 'Ice skating'], ['Chess', 'Draughts'],
    ['Guitar', 'Violin'], ['Karaoke', 'Choir'], ['Wedding', 'Funeral'], ['Birthday', 'New Year\'s Eve'], ['Christmas', 'Easter'],
    ['Exam', 'Job interview'], ['Secret', 'Lie'], ['Rain', 'Snow'], ['Thunderstorm', 'Fireworks'], ['Sun', 'Moon'],
    ['Beard', 'Moustache'], ['Instagram', 'TikTok'], ['Netflix', 'YouTube'], ['Text message', 'Email'], ['Selfie', 'Passport photo'],
  ],
  es: [
    ['Té', 'Café'], ['Churro', 'Buñuelo'], ['Kétchup', 'Mayonesa'], ['Pizza', 'Empanada'], ['Hamburguesa', 'Perrito caliente'],
    ['Limón', 'Pomelo'], ['Fresa', 'Frambuesa'], ['Arroz', 'Pasta'], ['Helado', 'Batido'], ['Miel', 'Mermelada'],
    ['Cerveza', 'Sidra'], ['Palomitas', 'Algodón de azúcar'], ['Barbacoa', 'Pícnic'], ['Perro', 'Lobo'], ['Gato', 'Conejo'],
    ['Abeja', 'Avispa'], ['Cocodrilo', 'Tiburón'], ['Pingüino', 'Gaviota'], ['Caballo', 'Burro'], ['Caracol', 'Tortuga'],
    ['Delfín', 'Ballena'], ['León', 'Tigre'], ['Araña', 'Escorpión'], ['Búho', 'Murciélago'], ['Dragón', 'Dinosaurio'],
    ['Sofá', 'Cama'], ['Ducha', 'Piscina'], ['Cuchillo', 'Tijeras'], ['Espejo', 'Ventana'], ['Vela', 'Linterna'],
    ['Almohada', 'Peluche'], ['Paraguas', 'Sombrilla'], ['Reloj', 'Despertador'], ['Maleta', 'Mochila'], ['Llave', 'Contraseña'],
    ['Ascensor', 'Escalera mecánica'], ['Regalo', 'Paquete'], ['Calcetines', 'Guantes'], ['Sombrero', 'Casco'], ['Pijama', 'Albornoz'],
    ['Tatuaje', 'Piercing'], ['Playa', 'Desierto'], ['Hotel', 'Camping'], ['Aeropuerto', 'Estación de tren'], ['Hospital', 'Farmacia'],
    ['Cine', 'Teatro'], ['Zoo', 'Acuario'], ['Montaña', 'Volcán'], ['Bosque', 'Selva'], ['Peluquero', 'Dentista'],
    ['Bicicleta', 'Patinete'], ['Avión', 'Helicóptero'], ['Barco', 'Submarino'], ['Policía', 'Vigilante'], ['Mago', 'Payaso'],
    ['Pirata', 'Ladrón'], ['Rey', 'Presidente'], ['Vampiro', 'Zombi'], ['Bruja', 'Hada'], ['Fantasma', 'Ángel'],
    ['Reyes Magos', 'Ratoncito Pérez'], ['Sirena', 'Unicornio'], ['Batman', 'El Zorro'], ['Astronauta', 'Buzo'], ['Juez', 'Árbitro'],
    ['Espía', 'Detective'], ['Fútbol', 'Rugby'], ['Tenis', 'Ping-pong'], ['Esquí', 'Patinaje'], ['Ajedrez', 'Damas'],
    ['Guitarra', 'Violín'], ['Karaoke', 'Coro'], ['Boda', 'Funeral'], ['Cumpleaños', 'Nochevieja'], ['Navidad', 'Semana Santa'],
    ['Examen', 'Entrevista de trabajo'], ['Secreto', 'Mentira'], ['Lluvia', 'Nieve'], ['Tormenta', 'Fuegos artificiales'], ['Sol', 'Luna'],
    ['Barba', 'Bigote'], ['Instagram', 'TikTok'], ['Netflix', 'YouTube'], ['Mensaje', 'Correo electrónico'], ['Selfi', 'Foto de carné'],
  ],
};
