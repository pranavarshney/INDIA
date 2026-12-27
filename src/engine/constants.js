// ---------------------------------------------------------------------------
// MANDALA 1100 — Core Constants, Units, Buildings, Tech Tree & Historical Events
// ---------------------------------------------------------------------------

export const SEASONS = ['Spring', 'Monsoon', 'Autumn', 'Winter'];

export const TERRAIN_INFO = {
  Farmland:  { def: 0, supply: 24, moveCost: 1.0, devCost: 0.90, attr: 0.00, color: '#8cab5e', desc: 'Lush alluvial fields. Cheap development & high supply.' },
  Plains:    { def: 0, supply: 18, moveCost: 1.0, devCost: 1.00, attr: 0.00, color: '#b7b974', desc: 'Open grasslands ideal for cavalry charges.' },
  Coast:     { def: 0, supply: 20, moveCost: 1.0, devCost: 0.95, attr: 0.00, color: '#a8b878', desc: 'Rich littoral harbors boosting trade and sea levies.' },
  Hills:     { def: 2, supply: 12, moveCost: 1.4, devCost: 1.15, attr: 0.02, color: '#a8926a', desc: 'Strong defensive ridges (+2 defense, slower march).' },
  Forest:    { def: 1, supply: 13, moveCost: 1.3, devCost: 1.10, attr: 0.01, color: '#618253', desc: 'Timberland offering cover against arrows and cavalry.' },
  Jungle:    { def: 2, supply: 9,  moveCost: 1.6, devCost: 1.25, attr: 0.04, color: '#3f6948', desc: 'Dense tropical canopy. Harsh monsoon attrition.' },
  Marsh:     { def: 2, supply: 8,  moveCost: 1.7, devCost: 1.30, attr: 0.05, color: '#6b857a', desc: 'Tidal marshes and delta swamps. Deadly in monsoon.' },
  Desert:    { def: 1, supply: 7,  moveCost: 1.4, devCost: 1.35, attr: 0.06, color: '#d4b47c', desc: 'Arid sands of the Thar. Severe attrition for large armies.' },
  Mountains: { def: 3, supply: 6,  moveCost: 2.0, devCost: 1.50, attr: 0.07, color: '#8f8478', desc: 'Towering passes (+3 defense, extreme supply drain).' },
};

export const TRADE_GOODS = {
  Spices:    { price: 4.5, bonus: '+10% Trade', icon: '🌶' },
  Silk:      { price: 4.2, bonus: '+10% Tax', icon: '🧵' },
  Gems:      { price: 4.8, bonus: '+15% Prestige', icon: '💎' },
  Pearls:    { price: 4.4, bonus: '+12% Trade', icon: '🫧' },
  Gold:      { price: 5.5, bonus: '+3 Direct Gold', icon: '🪙' },
  Saffron:   { price: 4.6, bonus: '+12% Tax', icon: '✿' },
  Ivory:     { price: 3.8, bonus: '+8% Trade', icon: '🦴' },
  Elephants: { price: 4.0, bonus: 'Local Elephants', icon: '🐘' },
  Horses:    { price: 3.9, bonus: '+10% Cav Atk', icon: '🐎' },
  Indigo:    { price: 3.6, bonus: '+8% Prod', icon: '🫙' },
  Cotton:    { price: 3.2, bonus: '+8% Tax', icon: '🧶' },
  Iron:      { price: 3.4, bonus: '+8% Inf Atk', icon: '⚔' },
  Rice:      { price: 2.6, bonus: '+20% Supply', icon: '🌾' },
  Wheat:     { price: 2.5, bonus: '+15% Manpower', icon: '🌾' },
  Salt:      { price: 3.0, bonus: '+8% Tax', icon: '🧂' },
  Timber:    { price: 2.7, bonus: '-10% Build Cost', icon: '🪵' },
  Wool:      { price: 2.6, bonus: '+5% Supply', icon: '🐑' },
  Tea:       { price: 3.3, bonus: '+6% Prod', icon: '🍃' },
  Marble:    { price: 3.5, bonus: '+10% Prestige', icon: '🏛' },
  Copper:    { price: 3.2, bonus: '+5% Prod', icon: '🔶' },
  Opium:     { price: 3.7, bonus: '+10% Tax', icon: '🌺' },
  Lapis:     { price: 5.2, bonus: '+15% Prestige', icon: '🔷' },
  Carpets:   { price: 4.1, bonus: '+12% Trade', icon: '🧶' },
  Dates:     { price: 2.9, bonus: '+8% Supply', icon: '🌴' },
  Raisins:   { price: 3.1, bonus: '+8% Tax', icon: '🍇' },
  Fish:      { price: 2.6, bonus: '+10% Manpower', icon: '🐟' },
  Tin:       { price: 3.4, bonus: '+8% Prod', icon: '⛏' },
  Turquoise: { price: 4.5, bonus: '+12% Prestige', icon: '💠' },
  Paper:     { price: 3.6, bonus: '+10% Prod', icon: '📜' },
  Porcelain: { price: 5.0, bonus: '+15% Trade', icon: '🏺' },
  Jade:      { price: 4.9, bonus: '+15% Prestige', icon: '🟢' },
  Furs:      { price: 4.3, bonus: '+12% Trade', icon: '🦊' },
  Amber:     { price: 4.4, bonus: '+12% Prestige', icon: '🟠' },
  'Olive Oil': { price: 3.3, bonus: '+8% Supply', icon: '🫒' },
  Glass:     { price: 4.1, bonus: '+10% Trade', icon: '🔮' },
  Incense:   { price: 4.7, bonus: '+15% Prestige', icon: '🕯' },
  Coffee:    { price: 4.0, bonus: '+10% Trade', icon: '☕' },
  Orichalcum:{ price: 5.8, bonus: '+10% Inf Atk', icon: '🥉' },
};

export const EMPIRE_OVEREXT_THRESHOLD = 250;

// Global Natural Earth projection helper (Šavrič et al. 2011, lon0 = 0°)
const _NE_A0 = 0.870700, _NE_A1 = -0.131979, _NE_A2 = -0.013791, _NE_A3 = 0.003971, _NE_A4 = -0.001529;
const _NE_B0 = 1.007226, _NE_B1 = 0.015085, _NE_B2 = -0.044475, _NE_B3 = 0.028874, _NE_B4 = -0.005916;
const _DEG = Math.PI / 180;

export function projectLL(lon, lat, proj) {
  const lam = lon * _DEG, phi = lat * _DEG;
  const p2 = phi * phi, p4 = p2 * p2, p6 = p4 * p2;
  const xr = lam * (_NE_A0 + p2 * (_NE_A1 + p2 * (_NE_A2 + p6 * (_NE_A3 + p2 * _NE_A4))));
  const yr = phi * (_NE_B0 + p2 * (_NE_B1 + p4 * (_NE_B2 + p2 * (_NE_B3 + p2 * _NE_B4))));
  return [
    (xr - proj.xMinRaw) * proj.worldScale,
    (proj.yMaxRaw - yr) * proj.worldScale,
  ];
}

