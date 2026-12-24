// ---------------------------------------------------------------------------
// MANDALA 1100 v1.7 — Full Europe & Maghreb Rim Geographic/Historical Dataset
// ---------------------------------------------------------------------------

// Replaces the old [28.2, 59.4] -> [27.1, 46.5] western edge in MAINLAND_LL.
// Continues counter-clockwise from [35.5, 59.6] (NW Rus') around Finland,
// Scandinavia, Baltic, North Sea, France, Iberia, Italy, Balkans, Greece,
// Thrace, Bosphorus West, and Bulgaria/Romania Black Sea back into [29.8, 45.5].
export const EUROPE_COAST_LL = [
  // Karelia & Northern Edge (~63.85°N across Finland, Sweden & Norway)
  [34.2, 62.2], [31.5, 63.85], [22.0, 63.85], [10.0, 63.85],
  // Norwegian Coast (Trondheim -> Bergen -> Stavanger -> Oslo Fjord)
  [7.2, 62.6], [5.1, 61.8], [5.15, 60.35], [5.55, 58.95], [7.0, 58.0],
  [9.5, 58.65], [10.65, 59.75], [11.15, 59.0],
  // Swedish West Coast (Gothenburg -> Øresund -> Scania)
  [11.9, 57.7], [12.55, 56.25], [12.78, 55.92], [12.95, 55.38],
  // Swedish East Coast (Baltic -> Stockholm -> Gulf of Bothnia up to 63.15°N)
  [14.25, 55.4], [15.5, 56.12], [16.5, 56.85], [17.0, 58.0], [18.1, 59.35],
  [17.35, 60.8], [17.8, 62.4], [19.8, 63.15],
  // Gulf of Bothnia head -> Finnish Coast -> Gulf of Finland
  [21.45, 63.05], [21.3, 61.5], [21.5, 60.45], [23.0, 59.95], [24.9, 60.15],
  [27.5, 60.38], [29.85, 60.0],
  // Estonia -> Latvia -> Lithuania -> Prussia -> Pomerania -> Jutland
  [28.15, 59.42], [24.75, 59.42], [23.35, 58.55], [24.1, 57.0], [22.6, 57.7],
  [21.0, 56.5], [20.9, 55.4], [19.85, 54.82], [18.6, 54.4], [16.5, 54.45],
  [14.2, 53.9], [12.1, 54.2], [10.8, 53.9], [10.05, 54.38], [9.6, 55.0],
  [10.25, 55.6], [10.9, 56.4], [10.55, 57.7], [9.0, 57.05], [8.15, 56.0],
  [8.55, 54.8],
  // North Sea -> Low Countries -> English Channel -> Brittany -> Biscay
  [8.55, 53.8], [6.8, 53.4], [4.85, 52.85], [3.85, 51.6], [2.4, 51.1],
  [1.85, 50.95], [1.45, 50.1], [-0.15, 49.4], [-1.7, 49.6], [-2.05, 48.6],
  [-4.65, 48.4], [-3.85, 47.7], [-2.1, 47.1], [-1.2, 46.1], [-1.25, 44.6],
  [-1.7, 43.4],
  // Iberia (Cantabria -> Galicia -> Portugal -> Algarve -> Gibraltar)
  [-3.8, 43.5], [-6.5, 43.6], [-9.25, 43.0], [-8.9, 41.15], [-9.5, 38.7],
  [-8.88, 37.02], [-7.4, 37.1], [-6.3, 36.5], [-5.6, 36.02],
  // Iberian Mediterranean -> Gulf of Lion -> Provence -> Riviera
  [-4.4, 36.7], [-2.1, 36.78], [-0.42, 38.32], [0.22, 39.18], [-0.3, 39.55],
  [0.88, 40.7], [2.16, 41.38], [3.2, 42.3], [3.15, 43.1], [4.8, 43.4],
  [5.4, 43.28], [7.22, 43.7],
  // Italian Peninsula (Liguria -> Rome -> Naples -> Calabria -> Apulia -> Venice)
  [8.92, 44.4], [10.1, 43.8], [10.5, 42.5], [12.08, 41.82], [13.55, 41.2],
  [14.22, 40.82], [14.95, 40.2], [15.8, 39.0], [15.65, 38.12],
  [16.6, 38.2], [17.12, 39.2], [16.5, 40.1], [17.28, 40.42], [18.35, 39.85],
  [18.52, 40.16], [17.95, 40.65], [16.86, 41.12], [15.9, 41.8], [14.1, 42.48],
  [13.5, 43.62], [12.35, 44.42], [12.32, 45.44], [13.76, 45.65],
  // Dalmatia -> Montenegro -> Albania (Otranto East)
  [13.52, 45.0], [14.42, 45.32], [15.5, 44.0], [16.4, 43.5], [18.1, 42.65],
  [19.1, 42.1], [19.42, 41.3], [19.38, 40.42],
  // Greece -> Peloponnese -> Attica -> Thessaly -> Macedonia -> Thrace
  [20.0, 39.6], [20.9, 38.9], [21.32, 38.3], [22.15, 38.2], [21.4, 37.8],
  [21.75, 36.8], [22.42, 36.45], [23.1, 36.5], [23.25, 37.3], [23.82, 37.9],
  [23.5, 38.6], [22.9, 39.4], [22.95, 40.6], [24.22, 40.12], [24.6, 40.9],
  [25.9, 40.85], [26.65, 40.42], [27.5, 41.0],
  // Bosphorus West -> Bulgaria & Romania Black Sea Coast -> Danube Delta
  [28.98, 41.01], [29.06, 41.22], [28.0, 42.05], [27.5, 42.5], [27.92, 43.2],
  [28.65, 44.2], [28.9, 44.9],
];

// Spliced between Egypt NW [25.25, 31.6] and Egypt West border [25.2, 29.0]
export const MAGHREB_COAST_LL = [
  [23.0, 32.8], [20.1, 32.1], [19.1, 30.8], [15.1, 32.3], [13.18, 32.9],
  [11.2, 33.2], [10.1, 33.9], [10.9, 35.1], [11.05, 36.85], [10.22, 37.25],
  [8.8, 36.9], [6.5, 37.0], [3.05, 36.75], [0.6, 36.0], [-0.6, 35.7],
  [-2.9, 35.2], [-5.3, 35.88], [-5.82, 35.78], [-6.8, 34.0], [-8.4, 32.5],
  [-9.6, 30.8], [-8.8, 29.8], [-4.0, 29.6], [2.0, 29.5], [10.0, 29.4],
  [18.0, 29.2],
];

// New European & Mediterranean Island Polygons (landId 3..11; 0=main, 1=lanka, 2=cyprus)
export const ISLANDS_LL = [
  {
    id: 3, key: 'britain', name: 'Great Britain',
    pts: [
      [-5.65, 50.1], [-3.6, 50.25], [-1.9, 50.68], [0.1, 50.76], [1.38, 51.14],
      [1.76, 52.6], [0.95, 52.98], [0.1, 53.55], [-0.4, 54.5], [-1.45, 55.02],
      [-2.0, 55.78], [-3.1, 56.05], [-2.1, 57.15], [-2.0, 57.68], [-3.5, 57.65],
      [-3.1, 58.62], [-5.0, 58.6], [-5.75, 57.5], [-5.5, 56.4], [-4.95, 55.2],
      [-4.95, 54.7], [-3.5, 54.8], [-3.05, 53.4], [-4.65, 53.3], [-4.75, 52.6],
      [-5.2, 51.85], [-3.2, 51.45], [-4.2, 51.15], [-5.05, 50.6],
    ],
  },
  {
    id: 4, key: 'ireland', name: 'Ireland',
    pts: [
      [-6.0, 55.22], [-5.45, 54.55], [-6.15, 53.35], [-6.25, 52.25],
      [-7.9, 51.85], [-9.95, 51.6], [-10.3, 52.2], [-9.9, 53.3],
      [-10.05, 54.2], [-8.5, 54.8], [-7.5, 55.3],
    ],
  },
  {
    id: 5, key: 'sicily', name: 'Sicily',
    pts: [
      [12.42, 37.82], [13.35, 38.18], [14.7, 38.15], [15.56, 38.26],
      [15.22, 37.5], [15.1, 36.68], [13.9, 37.02], [12.55, 37.52],
    ],
  },
  {
    id: 6, key: 'sardinia', name: 'Sardinia',
    pts: [
      [8.22, 40.95], [9.35, 41.22], [9.75, 40.6], [9.68, 39.4],
      [9.1, 38.95], [8.32, 39.18], [8.25, 40.2],
    ],
  },
  {
    id: 7, key: 'corsica', name: 'Corsica',
    pts: [
      [9.38, 43.0], [9.55, 42.35], [9.25, 41.4], [8.7, 41.6],
      [8.55, 42.45], [8.95, 42.85],
    ],
  },
  {
    id: 8, key: 'crete', name: 'Crete',
    pts: [
      [23.52, 35.42], [24.25, 35.52], [25.25, 35.42], [26.25, 35.28],
      [26.15, 35.02], [24.9, 34.92], [23.62, 35.2],
    ],
  },
  {
    id: 9, key: 'mallorca', name: 'Mallorca',
    pts: [
      [2.38, 39.55], [3.15, 39.96], [3.45, 39.68], [3.05, 39.28], [2.52, 39.4],
    ],
  },
  {
    id: 10, key: 'rhodes', name: 'Rhodes',
    pts: [
      [28.18, 36.44], [28.22, 36.12], [27.75, 35.88], [27.72, 36.22],
    ],
  },
  {
    id: 11, key: 'zealand', name: 'Zealand',
    pts: [
      [11.2, 55.65], [11.95, 56.12], [12.6, 55.8], [12.42, 55.25],
      [11.72, 54.95], [11.15, 55.28],
    ],
  },
];

