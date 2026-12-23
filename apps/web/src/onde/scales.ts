// onde/scales.ts — échelles de Même longueur d'onde : gauche / droite, par langue.
import type { Lang } from '../i18n';

const ROWS = `
Froid/Chaud|Cold/Hot|Frío/Caliente
Mauvais/Bon|Bad/Good|Malo/Bueno
Laid/Beau|Ugly/Beautiful|Feo/Bonito
Bon marché/Hors de prix|Cheap/Expensive|Barato/Carísimo
Inutile/Indispensable|Useless/Essential|Inútil/Imprescindible
Sans danger/Très dangereux|Safe/Very dangerous|Seguro/Muy peligroso
Facile à faire/Difficile à faire|Easy to do/Hard to do|Fácil de hacer/Difícil de hacer
Petit/Immense|Small/Huge|Pequeño/Enorme
Lent/Rapide|Slow/Fast|Lento/Rápido
Doux/Rugueux|Smooth/Rough|Suave/Áspero
Silencieux/Bruyant|Quiet/Loud|Silencioso/Ruidoso
Triste/Joyeux|Sad/Happy|Triste/Alegre
Ringard/Stylé|Uncool/Cool|Cutre/Con estilo
Mauvais pour la santé/Bon pour la santé|Unhealthy/Healthy|Malo para la salud/Bueno para la salud
Mauvaise odeur/Bonne odeur|Smells bad/Smells good|Huele mal/Huele bien
Rare/Courant|Rare/Common|Raro/Común
Léger/Lourd|Light/Heavy|Ligero/Pesado
Ancien/Moderne|Old/Modern|Antiguo/Moderno
Pour les enfants/Pour les adultes|For children/For adults|Para niños/Para adultos
Ennuyeux/Passionnant|Boring/Exciting|Aburrido/Apasionante
Sous-estimé/Surestimé|Underrated/Overrated|Infravalorado/Sobrevalorado
Mou/Dur|Soft/Hard|Blando/Duro
Sec/Mouillé|Dry/Wet|Seco/Mojado
Fragile/Solide|Fragile/Sturdy|Frágil/Resistente
Méchant/Gentil|Mean/Kind|Malvado/Amable
Bête/Intelligent|Stupid/Clever|Tonto/Inteligente
Peu connu/Célèbre|Unknown/Famous|Desconocido/Famoso
Interdit/Autorisé|Forbidden/Allowed|Prohibido/Permitido
Plaisir coupable/Fierté assumée|Guilty pleasure/Proud of it|Placer culpable/Orgullo total
Pas drôle/Très drôle|Not funny/Hilarious|Sin gracia/Divertidísimo
Se mange froid/Se mange brûlant|Eaten cold/Eaten hot|Se come frío/Se come ardiendo
Sucré/Salé|Sweet/Savoury|Dulce/Salado
Simple/Compliqué|Simple/Complicated|Simple/Complicado
À faire seul/À faire en groupe|Done alone/Done in a group|Para hacer solo/Para hacer en grupo
Naturel/Artificiel|Natural/Artificial|Natural/Artificial
Reposant/Épuisant|Relaxing/Exhausting|Relajante/Agotador
Propre/Sale|Clean/Dirty|Limpio/Sucio
Mauvais cadeau/Super cadeau|Bad present/Great present|Mal regalo/Gran regalo
Mauvais film/Chef-d'œuvre|Bad film/Masterpiece|Mala película/Obra maestra
Animal mignon/Animal effrayant|Cute animal/Scary animal|Animal adorable/Animal aterrador
Métier tranquille/Métier stressant|Easy job/Stressful job|Trabajo tranquilo/Trabajo estresante
Sport facile/Sport épuisant|Easy sport/Exhausting sport|Deporte fácil/Deporte agotador
Bonne habitude/Mauvaise habitude|Good habit/Bad habit|Buena costumbre/Mala costumbre
Pas romantique/Très romantique|Unromantic/Very romantic|Nada romántico/Muy romántico
Vieillit mal/Vieillit bien|Ages badly/Ages well|Envejece mal/Envejece bien
Se dit à voix basse/Se crie|Whispered/Shouted|Se susurra/Se grita
Destination ratée/Vacances de rêve|Awful trip/Dream holiday|Viaje horrible/Vacaciones de ensueño
On s'en passe/On en est accro|Easy to skip/Addictive|Prescindible/Adictivo
Tenue décontractée/Tenue de soirée|Casual/Formal|Informal/De gala
Petit problème/Catastrophe|Small problem/Disaster|Pequeño problema/Catástrofe
Pouvoir inutile/Super-pouvoir|Useless power/Superpower|Poder inútil/Superpoder
Se fait vite/Prend une vie|Quick/Takes a lifetime|Se hace rápido/Lleva toda la vida
Court/Long|Short/Long|Corto/Largo
Vide/Plein|Empty/Full|Vacío/Lleno
Sombre/Lumineux|Dark/Bright|Oscuro/Luminoso
Jeune/Vieux|Young/Old|Joven/Viejo
Pauvre/Riche|Poor/Rich|Pobre/Rico
Timide/Extraverti|Shy/Outgoing|Tímido/Extrovertido
Paresseux/Travailleur|Lazy/Hard-working|Perezoso/Trabajador
Lâche/Courageux|Cowardly/Brave|Cobarde/Valiente
Calme/Colérique|Calm/Hot-tempered|Tranquilo/Colérico
Avare/Généreux|Stingy/Generous|Tacaño/Generoso
Menteur/Honnête|Liar/Honest|Mentiroso/Honesto
Maladroit/Habile|Clumsy/Skilful|Torpe/Hábil
Désordonné/Maniaque du rangement|Messy/Tidy freak|Desordenado/Maniático del orden
Discret/Voyant|Discreet/Flashy|Discreto/Llamativo
Banal/Extraordinaire|Ordinary/Extraordinary|Corriente/Extraordinario
Prévisible/Surprenant|Predictable/Surprising|Previsible/Sorprendente
Réaliste/Impossible|Realistic/Impossible|Realista/Imposible
Temporaire/Éternel|Temporary/Eternal|Temporal/Eterno
Local/Mondial|Local/Worldwide|Local/Mundial
Sérieux/Ridicule|Serious/Ridiculous|Serio/Ridículo
Kitsch/Élégant|Tacky/Elegant|Hortera/Elegante
Amer/Sucré|Bitter/Sweet|Amargo/Dulce
Fade/Très épicé|Bland/Very spicy|Soso/Muy picante
Léger à manger/Très lourd à digérer|Light meal/Heavy meal|Ligero de comer/Muy pesado de digerir
Snack/Vrai repas|Snack/Proper meal|Tentempié/Comida de verdad
Se mange proprement/On s'en met partout|Neat to eat/Messy to eat|Se come limpio/Te pones perdido
Plat raté/Plat de grand chef|Failed dish/Top chef dish|Plato fallido/Plato de gran chef
Mauvais avec du fromage/Bon avec du fromage|Bad with cheese/Good with cheese|Malo con queso/Bueno con queso
Pour l'été/Pour l'hiver|For summer/For winter|Para el verano/Para el invierno
Du matin/Du soir|Morning thing/Evening thing|De mañana/De noche
Vie à la campagne/Vie en ville|Country life/City life|Vida de campo/Vida de ciudad
Dedans/Dehors|Indoors/Outdoors|Dentro/Fuera
Sur terre/Dans l'eau|On land/In water|En tierra/En el agua
Tient dans la poche/Tient dans un camion|Fits in a pocket/Fits in a lorry|Cabe en el bolsillo/Cabe en un camión
Jetable/Se garde toute la vie|Disposable/Kept for life|De usar y tirar/Para toda la vida
Doux au toucher/Fait mal au toucher|Nice to touch/Hurts to touch|Suave al tacto/Duele al tocarlo
Ne sent rien/Sent très fort|No smell/Very strong smell|No huele a nada/Huele muy fuerte
Animal lent/Animal rapide|Slow animal/Fast animal|Animal lento/Animal rápido
Mauvais animal de compagnie/Bon animal de compagnie|Bad pet/Good pet|Mala mascota/Buena mascota
Survit dans la jungle/Meurt en une heure|Survives in the jungle/Dies within an hour|Sobrevive en la selva/Muere en una hora
Métier mal payé/Métier bien payé|Badly paid job/Well-paid job|Trabajo mal pagado/Trabajo bien pagado
Métier banal/Métier de rêve|Ordinary job/Dream job|Trabajo corriente/Trabajo soñado
Métier sans diplôme/Métier à longues études|No degree needed/Years of study|Trabajo sin título/Trabajo con muchos estudios
Petit talent/Grand talent|Small talent/Great talent|Poco talento/Gran talento
Sport calme/Sport extrême|Calm sport/Extreme sport|Deporte tranquilo/Deporte extremo
Ennuyeux à la télé/Passionnant à la télé|Boring on TV/Exciting on TV|Aburrido en la tele/Emocionante en la tele
Film pour enfants/Film d'horreur|Children's film/Horror film|Película infantil/Película de terror
Mauvais chanteur/Voix d'or|Bad singer/Golden voice|Mal cantante/Voz de oro
Musique pour dormir/Musique pour danser|Music to sleep to/Music to dance to|Música para dormir/Música para bailar
Gentil dans l'histoire/Méchant dans l'histoire|Good guy/Bad guy|El bueno de la historia/El malo de la historia
Perdrait un combat/Gagnerait un combat|Would lose a fight/Would win a fight|Perdería una pelea/Ganaría una pelea
Mauvais colocataire/Colocataire idéal|Bad flatmate/Ideal flatmate|Mal compañero de piso/Compañero de piso ideal
Mauvais premier rendez-vous/Premier rendez-vous parfait|Bad first date/Perfect first date|Mala primera cita/Primera cita perfecta
Tue l'amour/Fait tomber amoureux|Turn-off/Makes you fall in love|Mata el amor/Enamora
Petit mensonge/Trahison|White lie/Betrayal|Mentira piadosa/Traición
Mauvaise excuse/Excuse en béton|Bad excuse/Perfect excuse|Mala excusa/Excusa perfecta
Impoli/Très poli|Rude/Very polite|Maleducado/Muy educado
Se fait en public/Se fait en cachette|Done in public/Done in secret|Se hace en público/Se hace a escondidas
Se dit au patron/Ne se dit jamais au patron|Fine to tell the boss/Never tell the boss|Se le dice al jefe/Nunca se le dice al jefe
Petite peur/Terreur absolue|Slight fear/Sheer terror|Pequeño miedo/Terror absoluto
Agace un peu/Rend fou|A bit annoying/Drives you mad|Molesta un poco/Vuelve loco
Pas grave/Impardonnable|No big deal/Unforgivable|No pasa nada/Imperdonable
Perte de temps/Temps bien utilisé|Waste of time/Time well spent|Pérdida de tiempo/Tiempo bien aprovechado
S'apprend en une heure/S'apprend en dix ans|Learned in an hour/Learned in ten years|Se aprende en una hora/Se aprende en diez años
Tout le monde sait le faire/Presque personne ne sait le faire|Everyone can do it/Hardly anyone can|Todos saben hacerlo/Casi nadie sabe hacerlo
Invention inutile/Invention géniale|Useless invention/Brilliant invention|Invento inútil/Invento genial
Bientôt disparu/Sera là dans mille ans|Soon gone/Here in a thousand years|Pronto desaparecerá/Seguirá dentro de mil años
Mauvais pour la planète/Bon pour la planète|Bad for the planet/Good for the planet|Malo para el planeta/Bueno para el planeta
Porte malheur/Porte bonheur|Bad luck/Good luck|Trae mala suerte/Trae buena suerte
Mauvais nom de chien/Nom de chien parfait|Bad dog name/Perfect dog name|Mal nombre de perro/Nombre de perro perfecto
`;

export type Scale = readonly [string, string];

const rows = ROWS.trim().split('\n').map((r) => r.split('|').map((s) => s.split('/') as unknown as Scale));
export const SCALES: Record<Lang, readonly Scale[]> = { fr: rows.map((r) => r[0]!), en: rows.map((r) => r[1]!), es: rows.map((r) => r[2]!) };
