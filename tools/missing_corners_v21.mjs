// ---------------------------------------------------------------------------
// MANDALA 1100 v2.1 — "Missing Corners" Pass (Full 359° Globe 1100 CE)
// Ryukyu, Maldives, Andaman & Nicobar, Socotra, New Zealand (Aotearoa),
// Samoa, Tonga, Hawaii, and Siberia -> Yakutia -> Kamchatka -> Chukotka.
// (Iceland, Norse Greenland & Taiwan/Formosa already verified present in v2.0.)
// ---------------------------------------------------------------------------

// Spliced into MAINLAND_LL replacing [123.25, 45.0] .. [94.0, 58.8]
// Expands Siberia eastward from Yenisei/Manchuria -> Amur/Primorye -> Okhotsk
// -> Kamchatka -> Chukotka/Bering Strait West -> Arctic coast back to [86.5, 59.3].
export const SIBERIA_EAST_LL = [
  // Primorye / Vladivostok / Sikhote-Alin -> Amur Mouth
  [129.8, 43.8], [131.9, 43.1], [135.2, 44.8], [138.8, 47.6], [141.1, 51.4],
  [141.2, 53.2],
  // Sea of Okhotsk (Shantar -> Okhotsk -> Magadan -> Shelikhov Gulf)
  [136.8, 55.0], [138.2, 57.2], [143.2, 59.3], [150.8, 59.5], [156.5, 61.5],
  [162.5, 62.2],
  // Kamchatka Peninsula (West Coast -> Cape Lopatka -> East Coast)
  [157.8, 58.2], [156.2, 54.0], [156.7, 50.9], [159.8, 53.2], [162.9, 56.8],
  [162.2, 59.6], [166.8, 61.4],
  // Chukotka / Bering Strait West (right inside LON_MAX = 179.5!)
  [173.8, 62.4], [178.0, 63.4], [178.4, 65.25], [176.2, 67.4],
  // Arctic Siberia Coast (Chukchi -> Kolyma -> Indigirka -> Lena Delta -> Taymyr -> Yenisei Gulf)
  [169.5, 69.1], [161.0, 69.5], [150.5, 70.9], [139.0, 71.4], [128.0, 73.1],
  [118.0, 73.0], [108.5, 73.6], [104.2, 74.8], [95.0, 74.1], [86.8, 72.3],
];

// ---------------------------------------------------------------------------
// New v2.1 Island Polygons (landId 47..56; 0..46 from v1.0–v2.0)
// ---------------------------------------------------------------------------
export const V21_ISLANDS_LL = [
  {
    id: 47, key: 'ryukyu', name: 'Ryukyu (Okinawa)',
    pts: [
      [129.35, 28.45], [129.8, 28.1], [128.45, 26.35], [127.65, 26.08],
      [127.58, 26.65], [128.85, 28.25],
    ],
  },
  {
    id: 48, key: 'maldives', name: 'Maldives',
    pts: [
      [72.85, 4.95], [73.68, 4.55], [73.72, 1.85], [73.32, -0.58],
      [72.72, -0.45], [72.65, 2.2],
    ],
  },
  {
    id: 49, key: 'andaman', name: 'Andaman',
    pts: [
      [92.72, 13.55], [93.15, 13.2], [93.02, 10.6], [92.42, 10.75],
      [92.45, 12.6],
    ],
  },
  {
    id: 50, key: 'nicobar', name: 'Nicobar',
    pts: [
      [93.35, 9.2], [94.02, 8.8], [94.08, 6.8], [93.48, 6.88],
    ],
  },
  {
    id: 51, key: 'socotra', name: 'Socotra',
    pts: [
      [53.25, 12.65], [54.48, 12.78], [54.68, 12.38], [53.8, 12.15],
      [53.18, 12.42],
    ],
  },
  {
    id: 52, key: 'nz_north', name: 'New Zealand North',
    pts: [
      [172.7, -34.5], [174.8, -36.5], [176.2, -37.5], [178.4, -37.7],
      [177.2, -39.5], [175.4, -41.5], [174.2, -41.2], [173.8, -39.1],
      [174.6, -37.6], [173.3, -35.8],
    ],
  },
  {
    id: 53, key: 'nz_south', name: 'New Zealand South',
    pts: [
      [172.8, -40.6], [174.2, -41.4], [173.2, -42.8], [171.2, -44.5],
      [169.4, -46.5], [167.2, -46.1], [166.7, -44.6], [168.8, -43.2],
      [171.1, -41.6],
    ],
  },
  {
    id: 54, key: 'samoa', name: 'Samoa',
    pts: [
      [-172.95, -13.45], [-171.3, -13.6], [-171.25, -14.25], [-172.85, -14.15],
    ],
  },
  {
    id: 55, key: 'tonga', name: 'Tonga',
    pts: [
      [-175.85, -20.55], [-174.45, -20.75], [-174.65, -21.75], [-175.88, -21.55],
    ],
  },
  {
    id: 56, key: 'hawaii', name: 'Hawaii',
    pts: [
      [-160.15, 22.15], [-158.0, 21.65], [-155.8, 20.4], [-154.85, 19.45],
      [-155.7, 18.92], [-157.4, 20.1], [-159.45, 21.25], [-160.25, 21.85],
    ],
  },
];

