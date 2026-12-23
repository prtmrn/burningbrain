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
`;

export type Scale = readonly [string, string];

const rows = ROWS.trim().split('\n').map((r) => r.split('|').map((s) => s.split('/') as unknown as Scale));
export const SCALES: Record<Lang, readonly Scale[]> = { fr: rows.map((r) => r[0]!), en: rows.map((r) => r[1]!), es: rows.map((r) => r[2]!) };