// ---------------------------------------------------------------------------
// European Rivers (8 requested + 6 iconic medieval waterways)
// ---------------------------------------------------------------------------
export const EUR_RIVERS_LL = {
  Danube: [[8.2, 48.0], [10.0, 48.4], [12.1, 49.0], [13.45, 48.57], [16.37, 48.21], [17.1, 48.14], [18.74, 47.8], [19.04, 47.5], [19.0, 45.8], [20.46, 44.82], [22.6, 44.6], [24.2, 43.7], [26.0, 43.9], [27.95, 44.3], [28.9, 45.2]],
  Rhine: [[9.5, 46.8], [9.15, 47.65], [7.6, 47.56], [7.75, 48.58], [8.27, 50.0], [6.96, 50.94], [6.77, 51.23], [5.9, 51.85], [4.5, 51.92]],
  Seine: [[4.7, 47.5], [4.07, 48.3], [2.35, 48.86], [1.1, 49.44], [0.15, 49.45]],
  Loire: [[4.1, 44.9], [3.85, 46.1], [2.8, 47.3], [1.9, 47.9], [0.68, 47.39], [-0.55, 47.46], [-1.55, 47.22], [-2.15, 47.25]],
  Rhone: [[8.3, 46.5], [6.15, 46.2], [4.83, 45.76], [4.9, 44.93], [4.8, 43.95], [4.65, 43.5]],
  Po: [[7.1, 44.7], [7.69, 45.07], [9.2, 45.05], [10.02, 45.13], [10.8, 45.05], [11.62, 44.84], [12.3, 44.95]],
  Elbe: [[15.6, 50.7], [14.45, 50.3], [13.74, 51.05], [11.63, 52.13], [10.0, 53.55], [8.7, 53.88]],
  Vistula: [[19.0, 49.8], [19.94, 50.06], [21.75, 50.7], [21.0, 52.23], [18.6, 53.02], [18.65, 54.35]],
  Thames: [[-2.0, 51.7], [-1.25, 51.75], [-0.6, 51.48], [-0.12, 51.51], [0.65, 51.48]],
  Tagus: [[-1.7, 40.3], [-3.2, 40.0], [-4.02, 39.86], [-6.8, 39.6], [-8.6, 39.2], [-9.14, 38.71]],
  Ebro: [[-4.1, 43.0], [-2.45, 42.46], [-0.88, 41.65], [0.5, 40.82], [0.85, 40.72]],
  Guadalquivir: [[-2.9, 37.9], [-4.78, 37.89], [-5.98, 37.39], [-6.35, 36.8]],
  Tiber: [[12.1, 43.8], [12.4, 43.1], [12.5, 42.3], [12.48, 41.9], [12.24, 41.74]],
  Daugava: [[30.2, 55.2], [28.76, 55.49], [26.5, 55.87], [24.1, 56.95]],
};

// ---------------------------------------------------------------------------
// 14 New 1100 CE European Polities (75 + 14 = 89 Total!)
// ---------------------------------------------------------------------------
export const EUR_KINGDOMS = [
  { id: 'hre', name: 'Holy Roman Empire', ruler: 'Henry IV', title: 'Emperor', color: '#c9a64c', gov: 'Feudal Mandala', rel: 'Catholic', cul: 'German', capitalHint: 'Mainz', bonus: 'Heavy Lancers & Tax', adm: 5, dip: 4, mil: 6, desc: 'Vast Imperial federation spanning Germany, Burgundy, Bohemia, and northern Italy amid the Investiture Controversy.' },
  { id: 'france', name: 'Kingdom of France', ruler: 'Philip I', title: 'King', color: '#2f5e9e', gov: 'Feudal Mandala', rel: 'Catholic', cul: 'French', capitalHint: 'Paris', bonus: 'Chivalry, Farms & Diplomacy', adm: 5, dip: 6, mil: 5, desc: 'Capetian crown centered in the Île-de-France, rising above proud dukes of Normandy, Aquitaine, and Toulouse.' },
  { id: 'england', name: 'Kingdom of England', ruler: 'Henry I', title: 'King', color: '#b5342b', gov: 'Feudal Mandala', rel: 'Catholic', cul: 'English', capitalHint: 'London', bonus: 'Longbows, Forts & Treasury', adm: 6, dip: 5, mil: 5, desc: 'Newly stabilized Anglo-Norman monarchy holding England, Wales marches, and ambitions across the English Channel.' },
  { id: 'scotland', name: 'Kingdom of Scotland', ruler: 'Edgar', title: 'King', color: '#3b759e', gov: 'Mountain Kingdom', rel: 'Catholic', cul: 'Scottish', capitalHint: 'Edinburgh', bonus: 'Spearmen & Highland Defense', adm: 4, dip: 4, mil: 5, desc: 'Celtic-Norse realm of Alba uniting Lothian, Fife, and the fierce Highland glens north of the Tweed.' },
  { id: 'castile', name: 'Castile & León', ruler: 'Alfonso VI', title: 'King', color: '#d98836', gov: 'Feudal Mandala', rel: 'Catholic', cul: 'Castilian', capitalHint: 'Toledo', bonus: 'Crusader Morale & Forts', adm: 5, dip: 5, mil: 6, desc: 'Leading Reconquista crown holding Toledo, Burgos, and León, pressing south against the Almoravids.' },
  { id: 'almoravid', name: 'Almoravid Empire', ruler: 'Yusuf ibn Tashfin', title: 'Emir', color: '#6b4f35', gov: 'Imperial Sultanate', rel: 'Sunni', cul: 'Berber', capitalHint: 'Marrakesh', bonus: 'Desert Cavalry & Discipline', adm: 5, dip: 4, mil: 6, desc: 'North African Berber dynasty uniting Morocco, the Maghreb rim, and Al-Andalus across the Strait of Gibraltar.' },
  { id: 'papacy', name: 'Papal States', ruler: 'Paschal II', title: 'Pope', color: '#e6dca8', gov: 'Monastic Realm', rel: 'Catholic', cul: 'Italian', capitalHint: 'Rome', bonus: 'Prestige, Diplomacy & ADM', adm: 6, dip: 6, mil: 3, desc: 'Seat of Saint Peter in Rome, wielding vast spiritual authority across Catholic Europe and the Crusader East.' },
  { id: 'venice', name: 'Republic of Venice', ruler: 'Vitale I Michiel', title: 'Doge', color: '#3c859e', gov: 'Merchant Thalassocracy', rel: 'Catholic', cul: 'Italian', capitalHint: 'Venice', bonus: 'Mediterranean Trade & Fleet', adm: 5, dip: 6, mil: 4, desc: 'Serene maritime republic of the Adriatic lagoon financing Crusader fleets and linking Constantinople with Europe.' },
  { id: 'sicily', name: 'Kingdom of Sicily', ruler: 'Roger I', title: 'King', color: '#a3486e', gov: 'Imperial Thalassocracy', rel: 'Catholic', cul: 'Norman', capitalHint: 'Palermo', bonus: 'Trade, Tolerance & Knights', adm: 5, dip: 5, mil: 6, desc: 'Norman realm forged from Byzantine Apulia and Arab Sicily — a cosmopolitan crossroads of Latin, Greek, and Islamic learning.' },
  { id: 'hungary', name: 'Kingdom of Hungary', ruler: 'Coloman', title: 'King', color: '#4d8c4a', gov: 'Feudal Mandala', rel: 'Catholic', cul: 'Hungarian', capitalHint: 'Esztergom', bonus: 'Light Cavalry & Plains Supply', adm: 5, dip: 5, mil: 5, desc: 'Danubian powerhouse uniting the Carpathian Basin and pressing into Dalmatia and the Adriatic coast.' },
  { id: 'poland', name: 'Kingdom of Poland', ruler: 'Władysław I', title: 'Duke', color: '#a83c4c', gov: 'Feudal Mandala', rel: 'Catholic', cul: 'Polish', capitalHint: 'Krakow', bonus: 'Heavy Lancers & Timber', adm: 4, dip: 4, mil: 5, desc: 'Piast realm stretching between the Oder, Vistula, and Baltic marches alongside Rus’ and the Holy Roman Empire.' },
  { id: 'denmark', name: 'Kingdom of Denmark', ruler: 'Eric I', title: 'King', color: '#c44d3b', gov: 'Merchant Monarchy', rel: 'Catholic', cul: 'Norse', capitalHint: 'Roskilde', bonus: 'Baltic Trade & Sea Levies', adm: 4, dip: 5, mil: 5, desc: 'Maritime kingdom controlling Jutland, Zealand, and Scania — gatekeeper of the Øresund Baltic trade.' },
  { id: 'norway', name: 'Kingdom of Norway', ruler: 'Magnus III', title: 'King', color: '#42689e', gov: 'Merchant Monarchy', rel: 'Catholic', cul: 'Norse', capitalHint: 'Bergen', bonus: 'Naval Raids & Timber', adm: 4, dip: 4, mil: 6, desc: 'Fjord kingdom under Magnus Barefoot dominating the North Sea lanes from Bergen and Nidaros to the Hebrides.' },
  { id: 'sweden', name: 'Kingdom of Sweden', ruler: 'Inge I', title: 'King', color: '#d4a836', gov: 'Feudal Mandala', rel: 'Catholic', cul: 'Norse', capitalHint: 'Sigtuna', bonus: 'Iron, Furs & Trade', adm: 4, dip: 4, mil: 5, desc: 'Emerging Christian kingdom around Lake Mälaren linking Baltic fur merchants with Novgorod and Rus’.' },
];

