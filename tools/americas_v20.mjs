// ---------------------------------------------------------------------------
// MANDALA 1100 v2.0 — The Americas & North Atlantic (Full Globe 1100 CE)
// ---------------------------------------------------------------------------

// Unified Americas landmass (landId = 35): Alaska -> Canada -> USA -> Mexico ->
// Central America -> South America -> Tierra del Fuego edge -> Brazil -> Caribbean
// -> Florida -> East Coast -> Labrador -> Hudson Bay -> Bering Strait return.
export const AMERICAS_MAINLAND_LL = [
  // Alaska West (Bering Strait / Cape Prince of Wales) -> Aleutian/Gulf of Alaska -> PNW -> California
  [-166.0, 65.2], [-166.2, 63.0], [-165.4, 60.5], [-162.0, 58.6], [-163.5, 55.2],
  [-158.0, 56.5], [-152.5, 59.5], [-147.0, 60.6], [-140.5, 59.8], [-135.0, 57.5],
  [-130.0, 54.5], [-125.5, 50.2], [-123.5, 48.2], [-124.5, 44.5], [-124.4, 40.4],
  [-122.4, 37.8], [-120.6, 34.6], [-117.2, 32.7],
  // Baja California -> Sea of Cortez -> Mexico Pacific -> Isthmus -> Central America Pacific
  [-114.2, 27.8], [-110.0, 22.9], [-112.0, 26.8], [-114.4, 31.4], [-112.2, 29.0],
  [-109.0, 25.5], [-105.6, 20.4], [-102.2, 18.0], [-98.8, 16.5], [-94.8, 16.1],
  [-92.2, 14.5], [-88.2, 13.2], [-85.6, 10.6], [-83.0, 8.6], [-80.2, 7.6], [-78.2, 8.2],
  // Colombia Pacific -> Ecuador -> Peru -> Atacama -> Central Chile -> Fjords -> Cape Horn edge
  [-77.8, 4.2], [-79.2, 1.4], [-80.9, -1.0], [-80.1, -3.2], [-81.3, -4.8],
  [-79.1, -8.2], [-77.1, -12.1], [-75.8, -14.8], [-71.4, -17.5], [-70.5, -21.0],
  [-70.7, -25.5], [-71.6, -30.5], [-71.6, -33.2], [-73.2, -37.2], [-73.8, -42.2],
  [-75.5, -47.5], [-74.8, -51.8], [-71.5, -52.9],
  // Strait of Magellan North -> Patagonia Atlantic -> Rio de la Plata -> Brazil Coast
  [-68.4, -52.4], [-67.5, -48.5], [-65.2, -43.2], [-64.8, -40.8], [-62.0, -39.0],
  [-57.5, -38.0], [-56.8, -35.5], [-58.4, -34.5], [-55.0, -34.9], [-52.2, -32.2],
  [-48.5, -27.6], [-43.2, -23.0], [-40.8, -21.8], [-38.5, -13.0], [-34.8, -8.1],
  [-35.2, -5.8], [-40.0, -2.8], [-44.3, -2.5], [-48.5, -1.2], [-50.2, 0.5],
  // Guiana -> Orinoco Delta -> Venezuela -> Colombia Caribbean -> Panama Caribbean
  [-52.4, 4.8], [-58.0, 6.8], [-61.2, 9.2], [-64.5, 10.4], [-69.0, 11.4],
  [-72.0, 11.8], [-75.5, 10.4], [-77.4, 8.6], [-79.8, 9.3], [-82.6, 9.5],
  [-83.6, 12.2], [-83.4, 15.0], [-87.9, 15.8], [-88.2, 18.2],
  // Yucatan -> Gulf of Mexico -> Texas -> Mississippi Delta -> Florida
  [-86.8, 21.1], [-90.4, 21.3], [-90.8, 19.2], [-94.5, 18.2], [-96.2, 19.2],
  [-97.8, 22.3], [-97.1, 26.0], [-95.2, 29.0], [-92.0, 29.6], [-89.2, 29.1],
  [-86.4, 30.4], [-82.6, 28.0], [-80.4, 25.2], [-80.1, 28.2], [-81.4, 30.7],
  // US East Coast -> Cape Cod -> Nova Scotia -> St. Lawrence -> Labrador -> Hudson Bay -> Alaska North
  [-79.8, 32.8], [-75.6, 35.4], [-75.4, 38.0], [-74.0, 40.6], [-70.1, 41.8],
  [-70.5, 43.2], [-66.5, 44.5], [-60.5, 45.8], [-64.5, 47.6], [-69.8, 47.6],
  [-65.0, 50.2], [-58.0, 51.4], [-55.6, 52.8], [-60.0, 56.2], [-64.5, 59.8],
  [-71.0, 60.5], [-77.5, 62.5], [-78.5, 55.5], [-81.5, 52.5], [-88.0, 56.5],
  [-94.2, 58.8], [-93.5, 62.5], [-102.0, 64.8], [-115.0, 65.2], [-132.0, 65.2],
  [-150.0, 65.2], [-161.5, 65.2],
];

// ---------------------------------------------------------------------------
// New v2.0 Island Polygons (landId 35..46; 0..34 from v1.0–v1.9)
// ---------------------------------------------------------------------------
export const AMERICAS_ISLANDS_LL = [
  { id: 35, key: 'americas', name: 'Americas', pts: AMERICAS_MAINLAND_LL },
  {
    id: 36, key: 'iceland', name: 'Iceland',
    pts: [
      [-24.2, 63.9], [-22.6, 65.3], [-19.0, 65.45], [-14.2, 65.1],
      [-13.7, 64.1], [-16.2, 63.6], [-20.5, 63.4], [-22.8, 63.8],
    ],
  },
  {
    id: 37, key: 'greenland', name: 'Greenland',
    pts: [
      [-51.8, 65.4], [-40.2, 65.4], [-42.2, 62.2], [-43.8, 59.85],
      [-46.8, 60.4], [-49.8, 62.5], [-51.8, 64.2],
    ],
  },
  {
    id: 38, key: 'newfoundland', name: 'Newfoundland',
    pts: [
      [-59.2, 47.6], [-56.2, 46.8], [-52.8, 47.2], [-53.2, 49.4],
      [-55.4, 51.5], [-56.4, 51.1], [-58.4, 49.2],
    ],
  },
  {
    id: 39, key: 'cuba', name: 'Cuba',
    pts: [
      [-84.9, 21.9], [-83.0, 22.95], [-79.8, 22.85], [-76.8, 21.4],
      [-74.15, 20.2], [-75.6, 19.9], [-77.8, 19.85], [-79.8, 21.5],
      [-82.4, 22.2], [-84.2, 21.8],
    ],
  },
  {
    id: 40, key: 'hispaniola', name: 'Hispaniola',
    pts: [
      [-74.4, 18.4], [-72.8, 19.95], [-70.2, 19.75], [-68.35, 18.6],
      [-69.5, 18.2], [-71.6, 17.6], [-73.5, 18.1],
    ],
  },
  {
    id: 41, key: 'jamaica', name: 'Jamaica',
    pts: [
      [-78.35, 18.25], [-77.1, 18.5], [-76.2, 17.95], [-77.3, 17.72], [-78.2, 17.95],
    ],
  },
  {
    id: 42, key: 'puerto_rico', name: 'Puerto Rico',
    pts: [
      [-67.25, 18.42], [-65.65, 18.45], [-65.65, 17.95], [-67.2, 17.98],
    ],
  },
  {
    id: 43, key: 'bahamas', name: 'Bahamas',
    pts: [
      [-78.8, 26.5], [-76.8, 26.2], [-74.0, 22.8], [-73.1, 21.1],
      [-74.2, 21.0], [-76.5, 23.6], [-78.6, 24.8],
    ],
  },
  {
    id: 44, key: 'lesser_antilles', name: 'Lesser Antilles',
    pts: [
      [-62.6, 17.4], [-61.4, 16.4], [-60.9, 14.5], [-61.3, 12.1],
      [-62.1, 12.2], [-62.0, 14.6], [-62.4, 16.3],
    ],
  },
  {
    id: 45, key: 'trinidad', name: 'Trinidad',
    pts: [
      [-61.85, 10.75], [-60.95, 10.8], [-60.92, 10.05], [-61.88, 10.08],
    ],
  },
  {
    id: 46, key: 'tierra_del_fuego', name: 'Tierra del Fuego',
    pts: [
      [-70.8, -53.2], [-68.2, -52.8], [-65.2, -54.6], [-66.5, -55.4],
      [-69.8, -55.2], [-71.4, -54.2],
    ],
  },
];

// ---------------------------------------------------------------------------
// Major American Inland Lakes (Great Lakes + Lake Titicaca)
// ---------------------------------------------------------------------------
export const AMERICAS_LAKES_LL = {
  superior: [
    [-92.1, 46.8], [-89.5, 48.2], [-86.5, 48.7], [-84.6, 46.6],
    [-87.5, 46.5], [-90.8, 46.6],
  ],
  michigan_huron: [
    [-87.6, 41.8], [-87.4, 45.6], [-84.8, 45.9], [-83.2, 46.1],
    [-80.2, 45.2], [-81.6, 43.0], [-82.5, 43.1], [-83.8, 45.0],
    [-85.8, 45.6], [-86.3, 42.1],
  ],
  titicaca: [
    [-70.0, -15.3], [-69.1, -15.6], [-68.7, -16.4], [-69.5, -16.5],
  ],
};

// ---------------------------------------------------------------------------
// Major American Rivers (Mississippi, Missouri, Rio Grande, Amazon, Orinoco, Parana, St. Lawrence + bonus)
// ---------------------------------------------------------------------------
export const AMERICAS_RIVERS_LL = {
  Mississippi: [
    [-95.2, 47.2], [-93.26, 44.97], [-91.2, 41.5], [-90.2, 38.63],
    [-89.5, 36.6], [-90.05, 35.15], [-91.1, 32.3], [-90.07, 29.95], [-89.2, 29.1],
  ],
  Missouri: [
    [-111.5, 45.9], [-108.5, 47.8], [-104.0, 48.0], [-100.8, 46.8],
    [-96.4, 42.5], [-95.9, 41.25], [-94.58, 39.1], [-90.2, 38.63],
  ],
  Ohio: [[-80.0, 40.44], [-82.5, 38.4], [-84.51, 39.1], [-85.75, 38.25], [-89.18, 37.0]],
  RioGrande: [
    [-107.2, 37.7], [-106.65, 35.08], [-106.48, 31.76], [-104.0, 29.6],
    [-100.5, 28.7], [-97.5, 25.95],
  ],
  Colorado: [[-105.9, 40.2], [-109.5, 38.6], [-112.1, 36.1], [-114.6, 34.8], [-114.7, 31.8]],
  StLawrence: [[-76.5, 44.2], [-73.57, 45.5], [-71.21, 46.81], [-68.0, 48.6], [-64.8, 49.4]],
  Columbia: [[-116.5, 50.5], [-118.0, 47.9], [-119.2, 46.0], [-122.67, 45.52], [-124.0, 46.2]],
  Yukon: [[-135.0, 60.7], [-139.4, 64.05], [-147.8, 65.0], [-156.8, 64.7], [-164.5, 62.6]],
  Amazon: [
    [-75.5, -7.5], [-73.25, -3.75], [-69.9, -4.2], [-64.7, -3.4],
    [-60.02, -3.1], [-54.7, -2.43], [-50.5, -0.5], [-48.8, -0.8],
  ],
  Madeira: [[-65.4, -10.8], [-63.9, -8.76], [-61.8, -6.2], [-58.8, -3.4]],
  Orinoco: [
    [-64.5, 2.3], [-67.6, 4.0], [-67.6, 5.6], [-66.5, 7.6],
    [-63.55, 8.12], [-61.3, 8.9],
  ],
  Magdalena: [[-76.0, 2.5], [-75.2, 5.0], [-74.4, 8.5], [-74.8, 10.95]],
  SaoFrancisco: [[-45.0, -18.0], [-43.2, -13.2], [-40.5, -9.4], [-36.4, -10.5]],
  Parana: [
    [-47.8, -19.8], [-53.5, -24.0], [-54.6, -25.55], [-58.8, -27.47],
    [-60.65, -32.95], [-58.4, -34.5],
  ],
  Uruguay: [[-51.5, -27.2], [-56.0, -29.0], [-57.95, -31.4], [-58.4, -34.4]],
};