export const TRADE_NODES = {
  channel:    { name: 'London & English Channel', lon: -3.78, lat: 53.40, feeds: ['paris', 'rhine'], baseValue: 28, color: '#b5342b' },
  baltic:     { name: 'Baltic & Scandinavian Sea', lon: 16.89, lat: 59.24, feeds: ['rus', 'rhine'], baseValue: 27, color: '#42689e' },
  paris:      { name: 'Paris & Aquitaine', lon: 1.58, lat: 46.24, feeds: ['rhine', 'iberia'], baseValue: 28, color: '#2f5e9e' },
  rhine:      { name: 'Rhine & Holy Roman Empire', lon: 10.07, lat: 50.29, feeds: ['danube', 'venice'], baseValue: 30, color: '#c9a64c' },
  danube:     { name: 'Danube, Poland & Hungary', lon: 19.74, lat: 49.89, feeds: ['balkans'], baseValue: 27, color: '#4d8c4a' },
  iberia:     { name: 'Toledo, Seville & Iberia', lon: -3.95, lat: 40.04, feeds: ['maghreb', 'venice'], baseValue: 29, color: '#d98836' },
  maghreb:    { name: 'Maghreb, Tunis & Marrakesh', lon: 6.41, lat: 33.09, feeds: ['alexandria'], baseValue: 27, color: '#6b4f35' },
  venice:     { name: 'Venice, Genoa & Italy', lon: 13.47, lat: 41.59, feeds: ['balkans', 'alexandria'], baseValue: 34, color: '#3c859e' },
  balkans:    { name: 'Balkans & Aegean', lon: 22.84, lat: 42.37, feeds: ['anatolia'], baseValue: 26, color: '#8f4470' },
  rus:        { name: "Kiev & Novgorod", lon: 33.78, lat: 53.07, feeds: ['volga'], baseValue: 26, color: '#b53838' },
  volga:      { name: 'Bolgar & Volga', lon: 49.12, lat: 54.79, feeds: ['samarkand', 'persia'], baseValue: 28, color: '#2b855e' },
  steppe:     { name: 'Kipchak Steppe & Ural', lon: 60.94, lat: 50.69, feeds: ['volga', 'samarkand'], baseValue: 24, color: '#9e7e34' },
  yellow:     { name: 'Yellow River & Kaifeng', lon: 116.11, lat: 38.80, feeds: ['jiangnan', 'hexi'], baseValue: 32, color: '#c9a227' },
  jiangnan:   { name: 'Yangtze & Jiangnan', lon: 112.08, lat: 29.98, feeds: ['pearl'], baseValue: 34, color: '#2b7a9e' },
  pearl:      { name: 'Pearl Delta & Quanzhou', lon: 110.93, lat: 24.18, feeds: ['irrawaddy', 'mekong'], baseValue: 30, color: '#b5563d' },
  korea:      { name: 'Kaesong & Korea Strait', lon: 127.40, lat: 36.60, feeds: ['yellow', 'japan'], baseValue: 26, color: '#4a82a8' },
  japan:      { name: 'Heian-kyo & Seto Sea', lon: 136.20, lat: 35.10, feeds: ['korea', 'jiangnan'], baseValue: 30, color: '#c43c4c' },
  mekong:     { name: 'Angkor, Dai Viet & Champa', lon: 105.80, lat: 14.80, feeds: ['pearl', 'malacca'], baseValue: 28, color: '#7a3e6b' },
  malacca:    { name: 'Malacca & Srivijaya', lon: 102.60, lat: 1.40, feeds: ['coromandel', 'bengal'], baseValue: 33, color: '#288c72' },
  spices:     { name: 'Borneo, Luzon & Moluccas', lon: 121.00, lat: 4.50, feeds: ['pearl', 'malacca'], baseValue: 31, color: '#8f427a' },
  australia:  { name: 'Arafura & Great South Land', lon: 135.00, lat: -24.50, feeds: ['malacca', 'spices'], baseValue: 22, color: '#b85e32' },
  timbuktu:   { name: 'Timbuktu, Ghana & Gao', lon: -1.50, lat: 16.50, feeds: ['maghreb', 'alexandria'], baseValue: 30, color: '#c49a2b' },
  kanem:      { name: 'Kanem-Bornu & Hausa', lon: 12.50, lat: 12.00, feeds: ['timbuktu', 'alexandria'], baseValue: 26, color: '#2e6e8f' },
  ethiopia:   { name: 'Aksum, Nubia & Red Sea', lon: 39.00, lat: 11.50, feeds: ['redsea', 'alexandria'], baseValue: 27, color: '#b83b46' },
  swahili:    { name: 'Kilwa, Mogadishu & Zanzibar', lon: 41.00, lat: -5.00, feeds: ['redsea', 'gujarat'], baseValue: 31, color: '#d4a22c' },
  kongo:      { name: 'Kongo & Central Forest', lon: 16.50, lat: -5.50, feeds: ['swahili', 'timbuktu'], baseValue: 23, color: '#7a3e66' },
  zimbabwe:   { name: 'Mapungubwe & Great Zimbabwe', lon: 28.00, lat: -22.50, feeds: ['swahili'], baseValue: 28, color: '#c4783b' },
  cahokia:    { name: 'Cahokia & Mississippi', lon: -90.00, lat: 38.60, feeds: ['mexico', 'vinland'], baseValue: 30, color: '#c46b2c' },
  vinland:    { name: 'Vinland & North Atlantic', lon: -46.00, lat: 56.00, feeds: ['channel', 'baltic'], baseValue: 24, color: '#4c7ba8' },
  atlantis:   { name: 'Poseidonis & Atlantis', lon: -36.50, lat: 37.20, feeds: ['iberia', 'channel', 'maghreb', 'amazon'], baseValue: 40, color: '#247ea8' },
  mu:         { name: 'Hiranaya Mu & Mid-Pacific', lon: -155.50, lat: -9.50, feeds: ['japan', 'malacca', 'andes'], baseValue: 36, color: '#c9a630' },
  westeros:   { name: "King's Landing & Sunset Sea", lon: -55.00, lat: 25.00, feeds: ['atlantis', 'channel', 'cahokia'], baseValue: 38, color: '#a8242e' },
  middle_earth: { name: 'Minas Tirith & Belfalas', lon: -23.00, lat: -27.50, feeds: ['swahili', 'amazon', 'atlantis'], baseValue: 38, color: '#c4ccd4' },
  old_world:    { name: 'Marienburg & Old World', lon: -112.00, lat: -25.00, feeds: ['mu', 'andes', 'australia'], baseValue: 44, color: '#d4a227' },
  mexico:     { name: 'Tula, Maya & Caribbean', lon: -92.00, lat: 19.50, feeds: ['cahokia', 'vinland'], baseValue: 33, color: '#2e7c85' },
  andes:      { name: 'Chan Chan, Cusco & Tiwanaku', lon: -74.00, lat: -12.00, feeds: ['mexico', 'amazon'], baseValue: 32, color: '#d98236' },
  amazon:     { name: 'Amazon, Orinoco & Brazil', lon: -55.00, lat: -5.00, feeds: ['maghreb', 'iberia'], baseValue: 28, color: '#3b7a42' },
  patagonia:  { name: 'Parana & Southern Cone', lon: -61.00, lat: -34.00, feeds: ['amazon', 'andes'], baseValue: 24, color: '#4d8c7a' },
  hexi:       { name: 'Hexi & Mongol Silk Road', lon: 101.75, lat: 43.89, feeds: ['samarkand', 'lhasa'], baseValue: 28, color: '#387d6d' },
  samarkand:  { name: 'Transoxiana & Oxus', lon: 64.27, lat: 40.62, feeds: ['khorasan', 'persia'], baseValue: 26, color: '#664f94' },
  khorasan:   { name: 'Khorasan & Kabul', lon: 65.31, lat: 34.29, feeds: ['indus', 'persia'], baseValue: 28, color: '#8f4c6e' },
  anatolia:   { name: 'Constantinople & Anatolia', lon: 37.62, lat: 40.15, feeds: ['levant', 'persia'], baseValue: 30, color: '#78295c' },
  levant:     { name: 'Antioch & Levant', lon: 37.16, lat: 33.82, feeds: ['baghdad', 'alexandria'], baseValue: 28, color: '#c48f3b' },
  baghdad:    { name: 'Baghdad & Tigris', lon: 43.70, lat: 33.21, feeds: ['persia'], baseValue: 30, color: '#335c56' },
  alexandria: { name: 'Alexandria & Nile', lon: 30.39, lat: 26.83, feeds: ['redsea'], baseValue: 31, color: '#2c8a5e' },
  redsea:     { name: 'Red Sea & Aden', lon: 47.83, lat: 21.33, feeds: ['gujarat'], baseValue: 28, color: '#c96f32' },
  persia:     { name: 'Persia & Hormuz', lon: 52.74, lat: 32.52, feeds: ['gujarat'], baseValue: 30, color: '#2b66a1' },
  gujarat:    { name: 'Gujarat & Makran', lon: 70.97, lat: 24.99, feeds: [], baseValue: 28, color: '#d99e36' },
  indus:      { name: 'Indus-Doab', lon: 72.93, lat: 30.75, feeds: ['gujarat'], baseValue: 24, color: '#3b8c6e' },
  bengal:     { name: 'Bengal Delta', lon: 86.35, lat: 23.95, feeds: ['coromandel'], baseValue: 28, color: '#2b7a9e' },
  coromandel: { name: 'Coromandel', lon: 79.61, lat: 12.85, feeds: ['malabar'], baseValue: 26, color: '#c45b2c' },
  malabar:    { name: 'Malabar Coast', lon: 76.13, lat: 16.17, feeds: ['gujarat'], baseValue: 24, color: '#9e416e' },
  irrawaddy:  { name: 'Irrawaddy & Pegu', lon: 98.71, lat: 21.14, feeds: ['bengal'], baseValue: 25, color: '#c48321' },
  lhasa:      { name: 'Lhasa & Tibet', lon: 89.09, lat: 31.86, feeds: ['bengal', 'indus'], baseValue: 22, color: '#8f3858' },
};