// ---------------------------------------------------------------------------
// 10 New Regions (9 requested = 640 + maghreb_coast = 30 -> +670 -> 3,090 Total!)
// ---------------------------------------------------------------------------
export const EUR_REGIONS = [
  { id: 'balkans_greece', name: 'Balkans & Greece', count: 55, box: [15.2, 36.6, 28.5, 46.2], owner: 'byzantium', rel: 'Orthodox', cul: 'Greek', trade: 'balkans', goods: ['Olive Oil', 'Silk', 'Iron', 'Wheat', 'Marble'] },
  { id: 'italy_papacy', name: 'Italy & Papacy', count: 75, box: [6.8, 38.4, 18.2, 46.8], owner: 'hre', rel: 'Catholic', cul: 'Italian', trade: 'venice', goods: ['Silk', 'Glass', 'Olive Oil', 'Marble', 'Wheat'] },
  { id: 'hre_germany', name: 'Holy Roman Empire', count: 95, box: [5.2, 46.0, 15.6, 54.4], owner: 'hre', rel: 'Catholic', cul: 'German', trade: 'rhine', goods: ['Iron', 'Salt', 'Timber', 'Wheat', 'Wool'] },
  { id: 'france_aquitaine', name: 'France & Aquitaine', count: 65, box: [-4.4, 42.8, 6.2, 51.0], owner: 'france', rel: 'Catholic', cul: 'French', trade: 'paris', goods: ['Wheat', 'Salt', 'Wool', 'Raisins', 'Iron'] },
  { id: 'iberia_reconquista', name: 'Iberia & Al-Andalus', count: 75, box: [-9.2, 36.2, 3.0, 43.4], owner: 'castile', rel: 'Catholic', cul: 'Castilian', trade: 'iberia', goods: ['Olive Oil', 'Iron', 'Horses', 'Wool', 'Gold'] },
  { id: 'british_isles', name: 'Britain & Ireland', count: 95, box: [-10.2, 50.1, 1.7, 58.6], owner: 'england', rel: 'Catholic', cul: 'English', trade: 'channel', goods: ['Wool', 'Tin', 'Wheat', 'Fish', 'Iron'], landId: 3 },
  { id: 'poland_hungary_bohemia', name: 'Poland, Hungary & Bohemia', count: 55, box: [12.4, 44.8, 25.4, 54.4], owner: 'poland', rel: 'Catholic', cul: 'Polish', trade: 'danube', goods: ['Wheat', 'Salt', 'Horses', 'Timber', 'Gold'] },
  { id: 'scandinavia_baltics', name: 'Scandinavia & Baltics', count: 75, box: [5.2, 54.6, 30.8, 63.7], owner: 'sweden', rel: 'Catholic', cul: 'Norse', trade: 'baltic', goods: ['Amber', 'Furs', 'Iron', 'Timber', 'Fish'] },
  { id: 'mediterranean_islands', name: 'Mediterranean Islands', count: 50, box: [2.4, 34.9, 28.2, 43.0], owner: 'sicily', rel: 'Catholic', cul: 'Italian', trade: 'venice', goods: ['Olive Oil', 'Silk', 'Salt', 'Fish', 'Marble'], landId: 5 },
  { id: 'maghreb_coast', name: 'Maghreb & Ifriqiya', count: 30, box: [-9.4, 29.8, 24.4, 37.1], owner: 'almoravid', rel: 'Sunni', cul: 'Berber', trade: 'maghreb', goods: ['Gold', 'Dates', 'Horses', 'Olive Oil', 'Salt'] },
];