// ---------------------------------------------------------------------------
// Major Siberian Rivers (Lena, Amur, Yenisei, Kolyma)
// ---------------------------------------------------------------------------
export const V21_RIVERS_LL = {
  Lena: [[108.0, 53.6], [114.2, 59.5], [120.5, 60.3], [129.7, 62.0], [126.5, 65.2]],
  Amur: [[118.2, 51.9], [121.5, 53.2], [127.5, 50.25], [135.1, 48.48], [140.7, 53.1]],
  Yenisei: [[92.8, 56.0], [92.1, 58.6], [89.0, 61.6], [87.9, 65.2]],
  Kolyma: [[149.8, 61.5], [151.0, 63.2], [154.5, 65.2]],
};

// ---------------------------------------------------------------------------
// 8 New v2.1 Polities (155 + 8 = 163 Total!)
// ---------------------------------------------------------------------------
export const V21_KINGDOMS = [
  { id: 'ryukyu', name: 'Ryukyu (Gusuku)', ruler: 'Tenson Aji', title: 'Aji', color: '#a84a6e', gov: 'Merchant Monarchy', rel: 'Animist', cul: 'Ryukyuan', capitalHint: 'Okinawa', bonus: 'Maritime Trade & Forts', adm: 4, dip: 5, mil: 4, desc: 'Stone-citadel island chiefdoms of Okinawa and Amami linking Heian Japan, Song China, and Formosa.' },
  { id: 'maldives', name: 'Maldives (Dheeva)', ruler: 'Sri Soorudasaruna', title: 'Radun', color: '#2b8a9c', gov: 'Merchant Thalassocracy', rel: 'Buddhist', cul: 'Dhivehi', capitalHint: 'Male', bonus: 'Cowrie Trade & Atolls', adm: 4, dip: 6, mil: 3, desc: 'Buddhist coral-atoll maritime kingdom supplying cowrie currency, dried fish, and coir rope across the Indian Ocean.' },
  { id: 'andaman', name: 'Andaman & Nicobar', ruler: 'Island Elders', title: 'Elder', color: '#58785a', gov: 'Tribal Confederacy', rel: 'Animist', cul: 'Andamanese', capitalHint: 'Andaman', bonus: 'Jungle & Island Defense', adm: 3, dip: 3, mil: 4, desc: 'Remote tropical island peoples flanking the Bay of Bengal shipping lanes into the Strait of Malacca.' },
  { id: 'socotra', name: 'Socotra', ruler: 'Mahra Elder', title: 'Elder', color: '#7a5c8c', gov: 'Coastal Emirate', rel: 'Coptic', cul: 'Arab', capitalHint: 'Socotra', bonus: 'Dragon Blood & Incense', adm: 3, dip: 5, mil: 3, desc: 'Storied Christian-trading island off Cape Guardafui exporting dragon\'s blood resin, aloe, and frankincense.' },
  { id: 'aotearoa', name: 'Aotearoa (Unsettled)', ruler: 'Unclaimed', title: 'Frontier', color: '#8b8d7e', gov: 'Tribal Confederacy', rel: 'Animist', cul: 'Polynesian', capitalHint: 'Tamaki', bonus: 'Low-Dev Unsettled Frontier', adm: 2, dip: 2, mil: 2, desc: 'Uncolonized temperate islands of New Zealand in 1100 CE — pristine forests, fjords, and moa plains awaiting settlement.' },
  { id: 'tonga', name: "Tu'i Tonga", ruler: 'Ahoeitu Line', title: "Tu'i Tonga", color: '#b8423b', gov: 'Merchant Thalassocracy', rel: 'Animist', cul: 'Polynesian', capitalHint: 'Tongatapu', bonus: 'Ocean Voyaging & Tribute', adm: 4, dip: 6, mil: 4, desc: 'Rising Polynesian maritime empire uniting Tonga and Samoa via long-range double-hulled outrigger canoes.' },
  { id: 'hawaii', name: 'Hawaii Chiefdoms', ruler: 'Pilikaaiea Line', title: "Ali'i Nui", color: '#c48f2b', gov: 'Island Confederacy', rel: 'Animist', cul: 'Polynesian', capitalHint: 'Hawaii', bonus: 'Volcanic Fields & Sea Lore', adm: 4, dip: 5, mil: 4, desc: 'Flourishing Polynesian chiefdoms across Hawaii, Maui, and Oahu connected to central Polynesia by star-compass voyages.' },
  { id: 'siberia', name: 'Siberian Frontier', ruler: 'Evenk Council', title: 'Elder', color: '#567580', gov: 'Tribal Confederacy', rel: 'Tengrist', cul: 'Siberian', capitalHint: 'Yakutsk', bonus: 'Furs & Extreme Winter', adm: 2, dip: 3, mil: 4, desc: 'Sparsely populated taiga, Yakutia, Okhotsk, Kamchatka, and Chukotka peoples linking Eurasia to the Bering Strait.' },
];