export const RELIGION_COLORS = {
  Shaiva:    '#d9772b',
  Vaishnava: '#e0b648',
  Buddhist:  '#b8463c',
  Vajrayana: '#8f3858',
  Jain:      '#e6d9be',
  Sunni:     '#2f825e',
  Ismaili:   '#38a196',
  Shakta:    '#9c3865',
  Confucian: '#d6a838',
  Tengrist:  '#5c8aa6',
  Orthodox:  '#8f4f9c',
  Catholic:  '#d9c25b',
  Shinto:    '#d96459',
  Animist:   '#6d9e59',
  Dreaming:  '#c97b36',
  Coptic:    '#b04c80',
  Atlantean: '#2ca6b8',
  'Solar Mu':'#e0a93f',
  'Old Gods':'#6e8c78',
  Seven:     '#d9b44a',
  'Drowned God': '#4a6c82',
  Valar:     '#d9d2a8',
  Shadow:    '#6e2222',
  Sigmar:    '#d4a227',
  'The Lady':'#3a72b8',
  Undeath:   '#5c2d57',
  Ursun:     '#7aa0b8',
  Ancestors: '#28548c',
  'Gork Mork':'#3d7536',
  Myrmidia:  '#c96b30',
  Chaos:     '#4a5d6e',
};

export const CULTURE_COLORS = {
  Tamil: '#d49a1a', Kannada: '#8f2632', Telugu: '#2b8899', Malayalam: '#459657',
  Marathi: '#5d6d96', Gujarati: '#e0a93f', Rajasthani: '#c43a2b', Hindustani: '#276e42',
  Punjabi: '#337559', Sindhi: '#8a9145', Kashmiri: '#4d7c9c', Bengali: '#39609e',
  Odia: '#c95324', Assamese: '#395a7d', Sinhalese: '#9c752b', Himalayan: '#9c4c4f',
  Afghan: '#a84532', Persian: '#2b66a1', Baloch: '#807043',
  Burmese: '#c48321', Mon: '#378756', Thai: '#bd5772', Shan: '#58783e', Tibetan: '#7b68a6',
  Turkic: '#664f94', Azeri: '#487e52',
  Han: '#c9a227', Khitan: '#7c4d8f', Tangut: '#387d6d', Bai: '#c4536f', Mongol: '#5c8aa6',
  'East Slavic': '#b53838', Kipchak: '#9e7e34', Bulgar: '#2b855e',
  Greek: '#78295c', Frankish: '#c4493b', Arab: '#1f854d', Georgian: '#9e3535', Armenian: '#b87638',
  German: '#c9a64c', French: '#2f5e9e', English: '#b5342b', Scottish: '#3b759e', Castilian: '#d98836',
  Berber: '#6b4f35', Italian: '#3c859e', Norman: '#a3486e', Hungarian: '#4d8c4a', Polish: '#a83c4c', Norse: '#42689e',
  Korean: '#4a82a8', Japanese: '#c43c4c', Ainu: '#5c7c85', Vietnamese: '#b8882c', Khmer: '#7a3e6b',
  Cham: '#d46a34', Malay: '#288c72', Sundanese: '#559148', Javanese: '#9c622b', Dayak: '#4e7346',
  Tagalog: '#3c70a3', Visayan: '#c4783b', Moluccan: '#8f427a', Formosan: '#68915c',
  Aboriginal: '#b85e32', Papuan: '#4a6e42', Palawa: '#785c48',
  Soninke: '#c49a2b', Wolof: '#4a7d5e', Mandinka: '#b8682c', Songhai: '#8c4c7a',
  Kanuri: '#2e6e8f', Hausa: '#9e5a38', Yoruba: '#c4533b', Nubian: '#6e528c',
  Ethiopian: '#b83b46', Somali: '#2b8599', Swahili: '#d4a22c', Ganda: '#4d8c4a',
  Kongo: '#7a3e66', Luba: '#6b4f3a', Shona: '#c4783b', Khoisan: '#8f7a48', Malagasy: '#9c3c4c',
  Mississippian: '#c46b2c', Iroquoian: '#3b7c5e', Muskogean: '#9c4c5c', Puebloan: '#c9883b',
  Plains: '#8f6c3e', Salish: '#3b6d8c', Algonquian: '#5a7c75', Nahua: '#2e7c85', Maya: '#3c8c52',
  Zapotec: '#9c4f78', Mixtec: '#b84a3b', Taino: '#d4a238', Carib: '#2b8c7c', Muisca: '#c9982b',
  Chimu: '#d98236', Quechua: '#b83232', Aymara: '#7a3e78', Amazonian: '#3b7a42', Tupi: '#6d9138',
  Guarani: '#4d8c7a', Mapuche: '#78528c', Patagonian: '#8c6848',
  Ryukyuan: '#a84a6e', Dhivehi: '#2b8a9c', Andamanese: '#58785a', Polynesian: '#b8423b', Siberian: '#567580',
  Atlantean: '#247ea8', Mu: '#c9a630', ElDoradan: '#e8b923', Shambhalan: '#8764b8',
  Agarthan: '#38a196', Latverian: '#336e4d', Graustarkian: '#b84a62', Luggnaggian: '#c96b4b', Madripooran: '#24476e',
  Northman: '#6e7b82', FreeFolk: '#8ea8b8', Riverman: '#386c9e', Westerman: '#a8242e', Valeman: '#4d85b8',
  Crownlander: '#3a3238', Reachman: '#3a8546', Stormlander: '#d4a82a', Dornish: '#d97228', Ironborn: '#4a5360',
  Gondorian: '#c4ccd4', Rohirrim: '#3e7d3b', Mordorim: '#5c2222', Hobbit: '#6ca346',
  Noldor: '#5887a8', Sindar: '#2e7d52', Dwarf: '#b8842a', Dunlending: '#474a52', Haradrim: '#b86b28',
  Reiklander: '#d4a227', Bretonnian: '#2b5e9e', Sylvanian: '#54284f', Kislevite: '#7aa0b8',
  Dawi: '#28548c', Orc: '#3d7536', Tilean: '#c96b30', Norscan: '#4a5d6e',
};

// 5 Medieval Buildings (EU4-inspired province slots)
export const BUILDINGS = {
  fort: {
    id: 'fort', name: 'Hill Citadel (Kila)', short: 'Kila', max: 4,
    baseCost: 85, costStep: 75, maint: 0.9,
    effect: '+1 Fort Level, +300 Garrison, harder siege & Zone of Control.',
  },
  market: {
    id: 'market', name: 'Bazaar Guild (Hatta)', short: 'Hatta', max: 3,
    baseCost: 60, costStep: 55, maint: 0,
    effect: '+25% Tax & +2.5 Trade Power per level.',
  },
  stepwell: {
    id: 'stepwell', name: 'Stepwell & Tank (Baoli)', short: 'Baoli', max: 3,
    baseCost: 55, costStep: 50, maint: 0,
    effect: '+25% Manpower, +4 Supply, halves Monsoon attrition.',
  },
  temple: {
    id: 'temple', name: 'Temple / Madrasa', short: 'Matha', max: 3,
    baseCost: 65, costStep: 55, maint: 0,
    effect: '-2.5 Unrest/turn, +0.25 Prestige, +15% Tax.',
  },
  barracks: {
    id: 'barracks', name: 'Barracks & Stables', short: 'Shibira', max: 3,
    baseCost: 70, costStep: 60, maint: 0,
    effect: '-12% Recruit Cost, enables War Elephants & Heavy Lancers faster.',
  },
};

// 6 Authentic Medieval Indian Unit Types (Total War Rock-Paper-Scissors!)
// `count` is soldiers represented per regiment unit in an army
export const UNIT_TYPES = {
  spear: {
    id: 'spear', name: 'Paik Spearmen', short: 'Spear', role: 'Anti-Cavalry Line',
    cost: 22, maint: 1.0, manpower: 400, size: 400,
    atk: 9, def: 13, charge: 4, morale: 48, hp: 100, range: 0, move: 2,
    vs: { lcab: 1.45, hcab: 1.5, elephant: 1.25 },
    glyph: '⟰', color: '#8f98a3',
  },
  sword: {
    id: 'sword', name: 'Kshatriya Blades', short: 'Sword', role: 'Shock Infantry',
    cost: 34, maint: 1.5, manpower: 350, size: 350,
    atk: 15, def: 12, charge: 8, morale: 62, hp: 110, range: 0, move: 2,
    vs: { spear: 1.35, archer: 1.4 },
    glyph: '⚔', color: '#d49a2c',
  },
  archer: {
    id: 'archer', name: 'Composite Archers', short: 'Archer', role: 'Ranged Volley',
    cost: 30, maint: 1.3, manpower: 300, size: 300,
    atk: 12, def: 6, charge: 2, morale: 44, hp: 80, range: 3, move: 2,
    vs: { elephant: 1.65, spear: 1.2, sword: 1.15 },
    glyph: '➵', color: '#589c68',
  },
  lcab: {
    id: 'lcab', name: 'Steppe Horsemen', short: 'Light Cav', role: 'Fast Flanker',
    cost: 42, maint: 1.9, manpower: 220, size: 220,
    atk: 14, def: 9, charge: 13, morale: 56, hp: 95, range: 0, move: 4,
    vs: { archer: 1.65 },
    glyph: '♞', color: '#5d9ec4',
  },
  hcab: {
    id: 'hcab', name: 'Heavy Lancers', short: 'Lancers', role: 'Armored Charge',
    cost: 58, maint: 2.6, manpower: 180, size: 180,
    atk: 19, def: 15, charge: 21, morale: 72, hp: 130, range: 0, move: 3,
    vs: { sword: 1.25, archer: 1.7 },
    glyph: '⛨', color: '#b54545',
  },
  elephant: {
    id: 'elephant', name: 'War Elephants (Gaja)', short: 'Elephant', role: 'Terror Linebreaker',
    cost: 92, maint: 4.0, manpower: 80, size: 80,
    atk: 29, def: 19, charge: 26, morale: 85, hp: 195, range: 0, move: 2,
    vs: { sword: 1.45, hcab: 1.35, spear: 1.1 },
    fear: 12,
    glyph: '🐘', color: '#8f5282',
  },
};