// ---------------------------------------------------------------------------
// Historical Anchors across Europe, Islands & Maghreb (+ Moscow in kievan_rus!)
// ---------------------------------------------------------------------------
export const EUR_ANCHORS = [
  // Requested v1.7 Moscow frontier anchor inside kievan_rus
  ['Moscow', 37.62, 55.75, 'kievan_rus', 'rus', false, false, false, 1],

  // --- BALKANS & GREECE (Byzantium, Hungary Dalmatia/Croatia edge) ---
  ['Thessaloniki', 22.95, 40.64, 'balkans_greece', 'byzantium', false, true, true, 7],
  ['Athens', 23.73, 37.98, 'balkans_greece', 'byzantium', false, true, true, 6],
  ['Corinth', 22.93, 37.94, 'balkans_greece', 'byzantium', false, false, true, 5],
  ['Thebes Greece', 23.32, 38.32, 'balkans_greece', 'byzantium', false, false, false, 5],
  ['Patras', 21.73, 38.25, 'balkans_greece', 'byzantium', false, false, true, 4],
  ['Monemvasia', 23.05, 36.69, 'balkans_greece', 'byzantium', false, false, true, 4],
  ['Larissa', 22.42, 39.64, 'balkans_greece', 'byzantium', false, false, false, 4],
  ['Ioannina', 20.85, 39.66, 'balkans_greece', 'byzantium', false, false, false, 4],
  ['Durazzo', 19.45, 41.32, 'balkans_greece', 'byzantium', false, false, true, 5],
  ['Valona', 19.49, 40.47, 'balkans_greece', 'byzantium', false, false, true, 4],
  ['Ohrid', 20.8, 41.12, 'balkans_greece', 'byzantium', false, true, false, 5],
  ['Skopje', 21.43, 42.0, 'balkans_greece', 'byzantium', false, false, false, 5],
  ['Philippopolis', 24.75, 42.15, 'balkans_greece', 'byzantium', false, false, false, 5],
  ['Serdica', 23.32, 42.7, 'balkans_greece', 'byzantium', false, false, false, 5],
  ['Tarnovo', 25.63, 43.08, 'balkans_greece', 'byzantium', false, false, false, 5],
  ['Varna', 27.91, 43.21, 'balkans_greece', 'byzantium', false, false, true, 4],
  ['Preslav', 26.82, 43.16, 'balkans_greece', 'byzantium', false, false, false, 4],
  ['Silistra', 27.26, 44.12, 'balkans_greece', 'byzantium', false, false, false, 4],
  ['Vidin', 22.88, 43.99, 'balkans_greece', 'byzantium', false, false, false, 4],
  ['Nis', 21.9, 43.32, 'balkans_greece', 'byzantium', false, false, false, 4],
  ['Ras', 20.52, 43.13, 'balkans_greece', 'byzantium', false, false, false, 4],
  ['Belgrade', 20.46, 44.82, 'balkans_greece', 'byzantium', false, false, false, 6],
  ['Ragusa', 18.09, 42.65, 'balkans_greece', 'venice', false, false, true, 5],
  ['Zara', 15.23, 44.12, 'balkans_greece', 'venice', false, false, true, 4],
  ['Spalato', 16.44, 43.51, 'balkans_greece', 'hungary', false, false, true, 4],
  ['Zagreb', 15.98, 45.81, 'balkans_greece', 'hungary', false, false, false, 5],
  ['Constanta', 28.63, 44.18, 'balkans_greece', 'byzantium', false, false, true, 4],
  ['Didymoteicho', 26.5, 41.35, 'balkans_greece', 'byzantium', false, false, false, 3],
  ['Mystras', 22.37, 37.07, 'balkans_greece', 'byzantium', false, false, false, 3],
  ['Nauplion', 22.8, 37.57, 'balkans_greece', 'byzantium', false, false, true, 3],
  ['Chalkis', 23.6, 38.46, 'balkans_greece', 'byzantium', false, false, true, 4],

  // --- ITALY, PAPACY, VENICE & NORMAN SOUTHERN ITALY ---
  ['Rome', 12.48, 41.9, 'italy_papacy', 'papacy', true, true, false, 9],
  ['Ravenna', 12.2, 44.42, 'italy_papacy', 'papacy', false, true, true, 6],
  ['Bologna', 11.34, 44.49, 'italy_papacy', 'papacy', false, true, false, 6],
  ['Ancona', 13.52, 43.62, 'italy_papacy', 'papacy', false, false, true, 5],
  ['Perugia', 12.39, 43.11, 'italy_papacy', 'papacy', false, false, false, 5],
  ['Spoleto', 12.74, 42.73, 'italy_papacy', 'papacy', false, false, false, 4],
  ['Viterbo', 12.11, 42.42, 'italy_papacy', 'papacy', false, false, false, 4],
  ['Benevento', 14.78, 41.13, 'italy_papacy', 'papacy', false, false, false, 5],
  ['Venice', 12.34, 45.44, 'italy_papacy', 'venice', true, true, true, 9],
  ['Padua', 11.88, 45.41, 'italy_papacy', 'venice', false, false, false, 5],
  ['Verona', 10.99, 45.44, 'italy_papacy', 'hre', false, false, false, 6],
  ['Treviso', 12.24, 45.67, 'italy_papacy', 'venice', false, false, false, 4],
  ['Aquileia', 13.37, 45.77, 'italy_papacy', 'venice', false, true, true, 5],
  ['Milan', 9.19, 45.46, 'italy_papacy', 'hre', false, false, false, 8],
  ['Pavia', 9.16, 45.19, 'italy_papacy', 'hre', false, false, false, 6],
  ['Turin', 7.69, 45.07, 'italy_papacy', 'hre', false, false, false, 5],
  ['Genoa', 8.94, 44.41, 'italy_papacy', 'hre', false, false, true, 7],
  ['Pisa', 10.4, 43.72, 'italy_papacy', 'hre', false, false, true, 6],
  ['Florence', 11.25, 43.77, 'italy_papacy', 'hre', false, false, false, 7],
  ['Siena', 11.33, 43.32, 'italy_papacy', 'hre', false, false, false, 5],
  ['Lucca', 10.5, 43.84, 'italy_papacy', 'hre', false, false, false, 5],
  ['Ferrara', 11.62, 44.84, 'italy_papacy', 'papacy', false, false, false, 5],
  ['Mantua', 10.79, 45.16, 'italy_papacy', 'hre', false, false, false, 5],
  ['Parma', 10.33, 44.8, 'italy_papacy', 'hre', false, false, false, 5],
  ['Modena', 10.93, 44.65, 'italy_papacy', 'hre', false, false, false, 4],
  ['Brescia', 10.22, 45.54, 'italy_papacy', 'hre', false, false, false, 5],
  ['Naples', 14.27, 40.85, 'italy_papacy', 'sicily', false, false, true, 7],
  ['Salerno', 14.76, 40.68, 'italy_papacy', 'sicily', false, true, true, 6],
  ['Amalfi', 14.6, 40.63, 'italy_papacy', 'sicily', false, false, true, 5],
  ['Capua', 14.21, 41.1, 'italy_papacy', 'sicily', false, false, false, 5],
  ['Bari', 16.87, 41.12, 'italy_papacy', 'sicily', false, true, true, 6],
  ['Brindisi', 17.95, 40.64, 'italy_papacy', 'sicily', false, false, true, 5],
  ['Otranto', 18.49, 40.15, 'italy_papacy', 'sicily', false, false, true, 5],
  ['Taranto', 17.24, 40.47, 'italy_papacy', 'sicily', false, false, true, 5],
  ['Cosenza', 16.25, 39.3, 'italy_papacy', 'sicily', false, false, false, 4],
  ['Reggio Calabria', 15.65, 38.14, 'italy_papacy', 'sicily', false, false, true, 5],
  ['Foggia', 15.55, 41.46, 'italy_papacy', 'sicily', false, false, false, 4],
  ['L Aquila', 13.4, 42.35, 'italy_papacy', 'sicily', false, false, false, 4],

  // --- HOLY ROMAN EMPIRE (Germany, Low Countries, Burgundy, Switzerland, Austria) ---
  ['Mainz', 8.27, 50.0, 'hre_germany', 'hre', true, true, false, 8],
  ['Aachen', 6.08, 50.78, 'hre_germany', 'hre', false, true, false, 7],
  ['Cologne', 6.96, 50.94, 'hre_germany', 'hre', false, true, false, 8],
  ['Trier', 6.64, 49.76, 'hre_germany', 'hre', false, false, false, 5],
  ['Worms', 8.36, 49.63, 'hre_germany', 'hre', false, false, false, 6],
  ['Speyer', 8.44, 49.32, 'hre_germany', 'hre', false, true, false, 6],
  ['Strasbourg', 7.75, 48.58, 'hre_germany', 'hre', false, false, false, 6],
  ['Frankfurt', 8.68, 50.11, 'hre_germany', 'hre', false, false, false, 6],
  ['Nuremberg', 11.08, 49.45, 'hre_germany', 'hre', false, false, false, 6],
  ['Regensburg', 12.1, 49.01, 'hre_germany', 'hre', false, false, false, 6],
  ['Augsburg', 10.9, 48.37, 'hre_germany', 'hre', false, false, false, 6],
  ['Munich', 11.58, 48.14, 'hre_germany', 'hre', false, false, false, 5],
  ['Vienna', 16.37, 48.21, 'hre_germany', 'hre', false, false, false, 6],
  ['Salzburg', 13.05, 47.8, 'hre_germany', 'hre', false, true, false, 5],
  ['Innsbruck', 11.4, 47.26, 'hre_germany', 'hre', false, false, false, 4],
  ['Graz', 15.44, 47.07, 'hre_germany', 'hre', false, false, false, 4],
  ['Basel', 7.59, 47.56, 'hre_germany', 'hre', false, false, false, 5],
  ['Zurich', 8.54, 47.37, 'hre_germany', 'hre', false, false, false, 5],
  ['Geneva', 6.14, 46.2, 'hre_germany', 'hre', false, false, false, 5],
  ['Besancon', 6.02, 47.24, 'hre_germany', 'hre', false, false, false, 4],
  ['Metz', 6.18, 49.12, 'hre_germany', 'hre', false, false, false, 5],
  ['Utrecht', 5.12, 52.09, 'hre_germany', 'hre', false, false, true, 5],
  ['Antwerp', 4.4, 51.22, 'hre_germany', 'hre', false, false, true, 5],
  ['Bruges', 3.22, 51.21, 'hre_germany', 'france', false, false, true, 6],
  ['Ghent', 3.72, 51.05, 'hre_germany', 'france', false, false, false, 6],
  ['Liege', 5.57, 50.63, 'hre_germany', 'hre', false, false, false, 5],
  ['Bremen', 8.8, 53.08, 'hre_germany', 'hre', false, false, true, 6],
  ['Hamburg', 9.99, 53.55, 'hre_germany', 'hre', false, false, true, 6],
  ['Lubeck', 10.69, 53.87, 'hre_germany', 'hre', false, false, true, 6],
  ['Magdeburg', 11.63, 52.13, 'hre_germany', 'hre', false, true, false, 6],
  ['Goslar', 10.43, 51.91, 'hre_germany', 'hre', false, false, false, 5],
  ['Brunswick', 10.52, 52.27, 'hre_germany', 'hre', false, false, false, 5],
  ['Meissen', 13.48, 51.16, 'hre_germany', 'hre', false, false, false, 5],
  ['Brandenburg', 12.56, 52.41, 'hre_germany', 'hre', false, false, false, 4],
  ['Wurzburg', 9.95, 49.79, 'hre_germany', 'hre', false, false, false, 5],
  ['Bamberg', 10.9, 49.9, 'hre_germany', 'hre', false, false, false, 5],
  ['Passau', 13.45, 48.57, 'hre_germany', 'hre', false, false, false, 4],
  ['Munster', 7.63, 51.96, 'hre_germany', 'hre', false, false, false, 4],
  ['Erfurt', 11.03, 50.98, 'hre_germany', 'hre', false, false, false, 5],
  ['Constance', 9.18, 47.66, 'hre_germany', 'hre', false, false, false, 4],
  ['Lausanne', 6.63, 46.52, 'hre_germany', 'hre', false, false, false, 4],

  // --- FRANCE & AQUITAINE ---
  ['Paris', 2.35, 48.86, 'france_aquitaine', 'france', true, true, false, 9],
  ['Orleans', 1.9, 47.9, 'france_aquitaine', 'france', false, false, false, 6],
  ['Reims', 4.03, 49.26, 'france_aquitaine', 'france', false, true, false, 7],
  ['Calais', 1.85, 50.95, 'france_aquitaine', 'france', false, false, true, 5],
  ['Rouen', 1.1, 49.44, 'france_aquitaine', 'england', false, false, true, 7],
  ['Caen', -0.37, 49.18, 'france_aquitaine', 'england', false, false, true, 5],
  ['Chartres', 1.49, 48.45, 'france_aquitaine', 'france', false, true, false, 5],
  ['Tours', 0.68, 47.39, 'france_aquitaine', 'france', false, false, false, 5],
  ['Angers', -0.55, 47.47, 'france_aquitaine', 'france', false, false, false, 5],
  ['Nantes', -1.55, 47.22, 'france_aquitaine', 'france', false, false, true, 5],
  ['Rennes', -1.68, 48.11, 'france_aquitaine', 'france', false, false, false, 5],
  ['Poitiers', 0.34, 46.58, 'france_aquitaine', 'france', false, false, false, 5],
  ['Bordeaux', -0.58, 44.84, 'france_aquitaine', 'france', false, false, true, 7],
  ['Toulouse', 1.44, 43.6, 'france_aquitaine', 'france', false, false, false, 7],
  ['Narbonne', 3.0, 43.18, 'france_aquitaine', 'france', false, false, true, 5],
  ['Montpellier', 3.88, 43.61, 'france_aquitaine', 'france', false, false, true, 5],
  ['Marseille', 5.37, 43.3, 'france_aquitaine', 'hre', false, false, true, 7],
  ['Avignon', 4.81, 43.95, 'france_aquitaine', 'hre', false, false, false, 5],
  ['Lyon', 4.83, 45.76, 'france_aquitaine', 'hre', false, false, false, 7],
  ['Dijon', 5.04, 47.32, 'france_aquitaine', 'france', false, false, false, 5],
  ['Troyes', 4.07, 48.3, 'france_aquitaine', 'france', false, false, false, 5],
  ['Amiens', 2.3, 49.89, 'france_aquitaine', 'france', false, false, false, 5],
  ['Bourges', 2.4, 47.08, 'france_aquitaine', 'france', false, false, false, 5],
  ['Limoges', 1.26, 45.83, 'france_aquitaine', 'france', false, false, false, 4],
  ['Clermont', 3.08, 45.78, 'france_aquitaine', 'france', false, true, false, 5],
  ['Carcassonne', 2.35, 43.21, 'france_aquitaine', 'france', false, false, false, 5],
  ['Bayonne', -1.47, 43.49, 'france_aquitaine', 'france', false, false, true, 4],
  ['Brest Brittany', -4.48, 48.39, 'france_aquitaine', 'france', false, false, true, 4],
  ['Arles', 4.63, 43.68, 'france_aquitaine', 'hre', false, false, false, 5],

  // --- IBERIA & AL-ANDALUS ---
  ['Toledo', -4.02, 39.86, 'iberia_reconquista', 'castile', true, true, false, 8],
  ['Burgos', -3.7, 42.34, 'iberia_reconquista', 'castile', false, false, false, 6],
  ['Leon', -5.57, 42.6, 'iberia_reconquista', 'castile', false, true, false, 6],
  ['Santiago', -8.54, 42.88, 'iberia_reconquista', 'castile', false, true, true, 6],
  ['Oviedo', -5.84, 43.36, 'iberia_reconquista', 'castile', false, false, false, 5],
  ['Valladolid', -4.72, 41.65, 'iberia_reconquista', 'castile', false, false, false, 5],
  ['Salamanca', -5.66, 40.97, 'iberia_reconquista', 'castile', false, false, false, 5],
  ['Zamora', -5.75, 41.5, 'iberia_reconquista', 'castile', false, false, false, 4],
  ['Coimbra', -8.41, 40.2, 'iberia_reconquista', 'castile', false, false, false, 5],
  ['Porto', -8.62, 41.15, 'iberia_reconquista', 'castile', false, false, true, 5],
  ['Pamplona', -1.65, 42.82, 'iberia_reconquista', 'castile', false, false, false, 5],
  ['Zaragoza', -0.88, 41.65, 'iberia_reconquista', 'almoravid', false, false, false, 6],
  ['Barcelona', 2.17, 41.39, 'iberia_reconquista', 'castile', false, false, true, 7],
  ['Tarragona', 1.24, 41.12, 'iberia_reconquista', 'castile', false, false, true, 5],
  ['Huesca', -0.41, 42.14, 'iberia_reconquista', 'castile', false, false, false, 4],
  ['Jaca', -0.55, 42.57, 'iberia_reconquista', 'castile', false, false, false, 4],
  ['Madrid', -3.7, 40.42, 'iberia_reconquista', 'castile', false, false, false, 5],
  ['Valencia', -0.38, 39.47, 'iberia_reconquista', 'almoravid', false, false, true, 7],
  ['Cordoba', -4.78, 37.89, 'iberia_reconquista', 'almoravid', false, true, false, 8],
  ['Seville', -5.98, 37.39, 'iberia_reconquista', 'almoravid', false, false, true, 8],
  ['Granada', -3.6, 37.18, 'iberia_reconquista', 'almoravid', false, false, false, 7],
  ['Malaga', -4.42, 36.72, 'iberia_reconquista', 'almoravid', false, false, true, 6],
  ['Almeria', -2.46, 36.84, 'iberia_reconquista', 'almoravid', false, false, true, 5],
  ['Murcia', -1.13, 37.99, 'iberia_reconquista', 'almoravid', false, false, false, 5],
  ['Algeciras', -5.45, 36.13, 'iberia_reconquista', 'almoravid', false, false, true, 5],
  ['Cadiz', -6.29, 36.53, 'iberia_reconquista', 'almoravid', false, false, true, 5],
  ['Lisbon', -9.14, 38.72, 'iberia_reconquista', 'almoravid', false, false, true, 7],
  ['Badajoz', -6.97, 38.88, 'iberia_reconquista', 'almoravid', false, false, false, 5],
  ['Merida', -6.34, 38.92, 'iberia_reconquista', 'almoravid', false, false, false, 5],
  ['Faro', -7.93, 37.02, 'iberia_reconquista', 'almoravid', false, false, true, 4],
  ['Jaen', -3.79, 37.78, 'iberia_reconquista', 'almoravid', false, false, false, 4],
  ['Cuenca', -2.14, 40.07, 'iberia_reconquista', 'almoravid', false, false, false, 4],

  // --- BRITISH ISLES: EXACT 95 ANCHORS (68 Britain lk=3 + 27 Ireland lk=4) ---
  // England (44) & Wales (6) & Scotland (18) on landId = 3
  ['London', -0.12, 51.51, 'british_isles', 'england', true, true, true, 9, 3],
  ['Winchester', -1.31, 51.06, 'british_isles', 'england', false, false, false, 7, 3],
  ['Canterbury', 1.08, 51.28, 'british_isles', 'england', false, true, false, 6, 3],
  ['Dover', 1.31, 51.13, 'british_isles', 'england', false, false, true, 5, 3],
  ['York', -1.08, 53.96, 'british_isles', 'england', false, true, false, 7, 3],
  ['Oxford', -1.25, 51.75, 'british_isles', 'england', false, false, false, 5, 3],
  ['Cambridge', 0.12, 52.2, 'british_isles', 'england', false, false, false, 4, 3],
  ['Norwich', 1.3, 52.63, 'british_isles', 'england', false, false, true, 6, 3],
  ['Lincoln', -0.54, 53.23, 'british_isles', 'england', false, false, false, 5, 3],
  ['Bristol', -2.59, 51.45, 'british_isles', 'england', false, false, true, 6, 3],
  ['Exeter', -3.53, 50.72, 'british_isles', 'england', false, false, true, 5, 3],
  ['Plymouth', -4.14, 50.37, 'british_isles', 'england', false, false, true, 4, 3],
  ['Truro', -5.05, 50.26, 'british_isles', 'england', false, false, true, 3, 3],
  ['Gloucester', -2.24, 51.86, 'british_isles', 'england', false, false, false, 4, 3],
  ['Worcester', -2.22, 52.19, 'british_isles', 'england', false, false, false, 4, 3],
  ['Hereford', -2.71, 52.06, 'british_isles', 'england', false, false, false, 4, 3],
  ['Shrewsbury', -2.75, 52.71, 'british_isles', 'england', false, false, false, 4, 3],
  ['Chester', -2.89, 53.19, 'british_isles', 'england', false, false, true, 5, 3],
  ['Warwick', -1.58, 52.28, 'british_isles', 'england', false, false, false, 4, 3],
  ['Leicester', -1.13, 52.63, 'british_isles', 'england', false, false, false, 4, 3],
  ['Nottingham', -1.15, 52.95, 'british_isles', 'england', false, false, false, 5, 3],
  ['Derby', -1.47, 52.92, 'british_isles', 'england', false, false, false, 4, 3],
  ['Northampton', -0.9, 52.24, 'british_isles', 'england', false, false, false, 4, 3],
  ['Peterborough', -0.24, 52.57, 'british_isles', 'england', false, false, false, 4, 3],
  ['Ely', 0.26, 52.4, 'british_isles', 'england', false, false, false, 4, 3],
  ['Ipswich', 1.15, 52.06, 'british_isles', 'england', false, false, true, 4, 3],
  ['Colchester', 0.9, 51.89, 'british_isles', 'england', false, false, false, 4, 3],
  ['Rochester', 0.51, 51.39, 'british_isles', 'england', false, false, false, 4, 3],
  ['Hastings', 0.57, 50.85, 'british_isles', 'england', false, false, true, 4, 3],
  ['Chichester', -0.78, 50.84, 'british_isles', 'england', false, false, true, 3, 3],
  ['Salisbury', -1.79, 51.07, 'british_isles', 'england', false, false, false, 4, 3],
  ['Dorchester', -2.44, 50.71, 'british_isles', 'england', false, false, true, 3, 3],
  ['Bath', -2.36, 51.38, 'british_isles', 'england', false, false, false, 4, 3],
  ['Taunton', -3.1, 51.01, 'british_isles', 'england', false, false, false, 3, 3],
  ['Durham', -1.58, 54.78, 'british_isles', 'england', false, true, false, 5, 3],
  ['Newcastle', -1.61, 54.98, 'british_isles', 'england', false, false, true, 5, 3],
  ['Carlisle', -2.93, 54.89, 'british_isles', 'england', false, false, false, 4, 3],
  ['Lancaster', -2.8, 54.05, 'british_isles', 'england', false, false, true, 4, 3],
  ['Scarborough', -0.4, 54.28, 'british_isles', 'england', false, false, true, 3, 3],
  ['Hull', -0.34, 53.74, 'british_isles', 'england', false, false, true, 4, 3],
  ['Stafford', -2.12, 52.81, 'british_isles', 'england', false, false, false, 3, 3],
  ['Bedford', -0.47, 52.14, 'british_isles', 'england', false, false, false, 3, 3],
  ['Bamborough', -1.72, 55.61, 'british_isles', 'england', false, false, true, 4, 3],
  ['Preston', -2.7, 53.76, 'british_isles', 'england', false, false, false, 3, 3],
  ['Cardiff', -3.18, 51.48, 'british_isles', 'england', false, false, true, 4, 3],
  ['Swansea', -3.94, 51.62, 'british_isles', 'england', false, false, true, 3, 3],
  ['Pembroke', -4.92, 51.67, 'british_isles', 'england', false, false, true, 4, 3],
  ['Aberystwyth', -4.08, 52.41, 'british_isles', 'england', false, false, true, 3, 3],
  ['Caernarfon', -4.27, 53.14, 'british_isles', 'england', false, false, true, 3, 3],
  ['Bangor Wales', -4.13, 53.23, 'british_isles', 'england', false, false, true, 3, 3],
  ['Edinburgh', -3.19, 55.95, 'british_isles', 'scotland', true, true, true, 7, 3],
  ['Berwick', -2.0, 55.77, 'british_isles', 'scotland', false, false, true, 4, 3],
  ['Roxburgh', -2.47, 55.58, 'british_isles', 'scotland', false, false, false, 4, 3],
  ['Glasgow', -4.25, 55.86, 'british_isles', 'scotland', false, false, true, 5, 3],
  ['Stirling', -3.94, 56.12, 'british_isles', 'scotland', false, false, false, 5, 3],
  ['Scone', -3.4, 56.42, 'british_isles', 'scotland', false, true, false, 5, 3],
  ['Perth', -3.43, 56.4, 'british_isles', 'scotland', false, false, false, 4, 3],
  ['Dundee', -2.97, 56.46, 'british_isles', 'scotland', false, false, true, 4, 3],
  ['Aberdeen', -2.09, 57.15, 'british_isles', 'scotland', false, false, true, 5, 3],
  ['Inverness', -4.22, 57.48, 'british_isles', 'scotland', false, false, true, 4, 3],
  ['Elgin', -3.31, 57.65, 'british_isles', 'scotland', false, false, false, 3, 3],
  ['Dornoch', -4.03, 57.88, 'british_isles', 'scotland', false, false, true, 3, 3],
  ['Wick', -3.1, 58.44, 'british_isles', 'scotland', false, false, true, 3, 3],
  ['Dingwall', -4.43, 57.6, 'british_isles', 'scotland', false, false, false, 3, 3],
  ['Oban', -5.47, 56.42, 'british_isles', 'norway', false, false, true, 3, 3],
  ['Ayr', -4.63, 55.46, 'british_isles', 'scotland', false, false, true, 4, 3],
  ['Dumfries', -3.61, 55.07, 'british_isles', 'scotland', false, false, false, 4, 3],
  ['Fort William', -5.11, 56.82, 'british_isles', 'scotland', false, false, false, 3, 3],
  // Ireland (27) on landId = 4
  ['Dublin', -6.26, 53.35, 'british_isles', 'norway', false, true, true, 6, 4],
  ['Waterford', -7.11, 52.26, 'british_isles', 'norway', false, false, true, 5, 4],
  ['Cork', -8.47, 51.9, 'british_isles', 'england', false, false, true, 5, 4],
  ['Limerick', -8.63, 52.66, 'british_isles', 'norway', false, false, true, 5, 4],
  ['Galway', -9.05, 53.27, 'british_isles', 'scotland', false, false, true, 4, 4],
  ['Armagh', -6.65, 54.35, 'british_isles', 'scotland', false, true, false, 5, 4],
  ['Belfast', -5.93, 54.6, 'british_isles', 'scotland', false, false, true, 4, 4],
  ['Downpatrick', -5.72, 54.33, 'british_isles', 'scotland', false, false, true, 3, 4],
  ['Derry', -7.32, 55.0, 'british_isles', 'scotland', false, false, true, 4, 4],
  ['Donegal', -8.11, 54.65, 'british_isles', 'scotland', false, false, true, 3, 4],
  ['Sligo', -8.47, 54.27, 'british_isles', 'scotland', false, false, true, 3, 4],
  ['Westport', -9.52, 53.8, 'british_isles', 'scotland', false, false, true, 2, 4],
  ['Athlone', -7.94, 53.42, 'british_isles', 'scotland', false, false, false, 3, 4],
  ['Kilkenny', -7.25, 52.65, 'british_isles', 'england', false, false, false, 4, 4],
  ['Wexford', -6.46, 52.34, 'british_isles', 'norway', false, false, true, 4, 4],
  ['Drogheda', -6.35, 53.72, 'british_isles', 'england', false, false, true, 4, 4],
  ['Dundalk', -6.4, 54.0, 'british_isles', 'scotland', false, false, true, 3, 4],
  ['Kildare', -6.91, 53.16, 'british_isles', 'england', false, false, false, 3, 4],
  ['Cashel', -7.89, 52.52, 'british_isles', 'england', false, true, false, 4, 4],
  ['Tipperary', -8.16, 52.47, 'british_isles', 'england', false, false, false, 3, 4],
  ['Tralee', -9.7, 52.27, 'british_isles', 'england', false, false, true, 3, 4],
  ['Killarney', -9.5, 52.06, 'british_isles', 'england', false, false, false, 3, 4],
  ['Ennis', -8.98, 52.84, 'british_isles', 'scotland', false, false, false, 3, 4],
  ['Tuam', -8.85, 53.51, 'british_isles', 'scotland', false, false, false, 3, 4],
  ['Roscommon', -8.19, 53.63, 'british_isles', 'scotland', false, false, false, 3, 4],
  ['Cavan', -7.36, 53.99, 'british_isles', 'scotland', false, false, false, 2, 4],
  ['Clonmel', -7.7, 52.35, 'british_isles', 'england', false, false, false, 3, 4],

  // --- POLAND, HUNGARY & BOHEMIA ---
  ['Krakow', 19.94, 50.06, 'poland_hungary_bohemia', 'poland', true, true, false, 8],
  ['Gniezno', 17.6, 52.53, 'poland_hungary_bohemia', 'poland', false, true, false, 6],
  ['Poznan', 16.93, 52.41, 'poland_hungary_bohemia', 'poland', false, false, false, 6],
  ['Wroclaw', 17.04, 51.11, 'poland_hungary_bohemia', 'poland', false, false, false, 6],
  ['Gdansk', 18.65, 54.35, 'poland_hungary_bohemia', 'poland', false, false, true, 6],
  ['Plock', 19.7, 52.55, 'poland_hungary_bohemia', 'poland', false, false, false, 5],
  ['Sandomierz', 21.75, 50.68, 'poland_hungary_bohemia', 'poland', false, false, false, 5],
  ['Lublin', 22.57, 51.25, 'poland_hungary_bohemia', 'poland', false, false, false, 4],
  ['Warsaw', 21.01, 52.23, 'poland_hungary_bohemia', 'poland', false, false, false, 4],
  ['Torun', 18.6, 53.01, 'poland_hungary_bohemia', 'poland', false, false, false, 4],
  ['Szczecin', 14.55, 53.43, 'poland_hungary_bohemia', 'poland', false, false, true, 5],
  ['Prague', 14.44, 50.08, 'poland_hungary_bohemia', 'hre', false, true, false, 7],
  ['Brno', 16.61, 49.2, 'poland_hungary_bohemia', 'hre', false, false, false, 5],
  ['Olomouc', 17.25, 49.59, 'poland_hungary_bohemia', 'hre', false, false, false, 4],
  ['Plzen', 13.38, 49.74, 'poland_hungary_bohemia', 'hre', false, false, false, 4],
  ['Esztergom', 18.74, 47.79, 'poland_hungary_bohemia', 'hungary', true, true, false, 7],
  ['Buda', 19.04, 47.5, 'poland_hungary_bohemia', 'hungary', false, false, false, 6],
  ['Szekesfehervar', 18.42, 47.19, 'poland_hungary_bohemia', 'hungary', false, true, false, 5],
  ['Pressburg', 17.11, 48.15, 'poland_hungary_bohemia', 'hungary', false, false, false, 5],
  ['Gyor', 17.63, 47.69, 'poland_hungary_bohemia', 'hungary', false, false, false, 4],
  ['Pecs', 18.23, 46.07, 'poland_hungary_bohemia', 'hungary', false, false, false, 5],
  ['Szeged', 20.15, 46.25, 'poland_hungary_bohemia', 'hungary', false, false, false, 4],
  ['Debrecen', 21.63, 47.53, 'poland_hungary_bohemia', 'hungary', false, false, false, 4],
  ['Gyulafehervar', 23.58, 46.07, 'poland_hungary_bohemia', 'hungary', false, false, false, 5],
  ['Kolozsvar', 23.6, 46.77, 'poland_hungary_bohemia', 'hungary', false, false, false, 4],
  ['Kassa', 21.26, 48.72, 'poland_hungary_bohemia', 'hungary', false, false, false, 4],
  ['Nagyvarad', 21.92, 47.05, 'poland_hungary_bohemia', 'hungary', false, false, false, 4],
  ['Nitra', 18.08, 48.31, 'poland_hungary_bohemia', 'hungary', false, false, false, 4],

  // --- SCANDINAVIA & BALTICS (+ Zealand landId=11) ---
  ['Roskilde', 12.08, 55.64, 'scandinavia_baltics', 'denmark', true, true, true, 7, 11],
  ['Copenhagen', 12.5, 55.68, 'scandinavia_baltics', 'denmark', false, false, true, 5, 11],
  ['Ringsted', 11.78, 55.44, 'scandinavia_baltics', 'denmark', false, false, false, 4, 11],
  ['Aarhus', 10.2, 56.16, 'scandinavia_baltics', 'denmark', false, false, true, 5],
  ['Ribe', 8.76, 55.33, 'scandinavia_baltics', 'denmark', false, false, true, 5],
  ['Viborg', 9.4, 56.45, 'scandinavia_baltics', 'denmark', false, false, false, 4],
  ['Aalborg', 9.92, 57.05, 'scandinavia_baltics', 'denmark', false, false, true, 4],
  ['Schleswig', 9.56, 54.52, 'scandinavia_baltics', 'denmark', false, false, true, 5],
  ['Lund', 13.19, 55.7, 'scandinavia_baltics', 'denmark', false, true, false, 6],
  ['Malmo', 13.0, 55.61, 'scandinavia_baltics', 'denmark', false, false, true, 4],
  ['Sigtuna', 17.72, 59.62, 'scandinavia_baltics', 'sweden', true, true, true, 6],
  ['Uppsala', 17.64, 59.86, 'scandinavia_baltics', 'sweden', false, true, false, 5],
  ['Stockholm', 18.07, 59.33, 'scandinavia_baltics', 'sweden', false, false, true, 5],
  ['Skara', 13.44, 58.39, 'scandinavia_baltics', 'sweden', false, false, false, 4],
  ['Linkoping', 15.63, 58.41, 'scandinavia_baltics', 'sweden', false, false, false, 4],
  ['Kalmar', 16.36, 56.66, 'scandinavia_baltics', 'sweden', false, false, true, 5],
  ['Lulea', 20.3, 62.6, 'scandinavia_baltics', 'sweden', false, false, true, 3],
  ['Norrkoping', 16.18, 58.59, 'scandinavia_baltics', 'sweden', false, false, true, 4],
  ['Jonkoping', 14.16, 57.78, 'scandinavia_baltics', 'sweden', false, false, false, 3],
  ['Gothenburg', 11.97, 57.71, 'scandinavia_baltics', 'sweden', false, false, true, 4],
  ['Bergen', 5.32, 60.39, 'scandinavia_baltics', 'norway', true, false, true, 7],
  ['Nidaros', 10.4, 63.43, 'scandinavia_baltics', 'norway', false, true, true, 6],
  ['Oslo', 10.75, 59.91, 'scandinavia_baltics', 'norway', false, false, true, 5],
  ['Stavanger', 5.73, 58.97, 'scandinavia_baltics', 'norway', false, false, true, 5],
  ['Alesund', 6.15, 62.47, 'scandinavia_baltics', 'norway', false, false, true, 3],
  ['Tonsberg', 10.41, 59.27, 'scandinavia_baltics', 'norway', false, false, true, 4],
  ['Kristiansand', 8.0, 58.15, 'scandinavia_baltics', 'norway', false, false, true, 3],
  ['Hamar', 11.07, 60.79, 'scandinavia_baltics', 'norway', false, false, false, 3],
  ['Turku', 22.27, 60.45, 'scandinavia_baltics', 'sweden', false, false, true, 4],
  ['Viipuri', 28.75, 60.71, 'scandinavia_baltics', 'rus', false, false, true, 4],
  ['Reval', 24.75, 59.44, 'scandinavia_baltics', 'denmark', false, false, true, 4],
  ['Riga', 24.11, 56.95, 'scandinavia_baltics', 'poland', false, false, true, 5],
  ['Vilnius', 25.28, 54.69, 'scandinavia_baltics', 'poland', false, false, false, 4],
  ['Kaunas', 23.9, 54.9, 'scandinavia_baltics', 'poland', false, false, false, 4],
  ['Klaipeda', 21.14, 55.71, 'scandinavia_baltics', 'poland', false, false, true, 4],
  ['Tartu', 26.72, 58.38, 'scandinavia_baltics', 'rus', false, false, false, 4],
  ['Konigsberg', 20.51, 54.71, 'scandinavia_baltics', 'poland', false, false, true, 5],
  ['Kexholm', 30.13, 61.03, 'scandinavia_baltics', 'rus', false, false, false, 3],
  ['Aland', 21.9, 61.5, 'scandinavia_baltics', 'sweden', false, false, true, 3],
  ['Helsinki', 24.94, 60.17, 'scandinavia_baltics', 'sweden', false, false, true, 3],

  // --- MEDITERRANEAN ISLANDS: EXACT 50 ANCHORS ---
  // Sicily (16, landId = 5)
  ['Palermo', 13.36, 38.12, 'mediterranean_islands', 'sicily', true, true, true, 8, 5],
  ['Messina', 15.55, 38.19, 'mediterranean_islands', 'sicily', false, false, true, 6, 5],
  ['Syracuse', 15.29, 37.08, 'mediterranean_islands', 'sicily', false, false, true, 6, 5],
  ['Catania', 15.09, 37.5, 'mediterranean_islands', 'sicily', false, false, true, 5, 5],
  ['Agrigento', 13.58, 37.31, 'mediterranean_islands', 'sicily', false, false, true, 4, 5],
  ['Trapani', 12.52, 38.02, 'mediterranean_islands', 'sicily', false, false, true, 5, 5],
  ['Mazara', 12.59, 37.65, 'mediterranean_islands', 'sicily', false, false, true, 4, 5],
  ['Enna', 14.28, 37.57, 'mediterranean_islands', 'sicily', false, false, false, 4, 5],
  ['Cefalu', 14.02, 38.04, 'mediterranean_islands', 'sicily', false, false, true, 3, 5],
  ['Taormina', 15.29, 37.85, 'mediterranean_islands', 'sicily', false, false, true, 3, 5],
  ['Ragusa Sicily', 14.72, 36.93, 'mediterranean_islands', 'sicily', false, false, false, 3, 5],
  ['Modica', 14.76, 36.86, 'mediterranean_islands', 'sicily', false, false, false, 3, 5],
  ['Gela', 14.25, 37.07, 'mediterranean_islands', 'sicily', false, false, true, 3, 5],
  ['Termini', 13.7, 37.98, 'mediterranean_islands', 'sicily', false, false, true, 3, 5],
  ['Milazzo', 15.24, 38.22, 'mediterranean_islands', 'sicily', false, false, true, 3, 5],
  ['Noto', 15.07, 36.89, 'mediterranean_islands', 'sicily', false, false, false, 3, 5],
  // Sardinia (12, landId = 6)
  ['Cagliari', 9.12, 39.22, 'mediterranean_islands', 'sicily', false, false, true, 5, 6],
  ['Sassari', 8.56, 40.73, 'mediterranean_islands', 'venice', false, false, false, 4, 6],
  ['Oristano', 8.59, 39.9, 'mediterranean_islands', 'sicily', false, false, true, 4, 6],
  ['Alghero', 8.32, 40.56, 'mediterranean_islands', 'venice', false, false, true, 3, 6],
  ['Olbia', 9.5, 40.92, 'mediterranean_islands', 'venice', false, false, true, 3, 6],
  ['Nuoro', 9.33, 40.32, 'mediterranean_islands', 'sicily', false, false, false, 3, 6],
  ['Iglesias', 8.54, 39.31, 'mediterranean_islands', 'sicily', false, false, false, 3, 6],
  ['Bosa', 8.5, 40.3, 'mediterranean_islands', 'sicily', false, false, true, 2, 6],
  ['Tortoli', 9.66, 39.93, 'mediterranean_islands', 'sicily', false, false, true, 2, 6],
  ['Tempio', 9.1, 40.9, 'mediterranean_islands', 'venice', false, false, false, 2, 6],
  ['Carbonia', 8.52, 39.17, 'mediterranean_islands', 'sicily', false, false, false, 2, 6],
  ['Ozieri', 9.0, 40.58, 'mediterranean_islands', 'venice', false, false, false, 2, 6],
  // Corsica (6, landId = 7)
  ['Bastia', 9.45, 42.7, 'mediterranean_islands', 'hre', false, false, true, 4, 7],
  ['Ajaccio', 8.74, 41.92, 'mediterranean_islands', 'hre', false, false, true, 4, 7],
  ['Bonifacio', 9.16, 41.39, 'mediterranean_islands', 'hre', false, false, true, 3, 7],
  ['Calvi', 8.76, 42.57, 'mediterranean_islands', 'hre', false, false, true, 3, 7],
  ['Corte', 9.15, 42.31, 'mediterranean_islands', 'hre', false, false, false, 3, 7],
  ['Aleria', 9.51, 42.11, 'mediterranean_islands', 'hre', false, false, true, 2, 7],
  // Crete (10, landId = 8)
  ['Candia', 25.13, 35.34, 'mediterranean_islands', 'byzantium', false, false, true, 5, 8],
  ['Chania', 24.02, 35.51, 'mediterranean_islands', 'byzantium', false, false, true, 4, 8],
  ['Rethymno', 24.47, 35.37, 'mediterranean_islands', 'byzantium', false, false, true, 3, 8],
  ['Ierapetra', 25.74, 35.01, 'mediterranean_islands', 'byzantium', false, false, true, 3, 8],
  ['Sitia', 26.1, 35.21, 'mediterranean_islands', 'byzantium', false, false, true, 3, 8],
  ['Gortyn', 24.95, 35.06, 'mediterranean_islands', 'byzantium', false, false, false, 3, 8],
  ['Kissamos', 23.65, 35.49, 'mediterranean_islands', 'byzantium', false, false, true, 2, 8],
  ['Kastelli', 25.34, 35.21, 'mediterranean_islands', 'byzantium', false, false, false, 2, 8],
  ['Knossos', 25.16, 35.29, 'mediterranean_islands', 'byzantium', false, false, false, 2, 8],
  ['Elounda', 25.72, 35.26, 'mediterranean_islands', 'byzantium', false, false, true, 2, 8],
  // Mallorca / Balearics (4, landId = 9)
  ['Palma', 2.65, 39.57, 'mediterranean_islands', 'almoravid', false, false, true, 5, 9],
  ['Alcudia', 3.12, 39.85, 'mediterranean_islands', 'almoravid', false, false, true, 3, 9],
  ['Manacor', 3.21, 39.57, 'mediterranean_islands', 'almoravid', false, false, false, 3, 9],
  ['Inca', 2.91, 39.72, 'mediterranean_islands', 'almoravid', false, false, false, 2, 9],
  // Rhodes (2, landId = 10)
  ['Rhodes', 28.22, 36.44, 'mediterranean_islands', 'byzantium', false, false, true, 5, 10],
  ['Lindos', 28.09, 36.09, 'mediterranean_islands', 'byzantium', false, false, true, 3, 10],

  // --- MAGHREB & IFRIQIYA COAST (Almoravids + Fatimid Cyrenaica) ---
  ['Marrakesh', -7.98, 31.63, 'maghreb_coast', 'almoravid', true, true, false, 8],
  ['Fez', -5.0, 34.03, 'maghreb_coast', 'almoravid', false, true, false, 7],
  ['Tangier', -5.81, 35.76, 'maghreb_coast', 'almoravid', false, false, true, 6],
  ['Ceuta', -5.31, 35.89, 'maghreb_coast', 'almoravid', false, false, true, 5],
  ['Rabat', -6.84, 34.02, 'maghreb_coast', 'almoravid', false, false, true, 5],
  ['Tlemcen', -1.32, 34.88, 'maghreb_coast', 'almoravid', false, false, false, 6],
  ['Oran', -0.63, 35.7, 'maghreb_coast', 'almoravid', false, false, true, 5],
  ['Algiers', 3.06, 36.75, 'maghreb_coast', 'almoravid', false, false, true, 6],
  ['Bejaia', 5.08, 36.75, 'maghreb_coast', 'almoravid', false, false, true, 5],
  ['Constantine', 6.61, 36.37, 'maghreb_coast', 'almoravid', false, false, false, 5],
  ['Tunis', 10.18, 36.8, 'maghreb_coast', 'almoravid', false, false, true, 7],
  ['Kairouan', 10.1, 35.68, 'maghreb_coast', 'almoravid', false, true, false, 6],
  ['Mahdia', 11.06, 35.5, 'maghreb_coast', 'almoravid', false, false, true, 5],
  ['Gabes', 10.1, 33.88, 'maghreb_coast', 'almoravid', false, false, true, 4],
  ['Tripoli Maghreb', 13.19, 32.89, 'maghreb_coast', 'fatimid', false, false, true, 6],
  ['Leptis', 14.29, 32.64, 'maghreb_coast', 'fatimid', false, false, true, 4],
  ['Syrte', 16.59, 31.21, 'maghreb_coast', 'fatimid', false, false, true, 3],
  ['Benghazi', 20.07, 32.12, 'maghreb_coast', 'fatimid', false, false, true, 5],
  ['Barqa', 20.9, 32.49, 'maghreb_coast', 'fatimid', false, false, false, 4],
  ['Derna', 22.64, 32.76, 'maghreb_coast', 'fatimid', false, false, true, 4],
];

