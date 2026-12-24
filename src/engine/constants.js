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
};

export const EMPIRE_OVEREXT_THRESHOLD = 250;

export const TRADE_NODES = {
  channel:    { name: 'London & English Channel', x: 173, y: 252, feeds: ['paris', 'rhine'], baseValue: 28, color: '#b5342b' },
  baltic:     { name: 'Baltic & Scandinavian Sea', x: 556, y: 111, feeds: ['rus', 'rhine'], baseValue: 27, color: '#42689e' },
  paris:      { name: 'Paris & Aquitaine', x: 277, y: 431, feeds: ['rhine', 'iberia'], baseValue: 28, color: '#2f5e9e' },
  rhine:      { name: 'Rhine & Holy Roman Empire', x: 442, y: 329, feeds: ['danube', 'venice'], baseValue: 30, color: '#c9a64c' },
  danube:     { name: 'Danube, Poland & Hungary', x: 632, y: 339, feeds: ['balkans'], baseValue: 27, color: '#4d8c4a' },
  iberia:     { name: 'Toledo, Seville & Iberia', x: 164, y: 590, feeds: ['maghreb', 'venice'], baseValue: 29, color: '#d98836' },
  maghreb:    { name: 'Maghreb, Tunis & Marrakesh', x: 381, y: 770, feeds: ['alexandria'], baseValue: 27, color: '#6b4f35' },
  venice:     { name: 'Venice, Genoa & Italy', x: 521, y: 550, feeds: ['balkans', 'alexandria'], baseValue: 34, color: '#3c859e' },
  balkans:    { name: 'Balkans & Aegean', x: 711, y: 530, feeds: ['anatolia'], baseValue: 26, color: '#8f4470' },
  rus:        { name: "Kiev & Novgorod", x: 894, y: 260, feeds: ['volga'], baseValue: 26, color: '#b53838' },
  volga:      { name: 'Bolgar & Volga', x: 1178, y: 218, feeds: ['samarkand', 'persia'], baseValue: 28, color: '#2b855e' },
  steppe:     { name: 'Kipchak Steppe & Ural', x: 1433, y: 319, feeds: ['volga', 'samarkand'], baseValue: 24, color: '#9e7e34' },
  yellow:     { name: 'Yellow River & Kaifeng', x: 2650, y: 622, feeds: ['jiangnan', 'hexi'], baseValue: 32, color: '#c9a227' },
  jiangnan:   { name: 'Yangtze & Jiangnan', x: 2642, y: 851, feeds: ['pearl'], baseValue: 34, color: '#2b7a9e' },
  pearl:      { name: 'Pearl Delta & Quanzhou', x: 2655, y: 1002, feeds: ['irrawaddy'], baseValue: 30, color: '#b5563d' },
  hexi:       { name: 'Hexi & Mongol Silk Road', x: 2304, y: 491, feeds: ['samarkand', 'lhasa'], baseValue: 28, color: '#387d6d' },
  samarkand:  { name: 'Transoxiana & Oxus', x: 1566, y: 575, feeds: ['khorasan', 'persia'], baseValue: 26, color: '#664f94' },
  khorasan:   { name: 'Khorasan & Kabul', x: 1622, y: 739, feeds: ['indus', 'persia'], baseValue: 28, color: '#8f4c6e' },
  anatolia:   { name: 'Constantinople & Anatolia', x: 1020, y: 587, feeds: ['levant', 'persia'], baseValue: 30, color: '#78295c' },
  levant:     { name: 'Antioch & Levant', x: 1030, y: 751, feeds: ['baghdad', 'alexandria'], baseValue: 28, color: '#c48f3b' },
  baghdad:    { name: 'Baghdad & Tigris', x: 1170, y: 767, feeds: ['persia'], baseValue: 30, color: '#335c56' },
  alexandria: { name: 'Alexandria & Nile', x: 901, y: 933, feeds: ['redsea'], baseValue: 31, color: '#2c8a5e' },
  redsea:     { name: 'Red Sea & Aden', x: 1291, y: 1076, feeds: ['gujarat'], baseValue: 28, color: '#c96f32' },
  persia:     { name: 'Persia & Hormuz', x: 1364, y: 785, feeds: ['gujarat'], baseValue: 30, color: '#2b66a1' },
  gujarat:    { name: 'Gujarat & Makran', x: 1784, y: 981, feeds: [], baseValue: 28, color: '#d99e36' },
  indus:      { name: 'Indus-Doab', x: 1801, y: 831, feeds: ['gujarat'], baseValue: 24, color: '#3b8c6e' },
  bengal:     { name: 'Bengal Delta', x: 2122, y: 1008, feeds: ['coromandel'], baseValue: 28, color: '#2b7a9e' },
  coromandel: { name: 'Coromandel', x: 2010, y: 1296, feeds: ['malabar'], baseValue: 26, color: '#c45b2c' },
  malabar:    { name: 'Malabar Coast', x: 1925, y: 1210, feeds: ['gujarat'], baseValue: 24, color: '#9e416e' },
  irrawaddy:  { name: 'Irrawaddy & Pegu', x: 2404, y: 1081, feeds: ['bengal'], baseValue: 25, color: '#c48321' },
  lhasa:      { name: 'Lhasa & Tibet', x: 2139, y: 802, feeds: ['bengal', 'indus'], baseValue: 22, color: '#8f3858' },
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
    { tier: 1, name: 'Khasra Land Surveys', cost: 180, year: 1105, effect: '+10% Tax Income' },
    { tier: 2, name: 'Stone Stepwells', cost: 240, year: 1120, effect: '+15% Supply & -10% Build Cost' },
    { tier: 3, name: 'Royal Mint Standards', cost: 310, year: 1138, effect: '+15% Tax & -15% Core Cost' },
    { tier: 4, name: 'Provincial Mandalas', cost: 380, year: 1156, effect: '-20% Autonomy & +1 Unrest reduction' },
    { tier: 5, name: 'Dharmic / Sharia Codes', cost: 450, year: 1174, effect: '+1 ADM/turn & -20% Stability Cost' },
    { tier: 6, name: 'Grand Imperial Chancellery', cost: 520, year: 1190, effect: '+20% Tax & +25% Governing Cap' },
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
];