export const UNIT_ORDER = ['spear', 'sword', 'archer', 'lcab', 'hcab', 'elephant'];

// EU4-inspired Technology & Traditions Tree (3 branches x 6 tiers)
export const TECHS = {
  adm: [
    { tier: 1, name: 'Khasra Land Surveys', cost: 180, year: 1105, effect: '+10% Tax Income & +250 Gov Cap' },
    { tier: 2, name: 'Stone Stepwells', cost: 240, year: 1120, effect: '+15% Supply, -10% Build Cost & +250 Gov Cap' },
    { tier: 3, name: 'Royal Mint Standards', cost: 310, year: 1138, effect: '+15% Tax, -15% Core Cost & +250 Gov Cap' },
    { tier: 4, name: 'Provincial Mandalas', cost: 380, year: 1156, effect: '-20% Autonomy, -1.2 Unrest & +250 Gov Cap' },
    { tier: 5, name: 'Dharmic / Sharia Codes', cost: 450, year: 1174, effect: '+1 ADM/turn, -20% Stab Cost & +250 Gov Cap' },
    { tier: 6, name: 'Grand Imperial Chancellery', cost: 520, year: 1190, effect: '+20% Tax, +250 Gov Cap & +25% Governing Cap' },
  ],
  dip: [
    { tier: 1, name: 'Coastal Dhow Guilds', cost: 180, year: 1105, effect: '+15% Trade Income' },
    { tier: 2, name: 'Envoy Protocols', cost: 240, year: 1120, effect: '+20 Opinion & -15% Claim Cost' },
    { tier: 3, name: 'Spice Monopolies', cost: 310, year: 1138, effect: '+20% Trade Power in all nodes' },
    { tier: 4, name: 'Vassal Tribute Charters', cost: 380, year: 1156, effect: '+35% Tribute from Vassals' },
    { tier: 5, name: 'Royal Intelligence Web', cost: 450, year: 1174, effect: '+1 DIP/turn & +15% War Score' },
    { tier: 6, name: 'Indian Ocean Thalassocracy', cost: 520, year: 1190, effect: '+25% Trade & +20% Prestige Gain' },
  ],
  mil: [
    { tier: 1, name: 'Composite Bow Guilds', cost: 180, year: 1105, effect: '+12% Archer Attack' },
    { tier: 2, name: 'Elephant Plate Barding', cost: 240, year: 1120, effect: '+18% Elephant HP & Defense' },
    { tier: 3, name: 'Hill-Fort Bastions', cost: 310, year: 1138, effect: '+15% Siege Defense & +10% Army Morale' },
    { tier: 4, name: 'Stirrup & Lance Tactics', cost: 380, year: 1156, effect: '+15% Cavalry Charge & Attack' },
    { tier: 5, name: 'Manjaniq Trebuchets', cost: 450, year: 1174, effect: '+35% Siege Speed & +1 MIL/turn' },
    { tier: 6, name: 'Imperial Standing Corps', cost: 520, year: 1190, effect: '+15% All Attack & -15% Maintenance' },
  ],
};

// 12 Crisp Vector Heraldic Emblems for Custom & Historical Kingdoms
export const EMBLEMS = [
  { id: 'lotus', name: 'Lotus', svg: '<path d="M12 20c-4-1-7-4-8-8 3 0 5 1 6 3 0-4 1-7 2-10 1 3 2 6 2 10 1-2 3-3 6-3-1 4-4 7-8 8z" fill="currentColor"/>' },
  { id: 'sun', name: 'Solar Disc', svg: '<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2 2.2M16.9 16.9l2.2 2.2M19.1 4.9l-2.2 2.2M7.1 16.9l-2.2 2.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' },
  { id: 'chakra', name: 'Chakra', svg: '<circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 4.5v15M4.5 12h15M6.7 6.7l10.6 10.6M17.3 6.7L6.7 17.3" stroke="currentColor" stroke-width="1.3"/>' },
  { id: 'tiger', name: 'Tiger', svg: '<path d="M6 17c1-5 3-9 6-9s5 4 6 9l-3-2-3 3-3-3-3 2z" fill="currentColor"/><circle cx="9.5" cy="12" r="1" fill="#1b140d"/><circle cx="14.5" cy="12" r="1" fill="#1b140d"/>' },
  { id: 'elephant', name: 'Gaja', svg: '<path d="M5 10c0-3 3-5 7-5 4 0 6 3 6 6v5h-3v-3h-2v5h-3v-4c-2 2-4 3-5 2 1-1 2-2 1-4-1 0-1-1-1-2z" fill="currentColor"/>' },
  { id: 'sword', name: 'Khanda', svg: '<path d="M12 3l2 4-1 9h2v2h-2v3h-2v-3H9v-2h2l-1-9 2-4z" fill="currentColor"/>' },
  { id: 'crescent', name: 'Crescent', svg: '<path d="M15.5 4.5a8 8 0 1 0 3 13 6.5 6.5 0 1 1-3-13z" fill="currentColor"/><circle cx="16.5" cy="9.5" r="1.6" fill="currentColor"/>' },
  { id: 'trident', name: 'Trishula', svg: '<path d="M12 3v18M7 5c0 4 2 6 5 6s5-2 5-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M9 17h6" stroke="currentColor" stroke-width="2"/>' },
  { id: 'lion', name: 'Sinha', svg: '<path d="M12 3l3 3 3-1-1 4 2 3-3 2-1 5h-6l-1-5-3-2 2-3-1-4 3 1 3-3z" fill="currentColor"/>' },
  { id: 'conch', name: 'Shankha', svg: '<path d="M12 3c4 3 6 7 4 12-1 3-3 5-5 5s-4-2-4-5c0-3 2-5 4-6-1 3 0 5 2 5 1 0 2-1 2-3 0-3-1-6-3-8z" fill="currentColor"/>' },
  { id: 'peacock', name: 'Mayura', svg: '<path d="M12 5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm0 4c-5 0-8 4-7 10 3-2 5-3 7-3s4 1 7 3c1-6-2-10-7-10z" fill="currentColor"/>' },
  { id: 'crown', name: 'Mukuta', svg: '<path d="M4 17l2-9 4 4 2-6 2 6 4-4 2 9H4z" fill="currentColor"/><rect x="4" y="18" width="16" height="2" fill="currentColor"/>' },
  { id: 'wolf', name: 'Direwolf', svg: '<path d="M5 17l2-7-1-4 4 2 2-3 2 3 4-2-1 4 2 7-4-2-3 4-3-4-4 2z" fill="currentColor"/><circle cx="9.5" cy="11" r="1" fill="#1b140d"/><circle cx="14.5" cy="11" r="1" fill="#1b140d"/>' },
  { id: 'stag', name: 'Stag', svg: '<path d="M7 4l2 4-2 2M17 4l-2 4 2 2M12 10v10M9 12l3-2 3 2-1.5 5h-3L9 12z" stroke="currentColor" stroke-width="1.7" fill="currentColor" stroke-linejoin="round" stroke-linecap="round"/>' },
  { id: 'kraken', name: 'Kraken', svg: '<circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M8.5 11.5C6 14 6 17 5 19M10.5 12c-1 3-1 6-1.5 8M13.5 12c1 3 1 6 1.5 8M15.5 11.5c2.5 2.5 2.5 5.5 3.5 7.5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>' },
  { id: 'falcon', name: 'Falcon', svg: '<path d="M12 6l2 3 7-2-5 5 2 6-6-3-6 3 2-6-5-5 7 2 2-3z" fill="currentColor"/>' },
  { id: 'rose', name: 'Rose', svg: '<circle cx="12" cy="10.5" r="4.5" fill="currentColor"/><circle cx="12" cy="10.5" r="2" fill="none" stroke="#1b140d" stroke-width="1.2"/><path d="M12 15v5M9 17.5c1.5 0 2.5.5 3 1.5.5-1 1.5-1.5 3-1.5" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round"/>' },
  { id: 'fish', name: 'Trout', svg: '<path d="M4 12c3-4 8-4.5 11.5-1L20 8v8l-4.5-3C12 16.5 7 16 4 12z" fill="currentColor"/><circle cx="7.8" cy="11.2" r="0.9" fill="#1b140d"/>' },
  { id: 'tree', name: 'White Tree', svg: '<path d="M12 20v-7M12 13L7 9M12 13l5-4M12 11L9 5M12 11l3-6M12 15l-4-1M12 15l4-1" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="12" cy="4" r="1.4" fill="currentColor"/>' },
  { id: 'horse', name: 'Steed', svg: '<path d="M7 19l2-5-2-3 2-5 4-1 2 3-1 3 3 2v6h-2v-4l-2-1-2 5H7z" fill="currentColor"/>' },
  { id: 'eye', name: 'Eye', svg: '<path d="M3 12c3-5 15-5 18 0-3 5-15 5-18 0z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 9.5v5" stroke="#1b140d" stroke-width="1.4"/>' },
  { id: 'tower', name: 'Orthanc', svg: '<path d="M8 20l1.5-11L8 5l2.5 2L12 4l1.5 3L16 5l-1.5 4L16 20H8z" fill="currentColor"/>' },
  { id: 'leaf', name: 'Mallorn', svg: '<path d="M12 3c5 3 7 8 4 13-2 2-4 3-4 5 0-2-2-3-4-5-3-5-1-10 4-13z" fill="currentColor"/><path d="M12 6v12" stroke="#1b140d" stroke-width="1.1"/>' },
  { id: 'hammer', name: 'Ghal Maraz', svg: '<rect x="6" y="4" width="12" height="5" rx="1" fill="currentColor"/><rect x="10.5" y="9" width="3" height="11" fill="currentColor"/>' },
  { id: 'fleur', name: 'Fleur', svg: '<path d="M12 3c2 3 2 6 0 9-2-3-2-6 0-9zm-6 7c3 0 5 2 5 4-2 0-4-1-5-4zm12 0c-1 3-3 4-5 4 0-2 2-4 5-4zm-8 5h4l-1 5h-2l-1-5z" fill="currentColor"/>' },
  { id: 'bat', name: 'Vampire', svg: '<path d="M2 10c4-1 6 1 8 3l2-3 2 3c2-2 4-4 8-3-3 2-4 4-4 6-2-1-4-1-6 1-2-2-4-2-6-1 0-2-1-4-4-6z" fill="currentColor"/>' },
  { id: 'anvil', name: 'Anvil', svg: '<path d="M4 9h16l-3 4h-3v4h4v3H6v-3h4v-4H7L4 9z" fill="currentColor"/>' },
  { id: 'skull', name: 'Skull', svg: '<path d="M12 3c4 0 7 3 7 7 0 2-1 4-2 5v3h-2v-2h-2v2h-2v-2H9v2H7v-3c-1-1-2-3-2-5 0-4 3-7 7-7z" fill="currentColor"/><circle cx="9.5" cy="10.5" r="1.4" fill="#1b140d"/><circle cx="14.5" cy="10.5" r="1.4" fill="#1b140d"/>' },
];