// Unique historical filler names for all non-pure-anchor European regions
export const EUR_EXTRA_NAMES = {
  balkans_greece: [
    'Serres', 'Kavala', 'Xanthi', 'Komotini', 'Mesembria', 'Sozopol', 'Anchialos', 'Stara Zagora', 'Sliven', 'Yambol',
    'Shumen', 'Ruse', 'Pleven', 'Lovech', 'Montana', 'Kratovo', 'Bitola', 'Prilep', 'Veles', 'Shtip',
    'Kastoria', 'Edessa Maced', 'Veria', 'Trikala', 'Lamia', 'Naupaktos', 'Arta', 'Butrint', 'Berat', 'Kruja',
    'Shkoder', 'Bar', 'Kotor', 'Mostar', 'Sarajevo', 'Sirmium', 'Osijek', 'Sisak', 'Senj', 'Rijeka',
    'Pula', 'Sibenik', 'Trogir', 'Ohrid South', 'Kalamata', 'Sparta', 'Megara', 'Delphi', 'Volos', 'Preveza',
    'Gjirokaster', 'Elbasan', 'Prizren', 'Pristina', 'Kraljevo',
  ],
  italy_papacy: [
    'Como', 'Bergamo', 'Cremona', 'Lodi', 'Novara', 'Vercelli', 'Asti', 'Alessandria', 'Cuneo', 'Savona',
    'Albenga', 'Piacenza', 'Reggio Emilia', 'Rimini', 'Pesaro', 'Urbino', 'Fermo', 'Ascoli', 'Orvieto', 'Assisi',
    'Foligno', 'Terni', 'Rieti', 'Tivoli', 'Ostia', 'Gaeta', 'Aversa', 'Avellino', 'Ariano', 'Melfi',
    'Venosa', 'Matera', 'Potenza', 'Rossano', 'Crotone', 'Catanzaro', 'Tropea', 'Lecce', 'Oria', 'Trani',
    'Barletta', 'Manfredonia', 'Lucera', 'Termoli', 'Chieti', 'Sulmona', 'Pistoia', 'Arezzo', 'Cortona', 'Grosseto',
    'Volterra', 'Vicenza', 'Belluno', 'Udine', 'Gorizia', 'Trieste', 'Trento', 'Bolzano', 'Aosta', 'Ivrea',
    'Susa', 'Imola', 'Faenza', 'Cesena', 'Forli', 'Rovigo', 'Chioggia', 'Grado', 'Gubbio', 'Narni',
    'Sorrento', 'Ischia', 'Nocera', 'Siponto', 'Castrovillari',
  ],
  hre_germany: [
    'Koblenz', 'Bonn', 'Dusseldorf', 'Dortmund', 'Essen', 'Osnabruck', 'Bielefeld', 'Paderborn', 'Kassel', 'Marburg',
    'Fulda', 'Aschaffenburg', 'Heidelberg', 'Karlsruhe', 'Freiburg', 'Stuttgart', 'Ulm', 'Tubingen', 'Rottweil', 'Kempten',
    'Ingolstadt', 'Landshut', 'Freising', 'Rosenheim', 'Linz', 'Krems', 'St Polten', 'Villach', 'Klagenfurt', 'Brixen',
    'Chur', 'Lucerne', 'Bern', 'Fribourg', 'Sion', 'Neuchatel', 'Colmar', 'Mulhouse', 'Nancy', 'Toul',
    'Verdun', 'Luxembourg', 'Namur', 'Mons', 'Brussels', 'Leuven', 'Mechelen', 'Breda', 'Nijmegen', 'Arnhem',
    'Zwolle', 'Groningen', 'Leeuwarden', 'Oldenburg', 'Stade', 'Verden', 'Hanover', 'Hildesheim', 'Celle', 'Luneburg',
    'Schwerin', 'Wismar', 'Rostock', 'Stralsund', 'Stendal', 'Halberstadt', 'Quedlinburg', 'Halle', 'Leipzig', 'Naumburg',
    'Merseburg', 'Jena', 'Weimar', 'Gotha', 'Eisenach', 'Coburg', 'Bayreuth', 'Rothenburg', 'Nordlingen', 'Eichstatt',
    'Cheb', 'Eger', 'Bautzen', 'Gorlitz', 'Havelberg', 'Potsdam', 'Tangermunde', 'Minden', 'Soest', 'Kleve',
    'Maastricht', 'Dordrecht', 'Haarlem', 'Leiden', 'Delft',
  ],
  france_aquitaine: [
    'Arras', 'Lille', 'Cambrai', 'Laon', 'Soissons', 'Senlis', 'Beauvais', 'Abbeville', 'Dieppe', 'Evreux',
    'Alencon', 'Le Mans', 'Laval', 'Vannes', 'Quimper', 'St Malo', 'Blois', 'Vendome', 'Saumur', 'La Rochelle',
    'Saintes', 'Angouleme', 'Perigueux', 'Cahors', 'Rodez', 'Albi', 'Castres', 'Foix', 'Pau', 'Auch',
    'Agen', 'Montauban', 'Nimes', 'Beziers', 'Perpignan', 'Valence', 'Grenoble', 'Chambery', 'Macon', 'Autun',
    'Nevers', 'Sens', 'Auxerre', 'Chaumont', 'Langres', 'Chalons', 'Melun', 'Meaux', 'Compiegne', 'Noyon',
    'St Quentin', 'Boulogne', 'Moulins', 'Riom', 'Le Puy', 'Mende', 'Cavaillon', 'Aix', 'Toulon', 'Nice',
    'Orange', 'Vienne', 'Bourg', 'Dole', 'Vesoul',
  ],
  iberia_reconquista: [
    'Astorga', 'Palencia', 'Soria', 'Logrono', 'Vitoria', 'Bilbao', 'Santander', 'Lugo', 'Ourense', 'Vigo',
    'Braga', 'Guimaraes', 'Viseu', 'Aveiro', 'Santarem', 'Evora', 'Beja', 'Elvas', 'Caceres', 'Plasencia',
    'Avila', 'Segovia', 'Siguenza', 'Guadalajara', 'Alcala', 'Talavera', 'Ciudad Real', 'Albacete', 'Teruel', 'Calatayud',
    'Lleida', 'Girona', 'Tortosa Ebro', 'Castellon', 'Xativa', 'Alicante', 'Elche', 'Orihuela', 'Cartagena', 'Lorca',
    'Baza', 'Guadix', 'Ronda', 'Antequera', 'Huelva', 'Niebla', 'Carmona', 'Ecija', 'Baeza', 'Ubeda',
    'Andujar', 'Calatrava', 'Almodovar', 'Tudela', 'Estella', 'Calahorra', 'Najera', 'Haro', 'Gijon', 'Ponferrada',
    'Braganca', 'Lamego', 'Leiria', 'Silves', 'Tavira', 'Beira', 'Tarazona', 'Barbastro', 'Balaguer', 'Manresa',
    'Vic', 'Ripoll', 'Urgell', 'Solsona', 'Denia',
  ],
  british_isles: [],
  poland_hungary_bohemia: [
    'Kalisz', 'Sieradz', 'Leczyca', 'Inowroclaw', 'Bydgoszcz', 'Kruszwica', 'Ciechanow', 'Lomza', 'Pultusk', 'Radom',
    'Kielce', 'Tarnow', 'Przemysl', 'Opole', 'Legnica', 'Glogow', 'Zielona', 'Kolobrzeg', 'Koszalin', 'Slupsk',
    'Elblag', 'Malbork', 'Chelmno', 'Grudziadz', 'Wloclawek', 'Kutno', 'Rawa', 'Sochaczew', 'Opoczno', 'Wislica',
    'Czestochowa', 'Bytom', 'Znojmo', 'Jihlava', 'Ceske Budejovice', 'Hradec Kralove', 'Litomerice', 'Kutna Hora', 'Trencin', 'Kosice',
    'Eger Hung', 'Tokaj', 'Miskolc', 'Sopron', 'Szombathely', 'Veszprem', 'Kalocsa', 'Temesvar', 'Arad', 'Szolnok',
    'Visegrad', 'Vac', 'Cegl', 'Kaposvar', 'Zalaegerszeg',
  ],
  scandinavia_baltics: [
    'Kolding', 'Odense', 'Vejle', 'Horsens', 'Randers', 'Skagen', 'Tonder', 'Flensburg', 'Helsingborg', 'Halmstad',
    'Varberg', 'Kalmar West', 'Vaxjo', 'Karlskrona', 'Visby', 'Orebro', 'Vasteras', 'Gavle', 'Sundsvall', 'Harnosand',
    'Umea', 'Ostersund', 'Falun', 'Karlstad', 'Arboga', 'Strangnas', 'Nykoping', 'Soderkoping', 'Vimmerby', 'Ystad',
    'Trelleborg', 'Kungalv', 'Sarpsborg', 'Skien', 'Drammen', 'Fredrikstad', 'Lillehammer', 'Molde', 'Voss', 'Odda',
    'Mandal', 'Arendal', 'Roros', 'Porvoo', 'Rauma', 'Pori', 'Vaasa', 'Hameenlinna', 'Savonlinna', 'Sortavala',
    'Käkisalmi', 'Narva', 'Pernau', 'Fellin', 'Haapsalu', 'Wenden', 'Wolmar', 'Daugavpils', 'Jelgava', 'Liepaja',
    'Ventspils', 'Trakai', 'Gardinas', 'Panevezys', 'Siauliai', 'Tilsit', 'Marienburg', 'Braunsberg', 'Memel', 'Parnu',
    'Kuressaare', 'Hiiumaa', 'Boras', 'Taby', 'Korsor',
  ],
  mediterranean_islands: [],
  maghreb_coast: [
    'Agadir', 'Essaouira', 'Safi', 'Mazagan', 'Salé', 'Larache', 'Tetouan', 'Melilla', 'Oujda', 'Nedroma',
    'Tenes', 'Cherchell', 'Dellys', 'Jijel', 'Annaba', 'Bizerte', 'Sousse', 'Sfax', 'Djerba', 'Tozeur',
    'Gafsa', 'Misrata', 'Zuwara', 'Brega', 'Ajdabiya', 'Tolmeita', 'Apollonia', 'Tobruk', 'Meknes', 'Taza',
  ],
};