// ---------------------------------------------------------------------------
// 23 New 1100 CE Americas & North Atlantic Polities (132 + 23 = 155 Total!)
// ---------------------------------------------------------------------------
export const AMERICAS_KINGDOMS = [
  { id: 'iceland', name: 'Icelandic Commonwealth', ruler: 'Gizurr Isleifsson', title: 'Lawspeaker', color: '#4c7ba8', gov: 'Merchant Monarchy', rel: 'Catholic', cul: 'Norse', capitalHint: 'Reykjavik', bonus: 'North Atlantic & Sagas', adm: 5, dip: 5, mil: 4, desc: 'Althing republic of Iceland and its Greenland settlements (Brattahlid, Gardar) bridging Norway with Vinland across the North Atlantic.' },
  { id: 'mississippi', name: 'Mississippian (Cahokia)', ruler: 'Birdman Sun', title: 'Great Sun', color: '#c46b2c', gov: 'Temple Empire', rel: 'Animist', cul: 'Mississippian', capitalHint: 'Cahokia', bonus: 'Mound Cities, Maize & Trade', adm: 6, dip: 5, mil: 5, desc: 'Monumental mound-builder metropolis at Cahokia near the Mississippi-Missouri confluence — largest city north of Mexico in 1100 CE.' },
  { id: 'iroquois', name: 'Eastern Woodlands', ruler: 'Hiawatha Line', title: 'Sachem', color: '#3b7c5e', gov: 'Tribal Confederacy', rel: 'Animist', cul: 'Iroquoian', capitalHint: 'Onondaga', bonus: 'Forest Ambush & Diplomacy', adm: 4, dip: 5, mil: 5, desc: 'Longhouse confederacies spanning the Great Lakes, Hudson, and Ohio valleys trading copper, wampum, and maize.' },
  { id: 'cherokee', name: 'South Appalachian', ruler: 'Ani-Kituwah', title: 'Uku', color: '#9c4c5c', gov: 'Hill-Fort Kingdom', rel: 'Animist', cul: 'Muskogean', capitalHint: 'Kituwah', bonus: 'Mounds, Forts & Supply', adm: 4, dip: 4, mil: 5, desc: 'Appalachian and Gulf Coast mound chiefdoms including Kituwah, Moundville, Etowah, and Calusa shell-mound fleets.' },
  { id: 'pueblo', name: 'Ancestral Puebloans', ruler: 'Chaco Keeper', title: 'Cacique', color: '#c9883b', gov: 'Desert Confederacy', rel: 'Animist', cul: 'Puebloan', capitalHint: 'Chaco Canyon', bonus: 'Desert Roads & Turquoise', adm: 5, dip: 5, mil: 4, desc: 'Great-house stone builders of Chaco Canyon and Mesa Verde linking Rio Grande pueblos, Hohokam canals, and Mesoamerican macaw trade.' },
  { id: 'plains', name: 'Great Plains Nations', ruler: 'Mandan Council', title: 'Chief', color: '#8f6c3e', gov: 'Steppe Confederacy', rel: 'Animist', cul: 'Plains', capitalHint: 'Mandan', bonus: 'Bison Supply & Endurance', adm: 3, dip: 4, mil: 5, desc: 'Earthlodge river traders and bison hunters spanning the Missouri, Platte, Arkansas, and Texas plains.' },
  { id: 'haida', name: 'Pacific Northwest', ruler: 'Raven Clan', title: 'Chief', color: '#3b6d8c', gov: 'Merchant Monarchy', rel: 'Animist', cul: 'Salish', capitalHint: 'Skidegate', bonus: 'Cedar Canoes & Potlatch', adm: 4, dip: 5, mil: 4, desc: 'Wealthy cedar-canoe maritime chiefdoms of the Salish Sea, Columbia, Haida Gwaii, and Alaskan fjords.' },
  { id: 'cree', name: 'Boreal & Vinland', ruler: 'Stadacona Chief', title: 'Sachem', color: '#5a7c75', gov: 'Tribal Confederacy', rel: 'Animist', cul: 'Algonquian', capitalHint: 'Stadacona', bonus: 'Cold Attrition & Furs', adm: 3, dip: 4, mil: 4, desc: 'Algonquian, Cree, Beothuk, and Dene peoples of Canada, the St. Lawrence, and Vinland shores.' },
  { id: 'toltec', name: 'Toltec Empire', ruler: 'Huemac', title: 'Tlatoani', color: '#2e7c85', gov: 'Imperial Bureaucracy', rel: 'Animist', cul: 'Nahua', capitalHint: 'Tula', bonus: 'Obsidian Blades & Tax', adm: 5, dip: 4, mil: 6, desc: 'Mighty central Mexican empire centered at Tula (Tollan), famed for feathered-serpent temples, turquoise networks, and elite warriors.' },
  { id: 'maya', name: 'Maya City-States', ruler: 'Kukulkan Priest', title: 'Halach Uinic', color: '#3c8c52', gov: 'Temple Empire', rel: 'Animist', cul: 'Maya', capitalHint: 'Chichen Itza', bonus: 'Astronomy, Trade & Jungle', adm: 6, dip: 5, mil: 5, desc: 'Flourishing Postclassic Maya city-states anchored by Chichen Itza, Uxmal, and Mayapan across Yucatan and the Guatemalan highlands.' },
  { id: 'zapotec', name: 'Zapotec Realm', ruler: 'Mitla Lord', title: 'Coquitao', color: '#9c4f78', gov: 'Hill-Fort Kingdom', rel: 'Animist', cul: 'Zapotec', capitalHint: 'Mitla', bonus: 'Stone Tombs & Hills', adm: 5, dip: 4, mil: 4, desc: 'Ancient Valley of Oaxaca state centered at sacred Mitla and Zaachila bridging central Mexico with the Isthmus.' },
  { id: 'mixtec', name: 'Mixtec Kingdoms', ruler: 'Eight Deer', title: 'Iyya', color: '#b84a3b', gov: 'Rajput Confederacy', rel: 'Animist', cul: 'Mixtec', capitalHint: 'Tilantongo', bonus: 'Goldsmithing & Conquest', adm: 4, dip: 4, mil: 6, desc: 'Dynamic codex-writing kingdoms of Tilantongo and Tututepec united under the famed warrior-lord Eight Deer Jaguar Claw (1063–1115 CE).' },
  { id: 'taino', name: 'Taino Chiefdoms', ruler: 'Caonabo Line', title: 'Cacique', color: '#d4a238', gov: 'Island Confederacy', rel: 'Animist', cul: 'Taino', capitalHint: 'Maguana', bonus: 'Caribbean Trade & Maize', adm: 4, dip: 5, mil: 3, desc: 'Maritime Arawakan cacicazgos across Hispaniola, Cuba, Jamaica, Puerto Rico, and the Bahamas linked by dugout canoes.' },
  { id: 'carib', name: 'Kalinago & Orinoco', ruler: 'Orinoco Chief', title: 'Ouboutou', color: '#2b8c7c', gov: 'Coastal Emirate', rel: 'Animist', cul: 'Carib', capitalHint: 'Kairi', bonus: 'Sea Raids & Archers', adm: 3, dip: 4, mil: 5, desc: 'Seafaring Kalinago islanders of Trinidad and the Lesser Antilles paired with Orinoco basin river traders.' },
  { id: 'muisca', name: 'Muisca & Tayrona', ruler: 'Zipa Bacata', title: 'Zipa', color: '#c9982b', gov: 'Mountain Kingdom', rel: 'Animist', cul: 'Muisca', capitalHint: 'Bacata', bonus: 'Gold, Emeralds & Salt', adm: 5, dip: 5, mil: 4, desc: 'Northern Andean goldsmith confederacies of Bacata, Hunza, and the stone terraces of Tayrona.' },
  { id: 'chimu', name: 'Kingdom of Chimor', ruler: 'Tacaynamo Line', title: 'Chimu Capac', color: '#d98236', gov: 'Desert Emirate', rel: 'Animist', cul: 'Chimu', capitalHint: 'Chan Chan', bonus: 'Irrigation, Gold & Navy', adm: 6, dip: 4, mil: 5, desc: 'Coastal desert empire centered at vast adobe Chan Chan, mastering hydraulic canals and Pacific balsa-raft commerce.' },
  { id: 'cusco', name: 'Cusco (Killke)', ruler: 'Sinchi Roca Line', title: 'Sapa Inca', color: '#b83232', gov: 'Mountain Kingdom', rel: 'Animist', cul: 'Quechua', capitalHint: 'Cusco', bonus: 'Alpine Forts & Supply', adm: 5, dip: 4, mil: 5, desc: 'Rising Quechua highland polity in the sacred Cusco valley — Killke precursor to the colossal Inca Empire.' },
  { id: 'tiwanaku', name: 'Tiwanaku & Wari', ruler: 'Altiplano Lord', title: 'Mallku', color: '#7a3e78', gov: 'Temple Empire', rel: 'Animist', cul: 'Aymara', capitalHint: 'Tiwanaku', bonus: 'Stone Citadels & Llamas', adm: 5, dip: 4, mil: 5, desc: 'Enduring Aymara and Wari highland successors around Lake Titicaca, Ayacucho, and the Bolivian Altiplano.' },
  { id: 'amazon', name: 'Amazonian Chiefdoms', ruler: 'Tapajos Chief', title: 'Morubixaba', color: '#3b7a42', gov: 'Riverine Kingdom', rel: 'Animist', cul: 'Amazonian', capitalHint: 'Tapajos', bonus: 'Terra Preta & River War', adm: 4, dip: 4, mil: 4, desc: 'Dense terra-preta agricultural chiefdoms spanning Marajo, Tapajos, Manaus, and the upper Amazon tributaries.' },
  { id: 'tupi', name: 'Tupi & Atlantic Coast', ruler: 'Tupinamba Elder', title: 'Morubixaba', color: '#6d9138', gov: 'Tribal Confederacy', rel: 'Animist', cul: 'Tupi', capitalHint: 'Guanabara', bonus: 'Jungle Ambush & Coast', adm: 3, dip: 4, mil: 5, desc: 'Vibrant Tupi coastal and Cerrado societies stretching from the Amazon mouth to Guanabara Bay and the Sao Francisco.' },
  { id: 'guarani', name: 'Guarani & Parana', ruler: 'Avambae Elder', title: 'Mburuvicha', color: '#4d8c7a', gov: 'Riverine Kingdom', rel: 'Animist', cul: 'Guarani', capitalHint: 'Guarani', bonus: 'River Supply & Archers', adm: 4, dip: 4, mil: 4, desc: 'Fertile subtropical river confederacies flourishing along the Parana, Paraguay, and Uruguay basins.' },
  { id: 'mapuche', name: 'Mapuche & Andes South', ruler: 'Toqui Ancestor', title: 'Toqui', color: '#78528c', gov: 'Mountain Confederacy', rel: 'Animist', cul: 'Mapuche', capitalHint: 'Arauco', bonus: 'Fierce Defense & Morale', adm: 4, dip: 4, mil: 6, desc: 'Indomitable Andean and coastal nations stretching across central Chile, Wallmapu, and the southern forests.' },
  { id: 'tehuelche', name: 'Patagonia & Fuego', ruler: 'Aonikenk Elder', title: 'Lonko', color: '#8c6848', gov: 'Tribal Confederacy', rel: 'Animist', cul: 'Patagonian', capitalHint: 'Aonikenk', bonus: 'Cold Attrition & Hunting', adm: 3, dip: 3, mil: 5, desc: 'Resilient Pampas, Patagonian steppe, and Tierra del Fuego peoples reaching the uttermost tip of South America.' },
];