export const GOVERNMENTS = [
  { id: 'mandala', name: 'Feudal Mandala', desc: '+15% Vassal Tribute, +10% Supply' },
  { id: 'thalassocracy', name: 'Merchant Thalassocracy', desc: '+22% Trade Income, -8% Build Cost' },
  { id: 'rajput', name: 'Rajput Confederacy', desc: '+12% Cavalry Attack, +10 Morale' },
  { id: 'sultanate', name: 'Imperial Sultanate', desc: '+8% Army Attack, -15% Coring Cost' },
  { id: 'monastic', name: 'Monastic Realm', desc: '+1 ADM/turn, -2 Unrest globally' },
];

export const CUSTOM_SWATCHES = [
  '#b83227', '#d49a1a', '#246b45', '#2c5b9e', '#8f2632', '#c95324',
  '#1d8072', '#7d418c', '#459657', '#a83c59', '#b86e2e', '#395a7d',
  '#8c6a35', '#617a3c', '#9e416e', '#2b8899',
];

export const SACRED_SEATS = [
  'Kannauj', 'Dhillika', 'Varanasi', 'Thanjavur', 'Kalyani', 'Anahilapataka', 'Gauda',
];

export const SACRED_SEAT_BONUSES = {
  Kannauj:       { label: '+6% Tax & +0.3 Prestige/t', taxMult: 0.06, prestige: 0.3 },
  Dhillika:      { label: '+8% Morale & +0.3 Prestige/t', moraleBonus: 8, prestige: 0.3 },
  Varanasi:      { label: '-1.5 Unrest & +0.4 Prestige/t', unrestMod: -1.5, prestige: 0.4 },
  Thanjavur:     { label: '+10% Trade & +0.3 Prestige/t', tradeMult: 0.10, prestige: 0.3 },
  Kalyani:       { label: '+10% Siege Def & +0.3 Prestige/t', siegeDef: 0.10, prestige: 0.3 },
  Anahilapataka: { label: '+10% Trade Power & +0.3 Prestige/t', tradePowMult: 0.10, prestige: 0.3 },
  Gauda:         { label: '+10% Supply & +0.3 Prestige/t', supplyMult: 0.10, prestige: 0.3 },
};

export const ROYAL_DECREES = [
  {
    id: 'digvijaya', name: 'Digvijaya Charter', sanskrit: 'दिग्विजय', icon: '⚔',
    desc: '+10% Army Attack, +12% Siege Speed, +8% War Score, -10% Diplomatic Opinion.',
    goldCost: 60, mpKey: 'mil', mpCost: 25,
  },
  {
    id: 'maritime', name: 'Golden Guild Edict', sanskrit: 'स्वर्णपत्तन', icon: '⛵',
    desc: '+22% Trade Income, +18% Trade Power, -12% Build Cost.',
    goldCost: 50, mpKey: 'dip', mpCost: 25,
  },
  {
    id: 'vidya', name: 'Nalanda Patronage', sanskrit: 'विद्यापीठ', icon: '📜',
    desc: '+1 ADM & +1 DIP/turn, -2.0 Unrest, -15% Stability Cost.',
    goldCost: 70, mpKey: 'adm', mpCost: 25,
  },
  {
    id: 'durgapala', name: 'Durgapala Bastions', sanskrit: 'दुर्गपाल', icon: '🏰',
    desc: '+25% Siege Defense, +15% Supply Limit, +8 Army Morale, -10% Maint.',
    goldCost: 55, mpKey: 'mil', mpCost: 20,
  },
  {
    id: 'mudra', name: 'Kautilya Mandal', sanskrit: 'मुद्राजाल', icon: '🜲',
    desc: '+15% War Score, +15% Vassal Tribute, -15% Core Cost, Faster Spy Nets.',
    goldCost: 45, mpKey: 'dip', mpCost: 20,
  },
];