export const EUR_MAJOR_FORTS = new Set([
  'Rome', 'Venice', 'Milan', 'Genoa', 'Pisa', 'Florence', 'Naples', 'Bari', 'Palermo', 'Messina', 'Syracuse',
  'Mainz', 'Cologne', 'Aachen', 'Nuremberg', 'Regensburg', 'Vienna', 'Prague', 'Strasbourg', 'Magdeburg',
  'Paris', 'Reims', 'Rouen', 'Bordeaux', 'Toulouse', 'Marseille', 'Lyon', 'Calais', 'Carcassonne',
  'London', 'Winchester', 'Dover', 'York', 'Bristol', 'Chester', 'Durham', 'Edinburgh', 'Stirling', 'Dublin',
  'Toledo', 'Burgos', 'Leon', 'Zaragoza', 'Barcelona', 'Cordoba', 'Seville', 'Granada', 'Valencia', 'Lisbon', 'Algeciras',
  'Krakow', 'Gniezno', 'Wroclaw', 'Gdansk', 'Esztergom', 'Buda', 'Pressburg', 'Belgrade',
  'Thessaloniki', 'Athens', 'Corinth', 'Durazzo', 'Ohrid', 'Serdica', 'Tarnovo', 'Candia', 'Rhodes',
  'Roskilde', 'Lund', 'Bergen', 'Nidaros', 'Sigtuna', 'Kalmar', 'Riga', 'Reval',
  'Marrakesh', 'Fez', 'Tangier', 'Ceuta', 'Tunis', 'Algiers', 'Kairouan', 'Tripoli Maghreb', 'Cagliari',
]);