export const GOVERNMENTS = [
  { id: 'mandala', name: 'Feudal Mandala', desc: '+10% Vassal Tribute, +10% Manpower' },
  { id: 'thalassocracy', name: 'Merchant Thalassocracy', desc: '+20% Trade Income, -10% Port Build Cost' },
  { id: 'rajput', name: 'Rajput Confederacy', desc: '+12% Cavalry Attack, +10 Morale' },
  { id: 'sultanate', name: 'Imperial Sultanate', desc: '+10% Army Discipline, -15% Coring Cost' },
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

export const HISTORICAL_EVENTS = [
  {
    year: 1110, id: 'he_hoysala', title: 'Ascendancy of Vishnuvardhana',
    text: 'In southern Karnataka, the Hoysalas gather hill-clan levies and temple architects, asserting independence from Kalyani Chalukya overlords.',
    options: [
      { label: 'Patronize the rising court (+15 Prestige, +30 DIP)', effect: { prestige: 15, dip: 30 } },
      { label: 'Fortify the southern marches (+40 MIL, +40 Gold)', effect: { mil: 40, gold: 40 } },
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
    year: 1142, id: 'he_puri', title: 'Great Temple Renaissance',
    text: 'Across Kalinga, Bundelkhand, and Tamilakam, sovereigns commission towering shikharas and copper-plate land grants, drawing pilgrims from every quarter.',
    options: [
      { label: 'Fund grand stone sanctuaries (-70 Gold, +1 Stability, +15 Prestige)', effect: { gold: -70, stab: 1, prestige: 15 } },
      { label: 'Grant monastic charters (+50 ADM, -3 Unrest)', effect: { adm: 50, unrest: -3 } },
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
    year: 1175, id: 'he_ghurid', title: 'Thunder Beyond the Passes',
    text: 'Horsemen from the mountains of Ghor descend through the Khyber and Bolan passes, challenging Ghaznavid Lahore and altering the balance across North India.',
    ghuridSpawn: true,
    options: [
      { label: 'Rally the Royal Host (+2000 Manpower, +50 MIL)', effect: { manpower: 2000, mil: 50 } },
      { label: 'Raise emergency war chest (+180 Gold, +2 Unrest)', effect: { gold: 180, unrest: 2 } },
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
];

export const ARMY_NAMES = [
  'Royal Vanguard', 'Elephant Corps', 'Eastern Host', 'Western March', 'Deccan Guard',
  'Northern Shield', 'Southern Spear', 'Citadel Garrison', 'Monsoon Raiders', 'Imperial Banner',
];