export const HISTORICAL_EVENTS = [
  {
    year: 1106, id: 'he_vikramshila', title: 'Luminaries of Vikramshila',
    text: 'Scholars from Tibet, Lanka, and Southeast Asia gather along the Ganga banks to copy palm-leaf treatises on astronomy, logic, and medicine.',
    options: [
      { label: 'Endow the monastic colleges (-45 Gold, +55 ADM, +10 Prestige)', effect: { gold: -45, adm: 55, prestige: 10 } },
      { label: 'Sponsor envoy translations (+45 DIP, -2 Unrest)', effect: { dip: 45, unrest: -2 } },
    ],
  },
  {
    year: 1110, id: 'he_hoysala', title: 'Ascendancy of Vishnuvardhana',
    text: 'In southern Karnataka, the Hoysalas gather hill-clan levies and temple architects, asserting independence from Kalyani Chalukya overlords.',
    options: [
      { label: 'Patronize the rising court (+15 Prestige, +30 DIP)', effect: { prestige: 15, dip: 30 } },
      { label: 'Fortify the southern marches (+40 MIL, +40 Gold)', effect: { mil: 40, gold: 40 } },
    ],
  },
  {
    year: 1116, id: 'he_song_embassy', title: 'Envoy Fleet of Quanzhou',
    text: 'Outrigger merchants and silk-laden junks sail through the Malacca Strait bearing Song porcelain, camphor, and gilded letters of friendship.',
    options: [
      { label: 'Open royal port charters (+140 Gold, +30 DIP)', effect: { gold: 140, dip: 30 } },
      { label: 'Commission blue-water warships (+35 MIL, +12 Prestige)', effect: { mil: 35, prestige: 12 } },
    ],
  },
  {
    year: 1126, id: 'he_spice_boom', title: 'Monsoon Spice Fleet Boom',
    text: 'Arab, Persian, and Song-dynasty merchant dhows crowd the harbors of Malabar, Gujarat, and Coromandel, bidding fiercely for pepper, silk, and pearls.',
    options: [
      { label: 'Tax the incoming caravans (+160 Gold)', effect: { gold: 160 } },
      { label: 'Invest in merchant guilds (+60 DIP, +12 Prestige)', effect: { dip: 60, prestige: 12 } },
    ],
  },
  {
    year: 1134, id: 'he_kalyani_poets', title: 'Court of the Scholars & Poets',
    text: 'Royal Sanskrit and Kannada poets compose grand copper-plate panegyrics celebrating victories, irrigation works, and righteous rule.',
    options: [
      { label: 'Circulate royal chronicles (+18 Prestige, -3 Unrest)', effect: { prestige: 18, unrest: -3 } },
      { label: 'Reform land tax charters (+50 ADM, +75 Gold)', effect: { adm: 50, gold: 75 } },
    ],
  },
  {
    year: 1142, id: 'he_puri', title: 'Great Temple Renaissance',
    text: 'Across Kalinga, Bundelkhand, and Tamilakam, sovereigns commission towering shikharas and copper-plate land grants, drawing pilgrims from every quarter.',
    options: [
      { label: 'Fund grand stone sanctuaries (-70 Gold, +1 Stability, +15 Prestige)', effect: { gold: -70, stab: 1, prestige: 15 } },
      { label: 'Grant monastic charters (+50 ADM, -3 Unrest)', effect: { adm: 50, unrest: -3 } },
    ],
  },
  {
    year: 1151, id: 'he_angkor_trade', title: 'Khmer & Srivijaya Crossroads',
    text: 'Spice islands and riverine empires redirect aromatic resins, sandalwood, and elephant ivory across the Bay of Bengal emporia.',
    options: [
      { label: 'Expand customs houses (+135 Gold, +25 DIP)', effect: { gold: 135, dip: 25 } },
      { label: 'Send royal ivory tribute (+16 Prestige, +800 Manpower)', effect: { prestige: 16, manpower: 800 } },
    ],
  },
  {
    year: 1161, id: 'he_kakatiya', title: 'Rise of the Granite Citadels',
    text: 'Across Telangana and Rajputana, military engineers refine concentric dry-stone walls, bastions, and deep stepwells built to endure multi-season sieges.',
    options: [
      { label: 'Drill fortress garrisons (+60 MIL, +1000 Manpower)', effect: { mil: 60, manpower: 1000 } },
      { label: 'Construct frontier stepwells (-50 Gold, +25 ADM, +1200 Manpower)', effect: { gold: -50, adm: 25, manpower: 1200 } },
    ],
  },
  {
    year: 1168, id: 'he_steel_road', title: 'Caravans of Wootz Steel',
    text: 'Damascus armorers clamor for South Indian crucible wootz steel ingots, sending gold dinars and swift steppe stallions eastward.',
    options: [
      { label: 'Arm the royal household (+60 MIL, +12 Prestige)', effect: { mil: 60, prestige: 12 } },
      { label: 'Export ingots to the West (+175 Gold)', effect: { gold: 175 } },
    ],
  },
  {
    year: 1175, id: 'he_ghurid', title: 'Thunder Beyond the Passes',
    text: 'Horsemen from the mountains of Ghor descend through the Khyber and Bolan passes, challenging Ghaznavid Lahore and altering the balance across North India.',
    ghuridSpawn: true,
    options: [
      { label: 'Rally the Royal Host (+2000 Manpower, +50 MIL)', effect: { manpower: 2000, mil: 50 } },
      { label: 'Raise emergency war chest (+180 Gold, +2 Unrest)', effect: { gold: 180, unrest: 2 } },
    ],
  },
  {
    year: 1185, id: 'he_sufi_ajmer', title: 'Hospice of Peace',
    text: 'Traveling Sufi mystics and bhakti singers draw pilgrims of every caste and creed, quieting frontier resentment across scarred borderlands.',
    options: [
      { label: 'Protect the pilgrimage roads (-35 Gold, -5 Unrest, +10 Prestige)', effect: { gold: -35, unrest: -5, prestige: 10 } },
      { label: 'Appoint royal auditors (+40 ADM, +40 DIP)', effect: { adm: 40, dip: 40 } },
    ],
  },
  {
    year: 1191, id: 'he_tarain', title: 'The Age of Tarain',
    text: 'Chronicles ring with the clash of armored lancers, horse archers, and war elephants across the plains between Lahore and Dhillika. The fate of Bharatavarsha hangs in the balance.',
    options: [
      { label: 'Proclaim Martial Mobilization (+80 MIL, +2500 Manpower, +15 Prestige)', effect: { mil: 80, manpower: 2500, prestige: 15 } },
      { label: 'Forge Defensive Confederacies (+80 DIP, +120 Gold)', effect: { dip: 80, gold: 120 } },
    ],
  },
];

export const RANDOM_EVENTS = [
  {
    id: 're_harvest', title: 'Bumper Kharif Harvest',
    text: 'Timely monsoon rains swell the rivers and fill every granary across the realm.',
    options: [
      { label: 'Collect surplus revenue (+110 Gold)', effect: { gold: 110 } },
      { label: 'Distribute grain reserves (+1400 Manpower, -4 Unrest)', effect: { manpower: 1400, unrest: -4 } },
    ],
  },
  {
    id: 're_drought', title: 'Monsoon Failure',
    text: 'Weak winds leave parched cracked earth across the fields. Merchants hoard grain and rumors of unrest grow.',
    options: [
      { label: 'Open royal storehouses (-65 Gold, -2 Unrest)', effect: { gold: -65, unrest: -2 } },
      { label: 'Demand full tax anyway (+35 Gold, +6 Unrest)', effect: { gold: 35, unrest: 6 } },
    ],
  },
  {
    id: 're_horses', title: 'Hormuz Horse Traders',
    text: 'Sea-merchants arrive bearing spirited Arabian and Persian warhorses, eager for gold and silver.',
    options: [
      { label: 'Equip royal lancers (-80 Gold, +55 MIL)', effect: { gold: -80, mil: 55 } },
      { label: 'Tax the horse fair (+75 Gold)', effect: { gold: 75 } },
    ],
  },
  {
    id: 're_saint', title: 'Wandering Poet-Saint',
    text: 'A revered Bhakti / Sufi teacher gathers crowds across villages, softening sectarian tensions.',
    options: [
      { label: 'Invite them to court (+10 Prestige, -5 Unrest)', effect: { prestige: 10, unrest: -5 } },
      { label: 'Endow their hospice (-40 Gold, +1 Stability)', effect: { gold: -40, stab: 1 } },
    ],
  },
  {
    id: 're_guild', title: 'Prosperous Weaver Guild',
    text: 'Fine cotton and silk guilds petition for a royal charter exempting them from petty road tolls.',
    options: [
      { label: 'Grant the charter (+45 DIP, +40 Gold)', effect: { dip: 45, gold: 40 } },
      { label: 'Levy a guild surcharge (+95 Gold, +3 Unrest)', effect: { gold: 95, unrest: 3 } },
    ],
  },
  {
    id: 're_intrigue', title: 'Whispered Court Plot',
    text: 'Spies uncover noble samantas plotting beside the treasury seal during a winter feast.',
    options: [
      { label: 'Purge the conspirators (+12 Prestige, -35 ADM, +3 Unrest)', effect: { prestige: 12, adm: -35, unrest: 3 } },
      { label: 'Bribe their loyalty (-75 Gold, -2 Unrest)', effect: { gold: -75, unrest: -2 } },
    ],
  },
  {
    id: 're_elephant', title: 'Royal Elephant Capture',
    text: 'Foresters drive a prized bull tusker herd out of the river jungles.',
    options: [
      { label: 'Train them for war (+35 MIL, +600 Manpower)', effect: { mil: 35, manpower: 600 } },
      { label: 'Sell ivory & gifts (+90 Gold, +8 Prestige)', effect: { gold: 90, prestige: 8 } },
    ],
  },
  {
    id: 're_scholar', title: 'Traveling Astronomer',
    text: 'A learned mathematician presents updated planetary tables and surveying tools.',
    options: [
      { label: 'Fund an observatory (-50 Gold, +60 ADM)', effect: { gold: -50, adm: 60 } },
      { label: 'Appoint as royal envoy (+45 DIP)', effect: { dip: 45 } },
    ],
  },
  {
    id: 're_baoli', title: 'Civic Stepwell Endowment',
    text: 'Wealthy merchant women propose carving a multi-tiered sandstone stepwell along the trunk road.',
    options: [
      { label: 'Match their grant (-45 Gold, +1000 Manpower, -4 Unrest)', effect: { gold: -45, manpower: 1000, unrest: -4 } },
      { label: 'Record royal praise (+8 Prestige, +25 ADM)', effect: { prestige: 8, adm: 25 } },
    ],
  },
  {
    id: 're_wootz', title: 'Master Armourers of the Forge',
    text: 'Guildsmiths present tempered crucible blades that slice clean through chainmail rings.',
    options: [
      { label: 'Retain the smiths (-60 Gold, +55 MIL)', effect: { gold: -60, mil: 55 } },
      { label: 'Auction surplus blades (+90 Gold)', effect: { gold: 90 } },
    ],
  },
  {
    id: 're_debate', title: 'Grand Sabha Debate',
    text: 'Logicians and jurists debate kingship, taxation, and dharma before the packed royal courtyard.',
    options: [
      { label: 'Codify the winning treatise (+45 ADM, +8 Prestige)', effect: { adm: 45, prestige: 8 } },
      { label: 'Favor merchant delegates (+45 DIP, +55 Gold)', effect: { dip: 45, gold: 55 } },
    ],
  },
  {
    id: 're_bandits', title: 'Highway Brigands',
    text: 'Outlaw bands ambush spice carts along a forested mountain pass between market towns.',
    options: [
      { label: 'Dispatch royal patrols (-25 MIL, +5 Prestige, -3 Unrest)', effect: { mil: -25, prestige: 5, unrest: -3 } },
      { label: 'Pay local chieftains (-50 Gold, -2 Unrest)', effect: { gold: -50, unrest: -2 } },
    ],
  },
  {
    id: 're_caravan', title: 'Golden Silk Caravan',
    text: 'A hundred-camel train from distant oasis cities enters the bazaar bearing jade, musk, and silver bullion.',
    options: [
      { label: 'Collect transit tariffs (+125 Gold)', effect: { gold: 125 } },
      { label: 'Secure diplomatic maps (+55 DIP, +8 Prestige)', effect: { dip: 55, prestige: 8 } },
    ],
  },
  {
    id: 're_festival', title: 'Royal Deepavali Feast',
    text: 'Thousands of oil lamps glow along river ghats and citadel walls as townsfolk celebrate the autumn harvest.',
    options: [
      { label: 'Host a grand royal feast (-35 Gold, +14 Prestige, -4 Unrest)', effect: { gold: -35, prestige: 14, unrest: -4 } },
      { label: 'Keep court modest (+30 ADM)', effect: { adm: 30 } },
    ],
  },
];