export function classifyEurTerrain(s, lon, lat, nearRiver, nearCoast, rand) {
  if (s.regionId === 'balkans_greece') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    if (lat < 42.5 && lon < 24.5) return 'Mountains';
    if (lat > 43.0 && lon < 21.0) return 'Mountains';
    return rand() < 0.45 ? 'Hills' : 'Plains';
  }
  if (s.regionId === 'italy_papacy') {
    if (nearCoast) return 'Coast';
    if (lat > 45.4 || (lat < 43.8 && lon > 12.2)) return (lat > 45.8 ? 'Mountains' : 'Hills');
    if (nearRiver && lat > 44.5) return 'Farmland';
    return (nearRiver ? 'Farmland' : (rand() < 0.4 ? 'Hills' : 'Plains'));
  }
  if (s.regionId === 'hre_germany') {
    if (nearCoast) return 'Coast';
    if (lat < 47.9) return 'Mountains';
    if (nearRiver) return 'Farmland';
    if (lat > 52.0) return (rand() < 0.35 ? 'Forest' : 'Plains');
    return rand() < 0.5 ? 'Forest' : 'Hills';
  }
  if (s.regionId === 'france_aquitaine') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    if (lat < 43.2 || (lon > 5.0 && lat < 46.2)) return 'Mountains';
    return rand() < 0.35 ? 'Forest' : 'Plains';
  }
  if (s.regionId === 'iberia_reconquista') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    if (lat > 42.5 || (lat > 36.8 && lat < 37.8 && lon > -4.2 && lon < -2.6)) return 'Mountains';
    if (lat < 39.2 && lon > -4.5) return 'Hills';
    return rand() < 0.5 ? 'Hills' : 'Plains';
  }
  if (s.regionId === 'british_isles') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    if (lat > 56.5 || (lon < -3.3 && lat > 51.8 && lat < 53.3)) return 'Mountains';
    if (lat > 54.0) return 'Hills';
    return rand() < 0.35 ? 'Forest' : 'Plains';
  }
  if (s.regionId === 'poland_hungary_bohemia') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    if ((lat > 48.2 && lat < 50.1 && lon > 19.0 && lon < 24.5) || (lon > 22.8 && lat < 47.2)) return 'Mountains';
    if (lat > 51.2) return rand() < 0.45 ? 'Forest' : 'Plains';
    return rand() < 0.35 ? 'Hills' : 'Plains';
  }
  if (s.regionId === 'scandinavia_baltics') {
    if (nearCoast) return 'Coast';
    if (lon < 12.5 && lat > 59.5) return 'Mountains';
    if (lat > 57.5 || lon > 19.0) return 'Forest';
    return 'Plains';
  }
  if (s.regionId === 'mediterranean_islands') {
    if (s.landId === 6 || s.landId === 7 || s.landId === 8) return nearCoast ? 'Coast' : 'Mountains';
    return nearCoast ? 'Coast' : 'Hills';
  }
  if (s.regionId === 'maghreb_coast') {
    if (nearCoast) return 'Coast';
    if (lat < 32.8 && lon > -4.0 && lon < 16.0) return 'Desert';
    if (lon < 7.0 && lat > 31.2 && lat < 34.5) return 'Mountains';
    return 'Hills';
  }
  return null;
}