// ---------------------------------------------------------------------------
// 3 New v2.1 Regions (Exact 46 New Provinces -> 4,370 + 46 = 4,416 Total!)
// ---------------------------------------------------------------------------
export const V21_REGIONS = [
  { id: 'pacific_islands_v21', name: 'Ryukyu, Maldives, Andaman, Socotra & Polynesia', count: 12, box: [53.1, -21.8, 178.0, 28.5], owner: 'ryukyu', rel: 'Animist', cul: 'Polynesian', trade: 'spices', goods: ['Pearls', 'Fish', 'Spices', 'Incense', 'Timber'], landId: 47 },
  { id: 'new_zealand_aotearoa', name: 'New Zealand (Unsettled)', count: 6, box: [166.7, -46.6, 178.5, -34.5], owner: 'aotearoa', rel: 'Animist', cul: 'Polynesian', trade: 'australia', goods: ['Timber', 'Fish', 'Jade', 'Wool', 'Gold'], landId: 52 },
  { id: 'siberia_yakutia_kamchatka', name: 'East Siberia, Yakutia & Kamchatka', count: 28, box: [87.0, 43.2, 178.4, 65.25], owner: 'siberia', rel: 'Tengrist', cul: 'Siberian', trade: 'steppe', goods: ['Furs', 'Timber', 'Fish', 'Ivory', 'Gold'], landId: 0 },
];