// ---------------------------------------------------------------------------
// 8 New v2.0 Regions (Exact 480 New Provinces!)
// ---------------------------------------------------------------------------
export const AMERICAS_REGIONS = [
  { id: 'eastern_woodlands_mississippian', name: 'Eastern Woodlands & Cahokia', count: 65, box: [-95.0, 25.2, -67.0, 48.0], owner: 'mississippi', rel: 'Animist', cul: 'Mississippian', trade: 'cahokia', goods: ['Wheat', 'Copper', 'Timber', 'Furs', 'Fish'], landId: 35 },
  { id: 'great_plains_southwest', name: 'Great Plains & Southwest', count: 70, box: [-122.0, 26.0, -95.0, 49.0], owner: 'plains', rel: 'Animist', cul: 'Plains', trade: 'cahokia', goods: ['Turquoise', 'Horses', 'Wheat', 'Copper', 'Salt'], landId: 35 },
  { id: 'pacific_northwest_canada', name: 'PNW, Canada & North Atlantic', count: 40, box: [-166.0, 45.0, -13.7, 65.4], owner: 'haida', rel: 'Animist', cul: 'Salish', trade: 'vinland', goods: ['Furs', 'Timber', 'Fish', 'Copper', 'Amber'], landId: 35 },
  { id: 'mesoamerica_maya_toltec', name: 'Mesoamerica (Toltec, Maya & Oaxaca)', count: 75, box: [-112.0, 8.0, -78.0, 27.0], owner: 'toltec', rel: 'Animist', cul: 'Nahua', trade: 'mexico', goods: ['Gold', 'Jade', 'Cotton', 'Turquoise', 'Spices'], landId: 35 },
  { id: 'caribbean_islands', name: 'Caribbean Islands', count: 35, box: [-84.9, 10.0, -60.9, 26.5], owner: 'taino', rel: 'Animist', cul: 'Taino', trade: 'mexico', goods: ['Pearls', 'Spices', 'Cotton', 'Fish', 'Timber'], landId: 39 },
  { id: 'andes_wairi_tiwanaku', name: 'Andes (Muisca, Chimu, Cusco & Tiwanaku)', count: 65, box: [-81.3, -24.0, -62.0, 12.0], owner: 'chimu', rel: 'Animist', cul: 'Quechua', trade: 'andes', goods: ['Gold', 'Copper', 'Wool', 'Salt', 'Gems'], landId: 35 },
  { id: 'amazon_brazil_lowlands', name: 'Amazon, Orinoco & Brazil', count: 65, box: [-73.5, -22.0, -34.8, 10.5], owner: 'amazon', rel: 'Animist', cul: 'Amazonian', trade: 'amazon', goods: ['Timber', 'Spices', 'Gold', 'Fish', 'Cotton'], landId: 35 },
  { id: 'southern_cone_patagonia', name: 'Southern Cone & Patagonia', count: 65, box: [-75.5, -55.4, -48.5, -21.0], owner: 'guarani', rel: 'Animist', cul: 'Guarani', trade: 'patagonia', goods: ['Wool', 'Fish', 'Gold', 'Timber', 'Iron'], landId: 35 },
];