export const RULER_TRAITS = [
  { id: 'arts', name: 'Patron of Arts', icon: '🎨', desc: '+1 ADM/turn, +0.25 Prestige/t, -1.0 Unrest' },
  { id: 'lion', name: 'Lion of Battle', icon: '🦁', desc: '+8% Army Attack, +8 Morale' },
  { id: 'merchant', name: 'Merchant Prince', icon: '⚖', desc: '+18% Trade Income, -10% Build Cost' },
  { id: 'shadow', name: 'Shadow Chancellor', icon: '🗡', desc: '+1 DIP/turn, +12% War Score, Faster Spy Nets' },
  { id: 'architect', name: 'Architect Sovereign', icon: '🏛', desc: '-15% Build Cost, +15% Siege Defense' },
  { id: 'pious', name: 'Dharmic Sage', icon: '🪷', desc: '-2.5 Unrest, -18% Stability Cost' },
  { id: 'admin', name: 'Iron Administrator', icon: '📜', desc: '+14% Tax Income, -12% Core Cost' },
  { id: 'gaja', name: 'Gaja Tactician', icon: '🐘', desc: '+20% Elephant HP, +10% Siege Speed' },
];

export const IMPERIAL_MISSIONS = [
  { id: 'm_expand5', name: 'Expand the Realm', sanskrit: 'राज्यविस्तार', desc: 'Control 5 more provinces than your starting borders (or ≥25).', reward: { gold: 160, prestige: 12, adm: 40 } },
  { id: 'm_treasury', name: 'Full Royal Vault', sanskrit: 'राजकोष', desc: 'Accumulate 1,000 Gold in the royal treasury.', reward: { prestige: 10, dip: 45, stab: 1 } },
  { id: 'm_host15', name: 'Imperial Standing Host', sanskrit: 'महासेना', desc: 'Maintain 15,000 soldiers across your standing armies.', reward: { mil: 60, manpower: 2500, prestige: 12 } },
  { id: 'm_decree', name: 'Proclaim Royal Decree', sanskrit: 'शिलालेख', desc: 'Enact any active Royal Decree in the Court modal.', reward: { adm: 35, dip: 35, gold: 100 } },
  { id: 'm_spy', name: 'Web of Whisperers', sanskrit: 'गुप्तचर', desc: 'Build a Spy Network of at least 60% inside any rival realm.', reward: { dip: 65, gold: 120, prestige: 8 } },
  { id: 'm_ally', name: 'Princely Confederacy', sanskrit: 'मित्रमण्डल', desc: 'Forge at least 2 active Alliances with living realms.', reward: { dip: 50, prestige: 12, gold: 90 } },
  { id: 'm_tech3', name: 'Age of Innovation', sanskrit: 'विज्ञानयुग', desc: 'Reach Tier 2 or higher in ADM, DIP, and MIL tech.', reward: { adm: 55, dip: 55, mil: 55, prestige: 15 } },
  { id: 'm_win3', name: 'Triumph of Arms', sanskrit: 'विजयपर्व', desc: 'Win 3 battles against rival hosts or rebels.', reward: { mil: 75, prestige: 15, gold: 140 } },
  { id: 'm_seat', name: 'Seat of Dharma', sanskrit: 'तीर्थसिंहासन', desc: 'Control at least 2 of the 7 Sacred Imperial Seats.', reward: { stab: 1, prestige: 22, gold: 220 } },
  { id: 'm_empire50', name: 'Regional Hegemon', sanskrit: 'साम्राज्य', desc: 'Rule at least 50 provinces across the Mandala.', reward: { gold: 320, manpower: 4500, prestige: 20 } },
  { id: 'm_trade', name: 'Master of Trade Winds', sanskrit: 'समुद्रवाणिज्य', desc: 'Earn 65+ Gold/turn from Trade Nodes.', reward: { gold: 280, dip: 60, prestige: 14 } },
  { id: 'm_conquer', name: 'Chakravartin Rising', sanskrit: 'चक्रवर्ती', desc: 'Conquer 15 provinces in peace treaties.', reward: { adm: 80, mil: 80, prestige: 25, gold: 350 } },
];