// ---------------------------------------------------------------------------
// EXACT 46 Historical/Geographic Anchors
// ---------------------------------------------------------------------------
export const V21_ANCHORS = [
  // --- 1. PACIFIC & INDIAN OCEAN ISLANDS (12) ---
  ['Okinawa', 127.8, 26.45, 'pacific_islands_v21', 'ryukyu', true, true, true, 5, 47],
  ['Amami', 129.38, 28.18, 'pacific_islands_v21', 'ryukyu', false, false, true, 3, 47],
  ['Male', 73.25, 4.18, 'pacific_islands_v21', 'maldives', true, true, true, 5, 48],
  ['Addu', 73.12, -0.25, 'pacific_islands_v21', 'maldives', false, false, true, 3, 48],
  ['Andaman', 92.75, 11.7, 'pacific_islands_v21', 'andaman', true, false, true, 3, 49],
  ['Nicobar', 93.75, 7.6, 'pacific_islands_v21', 'andaman', false, false, true, 2, 50],
  ['Socotra', 53.9, 12.5, 'pacific_islands_v21', 'socotra', true, true, true, 4, 51],
  ['Samoa', -172.05, -13.85, 'pacific_islands_v21', 'tonga', false, false, true, 4, 54],
  ['Tongatapu', -175.2, -21.15, 'pacific_islands_v21', 'tonga', true, true, true, 5, 55],
  ['Hawaii', -155.55, 19.65, 'pacific_islands_v21', 'hawaii', true, true, true, 5, 56],
  ['Maui', -156.9, 20.65, 'pacific_islands_v21', 'hawaii', false, false, true, 4, 56],
  ['Oahu', -159.1, 21.65, 'pacific_islands_v21', 'hawaii', false, false, true, 4, 56],

  // --- 2. NEW ZEALAND / AOTEAROA — UNCOLONIZED / LOW-DEV (6) ---
  ['Tamaki', 174.7, -36.85, 'new_zealand_aotearoa', 'aotearoa', true, false, true, 0, 52],
  ['Rotorua', 176.5, -38.4, 'new_zealand_aotearoa', 'aotearoa', false, false, true, 0, 52],
  ['Te Whanganui', 174.8, -40.8, 'new_zealand_aotearoa', 'aotearoa', false, false, true, 0, 52],
  ['Whakatu', 172.9, -41.4, 'new_zealand_aotearoa', 'aotearoa', false, false, true, 0, 53],
  ['Otakou', 170.5, -44.2, 'new_zealand_aotearoa', 'aotearoa', false, false, true, 0, 53],
  ['Awarua', 168.4, -45.6, 'new_zealand_aotearoa', 'aotearoa', false, false, true, 0, 53],

  // --- 3. EAST SIBERIA, YAKUTIA, OKHOTSK, KAMCHATKA & CHUKOTKA — LOW-DEV FRONTIER (28) ---
  ['Vladivostok', 132.1, 43.4, 'siberia_yakutia_kamchatka', 'siberia', false, false, true, 0, 0],
  ['Ussuri', 134.8, 45.2, 'siberia_yakutia_kamchatka', 'siberia', false, false, true, 0, 0],
  ['Khabarovsk', 135.1, 48.5, 'siberia_yakutia_kamchatka', 'siberia', false, false, false, 0, 0],
  ['Nikolaevsk', 140.4, 52.9, 'siberia_yakutia_kamchatka', 'siberia', false, false, true, 0, 0],
  ['Blagoveshchensk', 127.5, 50.3, 'siberia_yakutia_kamchatka', 'siberia', false, false, false, 0, 0],
  ['Zeya', 127.3, 53.7, 'siberia_yakutia_kamchatka', 'siberia', false, false, false, 0, 0],
  ['Ayan', 138.2, 56.5, 'siberia_yakutia_kamchatka', 'siberia', false, false, true, 0, 0],
  ['Okhotsk', 143.2, 59.35, 'siberia_yakutia_kamchatka', 'siberia', false, false, true, 0, 0],
  ['Magadan', 150.8, 59.6, 'siberia_yakutia_kamchatka', 'siberia', false, false, true, 0, 0],
  ['Gizhiga', 160.2, 62.0, 'siberia_yakutia_kamchatka', 'siberia', false, false, true, 0, 0],
  ['Kamchatka', 159.5, 56.2, 'siberia_yakutia_kamchatka', 'siberia', false, false, true, 0, 0],
  ['Petropavlovsk', 158.6, 53.0, 'siberia_yakutia_kamchatka', 'siberia', false, false, true, 0, 0],
  ['Ust Kamchat', 161.8, 59.1, 'siberia_yakutia_kamchatka', 'siberia', false, false, true, 0, 0],
  ['Anadyr', 173.8, 63.2, 'siberia_yakutia_kamchatka', 'siberia', false, false, true, 0, 0],
  ['Uelen', 177.2, 64.9, 'siberia_yakutia_kamchatka', 'siberia', false, false, true, 0, 0],
  ['Kolyma', 154.5, 64.6, 'siberia_yakutia_kamchatka', 'siberia', false, false, false, 0, 0],
  ['Indigirka', 145.0, 64.4, 'siberia_yakutia_kamchatka', 'siberia', false, false, false, 0, 0],
  ['Oymyakon', 142.8, 63.1, 'siberia_yakutia_kamchatka', 'siberia', false, false, false, 0, 0],
  ['Verkhoyansk', 133.4, 64.5, 'siberia_yakutia_kamchatka', 'siberia', false, false, false, 0, 0],
  ['Yakutsk', 129.7, 62.0, 'siberia_yakutia_kamchatka', 'siberia', true, false, false, 1, 0],
  ['Aldan', 125.4, 58.6, 'siberia_yakutia_kamchatka', 'siberia', false, false, false, 0, 0],
  ['Olekminsk', 120.4, 60.4, 'siberia_yakutia_kamchatka', 'siberia', false, false, false, 0, 0],
  ['Vilyuy', 117.5, 63.8, 'siberia_yakutia_kamchatka', 'siberia', false, false, false, 0, 0],
  ['Ust Kut', 105.8, 57.5, 'siberia_yakutia_kamchatka', 'siberia', false, false, false, 0, 0],
  ['Evenkia', 101.5, 62.8, 'siberia_yakutia_kamchatka', 'siberia', false, false, false, 0, 0],
  ['Turukhansk', 90.2, 64.3, 'siberia_yakutia_kamchatka', 'siberia', false, false, false, 0, 0],
  ['Krasnoyarsk', 92.9, 59.8, 'siberia_yakutia_kamchatka', 'siberia', false, false, false, 0, 0],
  ['Irkutsk North', 102.5, 59.5, 'siberia_yakutia_kamchatka', 'siberia', false, false, false, 0, 0],
];

export const V21_EXTRA_NAMES = {
  pacific_islands_v21: [],
  new_zealand_aotearoa: [],
  siberia_yakutia_kamchatka: [],
};

export const V21_MAJOR_FORTS = new Set([
  'Okinawa', 'Male', 'Socotra', 'Tongatapu', 'Hawaii', 'Yakutsk',
]);

export function classifyV21Terrain(s, lon, lat, nearRiver, nearCoast, rand) {
  if (s.regionId === 'pacific_islands_v21') {
    if (s.landId === 49 || s.landId === 50) return 'Jungle';
    if (s.landId === 56) return nearCoast ? 'Coast' : 'Mountains';
    return 'Coast';
  }
  if (s.regionId === 'new_zealand_aotearoa') {
    if (s.landId === 53) return nearCoast ? 'Coast' : 'Mountains';
    return nearCoast ? 'Coast' : (rand() < 0.5 ? 'Forest' : 'Hills');
  }
  if (s.regionId === 'siberia_yakutia_kamchatka') {
    if (nearCoast) return 'Coast';
    if (lon > 136.0 && lat > 60.0) return 'Mountains';
    return 'Forest';
  }
  return null;
}