// ---------------------------------------------------------------------------
// EXACT 480 Historical/Geographic Americas Anchors (zero filler -> crisp!)
// Format: [name, lon, lat, regionId, owner, isCapital, isSacred, isPort, devBoost, landId]
// ---------------------------------------------------------------------------
export const AMERICAS_ANCHORS = [
  // ================= 1. EASTERN WOODLANDS & MISSISSIPPIAN — EXACT 65 (landId=35) =================
  // Mississippian / Cahokia (25)
  ['Cahokia', -90.06, 38.66, 'eastern_woodlands_mississippian', 'mississippi', true, true, false, 9, 35],
  ['Spiro', -94.57, 35.31, 'eastern_woodlands_mississippian', 'mississippi', false, true, false, 6, 35],
  ['Emerald', -91.25, 31.63, 'eastern_woodlands_mississippian', 'mississippi', false, true, false, 6, 35],
  ['Natchez', -91.4, 31.56, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 6, 35],
  ['Winterville', -91.06, 33.49, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 5, 35],
  ['Chucalissa', -90.13, 35.06, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 5, 35],
  ['Parkin', -90.56, 35.27, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 4, 35],
  ['Angel Mounds', -87.45, 37.94, 'eastern_woodlands_mississippian', 'mississippi', false, true, false, 6, 35],
  ['Kincaid', -88.49, 37.08, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 5, 35],
  ['Dickson', -90.12, 40.32, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 4, 35],
  ['Aztalan', -88.86, 43.07, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 4, 35],
  ['Twin Cities', -93.26, 44.97, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 4, 35],
  ['Dubuque', -90.67, 42.5, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 3, 35],
  ['Des Moines', -93.62, 41.59, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 4, 35],
  ['Peoria', -89.59, 40.69, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 4, 35],
  ['Springfield IL', -89.65, 39.78, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 4, 35],
  ['Nashville', -86.78, 36.16, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 5, 35],
  ['Paducah', -88.6, 37.08, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 4, 35],
  ['Louisville', -85.75, 38.25, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 5, 35],
  ['Evansville', -87.57, 37.97, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 4, 35],
  ['Little Rock', -92.29, 34.75, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 4, 35],
  ['Poverty Point', -91.41, 32.64, 'eastern_woodlands_mississippian', 'mississippi', false, true, false, 5, 35],
  ['New Orleans', -90.07, 29.95, 'eastern_woodlands_mississippian', 'mississippi', false, false, true, 6, 35],
  ['Baton Rouge', -91.19, 30.45, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 4, 35],
  ['Shreveport', -93.75, 32.52, 'eastern_woodlands_mississippian', 'mississippi', false, false, false, 4, 35],
  // South Appalachian / Cherokee / Calusa (18)
  ['Kituwah', -83.42, 35.47, 'eastern_woodlands_mississippian', 'cherokee', true, true, false, 7, 35],
  ['Etowah', -84.8, 34.12, 'eastern_woodlands_mississippian', 'cherokee', false, true, false, 7, 35],
  ['Moundville', -87.63, 33.0, 'eastern_woodlands_mississippian', 'cherokee', false, true, false, 7, 35],
  ['Ocmulgee', -83.6, 32.84, 'eastern_woodlands_mississippian', 'cherokee', false, true, false, 6, 35],
  ['Coosa', -85.1, 34.25, 'eastern_woodlands_mississippian', 'cherokee', false, false, false, 5, 35],
  ['Chattanooga', -85.31, 35.05, 'eastern_woodlands_mississippian', 'cherokee', false, false, false, 5, 35],
  ['Knoxville', -83.92, 35.96, 'eastern_woodlands_mississippian', 'cherokee', false, false, false, 4, 35],
  ['Mobile', -88.04, 30.69, 'eastern_woodlands_mississippian', 'cherokee', false, false, true, 5, 35],
  ['Pensacola', -87.22, 30.42, 'eastern_woodlands_mississippian', 'cherokee', false, false, true, 4, 35],
  ['Tallahassee', -84.28, 30.44, 'eastern_woodlands_mississippian', 'cherokee', false, false, false, 5, 35],
  ['Timucua', -81.66, 30.33, 'eastern_woodlands_mississippian', 'cherokee', false, false, true, 4, 35],
  ['Calusa', -81.87, 26.64, 'eastern_woodlands_mississippian', 'cherokee', false, true, true, 6, 35],
  ['Tequesta', -80.19, 25.76, 'eastern_woodlands_mississippian', 'cherokee', false, false, true, 4, 35],
  ['Savannah', -81.09, 32.08, 'eastern_woodlands_mississippian', 'cherokee', false, false, true, 5, 35],
  ['Charleston', -79.93, 32.78, 'eastern_woodlands_mississippian', 'cherokee', false, false, true, 5, 35],
  ['Cofitachequi', -80.6, 34.25, 'eastern_woodlands_mississippian', 'cherokee', false, false, false, 5, 35],
  ['Raleigh', -78.64, 35.78, 'eastern_woodlands_mississippian', 'cherokee', false, false, false, 4, 35],
  ['Roanoke', -75.67, 35.9, 'eastern_woodlands_mississippian', 'cherokee', false, false, true, 4, 35],
  // Eastern Woodlands / Iroquois & Great Lakes (22)
  ['Onondaga', -76.15, 43.05, 'eastern_woodlands_mississippian', 'iroquois', true, true, false, 7, 35],
  ['Mohawk', -74.5, 42.9, 'eastern_woodlands_mississippian', 'iroquois', false, false, false, 5, 35],
  ['Seneca', -77.6, 42.85, 'eastern_woodlands_mississippian', 'iroquois', false, false, false, 5, 35],
  ['Oneida', -75.65, 43.08, 'eastern_woodlands_mississippian', 'iroquois', false, false, false, 4, 35],
  ['Powhatan', -77.44, 37.54, 'eastern_woodlands_mississippian', 'iroquois', false, false, true, 5, 35],
  ['Chesapeake', -76.29, 36.85, 'eastern_woodlands_mississippian', 'iroquois', false, false, true, 5, 35],
  ['Lenape', -75.16, 39.95, 'eastern_woodlands_mississippian', 'iroquois', false, false, true, 5, 35],
  ['Mannahoac', -77.04, 38.91, 'eastern_woodlands_mississippian', 'iroquois', false, false, false, 4, 35],
  ['Mannahatta', -74.0, 40.71, 'eastern_woodlands_mississippian', 'iroquois', false, false, true, 6, 35],
  ['Quinnipiac', -72.92, 41.31, 'eastern_woodlands_mississippian', 'iroquois', false, false, true, 4, 35],
  ['Wampanoag', -70.66, 41.96, 'eastern_woodlands_mississippian', 'iroquois', false, false, true, 4, 35],
  ['Penobscot', -68.77, 44.8, 'eastern_woodlands_mississippian', 'iroquois', false, false, true, 4, 35],
  ['Hochelaga', -73.57, 45.5, 'eastern_woodlands_mississippian', 'iroquois', false, true, false, 6, 35],
  ['Huron', -79.9, 44.75, 'eastern_woodlands_mississippian', 'iroquois', false, false, false, 5, 35],
  ['Toronto', -79.38, 43.65, 'eastern_woodlands_mississippian', 'iroquois', false, false, false, 4, 35],
  ['Erie', -80.08, 42.13, 'eastern_woodlands_mississippian', 'iroquois', false, false, false, 4, 35],
  ['Pittsburgh', -80.0, 40.44, 'eastern_woodlands_mississippian', 'iroquois', false, false, false, 5, 35],
  ['Serpent Mound', -83.43, 39.02, 'eastern_woodlands_mississippian', 'iroquois', false, true, false, 5, 35],
  ['Cincinnati', -84.51, 39.1, 'eastern_woodlands_mississippian', 'iroquois', false, false, false, 4, 35],
  ['Detroit', -83.05, 42.33, 'eastern_woodlands_mississippian', 'iroquois', false, false, false, 5, 35],
  ['Chicago', -87.63, 41.88, 'eastern_woodlands_mississippian', 'iroquois', false, false, false, 5, 35],
  ['Sault', -84.35, 46.5, 'eastern_woodlands_mississippian', 'iroquois', false, false, false, 4, 35],

  // ================= 2. GREAT PLAINS & SOUTHWEST — EXACT 70 (landId=35) =================
  // Ancestral Puebloans / Chaco / Hohokam / California (34)
  ['Chaco Canyon', -107.96, 36.06, 'great_plains_southwest', 'pueblo', true, true, false, 8, 35],
  ['Mesa Verde', -108.46, 37.23, 'great_plains_southwest', 'pueblo', false, true, false, 7, 35],
  ['Taos', -105.57, 36.41, 'great_plains_southwest', 'pueblo', false, false, false, 5, 35],
  ['Santa Fe', -105.94, 35.69, 'great_plains_southwest', 'pueblo', false, false, false, 5, 35],
  ['Albuquerque', -106.65, 35.08, 'great_plains_southwest', 'pueblo', false, false, false, 5, 35],
  ['Zuni', -108.85, 35.07, 'great_plains_southwest', 'pueblo', false, true, false, 5, 35],
  ['Hopi', -110.55, 35.87, 'great_plains_southwest', 'pueblo', false, true, false, 5, 35],
  ['Wupatki', -111.37, 35.52, 'great_plains_southwest', 'pueblo', false, false, false, 4, 35],
  ['Snaketown', -111.92, 33.19, 'great_plains_southwest', 'pueblo', false, true, false, 7, 35],
  ['Tucson', -110.97, 32.22, 'great_plains_southwest', 'pueblo', false, false, false, 5, 35],
  ['Paquime', -107.95, 30.37, 'great_plains_southwest', 'pueblo', false, true, false, 7, 35],
  ['El Paso', -106.49, 31.76, 'great_plains_southwest', 'pueblo', false, false, false, 4, 35],
  ['Mimbres', -107.9, 32.85, 'great_plains_southwest', 'pueblo', false, false, false, 5, 35],
  ['Roswell', -104.52, 33.39, 'great_plains_southwest', 'pueblo', false, false, false, 3, 35],
  ['Durango CO', -107.88, 37.28, 'great_plains_southwest', 'pueblo', false, false, false, 4, 35],
  ['Grand Junction', -108.55, 39.06, 'great_plains_southwest', 'pueblo', false, false, false, 3, 35],
  ['Moab', -109.55, 38.57, 'great_plains_southwest', 'pueblo', false, false, false, 3, 35],
  ['Salt Lake', -111.89, 40.76, 'great_plains_southwest', 'pueblo', false, false, false, 4, 35],
  ['Las Vegas', -115.14, 36.17, 'great_plains_southwest', 'pueblo', false, false, false, 3, 35],
  ['Yuma', -114.62, 32.69, 'great_plains_southwest', 'pueblo', false, false, false, 3, 35],
  ['San Diego', -117.16, 32.72, 'great_plains_southwest', 'pueblo', false, false, true, 5, 35],
  ['Chumash', -119.7, 34.42, 'great_plains_southwest', 'pueblo', false, false, true, 5, 35],
  ['Tongva', -118.24, 34.05, 'great_plains_southwest', 'pueblo', false, false, true, 5, 35],
  ['Monterey', -121.89, 36.6, 'great_plains_southwest', 'pueblo', false, false, true, 4, 35],
  ['Ohlone', -122.42, 37.77, 'great_plains_southwest', 'pueblo', false, false, true, 5, 35],
  ['Sacramento', -121.49, 38.58, 'great_plains_southwest', 'pueblo', false, false, false, 4, 35],
  ['Shasta', -122.39, 40.58, 'great_plains_southwest', 'pueblo', false, false, false, 3, 35],
  ['Reno', -119.81, 39.53, 'great_plains_southwest', 'pueblo', false, false, false, 3, 35],
  ['Boise', -116.2, 43.62, 'great_plains_southwest', 'pueblo', false, false, false, 3, 35],
  ['Flagstaff', -111.65, 35.2, 'great_plains_southwest', 'pueblo', false, false, false, 3, 35],
  ['St George', -113.57, 37.1, 'great_plains_southwest', 'pueblo', false, false, false, 3, 35],
  ['Fresno', -119.79, 36.74, 'great_plains_southwest', 'pueblo', false, false, false, 3, 35],
  ['Hermosillo', -110.95, 29.07, 'great_plains_southwest', 'pueblo', false, false, false, 4, 35],
  ['Chihuahua', -106.09, 28.63, 'great_plains_southwest', 'pueblo', false, false, false, 4, 35],
  // Great Plains Nations (36)
  ['Mandan', -100.89, 46.81, 'great_plains_southwest', 'plains', true, true, false, 7, 35],
  ['Hidatsa', -101.4, 47.3, 'great_plains_southwest', 'plains', false, false, false, 5, 35],
  ['Arikara', -100.3, 45.6, 'great_plains_southwest', 'plains', false, false, false, 4, 35],
  ['Omaha', -95.93, 41.26, 'great_plains_southwest', 'plains', false, false, false, 5, 35],
  ['Pawnee', -98.35, 40.92, 'great_plains_southwest', 'plains', false, true, false, 5, 35],
  ['Kansas', -94.58, 39.1, 'great_plains_southwest', 'plains', false, false, false, 4, 35],
  ['Wichita', -97.34, 37.69, 'great_plains_southwest', 'plains', false, false, false, 5, 35],
  ['Caddo', -95.4, 32.9, 'great_plains_southwest', 'plains', false, true, false, 6, 35],
  ['Hasinai', -95.1, 31.6, 'great_plains_southwest', 'plains', false, false, false, 4, 35],
  ['Karankawa', -95.37, 29.76, 'great_plains_southwest', 'plains', false, false, true, 4, 35],
  ['San Antonio', -98.49, 29.42, 'great_plains_southwest', 'plains', false, false, false, 4, 35],
  ['Austin', -97.74, 30.27, 'great_plains_southwest', 'plains', false, false, false, 4, 35],
  ['Dallas', -96.8, 32.78, 'great_plains_southwest', 'plains', false, false, false, 4, 35],
  ['Corpus', -97.4, 27.8, 'great_plains_southwest', 'plains', false, false, true, 3, 35],
  ['Brownsville', -97.5, 25.9, 'great_plains_southwest', 'plains', false, false, true, 3, 35],
  ['Oklahoma', -97.52, 35.47, 'great_plains_southwest', 'plains', false, false, false, 4, 35],
  ['Amarillo', -101.83, 35.22, 'great_plains_southwest', 'plains', false, false, false, 3, 35],
  ['Lubbock', -101.85, 33.58, 'great_plains_southwest', 'plains', false, false, false, 3, 35],
  ['Pecos', -103.5, 31.42, 'great_plains_southwest', 'plains', false, false, false, 3, 35],
  ['Denver', -104.99, 39.74, 'great_plains_southwest', 'plains', false, false, false, 4, 35],
  ['Cheyenne', -104.82, 41.14, 'great_plains_southwest', 'plains', false, false, false, 3, 35],
  ['Black Hills', -103.4, 44.0, 'great_plains_southwest', 'plains', false, true, false, 5, 35],
  ['Sioux Falls', -96.73, 43.55, 'great_plains_southwest', 'plains', false, false, false, 4, 35],
  ['Fargo', -96.79, 46.88, 'great_plains_southwest', 'plains', false, false, false, 3, 35],
  ['Minot', -101.3, 48.23, 'great_plains_southwest', 'plains', false, false, false, 3, 35],
  ['Williston', -103.62, 48.15, 'great_plains_southwest', 'plains', false, false, false, 3, 35],
  ['Billings', -108.5, 45.78, 'great_plains_southwest', 'plains', false, false, false, 4, 35],
  ['Bozeman', -111.04, 45.68, 'great_plains_southwest', 'plains', false, false, false, 3, 35],
  ['Yellowstone', -110.58, 44.43, 'great_plains_southwest', 'plains', false, true, false, 3, 35],
  ['Casper', -106.31, 42.85, 'great_plains_southwest', 'plains', false, false, false, 3, 35],
  ['Missoula', -113.99, 46.87, 'great_plains_southwest', 'plains', false, false, false, 3, 35],
  ['Great Falls', -111.3, 47.5, 'great_plains_southwest', 'plains', false, false, false, 3, 35],
  ['Dodge City', -100.02, 37.75, 'great_plains_southwest', 'plains', false, false, false, 3, 35],
  ['Topeka', -95.68, 39.05, 'great_plains_southwest', 'plains', false, false, false, 4, 35],
  ['North Platte', -100.77, 41.12, 'great_plains_southwest', 'plains', false, false, false, 3, 35],
  ['Pierre', -100.35, 44.37, 'great_plains_southwest', 'plains', false, false, false, 3, 35],

  // ================= 3. PACIFIC NORTHWEST, CANADA & NORTH ATLANTIC — EXACT 40 =================
  // Haida / Salish / Chinook / Alaska (18, landId=35)
  ['Skidegate', -131.99, 53.25, 'pacific_northwest_canada', 'haida', true, true, true, 6, 35],
  ['Salish', -122.33, 47.61, 'pacific_northwest_canada', 'haida', false, false, true, 6, 35],
  ['Chinook', -122.68, 45.52, 'pacific_northwest_canada', 'haida', false, false, true, 5, 35],
  ['Astoria', -123.83, 46.19, 'pacific_northwest_canada', 'haida', false, false, true, 4, 35],
  ['Coos Bay', -124.22, 43.37, 'pacific_northwest_canada', 'haida', false, false, true, 3, 35],
  ['Musqueam', -123.12, 49.28, 'pacific_northwest_canada', 'haida', false, false, true, 5, 35],
  ['Nootka', -126.62, 49.6, 'pacific_northwest_canada', 'haida', false, false, true, 4, 35],
  ['Tlingit', -134.42, 58.3, 'pacific_northwest_canada', 'haida', false, false, true, 5, 35],
  ['Sitka', -135.33, 57.05, 'pacific_northwest_canada', 'haida', false, false, true, 4, 35],
  ['Cordova', -145.76, 60.54, 'pacific_northwest_canada', 'haida', false, false, true, 3, 35],
  ['Dena ina', -149.9, 61.22, 'pacific_northwest_canada', 'haida', false, false, true, 4, 35],
  ['Kodiak', -152.4, 57.79, 'pacific_northwest_canada', 'haida', false, false, true, 3, 35],
  ['Unalaska', -161.0, 56.0, 'pacific_northwest_canada', 'haida', false, false, true, 2, 35],
  ['Bethel', -161.76, 60.79, 'pacific_northwest_canada', 'haida', false, false, true, 3, 35],
  ['Nome', -165.41, 64.5, 'pacific_northwest_canada', 'haida', false, false, true, 4, 35],
  ['Fairbanks', -147.72, 64.84, 'pacific_northwest_canada', 'haida', false, false, false, 3, 35],
  ['Dawson', -139.43, 64.06, 'pacific_northwest_canada', 'haida', false, false, false, 3, 35],
  ['Spokane', -117.43, 47.66, 'pacific_northwest_canada', 'haida', false, false, false, 4, 35],
  // Boreal Canada & St. Lawrence (15, landId=35)
  ['Stadacona', -71.21, 46.81, 'pacific_northwest_canada', 'cree', true, false, true, 6, 35],
  ['Gaspe', -64.48, 48.83, 'pacific_northwest_canada', 'cree', false, false, true, 4, 35],
  ['Halifax', -63.57, 44.65, 'pacific_northwest_canada', 'cree', false, false, true, 4, 35],
  ['Labrador', -60.0, 53.3, 'pacific_northwest_canada', 'cree', false, false, true, 3, 35],
  ['Ungava', -68.4, 58.1, 'pacific_northwest_canada', 'cree', false, false, true, 2, 35],
  ['James Bay', -79.5, 51.5, 'pacific_northwest_canada', 'cree', false, false, true, 3, 35],
  ['York Factory', -92.3, 57.0, 'pacific_northwest_canada', 'cree', false, false, true, 3, 35],
  ['Winnipeg', -97.14, 49.9, 'pacific_northwest_canada', 'cree', false, false, false, 4, 35],
  ['Thunder Bay', -89.25, 48.38, 'pacific_northwest_canada', 'cree', false, false, false, 3, 35],
  ['Saskatoon', -106.67, 52.13, 'pacific_northwest_canada', 'cree', false, false, false, 3, 35],
  ['Edmonton', -113.49, 53.54, 'pacific_northwest_canada', 'cree', false, false, false, 3, 35],
  ['Calgary', -114.07, 51.05, 'pacific_northwest_canada', 'cree', false, false, false, 3, 35],
  ['Athabasca', -111.38, 56.73, 'pacific_northwest_canada', 'cree', false, false, false, 2, 35],
  ['Yellowknife', -114.37, 62.45, 'pacific_northwest_canada', 'cree', false, false, false, 2, 35],
  ['Churchill', -94.17, 58.77, 'pacific_northwest_canada', 'cree', false, false, true, 3, 35],
  // North Atlantic Stepping Stones: Iceland (2, landId=36), Greenland (3, landId=37), Vinland/Newfoundland (2, landId=38)
  ['Reykjavik', -21.9, 64.15, 'pacific_northwest_canada', 'iceland', true, true, true, 6, 36],
  ['Holar', -16.8, 64.8, 'pacific_northwest_canada', 'iceland', false, true, true, 4, 36],
  ['Brattahlid', -45.5, 61.15, 'pacific_northwest_canada', 'iceland', false, false, true, 5, 37],
  ['Gardar', -44.2, 60.4, 'pacific_northwest_canada', 'iceland', false, true, true, 4, 37],
  ['Nuuk', -51.4, 64.2, 'pacific_northwest_canada', 'iceland', false, false, true, 3, 37],
  ['Vinland', -55.53, 51.55, 'pacific_northwest_canada', 'iceland', false, false, true, 5, 38],
  ['Beothuk', -53.9, 47.6, 'pacific_northwest_canada', 'cree', false, false, true, 3, 38],

  // ================= 4. MESOAMERICA (TOLTEC, MAYA, ZAPOTEC, MIXTEC) — EXACT 75 (landId=35) =================
  // Toltec Empire (28)
  ['Tula', -99.34, 20.06, 'mesoamerica_maya_toltec', 'toltec', true, true, false, 9, 35],
  ['Tenochtitlan', -99.13, 19.43, 'mesoamerica_maya_toltec', 'toltec', false, true, false, 8, 35],
  ['Cholula', -98.31, 19.06, 'mesoamerica_maya_toltec', 'toltec', false, true, false, 8, 35],
  ['Texcoco', -98.88, 19.51, 'mesoamerica_maya_toltec', 'toltec', false, false, false, 6, 35],
  ['Teotihuacan', -98.84, 19.69, 'mesoamerica_maya_toltec', 'toltec', false, true, false, 6, 35],
  ['Tlaxcala', -98.24, 19.32, 'mesoamerica_maya_toltec', 'toltec', false, false, false, 5, 35],
  ['Pachuca', -98.76, 20.1, 'mesoamerica_maya_toltec', 'toltec', false, false, false, 5, 35],
  ['Queretaro', -100.39, 20.59, 'mesoamerica_maya_toltec', 'toltec', false, false, false, 4, 35],
  ['Toluca', -99.66, 19.29, 'mesoamerica_maya_toltec', 'toltec', false, false, false, 5, 35],
  ['Xochicalco', -99.3, 18.8, 'mesoamerica_maya_toltec', 'toltec', false, true, false, 6, 35],
  ['Cuernavaca', -99.22, 18.92, 'mesoamerica_maya_toltec', 'toltec', false, false, false, 5, 35],
  ['Tzintzuntzan', -101.58, 19.63, 'mesoamerica_maya_toltec', 'toltec', false, false, false, 6, 35],
  ['Colima', -103.72, 19.24, 'mesoamerica_maya_toltec', 'toltec', false, false, true, 4, 35],
  ['Guachimontones', -103.35, 20.66, 'mesoamerica_maya_toltec', 'toltec', false, false, false, 5, 35],
  ['Zacatecas', -102.58, 22.77, 'mesoamerica_maya_toltec', 'toltec', false, false, false, 4, 35],
  ['San Luis', -100.98, 22.15, 'mesoamerica_maya_toltec', 'toltec', false, false, false, 4, 35],
  ['Tampico', -97.86, 22.23, 'mesoamerica_maya_toltec', 'toltec', false, false, true, 5, 35],
  ['El Tajin', -97.38, 20.45, 'mesoamerica_maya_toltec', 'toltec', false, true, false, 6, 35],
  ['Cempoala', -96.4, 19.44, 'mesoamerica_maya_toltec', 'toltec', false, false, true, 6, 35],
  ['Veracruz', -96.13, 19.17, 'mesoamerica_maya_toltec', 'toltec', false, false, true, 5, 35],
  ['Coatzacoalcos', -94.43, 18.15, 'mesoamerica_maya_toltec', 'toltec', false, false, true, 4, 35],
  ['Acapulco', -99.82, 16.85, 'mesoamerica_maya_toltec', 'toltec', false, false, true, 5, 35],
  ['Zihuatanejo', -101.55, 17.64, 'mesoamerica_maya_toltec', 'toltec', false, false, true, 3, 35],
  ['Tepic', -104.89, 21.5, 'mesoamerica_maya_toltec', 'toltec', false, false, false, 4, 35],
  ['Mazatlan', -106.41, 23.25, 'mesoamerica_maya_toltec', 'toltec', false, false, true, 4, 35],
  ['Culiacan', -107.39, 24.8, 'mesoamerica_maya_toltec', 'toltec', false, false, true, 4, 35],
  ['Monterrey', -100.32, 25.69, 'mesoamerica_maya_toltec', 'toltec', false, false, false, 3, 35],
  ['Saltillo', -101.0, 25.42, 'mesoamerica_maya_toltec', 'toltec', false, false, false, 3, 35],
  // Maya City-States (27)
  ['Chichen Itza', -88.57, 20.68, 'mesoamerica_maya_toltec', 'maya', true, true, false, 9, 35],
  ['Uxmal', -89.77, 20.36, 'mesoamerica_maya_toltec', 'maya', false, true, false, 7, 35],
  ['Mayapan', -89.46, 20.63, 'mesoamerica_maya_toltec', 'maya', false, false, false, 7, 35],
  ['Merida Yuc', -89.62, 20.97, 'mesoamerica_maya_toltec', 'maya', false, false, false, 6, 35],
  ['Coba', -87.73, 20.49, 'mesoamerica_maya_toltec', 'maya', false, false, false, 5, 35],
  ['Tulum', -87.43, 20.21, 'mesoamerica_maya_toltec', 'maya', false, false, true, 5, 35],
  ['Campeche', -90.53, 19.83, 'mesoamerica_maya_toltec', 'maya', false, false, true, 6, 35],
  ['Champoton', -90.72, 19.35, 'mesoamerica_maya_toltec', 'maya', false, false, true, 4, 35],
  ['Palenque', -92.05, 17.48, 'mesoamerica_maya_toltec', 'maya', false, true, false, 6, 35],
  ['Tabasco', -92.93, 17.99, 'mesoamerica_maya_toltec', 'maya', false, false, true, 5, 35],
  ['Tikal', -89.62, 17.22, 'mesoamerica_maya_toltec', 'maya', false, true, false, 6, 35],
  ['Tayasal', -89.89, 16.93, 'mesoamerica_maya_toltec', 'maya', false, false, false, 5, 35],
  ['Belize', -88.19, 17.5, 'mesoamerica_maya_toltec', 'maya', false, false, true, 5, 35],
  ['Chetumal', -88.3, 18.5, 'mesoamerica_maya_toltec', 'maya', false, false, true, 4, 35],
  ['Copan', -89.14, 14.84, 'mesoamerica_maya_toltec', 'maya', false, true, false, 6, 35],
  ['Quirigua', -89.04, 15.27, 'mesoamerica_maya_toltec', 'maya', false, false, false, 4, 35],
  ['Zaculeu', -91.47, 15.32, 'mesoamerica_maya_toltec', 'maya', false, false, false, 5, 35],
  ['Utatlan', -91.17, 15.02, 'mesoamerica_maya_toltec', 'maya', false, false, false, 5, 35],
  ['Kaminaljuyu', -90.51, 14.63, 'mesoamerica_maya_toltec', 'maya', false, true, false, 6, 35],
  ['Soconusco', -92.26, 14.91, 'mesoamerica_maya_toltec', 'maya', false, false, true, 5, 35],
  ['San Salvador', -89.22, 13.69, 'mesoamerica_maya_toltec', 'maya', false, false, true, 5, 35],
  ['Tegucigalpa', -87.21, 14.07, 'mesoamerica_maya_toltec', 'maya', false, false, false, 4, 35],
  ['Leon Nic', -86.88, 12.43, 'mesoamerica_maya_toltec', 'maya', false, false, true, 4, 35],
  ['Granada Nic', -85.96, 11.93, 'mesoamerica_maya_toltec', 'maya', false, false, false, 4, 35],
  ['Nicoya', -85.45, 10.15, 'mesoamerica_maya_toltec', 'maya', false, false, true, 4, 35],
  ['Chiriqui', -82.43, 8.43, 'mesoamerica_maya_toltec', 'maya', false, false, true, 4, 35],
  ['Panama', -79.52, 8.98, 'mesoamerica_maya_toltec', 'maya', false, false, true, 6, 35],
  // Zapotec Realm (10)
  ['Mitla', -96.36, 16.92, 'mesoamerica_maya_toltec', 'zapotec', true, true, false, 8, 35],
  ['Monte Alban', -96.77, 17.04, 'mesoamerica_maya_toltec', 'zapotec', false, true, false, 7, 35],
  ['Zaachila', -96.75, 16.95, 'mesoamerica_maya_toltec', 'zapotec', false, false, false, 6, 35],
  ['Oaxaca', -96.72, 17.07, 'mesoamerica_maya_toltec', 'zapotec', false, false, false, 5, 35],
  ['Tehuantepec', -95.24, 16.32, 'mesoamerica_maya_toltec', 'zapotec', false, false, true, 6, 35],
  ['Salina Cruz', -95.2, 16.17, 'mesoamerica_maya_toltec', 'zapotec', false, false, true, 4, 35],
  ['Huatulco', -96.13, 15.77, 'mesoamerica_maya_toltec', 'zapotec', false, false, true, 4, 35],
  ['Juchitan', -95.02, 16.43, 'mesoamerica_maya_toltec', 'zapotec', false, false, false, 4, 35],
  ['Tuxtla', -93.12, 16.75, 'mesoamerica_maya_toltec', 'zapotec', false, false, false, 4, 35],
  ['Chiapa', -93.02, 16.71, 'mesoamerica_maya_toltec', 'zapotec', false, false, false, 4, 35],
  // Mixtec Kingdoms (10)
  ['Tilantongo', -97.34, 17.28, 'mesoamerica_maya_toltec', 'mixtec', true, true, false, 8, 35],
  ['Tututepec', -97.6, 16.12, 'mesoamerica_maya_toltec', 'mixtec', false, false, true, 7, 35],
  ['Teozacoalco', -97.28, 17.02, 'mesoamerica_maya_toltec', 'mixtec', false, false, false, 5, 35],
  ['Achiutla', -97.5, 17.34, 'mesoamerica_maya_toltec', 'mixtec', false, true, false, 5, 35],
  ['Coixtlahuaca', -97.32, 17.72, 'mesoamerica_maya_toltec', 'mixtec', false, false, false, 5, 35],
  ['Tlaxiaco', -97.68, 17.27, 'mesoamerica_maya_toltec', 'mixtec', false, false, false, 4, 35],
  ['Huajuapan', -97.78, 17.8, 'mesoamerica_maya_toltec', 'mixtec', false, false, false, 4, 35],
  ['Pinotepa', -98.05, 16.34, 'mesoamerica_maya_toltec', 'mixtec', false, false, true, 4, 35],
  ['Tlapa', -98.58, 17.55, 'mesoamerica_maya_toltec', 'mixtec', false, false, false, 4, 35],
  ['Chilpancingo', -99.5, 17.55, 'mesoamerica_maya_toltec', 'mixtec', false, false, false, 4, 35],

  // ================= 5. CARIBBEAN ISLANDS — EXACT 35 =================
  // Cuba (11, landId=39)
  ['Habana', -82.37, 23.02, 'caribbean_islands', 'taino', false, false, true, 6, 39],
  ['Pinar', -83.69, 22.42, 'caribbean_islands', 'taino', false, false, true, 4, 39],
  ['Guanahacabibes', -84.48, 21.95, 'caribbean_islands', 'taino', false, false, true, 3, 39],
  ['Matanzas', -81.58, 23.0, 'caribbean_islands', 'taino', false, false, true, 4, 39],
  ['Cienfuegos', -80.45, 22.15, 'caribbean_islands', 'taino', false, false, true, 4, 39],
  ['Santa Clara', -79.96, 22.4, 'caribbean_islands', 'taino', false, false, false, 4, 39],
  ['Trinidad Cuba', -79.98, 21.8, 'caribbean_islands', 'taino', false, false, true, 4, 39],
  ['Camaguey', -77.92, 21.38, 'caribbean_islands', 'taino', false, false, false, 5, 39],
  ['Holguin', -76.26, 20.89, 'caribbean_islands', 'taino', false, false, true, 4, 39],
  ['Santiago Cuba', -75.83, 20.02, 'caribbean_islands', 'taino', false, false, true, 6, 39],
  ['Baracoa', -74.5, 20.35, 'caribbean_islands', 'taino', false, false, true, 5, 39],
  // Hispaniola (8, landId=40)
  ['Maguana', -71.22, 18.8, 'caribbean_islands', 'taino', true, true, false, 7, 40],
  ['Xaragua', -72.34, 18.54, 'caribbean_islands', 'taino', false, false, true, 6, 40],
  ['Marien', -72.2, 19.75, 'caribbean_islands', 'taino', false, false, true, 5, 40],
  ['Magua', -70.69, 19.45, 'caribbean_islands', 'taino', false, false, false, 5, 40],
  ['Higuey', -68.71, 18.61, 'caribbean_islands', 'taino', false, false, true, 5, 40],
  ['Santo Domingo', -69.9, 18.48, 'caribbean_islands', 'taino', false, false, true, 6, 40],
  ['Jacmel', -72.53, 18.23, 'caribbean_islands', 'taino', false, false, true, 4, 40],
  ['Les Cayes', -73.75, 18.2, 'caribbean_islands', 'taino', false, false, true, 4, 40],
  // Jamaica (3, landId=41)
  ['Xaymaca', -76.79, 18.0, 'caribbean_islands', 'taino', false, false, true, 5, 41],
  ['Montego', -77.92, 18.45, 'caribbean_islands', 'taino', false, false, true, 4, 41],
  ['Savanna', -78.13, 18.22, 'caribbean_islands', 'taino', false, false, true, 3, 41],
  // Puerto Rico (3, landId=42)
  ['Boriken', -66.11, 18.42, 'caribbean_islands', 'taino', false, true, true, 6, 42],
  ['Mayaguez', -67.14, 18.2, 'caribbean_islands', 'taino', false, false, true, 4, 42],
  ['Ponce', -66.61, 18.02, 'caribbean_islands', 'taino', false, false, true, 4, 42],
  // Bahamas (4, landId=43)
  ['Lucaya', -77.35, 25.06, 'caribbean_islands', 'taino', false, false, true, 4, 43],
  ['Grand Bahama', -78.4, 26.2, 'caribbean_islands', 'taino', false, false, true, 3, 43],
  ['San Salvador Isl', -74.5, 23.8, 'caribbean_islands', 'taino', false, false, true, 4, 43],
  ['Inagua', -73.5, 21.3, 'caribbean_islands', 'taino', false, false, true, 3, 43],
  // Lesser Antilles (4, landId=44)
  ['Antigua', -61.85, 17.12, 'caribbean_islands', 'carib', false, false, true, 4, 44],
  ['Guadeloupe', -61.55, 16.0, 'caribbean_islands', 'carib', false, false, true, 4, 44],
  ['Martinique', -61.02, 14.6, 'caribbean_islands', 'carib', false, false, true, 4, 44],
  ['Grenada', -61.6, 12.2, 'caribbean_islands', 'carib', false, false, true, 4, 44],
  // Trinidad (2, landId=45)
  ['Kairi', -61.51, 10.66, 'caribbean_islands', 'carib', true, false, true, 6, 45],
  ['San Fernando', -61.46, 10.28, 'caribbean_islands', 'carib', false, false, true, 4, 45],

  // ================= 6. ANDES (MUISCA, CHIMU, CUSCO & TIWANAKU) — EXACT 65 (landId=35) =================
  // Muisca & Tayrona (18)
  ['Bacata', -74.08, 4.6, 'andes_wairi_tiwanaku', 'muisca', true, true, false, 8, 35],
  ['Hunza', -73.37, 5.53, 'andes_wairi_tiwanaku', 'muisca', false, true, false, 6, 35],
  ['Sogamoso', -72.93, 5.71, 'andes_wairi_tiwanaku', 'muisca', false, true, false, 5, 35],
  ['Tayrona', -73.92, 11.15, 'andes_wairi_tiwanaku', 'muisca', false, true, true, 7, 35],
  ['Cartagena Carib', -75.51, 10.39, 'andes_wairi_tiwanaku', 'muisca', false, false, true, 5, 35],
  ['Barranquilla', -74.8, 10.96, 'andes_wairi_tiwanaku', 'muisca', false, false, true, 4, 35],
  ['Medellin', -75.56, 6.24, 'andes_wairi_tiwanaku', 'muisca', false, false, false, 4, 35],
  ['Cali', -76.53, 3.45, 'andes_wairi_tiwanaku', 'muisca', false, false, false, 5, 35],
  ['Popayan', -76.61, 2.44, 'andes_wairi_tiwanaku', 'muisca', false, false, false, 4, 35],
  ['Pasto', -77.28, 1.21, 'andes_wairi_tiwanaku', 'muisca', false, false, false, 4, 35],
  ['Buenaventura', -77.08, 3.88, 'andes_wairi_tiwanaku', 'muisca', false, false, true, 4, 35],
  ['Darien', -77.6, 8.2, 'andes_wairi_tiwanaku', 'muisca', false, false, true, 4, 35],
  ['Quito', -78.47, -0.18, 'andes_wairi_tiwanaku', 'muisca', false, true, false, 7, 35],
  ['Guayaquil', -79.89, -2.19, 'andes_wairi_tiwanaku', 'muisca', false, false, true, 6, 35],
  ['Manta', -80.71, -0.96, 'andes_wairi_tiwanaku', 'muisca', false, false, true, 5, 35],
  ['Maracaibo', -71.64, 10.64, 'andes_wairi_tiwanaku', 'muisca', false, false, true, 5, 35],
  ['Merida Andes', -71.15, 8.6, 'andes_wairi_tiwanaku', 'muisca', false, false, false, 4, 35],
  ['Cucuta', -72.5, 7.89, 'andes_wairi_tiwanaku', 'muisca', false, false, false, 4, 35],
  // Chimu / Chimor (16)
  ['Chan Chan', -79.07, -8.11, 'andes_wairi_tiwanaku', 'chimu', true, true, true, 9, 35],
  ['Tumbes', -80.45, -3.57, 'andes_wairi_tiwanaku', 'chimu', false, false, true, 5, 35],
  ['Piura', -80.63, -5.19, 'andes_wairi_tiwanaku', 'chimu', false, false, true, 5, 35],
  ['Sican', -79.84, -6.48, 'andes_wairi_tiwanaku', 'chimu', false, true, true, 7, 35],
  ['Chiclayo', -79.84, -6.77, 'andes_wairi_tiwanaku', 'chimu', false, false, true, 5, 35],
  ['Cajamarca', -78.51, -7.16, 'andes_wairi_tiwanaku', 'chimu', false, false, false, 6, 35],
  ['Chavin', -77.18, -9.59, 'andes_wairi_tiwanaku', 'chimu', false, true, false, 6, 35],
  ['Chimbote', -78.58, -9.07, 'andes_wairi_tiwanaku', 'chimu', false, false, true, 4, 35],
  ['Chachapoyas', -77.87, -6.23, 'andes_wairi_tiwanaku', 'chimu', false, false, false, 4, 35],
  ['Huanuco', -76.24, -9.93, 'andes_wairi_tiwanaku', 'chimu', false, false, false, 4, 35],
  ['Pachacamac', -76.9, -12.26, 'andes_wairi_tiwanaku', 'chimu', false, true, true, 7, 35],
  ['Rimac', -77.04, -12.05, 'andes_wairi_tiwanaku', 'chimu', false, false, true, 6, 35],
  ['Chincha', -76.13, -13.41, 'andes_wairi_tiwanaku', 'chimu', false, false, true, 5, 35],
  ['Paracas', -76.25, -13.84, 'andes_wairi_tiwanaku', 'chimu', false, false, true, 4, 35],
  ['Nazca', -74.94, -14.83, 'andes_wairi_tiwanaku', 'chimu', false, true, false, 6, 35],
  ['Cuenca Andes', -79.0, -2.9, 'andes_wairi_tiwanaku', 'chimu', false, false, false, 5, 35],
  // Cusco (Killke) (15)
  ['Cusco', -71.97, -13.53, 'andes_wairi_tiwanaku', 'cusco', true, true, false, 9, 35],
  ['Machu Picchu', -72.54, -13.16, 'andes_wairi_tiwanaku', 'cusco', false, true, false, 5, 35],
  ['Ollantaytambo', -72.26, -13.26, 'andes_wairi_tiwanaku', 'cusco', false, false, false, 5, 35],
  ['Vilcabamba', -72.95, -12.9, 'andes_wairi_tiwanaku', 'cusco', false, false, false, 4, 35],
  ['Abancay', -72.88, -13.63, 'andes_wairi_tiwanaku', 'cusco', false, false, false, 4, 35],
  ['Andahuaylas', -73.39, -13.66, 'andes_wairi_tiwanaku', 'cusco', false, false, false, 4, 35],
  ['Wari', -74.2, -13.06, 'andes_wairi_tiwanaku', 'cusco', false, true, false, 7, 35],
  ['Ayacucho', -74.22, -13.16, 'andes_wairi_tiwanaku', 'cusco', false, false, false, 5, 35],
  ['Huancayo', -75.21, -12.07, 'andes_wairi_tiwanaku', 'cusco', false, false, false, 5, 35],
  ['Ica', -75.73, -14.07, 'andes_wairi_tiwanaku', 'cusco', false, false, true, 4, 35],
  ['Arequipa', -71.54, -16.41, 'andes_wairi_tiwanaku', 'cusco', false, false, false, 6, 35],
  ['Camana', -72.71, -16.62, 'andes_wairi_tiwanaku', 'cusco', false, false, true, 4, 35],
  ['Pucallpa', -74.55, -8.38, 'andes_wairi_tiwanaku', 'cusco', false, false, false, 3, 35],
  ['Moyobamba', -76.97, -6.03, 'andes_wairi_tiwanaku', 'cusco', false, false, false, 3, 35],
  ['Loja', -79.2, -4.0, 'andes_wairi_tiwanaku', 'cusco', false, false, false, 4, 35],
  // Tiwanaku & Altiplano (16)
  ['Tiwanaku', -68.67, -16.55, 'andes_wairi_tiwanaku', 'tiwanaku', true, true, false, 9, 35],
  ['Puno', -70.02, -15.84, 'andes_wairi_tiwanaku', 'tiwanaku', false, false, false, 5, 35],
  ['Juliaca', -70.13, -15.5, 'andes_wairi_tiwanaku', 'tiwanaku', false, false, false, 4, 35],
  ['Chucuito', -69.89, -15.9, 'andes_wairi_tiwanaku', 'tiwanaku', false, true, false, 5, 35],
  ['La Paz', -68.15, -16.5, 'andes_wairi_tiwanaku', 'tiwanaku', false, false, false, 6, 35],
  ['Oruro', -67.11, -17.98, 'andes_wairi_tiwanaku', 'tiwanaku', false, false, false, 5, 35],
  ['Potosi', -65.75, -19.58, 'andes_wairi_tiwanaku', 'tiwanaku', false, false, false, 6, 35],
  ['Sucre', -65.26, -19.04, 'andes_wairi_tiwanaku', 'tiwanaku', false, false, false, 5, 35],
  ['Cochabamba', -66.16, -17.39, 'andes_wairi_tiwanaku', 'tiwanaku', false, false, false, 5, 35],
  ['Tarija', -64.73, -21.53, 'andes_wairi_tiwanaku', 'tiwanaku', false, false, false, 4, 35],
  ['Uyuni', -66.83, -20.46, 'andes_wairi_tiwanaku', 'tiwanaku', false, false, false, 3, 35],
  ['Arica', -70.31, -18.48, 'andes_wairi_tiwanaku', 'tiwanaku', false, false, true, 5, 35],
  ['Iquique', -70.15, -20.22, 'andes_wairi_tiwanaku', 'tiwanaku', false, false, true, 4, 35],
  ['Atacama', -68.2, -22.91, 'andes_wairi_tiwanaku', 'tiwanaku', false, false, false, 4, 35],
  ['Tacna', -70.25, -18.01, 'andes_wairi_tiwanaku', 'tiwanaku', false, false, false, 4, 35],
  ['Santa Cruz Bol', -63.18, -17.78, 'andes_wairi_tiwanaku', 'tiwanaku', false, false, false, 4, 35],

  // ================= 7. AMAZON, ORINOCO & BRAZIL LOWLANDS — EXACT 65 (landId=35) =================
  // Amazonian Chiefdoms (30)
  ['Tapajos', -54.71, -2.43, 'amazon_brazil_lowlands', 'amazon', true, true, false, 8, 35],
  ['Marajo', -49.5, -0.8, 'amazon_brazil_lowlands', 'amazon', false, true, true, 7, 35],
  ['Belem', -48.49, -1.46, 'amazon_brazil_lowlands', 'amazon', false, false, true, 6, 35],
  ['Macapa', -51.07, 0.03, 'amazon_brazil_lowlands', 'amazon', false, false, true, 5, 35],
  ['Manaus', -60.02, -3.12, 'amazon_brazil_lowlands', 'amazon', false, false, false, 7, 35],
  ['Tefe', -64.71, -3.35, 'amazon_brazil_lowlands', 'amazon', false, false, false, 4, 35],
  ['Tabatinga', -69.94, -4.25, 'amazon_brazil_lowlands', 'amazon', false, false, false, 4, 35],
  ['Iquitos', -73.25, -3.75, 'amazon_brazil_lowlands', 'amazon', false, false, false, 5, 35],
  ['Leticia', -69.94, -4.1, 'amazon_brazil_lowlands', 'amazon', false, false, false, 3, 35],
  ['Sao Gabriel', -67.09, -0.13, 'amazon_brazil_lowlands', 'amazon', false, false, false, 3, 35],
  ['Boa Vista', -60.67, 2.82, 'amazon_brazil_lowlands', 'amazon', false, false, false, 3, 35],
  ['Parintins', -56.74, -2.63, 'amazon_brazil_lowlands', 'amazon', false, false, false, 4, 35],
  ['Obidos', -55.52, -1.9, 'amazon_brazil_lowlands', 'amazon', false, false, false, 4, 35],
  ['Altamira', -52.21, -3.2, 'amazon_brazil_lowlands', 'amazon', false, false, false, 4, 35],
  ['Itaituba', -55.98, -4.28, 'amazon_brazil_lowlands', 'amazon', false, false, false, 4, 35],
  ['Xingu', -53.2, -12.0, 'amazon_brazil_lowlands', 'amazon', false, true, false, 6, 35],
  ['Maraba', -49.12, -5.37, 'amazon_brazil_lowlands', 'amazon', false, false, false, 3, 35],
  ['Imperatriz', -47.48, -5.52, 'amazon_brazil_lowlands', 'amazon', false, false, false, 3, 35],
  ['Porto Velho', -63.9, -8.76, 'amazon_brazil_lowlands', 'amazon', false, false, false, 4, 35],
  ['Rio Branco', -67.81, -9.97, 'amazon_brazil_lowlands', 'amazon', false, false, false, 3, 35],
  ['Cruzeiro', -72.67, -7.63, 'amazon_brazil_lowlands', 'amazon', false, false, false, 3, 35],
  ['Trinidad Bol', -64.9, -14.83, 'amazon_brazil_lowlands', 'amazon', false, false, false, 4, 35],
  ['Cobija', -68.77, -11.02, 'amazon_brazil_lowlands', 'amazon', false, false, false, 3, 35],
  ['Humaita', -63.02, -7.5, 'amazon_brazil_lowlands', 'amazon', false, false, false, 3, 35],
  ['Manicore', -61.3, -5.81, 'amazon_brazil_lowlands', 'amazon', false, false, false, 3, 35],
  ['Sinop', -55.5, -11.86, 'amazon_brazil_lowlands', 'amazon', false, false, false, 3, 35],
  ['Cuiaba', -56.1, -15.6, 'amazon_brazil_lowlands', 'amazon', false, false, false, 4, 35],
  ['Pantanal', -57.65, -19.0, 'amazon_brazil_lowlands', 'amazon', false, false, false, 4, 35],
  ['Roraima', -60.76, 5.14, 'amazon_brazil_lowlands', 'amazon', false, true, false, 4, 35],
  ['Mitu', -70.23, 1.26, 'amazon_brazil_lowlands', 'amazon', false, false, false, 3, 35],
  // Orinoco / Guiana / Carib mainland (12)
  ['Caracas', -66.9, 10.48, 'amazon_brazil_lowlands', 'carib', false, false, true, 5, 35],
  ['Cumana', -64.18, 10.45, 'amazon_brazil_lowlands', 'carib', false, false, true, 5, 35],
  ['Ciudad Bolivar', -63.55, 8.12, 'amazon_brazil_lowlands', 'carib', false, false, false, 5, 35],
  ['Orinoco Delta', -61.3, 8.9, 'amazon_brazil_lowlands', 'carib', false, false, true, 4, 35],
  ['Puerto Ayacucho', -67.62, 5.66, 'amazon_brazil_lowlands', 'carib', false, false, false, 4, 35],
  ['Villavicencio', -73.63, 4.14, 'amazon_brazil_lowlands', 'carib', false, false, false, 3, 35],
  ['Barinas', -70.21, 8.62, 'amazon_brazil_lowlands', 'carib', false, false, false, 3, 35],
  ['Georgetown', -58.16, 6.8, 'amazon_brazil_lowlands', 'carib', false, false, true, 5, 35],
  ['Paramaribo', -55.2, 5.85, 'amazon_brazil_lowlands', 'carib', false, false, true, 4, 35],
  ['Cayenne', -52.33, 4.94, 'amazon_brazil_lowlands', 'carib', false, false, true, 4, 35],
  ['Oiapoque', -51.83, 3.84, 'amazon_brazil_lowlands', 'carib', false, false, true, 3, 35],
  ['San Fernando Ven', -67.47, 7.89, 'amazon_brazil_lowlands', 'carib', false, false, false, 3, 35],
  // Tupi & Atlantic Brazil (23)
  ['Guanabara', -43.17, -22.91, 'amazon_brazil_lowlands', 'tupi', true, true, true, 7, 35],
  ['Sao Luis', -44.3, -2.53, 'amazon_brazil_lowlands', 'tupi', false, false, true, 5, 35],
  ['Fortaleza', -38.54, -3.72, 'amazon_brazil_lowlands', 'tupi', false, false, true, 5, 35],
  ['Natal Bra', -35.21, -5.79, 'amazon_brazil_lowlands', 'tupi', false, false, true, 4, 35],
  ['Recife', -34.88, -8.05, 'amazon_brazil_lowlands', 'tupi', false, false, true, 6, 35],
  ['Maceio', -35.74, -9.67, 'amazon_brazil_lowlands', 'tupi', false, false, true, 4, 35],
  ['Aracaju', -37.07, -10.95, 'amazon_brazil_lowlands', 'tupi', false, false, true, 4, 35],
  ['Salvador', -38.5, -12.97, 'amazon_brazil_lowlands', 'tupi', false, false, true, 6, 35],
  ['Ilheus', -39.05, -14.79, 'amazon_brazil_lowlands', 'tupi', false, false, true, 4, 35],
  ['Porto Seguro', -39.06, -16.45, 'amazon_brazil_lowlands', 'tupi', false, false, true, 4, 35],
  ['Vitoria Bra', -40.31, -20.32, 'amazon_brazil_lowlands', 'tupi', false, false, true, 4, 35],
  ['Teresina', -42.8, -5.09, 'amazon_brazil_lowlands', 'tupi', false, false, false, 3, 35],
  ['Petrolina', -40.5, -9.39, 'amazon_brazil_lowlands', 'tupi', false, false, false, 3, 35],
  ['Feira', -38.97, -12.27, 'amazon_brazil_lowlands', 'tupi', false, false, false, 3, 35],
  ['Palmas', -48.33, -10.18, 'amazon_brazil_lowlands', 'tupi', false, false, false, 3, 35],
  ['Brasilia', -47.93, -15.78, 'amazon_brazil_lowlands', 'tupi', false, false, false, 4, 35],
  ['Goiania', -49.25, -16.68, 'amazon_brazil_lowlands', 'tupi', false, false, false, 4, 35],
  ['Belo Horizonte', -43.94, -19.92, 'amazon_brazil_lowlands', 'tupi', false, false, false, 5, 35],
  ['Uberaba', -47.93, -19.75, 'amazon_brazil_lowlands', 'tupi', false, false, false, 3, 35],
  ['Montes Claros', -43.86, -16.73, 'amazon_brazil_lowlands', 'tupi', false, false, false, 3, 35],
  ['Barreiras', -45.0, -12.15, 'amazon_brazil_lowlands', 'tupi', false, false, false, 3, 35],
  ['Santar', -48.2, -2.6, 'amazon_brazil_lowlands', 'tupi', false, false, false, 3, 35],
  ['Sao Vicente', -46.39, -23.96, 'amazon_brazil_lowlands', 'tupi', false, false, true, 5, 35],

  // ================= 8. SOUTHERN CONE & PATAGONIA — EXACT 65 =================
  // Guarani & Parana (24, landId=35)
  ['Guarani', -57.58, -25.26, 'southern_cone_patagonia', 'guarani', true, true, false, 8, 35],
  ['Iguazu', -54.58, -25.6, 'southern_cone_patagonia', 'guarani', false, true, false, 5, 35],
  ['Corrientes', -58.83, -27.47, 'southern_cone_patagonia', 'guarani', false, false, false, 5, 35],
  ['Posadas', -55.9, -27.37, 'southern_cone_patagonia', 'guarani', false, false, false, 4, 35],
  ['Curitiba', -49.27, -25.43, 'southern_cone_patagonia', 'guarani', false, false, false, 5, 35],
  ['Florianopolis', -48.55, -27.59, 'southern_cone_patagonia', 'guarani', false, false, true, 4, 35],
  ['Porto Alegre', -51.23, -30.03, 'southern_cone_patagonia', 'guarani', false, false, true, 5, 35],
  ['Pelotas', -52.34, -31.77, 'southern_cone_patagonia', 'guarani', false, false, true, 4, 35],
  ['Montevideo', -56.16, -34.9, 'southern_cone_patagonia', 'guarani', false, false, true, 6, 35],
  ['Salto', -57.97, -31.38, 'southern_cone_patagonia', 'guarani', false, false, false, 4, 35],
  ['Santa Fe Arg', -60.7, -31.63, 'southern_cone_patagonia', 'guarani', false, false, false, 5, 35],
  ['Rosario', -60.64, -32.95, 'southern_cone_patagonia', 'guarani', false, false, false, 5, 35],
  ['Buenos Aires', -58.38, -34.6, 'southern_cone_patagonia', 'guarani', false, false, true, 6, 35],
  ['Parana', -60.53, -31.73, 'southern_cone_patagonia', 'guarani', false, false, false, 4, 35],
  ['Formosa Arg', -58.18, -26.18, 'southern_cone_patagonia', 'guarani', false, false, false, 3, 35],
  ['Resistencia', -58.99, -27.45, 'southern_cone_patagonia', 'guarani', false, false, false, 4, 35],
  ['Campo Grande', -54.65, -20.47, 'southern_cone_patagonia', 'guarani', false, false, false, 4, 35],
  ['Londrina', -51.17, -23.3, 'southern_cone_patagonia', 'guarani', false, false, false, 4, 35],
  ['Sao Paulo', -46.63, -23.55, 'southern_cone_patagonia', 'guarani', false, false, false, 5, 35],
  ['Concepcion Par', -57.43, -23.4, 'southern_cone_patagonia', 'guarani', false, false, false, 3, 35],
  ['Filadelfia', -60.03, -22.35, 'southern_cone_patagonia', 'guarani', false, false, false, 3, 35],
  ['Encarnacion', -55.87, -27.33, 'southern_cone_patagonia', 'guarani', false, false, false, 4, 35],
  ['Santa Maria', -53.8, -29.69, 'southern_cone_patagonia', 'guarani', false, false, false, 3, 35],
  ['Uruguayana', -57.09, -29.75, 'southern_cone_patagonia', 'guarani', false, false, false, 3, 35],
  // Mapuche & Andes South (21, landId=35)
  ['Arauco', -73.32, -37.25, 'southern_cone_patagonia', 'mapuche', true, true, true, 7, 35],
  ['Mapocho', -70.67, -33.45, 'southern_cone_patagonia', 'mapuche', false, false, false, 6, 35],
  ['Valparaiso', -71.61, -33.05, 'southern_cone_patagonia', 'mapuche', false, false, true, 5, 35],
  ['La Serena', -71.25, -29.9, 'southern_cone_patagonia', 'mapuche', false, false, true, 5, 35],
  ['Copiapo', -70.33, -27.37, 'southern_cone_patagonia', 'mapuche', false, false, false, 4, 35],
  ['Antofagasta', -70.4, -23.65, 'southern_cone_patagonia', 'mapuche', false, false, true, 4, 35],
  ['Concepcion Chi', -73.05, -36.83, 'southern_cone_patagonia', 'mapuche', false, false, true, 5, 35],
  ['Temuco', -72.59, -38.74, 'southern_cone_patagonia', 'mapuche', false, false, false, 5, 35],
  ['Valdivia', -73.25, -39.81, 'southern_cone_patagonia', 'mapuche', false, false, true, 5, 35],
  ['Chiloe', -73.76, -42.47, 'southern_cone_patagonia', 'mapuche', false, false, true, 4, 35],
  ['Puerto Montt', -72.94, -41.47, 'southern_cone_patagonia', 'mapuche', false, false, true, 4, 35],
  ['Coyhaique', -72.07, -45.57, 'southern_cone_patagonia', 'mapuche', false, false, false, 3, 35],
  ['Mendoza', -68.85, -32.89, 'southern_cone_patagonia', 'mapuche', false, false, false, 5, 35],
  ['San Juan Arg', -68.54, -31.54, 'southern_cone_patagonia', 'mapuche', false, false, false, 4, 35],
  ['Tucuman', -65.22, -26.82, 'southern_cone_patagonia', 'mapuche', false, false, false, 5, 35],
  ['Salta', -65.41, -24.79, 'southern_cone_patagonia', 'mapuche', false, false, false, 5, 35],
  ['Cordoba Arg', -64.19, -31.42, 'southern_cone_patagonia', 'mapuche', false, false, false, 5, 35],
  ['Santiago Est', -64.26, -27.79, 'southern_cone_patagonia', 'mapuche', false, false, false, 4, 35],
  ['Neuquen', -68.06, -38.95, 'southern_cone_patagonia', 'mapuche', false, false, false, 4, 35],
  ['Bariloche', -71.31, -41.13, 'southern_cone_patagonia', 'mapuche', false, false, false, 4, 35],
  ['Esquel', -71.32, -42.91, 'southern_cone_patagonia', 'mapuche', false, false, false, 3, 35],
  // Tehuelche, Pampas & Patagonia (18, landId=35) + Tierra del Fuego (2, landId=46)
  ['Aonikenk', -67.5, -46.4, 'southern_cone_patagonia', 'tehuelche', true, false, true, 5, 35],
  ['Mar del Plata', -57.54, -38.0, 'southern_cone_patagonia', 'tehuelche', false, false, true, 4, 35],
  ['Bahia Blanca', -62.27, -38.72, 'southern_cone_patagonia', 'tehuelche', false, false, true, 4, 35],
  ['Tandil', -59.13, -37.32, 'southern_cone_patagonia', 'tehuelche', false, false, false, 3, 35],
  ['Santa Rosa', -64.29, -36.62, 'southern_cone_patagonia', 'tehuelche', false, false, false, 3, 35],
  ['San Luis Arg', -66.34, -33.3, 'southern_cone_patagonia', 'tehuelche', false, false, false, 3, 35],
  ['Rio Cuarto', -64.35, -33.13, 'southern_cone_patagonia', 'tehuelche', false, false, false, 3, 35],
  ['Viedma', -63.0, -40.81, 'southern_cone_patagonia', 'tehuelche', false, false, true, 4, 35],
  ['Puerto Madryn', -65.04, -42.77, 'southern_cone_patagonia', 'tehuelche', false, false, true, 4, 35],
  ['Trelew', -65.31, -43.25, 'southern_cone_patagonia', 'tehuelche', false, false, false, 3, 35],
  ['Comodoro', -67.48, -45.86, 'southern_cone_patagonia', 'tehuelche', false, false, true, 3, 35],
  ['Puerto Deseado', -65.9, -47.75, 'southern_cone_patagonia', 'tehuelche', false, false, true, 3, 35],
  ['San Julian', -67.73, -49.3, 'southern_cone_patagonia', 'tehuelche', false, false, true, 3, 35],
  ['Rio Gallegos', -69.22, -51.62, 'southern_cone_patagonia', 'tehuelche', false, false, true, 4, 35],
  ['Punta Arenas', -70.92, -53.16, 'southern_cone_patagonia', 'tehuelche', false, false, true, 4, 35],
  ['El Calafate', -72.26, -50.34, 'southern_cone_patagonia', 'tehuelche', false, false, false, 3, 35],
  ['Puerto Natales', -72.5, -51.73, 'southern_cone_patagonia', 'tehuelche', false, false, true, 3, 35],
  ['Chos Malal', -70.27, -37.38, 'southern_cone_patagonia', 'tehuelche', false, false, false, 2, 35],
  // Tierra del Fuego (2, landId=46)
  ['Selknam', -67.7, -53.8, 'southern_cone_patagonia', 'tehuelche', false, false, true, 4, 46],
  ['Yamana', -68.3, -54.8, 'southern_cone_patagonia', 'tehuelche', false, false, true, 3, 46],
];