export const REGIONAL_EVENTS = [
  { id: 'rg_in_konark', region: 'India', title: 'Solar Architects of Kalinga', text: 'Master stone-carvers propose raising a chariot-wheeled temple sanctuary dedicated to Surya along the coast.', options: [{ label: 'Commission the shrine (-75g, +18 Prestige, +40 ADM)', effect: { gold: -75, prestige: 18, adm: 40 } }, { label: 'Tax pilgrim caravans (+110g)', effect: { gold: 110 } }] },
  { id: 'rg_in_malabar', region: 'India', title: 'Black Gold of Malabar', text: 'Pepper vines yield an extraordinary harvest as merchant guilds vie for monsoon shipping contracts.', options: [{ label: 'Auction export rights (+150g, +25 DIP)', effect: { gold: 150, dip: 25 } }, { label: 'Equip coastal escort dhows (+45 MIL, +10 Prestige)', effect: { mil: 45, prestige: 10 } }] },
  { id: 'rg_in_hoysala', region: 'India', title: 'Soapstone Sculptors Guild', text: 'Artisans from Karnataka present intricately carved lathe-turned pillars admired by envoys from across Bharatavarsha.', options: [{ label: 'Patronize the guild (-50g, +15 Prestige, -3 Unrest)', effect: { gold: -50, prestige: 15, unrest: -3 } }, { label: 'Sell stoneware abroad (+95g)', effect: { gold: 95 } }] },
  { id: 'rg_in_canal', region: 'India', title: 'Delta Canal Expansion', text: 'Engineers propose diverting monsoon floodwaters through stone-lined sluices to double paddy output.', options: [{ label: 'Fund public works (-60g, +1800 Manpower, -3 Unrest)', effect: { gold: -60, manpower: 1800, unrest: -3 } }, { label: 'Keep treasury full (+40 ADM)', effect: { adm: 40 } }] },
  { id: 'rg_in_kashi', region: 'India', title: 'Grand Ghat Congregation', text: 'Ascetics, mathematicians, and pilgrims crowd the sacred river steps under a thousand floating oil lamps.', options: [{ label: 'Offer royal alms (-35g, +12 Prestige, -4 Unrest)', effect: { gold: -35, prestige: 12, unrest: -4 } }, { label: 'Appoint royal scribes (+45 ADM)', effect: { adm: 45 } }] },
  { id: 'rg_in_rajput', region: 'India', title: 'Bardic Oath of the Samantas', text: 'Court charanas chant heroic ballads praising loyalty, horsemanship, and defense of the ancestral citadel.', options: [{ label: 'Bestow honor swords (+50 MIL, +12 Prestige)', effect: { mil: 50, prestige: 12 } }, { label: 'Levy feudal horse tax (+100g)', effect: { gold: 100 } }] },
  { id: 'rg_as_song', region: 'Asia', title: 'Movable-Type Printers', text: 'Artisans offer ceramic and bronze movable type blocks capable of duplicating agricultural manuals across every prefecture.', options: [{ label: 'Sponsor printing bureaus (-55g, +65 ADM)', effect: { gold: -55, adm: 65 } }, { label: 'Collect book tariffs (+110g)', effect: { gold: 110 } }] },
  { id: 'rg_as_celadon', region: 'Asia', title: 'Jade-Green Celadon Kilns', text: 'Imperial potters unveil luminous stoneware prized by nobles from Kaesong to Baghdad.', options: [{ label: 'Reserve exports for the crown (+145g)', effect: { gold: 145 } }, { label: 'Gift pieces to neighboring courts (+45 DIP, +12 Prestige)', effect: { dip: 45, prestige: 12 } }] },
  { id: 'rg_as_baray', region: 'Asia', title: 'Great Baray Reservoir', text: 'Hydraulic supervisors finish dredging a vast rectangular reservoir feeding rice terraces year-round.', options: [{ label: 'Distribute irrigated plots (+2000 Manpower, -3 Unrest)', effect: { manpower: 2000, unrest: -3 } }, { label: 'Levy water dues (+125g)', effect: { gold: 125 } }] },
  { id: 'rg_eu_crusade', region: 'Europe', title: 'Returning Pilgrim Captains', text: 'Veterans return from Mediterranean voyages carrying eastern navigation charts, glassworks, and Damascus blades.', options: [{ label: 'Adopt eastern tactics (+55 MIL, +10 Prestige)', effect: { mil: 55, prestige: 10 } }, { label: 'Charter Levant merchant houses (+135g, +25 DIP)', effect: { gold: 135, dip: 25 } }] },
  { id: 'rg_eu_venice', region: 'Europe', title: 'Maritime Guild Charter', text: 'Banking syndicates propose underwriting long-distance galley convoys in exchange for harbor privileges.', options: [{ label: 'Sign the charter (+150g, +30 DIP)', effect: { gold: 150, dip: 30 } }, { label: 'Protect local craftsmen (+40 ADM, -2 Unrest)', effect: { adm: 40, unrest: -2 } }] },
  { id: 'rg_af_sahara', region: 'Africa', title: 'Trans-Saharan Salt & Gold Train', text: 'Massive camel caravans cross the dunes laden with rock salt, kola nuts, and gleaming alluvial gold dust.', options: [{ label: 'Mint golden dinars (+165g)', effect: { gold: 165 } }, { label: 'Recruit oasis guides (+45 DIP, +1200 Manpower)', effect: { dip: 45, manpower: 1200 } }] },
  { id: 'rg_af_swahili', region: 'Africa', title: 'Monsoon Dhow Convoy', text: 'Lateen-rigged ships arrive bearing porcelain, pearls, and cotton bales from Gujarat and Coromandel.', options: [{ label: 'Tax harbor dues (+145g)', effect: { gold: 145 } }, { label: 'Commission coral stone palaces (+16 Prestige, -2 Unrest)', effect: { prestige: 16, unrest: -2 } }] },
  { id: 'rg_am_mound', region: 'Americas', title: 'Great Mound Harvest Ceremony', text: 'Clans from distant river valleys converge bearing maize, copper plates, and marine shells for a grand renewal festival.', options: [{ label: 'Celebrate unity (+14 Prestige, +1500 Manpower, -4 Unrest)', effect: { prestige: 14, manpower: 1500, unrest: -4 } }, { label: 'Fill central storehouses (+105g)', effect: { gold: 105 } }] },
  { id: 'rg_my_orichalcum', region: 'Mythic', title: 'Arcane Forge Resonance', text: 'Runesmiths and artificers temper legendary alloys glowing faintly like sunset brass along the citadel walls.', options: [{ label: 'Reinforce royal legions (+65 MIL, +14 Prestige)', effect: { mil: 65, prestige: 14 } }, { label: 'Trade wondrous relics (+185g)', effect: { gold: 185 } }] },
  { id: 'rg_my_omens', region: 'Mythic', title: 'Chroniclers of the Lost Age', text: 'Ancient star-charts uncovered in a vaulted library promise lost wisdom to any monarch bold enough to sponsor translation.', options: [{ label: 'Fund the archive (-50g, +60 ADM, +45 DIP)', effect: { gold: -50, adm: 60, dip: 45 } }, { label: 'Seal the vault (+12 Prestige, -3 Unrest)', effect: { prestige: 12, unrest: -3 } }] },
];

export const GENERAL_NAMES = [
  'Vikram', 'Rajaraja', 'Prithviraj', 'Karna', 'Bhoja', 'Devapala', 'Narasingha', 'Mahipala',
  'Jayachandra', 'Someswara', 'Arjun', 'Baladeva', 'Gajendra', 'Harishchandra', 'Kirtivarman',
  'Mahendra', 'Raghunath', 'Rudradeva', 'Shankara', 'Udayaditya', 'Mahmud', 'Sabuktigin', 'Bakhtiyar',
  'Malik Kafur', 'Nasir', 'Ghiyas', 'Alap', 'Qutb', 'Veera', 'Ballala', 'Chodaganga', 'Maravarman',
  'Sanjar', 'Barkiyaruk', 'Atsiz', 'Arslan Khan', 'Chavli', 'Aq Sunqur', 'Hassan', 'Tughril',
  'Yue Fei', 'Han Shizhong', 'Su Song', 'Yelu Dashi', 'Li Qianshun', 'Duan', 'Toghrul', 'Jamukha',
  'Monomakh', 'Mstislav', 'Oleg', 'Dobrynya', 'Bonyak', 'Tugorkan', 'Khabul', 'Yesugei', 'Inanch', 'Almush',
  'Alexios', 'John Komnenos', 'Kilij Arslan', 'Danishmend', 'Tancred', 'Bohemond', 'Godfrey', 'Raymond', 'Al-Afdal', 'Kerbogha', 'David IV', 'Toros',
  'Henry IV', 'Philip Capet', 'Henry Beauclerc', 'El Cid', 'Alfonso', 'Yusuf', 'Roger Hauteville', 'Robert Guiscard', 'Coloman', 'Wladyslaw', 'Boleslaw', 'Magnus', 'Eric', 'Inge', 'Matilda', 'Paschal',
  'Yun Gwan', 'Cheok Jungyeong', 'Minamoto', 'Taira', 'Fujiwara', 'Ly Thuong Kiet', 'Suryavarman', 'Jayavarman', 'Airlangga', 'Kiling', 'Jayadewa', 'Momole', 'Djugurr', 'Wurundjeri',
  'Tunka Manin', 'Baramendana', 'Dunama', 'Gijimasu', 'Oduduwa', 'Lalibela', 'Takla Haymanot', 'Ali ibn al-Husayn', 'Ndahura', 'Ntinu Wene', 'Kongolo', 'Shiriyadenga', 'Andriana',
  'Birdman', 'Hiawatha', 'Kukulkan', 'Huemac', 'Eight Deer', 'Caonabo', 'Tacaynamo', 'Sinchi Roca', 'Zipa', 'Toqui', 'Gizurr', 'Leif', 'Mallku', 'Morubixaba',
  'Cleito', 'Ampheres', 'Atlas', 'Gadeiros', 'Eumelos', 'Ra-Mu', 'Zipa Manoa', 'Rigden', 'Victor', 'Prince Rudolf', 'Traldra', 'Patch',
  'Robb Stark', 'Jon Snow', 'Tywin', 'Jaime', 'Randyll Tarly', 'Bronze Yohn', 'Stannis', 'Oberyn', 'Euron', 'Tormund', 'Blackfish', 'Davos',
  'Aragorn', 'Boromir', 'Faramir', 'Theoden', 'Eomer', 'Witch-king', 'Gothmog', 'Glorfindel', 'Haldir', 'Thorin', 'Dain', 'Lurtz',
  'Karl Franz', 'Gelt', 'Louen', 'Bohemond of Bastonne', 'Vlad', 'Katarin', 'Boris', 'Thorgrim', 'Ungrim', 'Grimgor', 'Skarsnik', 'Wulfrik',
];

export const ARMY_NAMES = [
  'Royal Vanguard', 'Elephant Corps', 'Eastern Host', 'Western March', 'Deccan Guard',
  'Northern Shield', 'Southern Spear', 'Citadel Garrison', 'Monsoon Raiders', 'Imperial Banner',
];