export const AMERICAS_EXTRA_NAMES = {
  eastern_woodlands_mississippian: [],
  great_plains_southwest: [],
  pacific_northwest_canada: [],
  mesoamerica_maya_toltec: [],
  caribbean_islands: [],
  andes_wairi_tiwanaku: [],
  amazon_brazil_lowlands: [],
  southern_cone_patagonia: [],
};

export const AMERICAS_MAJOR_FORTS = new Set([
  'Cahokia', 'Spiro', 'Etowah', 'Moundville', 'Onondaga', 'Hochelaga', 'Chaco Canyon', 'Mesa Verde', 'Paquime',
  'Mandan', 'Skidegate', 'Stadacona', 'Reykjavik', 'Brattahlid', 'Vinland', 'Nome',
  'Tula', 'Tenochtitlan', 'Cholula', 'Xochicalco', 'Chichen Itza', 'Uxmal', 'Mayapan', 'Mitla', 'Monte Alban',
  'Tilantongo', 'Tututepec', 'Panama', 'Maguana', 'Habana', 'Kairi',
  'Bacata', 'Tayrona', 'Quito', 'Chan Chan', 'Sican', 'Pachacamac', 'Cusco', 'Machu Picchu', 'Ollantaytambo',
  'Wari', 'Tiwanaku', 'Potosi', 'Tapajos', 'Marajo', 'Manaus', 'Guanabara', 'Recife', 'Guarani', 'Arauco',
]);

export function classifyAmericasTerrain(s, lon, lat, nearRiver, nearCoast, rand) {
  if (s.regionId === 'eastern_woodlands_mississippian') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    if (lon > -85.0 && lon < -78.0 && lat > 34.0 && lat < 40.5) return 'Hills';
    return rand() < 0.55 ? 'Forest' : 'Plains';
  }
  if (s.regionId === 'great_plains_southwest') {
    if (nearCoast) return 'Coast';
    if (lon < -104.5 && lat > 37.5) return 'Mountains';
    if (lon < -103.5 && lat < 37.5) return rand() < 0.65 ? 'Desert' : 'Hills';
    if (nearRiver) return 'Plains';
    return 'Plains';
  }
  if (s.regionId === 'pacific_northwest_canada') {
    if (s.landId === 36 || s.landId === 37) return nearCoast ? 'Coast' : 'Mountains';
    if (nearCoast) return 'Coast';
    if (lon < -120.0) return 'Mountains';
    return rand() < 0.65 ? 'Forest' : 'Plains';
  }
  if (s.regionId === 'mesoamerica_maya_toltec') {
    if (nearCoast) return 'Coast';
    if (lat > 22.0 && lon < -100.0) return 'Desert';
    if (lon > -92.5 && lat > 16.0) return 'Jungle';
    if (lon < -95.0 && lat > 15.5) return 'Mountains';
    return 'Hills';
  }
  if (s.regionId === 'caribbean_islands') {
    return nearCoast ? 'Coast' : 'Jungle';
  }
  if (s.regionId === 'andes_wairi_tiwanaku') {
    if (nearCoast) return (lat < -4.0 ? 'Desert' : 'Coast');
    if (lon < -64.0 && lat < 8.0) return 'Mountains';
    return 'Hills';
  }
  if (s.regionId === 'amazon_brazil_lowlands') {
    if (nearCoast) return 'Coast';
    if (nearRiver && lat > -5.0) return 'Jungle';
    if (lat < -8.0 && lon > -46.0) return 'Hills';
    if (lat < -12.0 && lon < -46.0) return 'Plains';
    return 'Jungle';
  }
  if (s.regionId === 'southern_cone_patagonia') {
    if (nearCoast) return 'Coast';
    if (lon < -68.5) return 'Mountains';
    if (lat < -40.0) return rand() < 0.5 ? 'Hills' : 'Plains';
    if (lat > -30.0 && lon > -56.0) return 'Forest';
    return 'Plains';
  }
  return null;
}
