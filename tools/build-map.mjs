import fs from 'node:fs';
import path from 'node:path';
import {
  EUROPE_COAST_LL, MAGHREB_COAST_LL, ISLANDS_LL, EUR_RIVERS_LL,
  EUR_KINGDOMS, EUR_REGIONS, EUR_ANCHORS, EUR_EXTRA_NAMES,
  EUR_MAJOR_FORTS, classifyEurTerrain,
} from './europe_v17.mjs';
import {
  SEASIA_MAINLAND_LL, KOREA_MAINLAND_LL, V18_ISLANDS_LL, V18_RIVERS_LL,
  V18_KINGDOMS, V18_REGIONS, V18_ANCHORS, V18_EXTRA_NAMES,
  V18_MAJOR_FORTS, classifyV18Terrain,
} from './east_asia_oceania_v18.mjs';
import {
  AFRICA_COAST_LL, AFRICA_ISLANDS_LL, AFRICA_LAKES_LL, AFRICA_RIVERS_LL,
  AFRICA_KINGDOMS, AFRICA_REGIONS, AFRICA_ANCHORS, AFRICA_EXTRA_NAMES,
  AFRICA_MAJOR_FORTS, classifyAfricaTerrain,
} from './africa_v19.mjs';
import {
  AMERICAS_ISLANDS_LL, AMERICAS_LAKES_LL, AMERICAS_RIVERS_LL,
  AMERICAS_KINGDOMS, AMERICAS_REGIONS, AMERICAS_ANCHORS, AMERICAS_EXTRA_NAMES,
  AMERICAS_MAJOR_FORTS, classifyAmericasTerrain,
} from './americas_v20.mjs';
import {
  SIBERIA_EAST_LL, V21_ISLANDS_LL, V21_RIVERS_LL,
  V21_KINGDOMS, V21_REGIONS, V21_ANCHORS, V21_EXTRA_NAMES,
  V21_MAJOR_FORTS, classifyV21Terrain,
} from './missing_corners_v21.mjs';
import {
  V22_ISLANDS_LL, V22_RIVERS_LL,
  V22_KINGDOMS, V22_REGIONS, V22_ANCHORS, V22_EXTRA_NAMES,
  V22_MAJOR_FORTS, classifyV22Terrain,
} from './mythic_v22.mjs';
import {
  WESTEROS_ISLANDS_LL, WESTEROS_RIVERS_LL,
  WESTEROS_KINGDOMS, WESTEROS_REGIONS, WESTEROS_ANCHORS, WESTEROS_EXTRA_NAMES,
  WESTEROS_MAJOR_FORTS, classifyWesterosTerrain,
} from './westeros_v23.mjs';
import {
  MIDDLE_EARTH_ISLANDS_LL, MIDDLE_EARTH_RIVERS_LL,
  MIDDLE_EARTH_KINGDOMS, MIDDLE_EARTH_REGIONS, MIDDLE_EARTH_ANCHORS, MIDDLE_EARTH_EXTRA_NAMES,
  MIDDLE_EARTH_MAJOR_FORTS, classifyMiddleEarthTerrain,
} from './middle_earth_v24.mjs';
import {
  WARHAMMER_ISLANDS_LL, WARHAMMER_RIVERS_LL,
  WARHAMMER_KINGDOMS, WARHAMMER_REGIONS, WARHAMMER_ANCHORS, WARHAMMER_EXTRA_NAMES,
  WARHAMMER_MAJOR_FORTS, classifyWarhammerTerrain,
} from './warhammer_v26.mjs';

// ---------------------------------------------------------------------------
// 1. GLOBAL PROJECTION: Natural Earth (Šavrič et al. 2011), centered on lon0 = 0°
//    FULL 359° GLOBE 1100 CE + MYTHIC REALMS (v2.2): Lon -179.5..179.5, Lat -56.5..65.5 -> 5400 x ~2095
// ---------------------------------------------------------------------------
const NE_A0 = 0.870700, NE_A1 = -0.131979, NE_A2 = -0.013791, NE_A3 = 0.003971, NE_A4 = -0.001529;
const NE_B0 = 1.007226, NE_B1 = 0.015085, NE_B2 = -0.044475, NE_B3 = 0.028874, NE_B4 = -0.005916;
const DEG = Math.PI / 180;

function neForward(lon, lat) {
  const lam = lon * DEG; // lon0 = 0° global center
  const phi = lat * DEG;
  const p2 = phi * phi, p4 = p2 * p2, p6 = p4 * p2;
  const l = NE_A0 + p2 * (NE_A1 + p2 * (NE_A2 + p6 * (NE_A3 + p2 * NE_A4)));
  const d = NE_B0 + p2 * (NE_B1 + p4 * (NE_B2 + p2 * (NE_B3 + p2 * NE_B4)));
  return [lam * l, phi * d];
}

function neInverse(xr, yr) {
  let phi = yr / NE_B0;
  for (let i = 0; i < 14; i++) {
    const p2 = phi * phi, p4 = p2 * p2, p6 = p4 * p2;
    const f = phi * (NE_B0 + p2 * (NE_B1 + p4 * (NE_B2 + p2 * (NE_B3 + p2 * NE_B4)))) - yr;
    const df = NE_B0 + p2 * (3 * NE_B1 + p4 * (7 * NE_B2 + p2 * (9 * NE_B3 + 11 * p2 * NE_B4)));
    phi -= f / df;
  }
  const p2 = phi * phi, p4 = p2 * p2, p6 = p4 * p2;
  const l = NE_A0 + p2 * (NE_A1 + p2 * (NE_A2 + p6 * (NE_A3 + p2 * NE_A4)));
  return [(xr / l) / DEG, phi / DEG];
}

const LON_MIN = -179.5, LON_MAX = 179.5;
const LAT_MIN = -56.5, LAT_MAX = 76.5;
const _neCorners = [];
for (const lo of [LON_MIN, 0, LON_MAX]) {
  for (const la of [LAT_MIN, 0, LAT_MAX]) _neCorners.push(neForward(lo, la));
}
const NE_X_MIN = Math.min(..._neCorners.map(p => p[0]));
const NE_X_MAX = Math.max(..._neCorners.map(p => p[0]));
const NE_Y_MIN = Math.min(..._neCorners.map(p => p[1]));
const NE_Y_MAX = Math.max(..._neCorners.map(p => p[1]));
const MAP_W = 5400;
const WORLD_SCALE = MAP_W / (NE_X_MAX - NE_X_MIN);
const MAP_H = Math.round((NE_Y_MAX - NE_Y_MIN) * WORLD_SCALE); // ~2095

const GLOBAL_PROJ = {
  name: 'natural-earth',
  lon0: 0,
  worldScale: Number(WORLD_SCALE.toFixed(4)),
  xMinRaw: Number(NE_X_MIN.toFixed(6)),
  yMaxRaw: Number(NE_Y_MAX.toFixed(6)),
  bounds: { lonMin: LON_MIN, lonMax: LON_MAX, latMin: LAT_MIN, latMax: LAT_MAX },
};

export function project([lon, lat]) {
  const [xr, yr] = neForward(lon, lat);
  const x = (xr - NE_X_MIN) * WORLD_SCALE;
  const y = (NE_Y_MAX - yr) * WORLD_SCALE;
  return [Number(x.toFixed(2)), Number(y.toFixed(2))];
}

// ---------------------------------------------------------------------------
// 2. ACCURATE 1100 CE EURASIA & MIDDLE EAST: RUS', STEPPE, ANATOLIA, LEVANT,
//    ARABIA, EGYPT, PERSIA, INDIA, TIBET, SEA & CHINA
// ---------------------------------------------------------------------------
const MAINLAND_LL = [
  // Makran Coast (Jiwani -> Gwadar -> Pasni -> Ormara -> Lasbela -> Karachi/Indus Delta)
  [61.55, 25.18], [62.28, 25.12], [63.1, 25.25], [63.62, 25.2], [64.62, 25.2],
  [65.5, 25.35], [66.25, 25.4], [66.65, 25.1], [66.98, 24.85], [67.35, 24.5], [67.6, 24.0],
  [68.05, 23.75], [68.45, 23.62], [68.9, 23.58], [69.05, 23.22],
  // Kutch & Gulf of Kutch
  [68.55, 23.2], [68.62, 22.88], [69.18, 22.83], [69.75, 22.92], [70.22, 22.95],
  [70.35, 22.84], [70.0, 22.66], [69.52, 22.42], [69.02, 22.34],
  // Kathiawar / Saurashtra peninsula
  [68.98, 22.02], [69.42, 21.65], [70.02, 21.18], [70.65, 20.8], [71.22, 20.75],
  [71.8, 21.02], [72.18, 21.48], [72.22, 21.9], [72.15, 22.25],
  // Gulf of Khambhat head
  [72.42, 22.38], [72.72, 22.15], [72.62, 21.65], [72.78, 21.18], [72.82, 20.55],
  // Konkan coast
  [72.75, 19.85], [72.82, 19.05], [72.95, 18.35], [73.28, 17.55], [73.45, 16.75],
  [73.78, 15.85], [74.02, 15.2], [74.38, 14.55],
  // Kanara & Malabar coast
  [74.75, 13.5], [74.98, 12.6], [75.38, 11.75], [75.85, 11.1], [76.22, 10.1],
  [76.42, 9.4], [76.78, 8.75], [77.15, 8.3], [77.55, 8.08],
  // Cape Comorin -> Gulf of Mannar -> Palk Strait
  [77.88, 8.22], [78.18, 8.65], [78.52, 9.05], [79.15, 9.28], [79.35, 9.3],
  [78.95, 9.52], [79.22, 9.95], [79.82, 10.3],
  // Coromandel coast
  [79.88, 10.95], [79.85, 11.65], [80.18, 12.55], [80.32, 13.25], [80.18, 14.1],
  [80.12, 14.9], [80.35, 15.6], [80.95, 15.92], [81.48, 16.32], [82.22, 16.78],
  // Northern Circars & Odisha coast
  [82.68, 17.2], [83.35, 17.72], [84.1, 18.28], [84.95, 18.92], [85.38, 19.62],
  [85.95, 19.8], [86.58, 20.22], [86.95, 20.78], [87.05, 21.4], [87.62, 21.62],
  // Sundarbans / Bengal Delta -> Chittagong
  [88.25, 21.55], [88.95, 21.62], [89.65, 21.75], [90.28, 21.95], [90.82, 22.15],
  [91.32, 22.72], [91.85, 22.42], [92.18, 21.78], [92.35, 21.25],
  // Arakan Coast (Cox's Bazar -> Sittwe -> Ramree -> Sandoway -> Cape Negrais)
  [92.55, 20.65], [92.95, 20.08], [93.45, 19.48], [93.88, 18.78], [94.25, 17.85],
  [94.28, 16.82], [94.25, 16.02],
  // Irrawaddy Delta -> Gulf of Martaban -> Pegu/Thaton
  [94.75, 15.78], [95.45, 15.72], [96.18, 16.05], [96.68, 16.65], [97.12, 17.02],
  [97.52, 16.58],
  // Tenasserim Coast (Moulmein -> Ye -> Tavoy -> Mergui -> Kra/Kawthaung)
  [97.62, 15.65], [97.82, 14.78], [98.18, 13.95], [98.48, 12.92], [98.65, 11.95],
  [98.62, 10.95], [98.58, 10.05],
  // v1.8 Malay Peninsula, Gulf of Thailand, Cambodia, Mekong Delta, Champa & Dai Viet
  ...SEASIA_MAINLAND_LL,
  [107.6, 21.35], [108.3, 21.55], [109.2, 21.4], [109.75, 20.95],
  [110.2, 20.25], [110.65, 21.25], [111.7, 21.55], [113.1, 21.95], [113.65, 22.35],
  [114.2, 22.55], [115.4, 22.75], [116.7, 23.35],
  // Fujian -> Zhejiang -> Hangzhou Bay -> Yangtze Delta
  [117.7, 24.0], [118.6, 24.65], [119.35, 25.45], [119.85, 26.25], [120.4, 27.15],
  [121.1, 28.15], [121.75, 29.25], [122.05, 29.95], [121.0, 30.35], [121.85, 30.9],
  [121.95, 31.65],
  // Jiangsu -> Shandong Peninsula -> Bohai Gulf -> Liaodong Peninsula
  [121.2, 32.55], [120.4, 33.8], [119.4, 34.7], [120.3, 35.85], [121.7, 36.65],
  [122.65, 37.1], [122.45, 37.5], [121.1, 37.75], [119.8, 37.25], [118.85, 37.6],
  [117.85, 38.45], [117.8, 39.2], [119.1, 39.65], [120.5, 40.35], [121.4, 40.95],
  [122.15, 40.7], [121.5, 39.25], [122.5, 39.55], [123.35, 40.15],
  // v1.8 Korean Peninsula -> v2.1 East Siberia / Yakutia / Kamchatka / Chukotka -> Arctic return
  ...KOREA_MAINLAND_LL.slice(0, -4),
  ...SIBERIA_EAST_LL,
  // Kara Sea -> Yamal -> Pechora -> Barents/White Sea -> Karelia
  [81.5, 71.4], [75.8, 70.2], [72.6, 68.4], [71.2, 72.6], [67.4, 71.2],
  [64.5, 69.1], [58.5, 69.5], [52.8, 68.4], [45.0, 67.8], [41.5, 66.2],
  [37.2, 64.5],
  // v1.7 Full Europe Coastline (Karelia -> Scandinavia -> Baltic -> North Sea -> Iberia -> Italy -> Balkans -> Greece -> Bosphorus West -> Romania)
  ...EUROPE_COAST_LL,
  // Black Sea North Coast (Danube Delta -> Odessa -> Perekop -> Crimea -> Kerch -> Azov -> Don -> Caucasus)
  [29.8, 45.5], [30.7, 46.4], [32.3, 46.2], [33.7, 46.1],
  [33.1, 45.5], [32.6, 45.2], [33.5, 44.5], [35.1, 44.8], [36.4, 45.3],
  [35.4, 46.1], [37.4, 46.9], [39.1, 47.2], [38.2, 46.6], [37.5, 45.6],
  [36.8, 45.1], [38.0, 44.5], [39.6, 43.6], [41.0, 42.9], [41.7, 41.6],
  // v1.6 Anatolia Black Sea Coast (Batumi -> Trebizond -> Samsun -> Sinope -> Bosphorus East)
  [39.72, 41.0], [38.4, 40.92], [36.35, 41.3], [35.15, 42.05], [33.0, 41.8],
  [31.35, 41.3], [29.32, 41.22],
  // Anatolia Marmara & Aegean Coast (Chalcedon -> Nicomedia -> Troy -> Smyrna -> Ephesus -> Bodrum)
  [29.34, 40.95], [29.92, 40.75], [28.9, 40.4], [27.1, 40.38], [26.35, 39.85],
  [26.35, 39.2], [26.85, 38.45], [27.15, 37.95], [27.4, 37.0],
  // Southern Anatolia & Cilicia -> Levant (Antalya -> Anamur -> Tarsus -> Antioch -> Tripoli -> Acre -> Gaza)
  [29.0, 36.65], [30.3, 36.2], [30.7, 36.88], [31.8, 36.55], [32.8, 36.05],
  [34.0, 36.1], [35.2, 36.5], [36.15, 36.62], [35.8, 35.52], [35.85, 34.45],
  [35.5, 33.9], [35.2, 33.27], [35.06, 32.9], [34.78, 32.1], [34.45, 31.5],
  // Mediterranean Egypt (El-Arish -> Damietta -> Rosetta -> Alexandria -> Sallum ~25°E)
  [33.8, 31.12], [32.5, 31.25], [31.85, 31.48], [31.25, 31.55], [30.45, 31.5],
  [29.9, 31.22], [28.9, 31.1], [27.2, 31.35], [25.25, 31.6],
  // v1.7 Maghreb Mediterranean/Atlantic Coast -> v1.9 Full Sub-Saharan Africa -> West Red Sea back to Egypt [36.5, 22.8]
  ...MAGHREB_COAST_LL.slice(0, 21),
  ...AFRICA_COAST_LL,
  [36.5, 22.8], [35.3, 24.5], [34.25, 26.2], [32.95, 28.5],
  // Gulf of Suez -> Sinai -> Gulf of Aqaba
  [32.55, 29.95], [33.5, 28.5], [34.22, 27.72], [34.55, 28.05], [35.02, 29.55],
  // East Red Sea (Hejaz -> Jeddah -> Yemen -> Bab-el-Mandeb ~12.6°N)
  [34.85, 29.1], [35.4, 27.9], [36.5, 26.1], [37.9, 24.3], [38.9, 23.0],
  [39.1, 21.5], [40.2, 19.6], [41.5, 17.6], [42.6, 15.6], [43.1, 13.7], [43.4, 12.62],
  // Gulf of Aden & Oman Coast (Aden -> Mukalla -> Salalah -> Ras al-Hadd -> Muscat -> Musandam)
  [45.0, 12.75], [46.5, 13.4], [49.2, 14.5], [52.1, 15.6], [54.2, 17.0],
  [57.2, 18.8], [58.8, 20.5], [59.85, 22.55], [58.55, 23.6], [56.8, 25.1], [56.35, 26.25],
  // Western Persian Gulf (Trucial -> Qatar -> Bahrain/Qatif -> Kuwait -> Shatt al-Arab)
  [55.5, 25.4], [54.4, 24.5], [52.8, 24.2], [51.6, 24.6], [51.5, 25.45],
  [51.2, 26.1], [50.85, 25.5], [50.68, 24.85], [50.12, 26.1], [49.75, 26.85], [48.65, 28.4], [47.95, 29.3], [48.45, 30.0],
  // Northern Persian Gulf coast (Abadan -> Bushehr -> Siraf -> Strait of Hormuz)
  [49.25, 30.1], [50.15, 29.85], [50.85, 28.95], [51.55, 27.95], [52.35, 27.6],
  [53.45, 27.08], [54.65, 26.62], [55.7, 26.92], [56.3, 27.12],
  // Iranian Makran coast back to Jiwani
  [57.05, 26.65], [57.45, 25.85], [58.35, 25.65], [59.35, 25.45], [60.6, 25.28],
];

// Inland Seas & Major Lakes (carved out of province seeds & pick buffer!)
const INLAND_SEAS_LL = {
  caspian: [
    [49.75, 40.4], [49.05, 39.65], [48.85, 38.85], [49.15, 37.85], [49.9, 37.05],
    [50.95, 36.65], [52.15, 36.68], [53.35, 36.78], [53.85, 37.35], [54.1, 38.35],
    [53.75, 39.35], [53.4, 40.35], [53.85, 41.25], [52.6, 42.3], [51.1, 43.3],
    [50.35, 44.55], [51.2, 45.3], [52.85, 45.55], [53.15, 46.5], [51.8, 46.95],
    [49.5, 46.65], [47.7, 45.85], [46.9, 44.8], [47.3, 43.55], [48.3, 42.1],
    [49.15, 41.0],
  ],
  aral: [
    [58.45, 43.75], [59.75, 43.45], [61.2, 43.65], [61.75, 44.85],
    [61.55, 45.95], [60.6, 46.55], [59.35, 46.35], [58.55, 45.35],
  ],
  balkhash: [
    [73.5, 45.25], [75.0, 45.65], [76.8, 46.2], [78.6, 46.4],
    [79.05, 46.78], [77.6, 46.9], [75.5, 46.6], [73.9, 46.0], [73.25, 45.5],
  ],
  baikal: [
    [103.8, 51.6], [105.0, 52.0], [106.8, 52.7], [108.4, 53.8],
    [109.6, 55.2], [109.3, 55.75], [108.4, 54.6], [107.0, 53.4],
    [105.4, 52.5], [103.7, 51.9],
  ],
  ...AFRICA_LAKES_LL,
  ...AMERICAS_LAKES_LL,
};

const LANKA_LL = [
  [80.02, 9.78], [80.52, 9.6], [80.98, 9.02], [81.28, 8.55], [81.72, 7.9],
  [81.86, 7.15], [81.62, 6.48], [81.05, 6.08], [80.5, 5.95], [80.12, 6.18],
  [79.88, 6.82], [79.78, 7.52], [79.82, 8.22], [79.75, 8.95], [79.88, 9.45]
];

const CYPRUS_LL = [
  [32.28, 35.12], [32.98, 34.64], [33.98, 34.96], [34.58, 35.68], [33.32, 35.42],
];

const MAINLAND_POLY = MAINLAND_LL.map(project);
const LANKA_POLY = LANKA_LL.map(project);
const CYPRUS_POLY = CYPRUS_LL.map(project);
const ALL_ISLANDS_LL = [...ISLANDS_LL, ...V18_ISLANDS_LL, ...AFRICA_ISLANDS_LL, ...AMERICAS_ISLANDS_LL, ...V21_ISLANDS_LL, ...V22_ISLANDS_LL, ...WESTEROS_ISLANDS_LL, ...MIDDLE_EARTH_ISLANDS_LL, ...WARHAMMER_ISLANDS_LL];
const ISLANDS_XY = ALL_ISLANDS_LL.map(isl => ({ id: isl.id, key: isl.key, name: isl.name, poly: isl.pts.map(project) }));
const LANDMASS_META = [
  { id: 0, key: 'mainland', poly: MAINLAND_POLY },
  { id: 1, key: 'lanka', poly: LANKA_POLY },
  { id: 2, key: 'cyprus', poly: CYPRUS_POLY },
  ...ISLANDS_XY.map(i => ({ id: i.id, key: i.key, poly: i.poly })),
];
const LAND_POLY_MAP = new Map(LANDMASS_META.map(lm => [lm.id, lm.poly]));
const INLAND_SEAS_XY = Object.fromEntries(
  Object.entries(INLAND_SEAS_LL).map(([k, arr]) => [k, arr.map(project)])
);
const INLAND_SEAS_LIST = Object.values(INLAND_SEAS_XY);

// ---------------------------------------------------------------------------
// 3. MAJOR RIVERS (lon, lat) — Eurasia & Middle East
// ---------------------------------------------------------------------------
const RIVERS_LL = {
  // India & Pakistan Core
  Indus: [[79.0, 32.6], [77.6, 34.1], [76.0, 35.2], [74.4, 35.6], [73.0, 34.3], [72.2, 33.7], [71.4, 32.6], [70.9, 31.2], [70.5, 29.5], [69.5, 28.3], [68.7, 27.6], [68.2, 26.4], [68.3, 25.4], [67.9, 24.4], [67.4, 23.9]],
  Jhelum: [[75.1, 33.9], [74.8, 34.1], [73.8, 34.1], [73.5, 33.1], [72.8, 32.4], [72.1, 31.3]],
  Chenab: [[77.2, 32.5], [75.8, 33.2], [74.8, 32.8], [73.9, 32.1], [72.8, 31.5], [71.8, 30.8], [71.0, 29.3]],
  Ravi: [[76.6, 32.5], [75.6, 32.2], [74.3, 31.6], [73.0, 30.9], [71.8, 30.6]],
  Sutlej: [[78.8, 31.8], [77.6, 31.4], [76.4, 31.0], [75.2, 31.1], [74.2, 30.6], [72.8, 29.9], [71.0, 29.3]],
  Ganga: [[78.9, 30.9], [78.2, 30.0], [78.1, 29.1], [78.9, 28.0], [80.3, 26.5], [81.8, 25.4], [83.0, 25.3], [84.4, 25.7], [85.2, 25.6], [86.8, 25.3], [87.9, 25.1], [88.5, 24.2], [89.4, 23.8], [90.2, 23.2], [90.6, 22.4]],
  Yamuna: [[78.4, 31.0], [77.6, 30.4], [77.2, 29.5], [77.2, 28.6], [77.6, 27.6], [78.1, 27.1], [79.2, 26.5], [80.6, 25.8], [81.8, 25.4]],
  Ghaghara: [[81.2, 29.8], [81.5, 28.2], [81.8, 27.1], [82.5, 26.6], [83.4, 26.2], [84.4, 25.7]],
  Gandak: [[84.0, 28.2], [84.1, 27.1], [84.7, 26.4], [85.2, 25.6]],
  Chambal: [[75.6, 22.6], [75.8, 24.5], [76.5, 25.4], [77.9, 26.5], [79.2, 26.5]],
  Son: [[81.8, 22.8], [81.3, 23.9], [82.6, 24.5], [83.8, 24.8], [84.8, 25.6]],
  Brahmaputra: [[95.9, 29.0], [95.4, 28.1], [94.8, 27.5], [93.8, 26.8], [92.6, 26.5], [91.6, 26.1], [90.4, 26.1], [89.8, 25.4], [89.7, 24.3], [90.2, 23.2]],
  Narmada: [[81.7, 22.7], [80.0, 23.1], [78.4, 22.9], [77.0, 22.6], [75.8, 22.2], [74.4, 21.9], [73.0, 21.7]],
  Tapi: [[78.2, 21.8], [76.8, 21.2], [75.2, 21.1], [74.0, 21.2], [72.8, 21.2]],
  Mahanadi: [[81.9, 20.3], [82.6, 21.5], [83.8, 21.5], [84.7, 20.8], [85.8, 20.5], [86.6, 20.3]],
  Godavari: [[73.6, 20.0], [75.2, 19.6], [76.8, 19.2], [78.2, 19.0], [79.6, 18.8], [80.8, 17.6], [81.8, 16.9], [82.2, 16.7]],
  Krishna: [[73.7, 17.9], [74.7, 16.8], [76.1, 16.2], [77.4, 16.3], [78.8, 16.1], [80.0, 16.6], [80.9, 16.0]],
  Tungabhadra: [[75.5, 13.9], [76.0, 14.9], [76.5, 15.3], [77.3, 15.8], [78.2, 16.0]],
  Kaveri: [[75.6, 12.4], [76.6, 12.3], [77.5, 12.2], [77.9, 11.4], [78.7, 10.8], [79.8, 11.0]],
  Vaigai: [[77.4, 9.7], [78.1, 9.9], [78.9, 9.4]],
  Betwa: [[77.6, 23.1], [78.2, 24.4], [78.7, 25.4], [79.8, 25.9], [80.2, 25.9]],
  Kosi: [[87.1, 26.8], [86.8, 26.0], [87.2, 25.4]],
  // Afghanistan, Transoxiana & Khwarazm Rivers
  AmuDarya: [[73.5, 37.0], [71.8, 36.8], [71.1, 37.6], [70.4, 38.0], [69.4, 37.1], [67.8, 37.1], [66.5, 37.2], [65.3, 37.0], [64.0, 38.3], [62.8, 39.2], [61.6, 40.3], [60.5, 41.3], [59.7, 42.1], [59.2, 43.45]],
  SyrDarya: [[73.2, 40.9], [71.7, 40.6], [70.4, 40.3], [69.4, 40.2], [68.8, 41.0], [68.1, 42.0], [66.8, 42.6], [65.2, 43.1], [63.5, 43.8], [61.75, 45.1]],
  Zarafshan: [[69.8, 39.4], [68.4, 39.5], [67.0, 39.65], [65.8, 39.8], [64.4, 39.77], [63.6, 39.4]],
  Murghab: [[64.2, 35.4], [63.3, 36.1], [62.5, 36.9], [61.8, 37.6], [61.5, 38.1]],
  // v1.6 Middle East, Caucasus, Mesopotamia, Levant & Egypt Rivers
  Tigris: [[39.8, 38.4], [40.2, 37.9], [42.1, 37.2], [43.13, 36.34], [43.65, 34.6], [44.36, 33.31], [45.9, 32.5], [47.3, 31.5], [47.82, 30.51], [48.45, 30.0]],
  Euphrates: [[39.6, 39.6], [38.5, 38.3], [38.0, 37.1], [38.0, 36.6], [39.0, 35.95], [40.15, 35.33], [41.2, 34.3], [43.1, 33.4], [44.4, 32.45], [45.3, 31.3], [46.5, 31.0], [47.5, 30.9], [47.82, 30.51]],
  Nile: [[32.53, 15.6], [33.75, 16.94], [33.99, 17.7], [31.8, 19.2], [30.72, 18.22], [31.2, 21.9], [32.9, 24.09], [32.64, 25.68], [32.75, 26.15], [31.18, 27.18], [30.76, 28.1], [31.23, 30.05], [30.8, 30.9], [30.4, 31.42]],
  NileEast: [[31.23, 30.05], [31.45, 30.6], [31.82, 31.42]],
  Orontes: [[36.18, 34.0], [36.7, 34.72], [36.75, 35.13], [36.35, 35.85], [36.16, 36.2], [35.95, 36.05]],
  Kura: [[42.8, 41.2], [44.1, 41.95], [44.8, 41.72], [46.35, 40.7], [47.8, 40.1], [49.0, 39.4]],
  Jordan: [[35.62, 33.1], [35.58, 32.7], [35.55, 31.78]],
  // Persia & Azerbaijan Rivers
  Karun: [[50.6, 32.1], [49.7, 31.8], [48.9, 31.3], [48.6, 30.5], [48.4, 30.0]],
  SefidRud: [[47.4, 36.2], [48.2, 36.5], [49.1, 36.7], [49.6, 37.2], [49.9, 37.4]],
  ZayandehRud: [[50.2, 32.6], [51.1, 32.6], [51.67, 32.65], [52.5, 32.5]],
  Aras: [[42.2, 39.9], [43.5, 40.1], [44.6, 39.7], [45.6, 39.2], [46.7, 38.9], [47.8, 39.4], [48.9, 39.8]],
  // Afghanistan & Balochistan / Khyber Rivers
  Helmand: [[68.1, 34.4], [66.5, 33.4], [65.1, 32.3], [64.3, 31.6], [64.0, 30.8], [63.2, 30.4], [62.2, 30.3], [61.8, 30.9]],
  Arghandab: [[67.6, 33.1], [66.4, 32.3], [65.5, 31.6], [64.3, 31.5]],
  HariRud: [[66.5, 34.5], [64.8, 34.4], [63.2, 34.3], [62.1, 34.3], [61.1, 34.7], [61.2, 35.5], [61.1, 36.5]],
  Kabul: [[69.0, 34.5], [70.1, 34.4], [70.5, 34.4], [71.3, 34.1], [72.2, 33.9]],
  Kunduz: [[67.8, 34.8], [68.4, 35.6], [68.8, 36.4], [68.9, 37.0]],
  Kokcha: [[70.9, 36.3], [70.6, 37.1], [69.5, 37.1]],
  FarahRud: [[64.6, 33.3], [63.2, 32.8], [62.1, 32.3], [61.5, 31.6]],
  Kurram: [[69.4, 33.9], [70.2, 33.6], [70.7, 32.9], [71.3, 32.5]],
  Gomal: [[68.8, 32.5], [69.6, 32.0], [70.4, 31.9], [70.9, 31.6]],
  Dasht: [[63.8, 26.2], [62.8, 25.8], [62.0, 25.3]],
  // v1.2 Tibet, Burma & Lanna Rivers
  YarlungTsangpo: [[81.6, 30.8], [83.2, 29.8], [85.2, 29.3], [87.2, 29.2], [88.9, 29.3], [90.7, 29.3], [92.5, 29.1], [94.3, 29.5], [95.2, 29.6], [95.9, 29.0]],
  Irrawaddy: [[97.4, 27.4], [97.4, 25.4], [97.2, 24.2], [96.1, 22.8], [96.05, 21.95], [94.88, 21.17], [95.2, 19.7], [95.22, 18.8], [95.48, 17.6], [95.52, 16.05]],
  Chindwin: [[96.2, 26.5], [95.3, 25.5], [94.88, 24.85], [94.45, 23.85], [94.3, 23.18], [95.12, 22.1], [95.22, 21.45]],
  Salween: [[94.8, 32.2], [96.8, 31.0], [98.2, 29.6], [98.8, 27.9], [98.8, 25.6], [98.65, 23.1], [97.9, 20.6], [97.62, 18.3], [97.62, 16.5]],
  Ping: [[99.0, 19.6], [98.98, 18.79], [99.0, 18.58], [99.12, 17.2], [99.5, 16.2], [100.1, 15.65]],
  // v1.4 China & Inner Mongolia Rivers (Yellow, Yangtze, Pearl, Huai, Han, Liao)
  Yellow: [[96.5, 34.8], [99.8, 35.1], [102.2, 36.1], [103.8, 36.05], [105.5, 37.5], [106.3, 38.5], [107.1, 40.3], [109.2, 40.5], [111.0, 40.1], [110.9, 38.0], [110.3, 34.6], [112.5, 34.8], [114.35, 34.85], [115.6, 35.8], [117.1, 36.8], [118.9, 37.75]],
  Yangtze: [[94.5, 33.4], [97.2, 31.8], [99.3, 29.5], [100.1, 26.8], [102.2, 26.6], [104.6, 28.75], [106.55, 29.55], [108.4, 30.8], [111.3, 30.7], [112.9, 29.4], [114.3, 30.55], [116.0, 29.7], [117.2, 30.7], [118.78, 32.06], [119.45, 32.2], [120.8, 31.85], [121.8, 31.5]],
  Pearl: [[104.5, 24.5], [106.6, 23.9], [108.4, 22.8], [110.1, 23.3], [111.3, 23.48], [112.5, 23.05], [113.26, 23.12], [113.8, 22.55]],
  Huai: [[113.3, 32.4], [114.8, 32.3], [116.4, 32.55], [117.4, 32.95], [118.4, 33.2], [119.2, 33.7], [120.3, 34.25]],
  Han: [[106.8, 33.1], [108.9, 32.7], [110.8, 32.4], [112.15, 32.02], [113.3, 30.9], [114.28, 30.57]],
  Liao: [[118.8, 42.3], [120.6, 43.2], [122.4, 43.5], [123.3, 42.4], [123.2, 41.3], [122.15, 40.7]],
  // v1.5 Kievan Rus', Volga, Steppe & Siberian Rivers (Volga, Don, Dnieper, Ural, Irtysh, Ob)
  Volga: [[32.4, 57.2], [35.9, 56.85], [38.8, 58.0], [41.0, 57.75], [44.0, 56.3], [47.2, 56.1], [49.1, 55.75], [49.05, 54.95], [50.1, 53.2], [48.4, 52.8], [46.0, 51.5], [44.5, 48.7], [46.5, 47.4], [48.0, 46.3]],
  Kama: [[53.8, 58.4], [56.25, 58.0], [53.8, 56.3], [52.0, 55.7], [49.25, 55.3]],
  Don: [[38.3, 54.0], [39.2, 51.65], [41.2, 49.6], [43.5, 48.6], [42.1, 47.7], [39.7, 47.2]],
  Dnieper: [[33.4, 55.8], [32.0, 54.78], [30.2, 53.9], [30.5, 51.8], [30.52, 50.45], [32.1, 49.4], [35.0, 48.45], [35.15, 47.8], [33.5, 46.8], [32.6, 46.6]],
  Ural: [[59.2, 54.2], [58.5, 51.2], [55.1, 51.75], [51.37, 51.2], [51.8, 49.0], [51.9, 47.1]],
  Irtysh: [[89.8, 47.5], [84.8, 48.0], [82.6, 49.95], [80.25, 50.4], [76.95, 52.28], [73.37, 54.98], [70.2, 56.8], [68.25, 58.2]],
  Ob: [[86.0, 52.4], [83.75, 53.35], [82.9, 55.0], [80.5, 57.2], [76.6, 58.8], [72.0, 59.5]],
  Onon: [[109.2, 48.9], [111.0, 49.0], [113.5, 49.8], [115.6, 51.0], [118.2, 51.9]],
  // v1.7 Full Europe Rivers
  ...EUR_RIVERS_LL,
  // v1.8 Korea, Japan, Indochina, Maritime SE Asia, Papua & Australia Rivers
  ...V18_RIVERS_LL,
  // v1.9 Sub-Saharan Africa Rivers (Niger, Congo, Zambezi, Orange, Limpopo, Blue/White Nile + bonus)
  ...AFRICA_RIVERS_LL,
  // v2.0 Americas Rivers (Mississippi, Missouri, Rio Grande, Amazon, Orinoco, Parana, St. Lawrence + bonus)
  ...AMERICAS_RIVERS_LL,
  // v2.1 Siberian Rivers (Lena, Amur, Yenisei, Kolyma)
  ...V21_RIVERS_LL,
  // v2.2 Mythic Rivers (Atlantis concentric rings, Mu sacred rivers, El Dorado Parime)
  ...V22_RIVERS_LL,
  // v2.3 Westeros Rivers (Trident, Red Fork, Blackwater, Mander, White Knife, Greenblood, Wall)
  ...WESTEROS_RIVERS_LL,
  // v2.4 Middle-earth Rivers (Anduin, Brandywine, Running, Isen, Harnen)
  ...MIDDLE_EARTH_RIVERS_LL,
  // v2.6 Warhammer Old World Rivers (Reik, Talabec, Stir, Aver, Lynsk, Blood River, Brienne)
  ...WARHAMMER_RIVERS_LL,
};

// ---------------------------------------------------------------------------
// 4. HISTORICAL 1100 CE POLITIES (30 Polities + Independent/Minor Hill)
// ---------------------------------------------------------------------------
export const KINGDOMS = [
  { id: 'chola', name: 'Chola Empire', ruler: 'Kulottunga I', title: 'Chakravartin', color: '#d49a1a', gov: 'Imperial Thalassocracy', rel: 'Shaiva', cul: 'Tamil', capitalHint: 'Gangaikondacholapuram', bonus: 'Maritime & Tax', adm: 5, dip: 5, mil: 5, desc: 'Masters of Tamilakam and the Bay of Bengal spice lanes, commanding bronze-clad armies and naval fleets.' },
  { id: 'wchalukya', name: 'Western Chalukyas', ruler: 'Vikramaditya VI', title: 'Maharajadhiraja', color: '#8f2632', gov: 'Feudal Mandala', rel: 'Shaiva', cul: 'Kannada', capitalHint: 'Kalyani', bonus: 'Heavy Infantry & Forts', adm: 5, dip: 4, mil: 6, desc: 'Sovereigns of the Deccan heartland centered at Kalyani, locked in century-old rivalry with the Cholas.' },
  { id: 'eganga', name: 'Eastern Gangas', ruler: 'Anantavarman Chodaganga', title: 'Gajapati', color: '#c95324', gov: 'Temple Monarchy', rel: 'Vaishnava', cul: 'Odia', capitalHint: 'Kalinganagara', bonus: 'War Elephants & Temples', adm: 4, dip: 4, mil: 5, desc: 'Builders of Puri Jagannath, fielding legendary Kalinga elephant corps along the Bay of Bengal.' },
  { id: 'pala', name: 'Pala Empire', ruler: 'Ramapala', title: 'Paramasaugata', color: '#39609e', gov: 'Monastic Empire', rel: 'Buddhist', cul: 'Bengali', capitalHint: 'Ramavati', bonus: 'Scholarship & ADM', adm: 5, dip: 4, mil: 4, desc: 'Patrons of Nalanda and Vikramashila fighting to restore former glory across Bihar and North Bengal.' },
  { id: 'sena', name: 'Sena Kingdom', ruler: 'Vijaya Sena', title: 'Maharaja', color: '#1d8072', gov: 'Feudal Mandala', rel: 'Vaishnava', cul: 'Bengali', capitalHint: 'Vikrampur', bonus: 'Wealth & Trade', adm: 4, dip: 5, mil: 4, desc: 'Ambitious Karnata-origin dynasty rising over the fertile rivers and muslin looms of Bengal.' },
  { id: 'gahadavala', name: 'Gahadavalas', ruler: 'Govindachandra', title: 'Maharajadhiraja', color: '#276e42', gov: 'Feudal Mandala', rel: 'Vaishnava', cul: 'Hindustani', capitalHint: 'Kannauj', bonus: 'Manpower & Agriculture', adm: 5, dip: 4, mil: 5, desc: 'Guardians of Kashi and Kannauj commanding the vast fertile plains of the Ganga-Yamuna Doab.' },
  { id: 'solanki', name: 'Chaulukya (Solanki)', ruler: 'Jayasimha Siddharaja', title: 'Siddharaja', color: '#e0a93f', gov: 'Merchant Monarchy', rel: 'Jain', cul: 'Gujarati', capitalHint: 'Anahilapataka', bonus: 'Trade & Ports', adm: 6, dip: 5, mil: 4, desc: 'Wealthy Gujarat lords overseeing Arabian Sea ports, marble temples, and bustling merchant guilds.' },
  { id: 'paramara', name: 'Paramara Kingdom', ruler: 'Naravarman', title: 'Maharaja', color: '#9e416e', gov: 'Feudal Mandala', rel: 'Shaiva', cul: 'Rajasthani', capitalHint: 'Dhara', bonus: 'Culture & Scholars', adm: 4, dip: 4, mil: 4, desc: 'Heirs of Bhoja ruling the rich black-soil plateau of Malwa from learned Dhara and sacred Ujjain.' },
  { id: 'chahamana', name: 'Chahamana (Chauhan)', ruler: 'Ajayaraja II', title: 'Maharajadhiraja', color: '#c43a2b', gov: 'Rajput Confederacy', rel: 'Shaiva', cul: 'Rajasthani', capitalHint: 'Ajmer', bonus: 'Cavalry & Morale', adm: 4, dip: 3, mil: 6, desc: 'Fierce Rajput warriors holding the Aravalli passes between the Thar Desert and the Doab.' },
  { id: 'chandella', name: 'Chandella Kingdom', ruler: 'Sallakshanavarman', title: 'Maharaja', color: '#6f4e8f', gov: 'Hill-Fort Kingdom', rel: 'Shaiva', cul: 'Hindustani', capitalHint: 'Kalinjar', bonus: 'Citadels & Defense', adm: 4, dip: 4, mil: 5, desc: 'Master fortress builders of Bundelkhand who raised the towering stone temples of Khajuraho.' },
  { id: 'kalachuri', name: 'Kalachuri of Tripuri', ruler: 'Yashahkarna', title: 'Maharaja', color: '#7a4d32', gov: 'Feudal Mandala', rel: 'Shaiva', cul: 'Hindustani', capitalHint: 'Tripuri', bonus: 'Iron & Infantry', adm: 4, dip: 3, mil: 4, desc: 'Veteran rulers of Chedi and the Narmada valley guarding Central India against northern and southern rivals.' },
  { id: 'ghaznavid', name: 'Ghaznavid Sultanate', ruler: "Mas'ud III", title: 'Sultan', color: '#337559', gov: 'Imperial Sultanate', rel: 'Sunni', cul: 'Afghan', capitalHint: 'Ghazni', bonus: 'Horse Archers & Discipline', adm: 4, dip: 4, mil: 6, desc: 'Imperial dynasty bridging Ghazni, Kabul, Kandahar, and Lahore — commanding both Afghan passes and Punjab plains.' },
  { id: 'ghurid', name: 'Ghurid Principality', ruler: "Izz al-Din Husayn", title: 'Malik', color: '#a83232', gov: 'Mountain Sultanate', rel: 'Sunni', cul: 'Persian', capitalHint: 'Firozkoh', bonus: 'Fortresses & Lancers', adm: 4, dip: 4, mil: 6, desc: 'Hardened mountain lords of Ghor in the heart of Afghanistan, poised to eclipse both Ghazni and Lahore.' },
  { id: 'seljuk', name: 'Great Seljuk Empire', ruler: 'Barkiyaruk', title: 'Sultan', color: '#2b66a1', gov: 'Imperial Sultanate', rel: 'Sunni', cul: 'Persian', capitalHint: 'Isfahan', bonus: 'Heavy Cavalry & Trade', adm: 5, dip: 5, mil: 6, desc: 'Preeminent Islamic empire spanning Isfahan, Rayy, Nishapur, Merv, Herat, and Balkh along the Silk Road.' },
  { id: 'saffarid', name: 'Saffarid Sistan', ruler: 'Taj al-Din Nasr', title: 'Malik', color: '#c48f2a', gov: 'Desert Emirate', rel: 'Sunni', cul: 'Persian', capitalHint: 'Zaranj', bonus: 'Caravans & Desert War', adm: 4, dip: 4, mil: 4, desc: 'Ancient Persian dynasty surviving along the Helmand oasis and Hamun wetlands of Sistan.' },
  { id: 'bamiyan', name: 'Bamiyan Emirate', ruler: 'Fakhr al-Din', title: 'Malik', color: '#7d5278', gov: 'Mountain Kingdom', rel: 'Sunni', cul: 'Persian', capitalHint: 'Bamiyan', bonus: 'Silk Road Passes', adm: 4, dip: 4, mil: 4, desc: 'Lords of the high Hindu Kush valleys linking Kabul, Balkh, and Central Asian caravans.' },
  { id: 'badakhshan', name: 'Badakhshan', ruler: 'Shah Malik', title: 'Mir', color: '#38998e', gov: 'Mountain Kingdom', rel: 'Ismaili', cul: 'Persian', capitalHint: 'Faizabad', bonus: 'Lapis Mines & Passes', adm: 4, dip: 4, mil: 4, desc: 'Remote Pamir and Wakhan realm guarding fabled lapis lazuli quarries and the upper Oxus.' },
  { id: 'makran', name: 'Makran Sultanate', ruler: 'Amir Isa', title: 'Amir', color: '#807043', gov: 'Coastal Emirate', rel: 'Sunni', cul: 'Baloch', capitalHint: 'Turbat', bonus: 'Arabian Sea Trade', adm: 3, dip: 5, mil: 3, desc: 'Maritime Baloch rulers connecting Gwadar and Makran date oases to Persian Gulf dhows.' },
  { id: 'kalat', name: 'Kalat & Baloch', ruler: 'Malik Mirwani', title: 'Khan', color: '#8c5035', gov: 'Mountain Confederacy', rel: 'Sunni', cul: 'Baloch', capitalHint: 'Kalat', bonus: 'Bolan Defense', adm: 3, dip: 3, mil: 5, desc: 'Fierce Highland tribes controlling Quetta, Kalat, and the strategic Bolan corridor into Sindh.' },
  { id: 'chitral', name: 'Swat & Chitral', ruler: 'Raja Vijaya', title: 'Raja', color: '#5c8266', gov: 'Mountain Kingdom', rel: 'Buddhist', cul: 'Himalayan', capitalHint: 'Chitral', bonus: 'Alpine Strongholds', adm: 3, dip: 3, mil: 4, desc: 'Dardic mountain principalities nested between the Hindu Kush, Swat valley, and Karakoram.' },
  { id: 'lohara', name: 'Lohara Kashmir', ruler: 'Harsha', title: 'Maharaja', color: '#4d7c9c', gov: 'Mountain Kingdom', rel: 'Shaiva', cul: 'Kashmiri', capitalHint: 'Srinagar', bonus: 'Mountain Defense', adm: 3, dip: 4, mil: 4, desc: 'Isolated jewel of the western Himalayas sheltered by snow passes and saffron valleys.' },
  { id: 'sumra', name: 'Sumra of Sindh', ruler: 'Khafif', title: 'Amir', color: '#8a9145', gov: 'Delta Emirate', rel: 'Sunni', cul: 'Sindhi', capitalHint: 'Mansura', bonus: 'River Trade & Camels', adm: 4, dip: 4, mil: 3, desc: 'Independent Sindhi chiefs ruling the lower Indus delta ports and caravan trails.' },
  { id: 'tomara', name: 'Tomara of Delhi', ruler: 'Anangapala II', title: 'Raja', color: '#bf763b', gov: 'Rajput Confederacy', rel: 'Vaishnava', cul: 'Hindustani', capitalHint: 'Dhillika', bonus: 'Forts & Cavalry', adm: 4, dip: 4, mil: 4, desc: 'Holders of the strategic fortress city of Dhillika controlling the narrow gateway to the Gangetic plains.' },
  { id: 'hoysala', name: 'Hoysala Kingdom', ruler: 'Ballala I', title: 'Mahamandaleshwara', color: '#c46f35', gov: 'Rising Mandala', rel: 'Jain', cul: 'Kannada', capitalHint: 'Dwarasamudra', bonus: 'Elite Melee & Art', adm: 4, dip: 4, mil: 5, desc: 'Ambitious Malnad hill lords poised to strike out from Dwarasamudra into southern Karnataka.' },
  { id: 'kakatiya', name: 'Kakatiya Dynasty', ruler: 'Beta II', title: 'Mahamandaleshwara', color: '#2b8899', gov: 'Rising Mandala', rel: 'Shaiva', cul: 'Telugu', capitalHint: 'Anamakonda', bonus: 'Irrigation & Manpower', adm: 5, dip: 3, mil: 4, desc: 'Resourceful Telangana chieftains constructing vast irrigation tanks and granite citadels.' },
  { id: 'yadava', name: 'Yadava (Seuna)', ruler: 'Seunachandra II', title: 'Mahamandaleshwara', color: '#5d6d96', gov: 'Rising Mandala', rel: 'Vaishnava', cul: 'Marathi', capitalHint: 'Devagiri', bonus: 'Cavalry & Forts', adm: 4, dip: 4, mil: 5, desc: 'Maratha lords of the northern Deccan holding impregnable hill forts around Devagiri.' },
  { id: 'pandya', name: 'Pandya Kingdom', ruler: 'Srivallabha', title: 'Maravarman', color: '#b03562', gov: 'Coastal Monarchy', rel: 'Shaiva', cul: 'Tamil', capitalHint: 'Madurai', bonus: 'Pearls & Trade', adm: 4, dip: 4, mil: 4, desc: 'Ancient pearl-fishing realm of Madurai striving to throw off Chola overlordship.' },
  { id: 'chera', name: 'Chera Perumals', ruler: 'Rama Varma', title: 'Perumal', color: '#459657', gov: 'Merchant Monarchy', rel: 'Shaiva', cul: 'Malayalam', capitalHint: 'Mahodayapuram', bonus: 'Pepper Trade & Ports', adm: 4, dip: 5, mil: 3, desc: 'Spice-rich Malabar kingdoms trading pepper and teak with Arab, Jewish, and Chinese fleets.' },
  { id: 'lanka', name: 'Polonnaruwa', ruler: 'Vijayabahu I', title: 'Maharaja', color: '#9c752b', gov: 'Island Kingdom', rel: 'Buddhist', cul: 'Sinhalese', capitalHint: 'Polonnaruwa', bonus: 'Gems & Island Defense', adm: 5, dip: 4, mil: 4, desc: 'Freshly restored Buddhist kingdom of Lanka, famed for gems, cinnamon, and giant reservoirs.' },
  { id: 'kamarupa', name: 'Kamarupa', ruler: 'Dharmapala', title: 'Maharaja', color: '#395a7d', gov: 'Riverine Kingdom', rel: 'Shakta', cul: 'Assamese', capitalHint: 'Pragjyotisha', bonus: 'Jungle & Elephants', adm: 4, dip: 4, mil: 4, desc: 'Mighty Brahmaputra valley realm guarded by monsoons, dense jungles, and hills.' },
  { id: 'mewar', name: 'Guhila (Mewar)', ruler: 'Vairisimha', title: 'Rawal', color: '#d95d47', gov: 'Rajput Confederacy', rel: 'Shaiva', cul: 'Rajasthani', capitalHint: 'Chittorgarh', bonus: 'Stubborn Morale', adm: 3, dip: 3, mil: 5, desc: 'Fiercely proud hill-fort lords of southern Rajputana guarding the towering rock of Chittor.' },
  { id: 'marwar', name: 'Rathore / Nadol', ruler: 'Jojalladeva', title: 'Rao', color: '#ab7f44', gov: 'Desert Confederacy', rel: 'Shaiva', cul: 'Rajasthani', capitalHint: 'Nadol', bonus: 'Desert Attrition & Horse', adm: 3, dip: 3, mil: 4, desc: 'Hardy arid-land clans traversing the salt flats and camel tracks of the Thar border.' },
  { id: 'jaisalmer', name: 'Bhatti of Thar', ruler: 'Devraja', title: 'Rawal', color: '#cfc07c', gov: 'Desert Confederacy', rel: 'Vaishnava', cul: 'Rajasthani', capitalHint: 'Lodurva', bonus: 'Caravan Tolls', adm: 3, dip: 4, mil: 3, desc: 'Caravan guardians tucked deep within the golden sands of western Rajputana.' },
  { id: 'shilahara', name: 'Shilahara Konkan', ruler: 'Apararka I', title: 'Mahamandaleshwara', color: '#6b7aa3', gov: 'Coastal Duchy', rel: 'Shaiva', cul: 'Marathi', capitalHint: 'Thane', bonus: 'Naval Trade', adm: 4, dip: 5, mil: 3, desc: 'Coastal vassals of the Western Ghats linking Konkan ports to Persian Gulf merchants.' },
  { id: 'kadamba', name: 'Kadambas of Goa', ruler: 'Jayakesi II', title: 'Mahamandaleshwara', color: '#618c42', gov: 'Coastal Duchy', rel: 'Jain', cul: 'Kannada', capitalHint: 'Goa', bonus: 'Trade & Shipbuilding', adm: 4, dip: 5, mil: 3, desc: 'Prosperous harbor lords commanding Goa and the emerald slopes of the Sahyadris.' },
  { id: 'kosala', name: 'Somavamshi Kosala', ruler: 'Udyotakesari', title: 'Maharaja', color: '#8f6942', gov: 'Forest Kingdom', rel: 'Shaiva', cul: 'Odia', capitalHint: 'Suvarnapura', bonus: 'Forest Defense', adm: 3, dip: 3, mil: 4, desc: 'Forested highland kingdom bridging central India and coastal Kalinga.' },
  { id: 'kangra', name: 'Trigarta (Kangra)', ruler: 'Padmachandra', title: 'Raja', color: '#709184', gov: 'Mountain Kingdom', rel: 'Shaiva', cul: 'Himalayan', capitalHint: 'Kangra', bonus: 'Mountain Citadels', adm: 3, dip: 3, mil: 4, desc: 'Ancient Pahari hill chiefs perched in fortified ravines above the Beas and Sutlej.' },
  { id: 'nepal', name: 'Thakuri Nepal', ruler: 'Harshadeva', title: 'Maharaja', color: '#9c4c4f', gov: 'Valley Kingdom', rel: 'Buddhist', cul: 'Himalayan', capitalHint: 'Kathmandu', bonus: 'Trans-Himalayan Trade', adm: 4, dip: 4, mil: 3, desc: 'High Himalayan valley linking the monasteries of Tibet with the plains of Bihar.' },
  { id: 'ladakh', name: 'Ladakh (Maryul)', ruler: 'Lha-chen', title: 'Gyalpo', color: '#859db3', gov: 'Mountain Kingdom', rel: 'Buddhist', cul: 'Himalayan', capitalHint: 'Leh', bonus: 'Alpine Defense', adm: 3, dip: 3, mil: 3, desc: 'High-altitude Buddhist kingdom commanding the snowbound passes of the upper Indus.' },
  { id: 'tripura', name: 'Twipra & Hills', ruler: 'Ratna Fa', title: 'Manikya', color: '#4d8267', gov: 'Tribal Kingdom', rel: 'Shakta', cul: 'Assamese', capitalHint: 'Udaipur', bonus: 'Jungle Ambush', adm: 3, dip: 3, mil: 4, desc: 'Independent hill principalities of Tripura, Manipur, and the eastern frontier ridges.' },
  // --- v1.2 TIBET, BURMA & SOUTHEAST ASIA (7 New Historical 1100 CE Polities) ---
  { id: 'pagan', name: 'Pagan Empire', ruler: 'Kyanzittha', title: 'Min', color: '#c48321', gov: 'Temple Empire', rel: 'Buddhist', cul: 'Burmese', capitalHint: 'Pagan', bonus: 'Temples & Elephants', adm: 5, dip: 5, mil: 6, desc: 'Golden age of Bagan along the Irrawaddy, unifying Upper Burma with monumental stupas and elephant hosts.' },
  { id: 'guge', name: 'Kingdom of Guge', ruler: 'Tse-de', title: 'Gyalpo', color: '#7b68a6', gov: 'Mountain Kingdom', rel: 'Vajrayana', cul: 'Tibetan', capitalHint: 'Tsaparang', bonus: 'Alpine Defense & Gold', adm: 4, dip: 4, mil: 4, desc: 'Western Tibetan realm anchored at Tsaparang and Tholing, reviving Buddhism across the Sutlej canyon.' },
  { id: 'utsang', name: 'Ü-Tsang (Lhasa)', ruler: 'Nyangral', title: 'Tsenpo', color: '#a3443c', gov: 'Monastic Federation', rel: 'Vajrayana', cul: 'Tibetan', capitalHint: 'Lhasa', bonus: 'Monastic ADM & Defense', adm: 5, dip: 4, mil: 4, desc: 'Sacred Tibetan heartland of Lhasa, Samye, and Shigatse commanding the Yarlung Tsangpo valley.' },
  { id: 'arakan', name: 'Arakan (Vesali)', ruler: 'Letya Min Nan', title: 'Min', color: '#3b8285', gov: 'Coastal Monarchy', rel: 'Buddhist', cul: 'Burmese', capitalHint: 'Vesali', bonus: 'Coastal Trade & Rice', adm: 4, dip: 4, mil: 4, desc: 'Maritime kingdom sheltered behind the Arakan Yoma linking Bengal ports to the Bay of Bengal.' },
  { id: 'mon', name: 'Mon of Pegu', ruler: 'Banya', title: 'Min', color: '#378756', gov: 'Merchant Monarchy', rel: 'Buddhist', cul: 'Mon', capitalHint: 'Pegu', bonus: 'Trade & Rice Deltas', adm: 4, dip: 5, mil: 4, desc: 'Wealthy delta cities of Pegu, Thaton, and Martaban driving Indian Ocean and Tenasserim spice commerce.' },
  { id: 'haripunjaya', name: 'Haripunjaya (Lanna)', ruler: 'Adityaraja', title: 'Phaya', color: '#bd5772', gov: 'Valley Kingdom', rel: 'Buddhist', cul: 'Thai', capitalHint: 'Lamphun', bonus: 'River Trade & Culture', adm: 4, dip: 5, mil: 4, desc: 'Flourishing Mon-Tai realm of Lamphun and the Ping valley guarding northern Siamese crossroads.' },
  { id: 'shan', name: 'Shan Sawbwas', ruler: 'Hkun Lu', title: 'Sawbwa', color: '#58783e', gov: 'Highland Confederacy', rel: 'Buddhist', cul: 'Shan', capitalHint: 'Hsenwi', bonus: 'Hill Defense & Silver', adm: 3, dip: 4, mil: 5, desc: 'Confederated Tai-Shan upland lordships straddling the Salween gorges, Kachin hills, and Yunnan trails.' },
  // --- v1.3 PERSIA, KHORASAN & TRANSOXIANA (7 New Historical 1100 CE Polities) ---
  { id: 'khwarazm', name: 'Khwarazmian Dynasty', ruler: 'Qutb al-Din Muhammad', title: 'Shah', color: '#1c8276', gov: 'Imperial Sultanate', rel: 'Sunni', cul: 'Turkic', capitalHint: 'Gurganj', bonus: 'Oxus Trade & Lancers', adm: 5, dip: 4, mil: 5, desc: 'Rising Anushteginid lords of the lower Amu Darya oasis controlling Silk Road caravans south of the Aral Sea.' },
  { id: 'karakhanid', name: 'Kara-Khanid Khanate', ruler: 'Mahmud Arslan Khan', title: 'Khan', color: '#664f94', gov: 'Imperial Sultanate', rel: 'Sunni', cul: 'Turkic', capitalHint: 'Samarkand', bonus: 'Steppe Cavalry & Learning', adm: 4, dip: 5, mil: 5, desc: 'Western Turkic khanate ruling Samarkand, Bukhara, and Fergana across the fertile Zarafshan and Syr Darya valleys.' },
  { id: 'kerman', name: 'Kerman Seljuks', ruler: 'Iran Shah', title: 'Malik', color: '#a65e3a', gov: 'Desert Emirate', rel: 'Sunni', cul: 'Persian', capitalHint: 'Kerman', bonus: 'Copper Mines & Caravans', adm: 4, dip: 4, mil: 4, desc: 'Semi-independent Seljuk branch commanding the desert crossroads and oasis forts between Fars and Sistan.' },
  { id: 'fars', name: 'Atabegs of Fars', ruler: 'Chavli Saqavu', title: 'Atabeg', color: '#a3496c', gov: 'Feudal Mandala', rel: 'Sunni', cul: 'Persian', capitalHint: 'Shiraz', bonus: 'Silk, Scholars & Hills', adm: 5, dip: 4, mil: 4, desc: 'Provincial governors and Shabankara lords of Shiraz, Persepolis, and the southern Zagros valleys.' },
  { id: 'azerbaijan', name: 'Tabriz Emirate', ruler: 'Aq Sunqur', title: 'Atabeg', color: '#487e52', gov: 'Mountain Sultanate', rel: 'Sunni', cul: 'Azeri', capitalHint: 'Tabriz', bonus: 'Silk Road & Citadels', adm: 4, dip: 4, mil: 5, desc: 'Atabeg frontier realm holding Tabriz, Maragha, and Ardabil between the Caspian shore and Anatolia.' },
  { id: 'alamut', name: 'Ismailis of Alamut', ruler: 'Hassan-i Sabbah', title: 'Dai', color: '#7a2944', gov: 'Monastic Federation', rel: 'Ismaili', cul: 'Persian', capitalHint: 'Alamut', bonus: 'Mountain Citadels & Intrigue', adm: 5, dip: 6, mil: 4, desc: 'Network of impregnable Alborz mountain strongholds centered at Alamut, defying the Great Seljuk sultanate.' },
  { id: 'hormuz', name: 'Kingdom of Hormuz', ruler: 'Dirham Kub', title: 'Shah', color: '#2c8a9e', gov: 'Coastal Emirate', rel: 'Sunni', cul: 'Persian', capitalHint: 'Hormuz', bonus: 'Maritime & Pearl Trade', adm: 4, dip: 6, mil: 3, desc: 'Thalassocratic Persian Gulf emirate taxing spices, pearls, and warhorses sailing between Oman, Hormuz, and Gujarat.' },
  // --- v1.4 CHINA, MANCHURIA & NORTHERN STEPPE (7 New Historical 1100 CE Polities) ---
  { id: 'song', name: 'Northern Song Empire', ruler: 'Huizong', title: 'Huangdi', color: '#c9a227', gov: 'Imperial Bureaucracy', rel: 'Confucian', cul: 'Han', capitalHint: 'Kaifeng', bonus: 'Tax, Porcelain & Tech', adm: 6, dip: 5, mil: 4, desc: 'Wealthiest empire on earth in 1100 CE, commanding Kaifeng, the Yangtze heartland, Chengdu, and maritime Quanzhou.' },
  { id: 'liao', name: 'Liao Dynasty', ruler: 'Daozong', title: 'Huangdi', color: '#7c4d8f', gov: 'Imperial Sultanate', rel: 'Buddhist', cul: 'Khitan', capitalHint: 'Shangjing', bonus: 'Heavy Cavalry & Forts', adm: 4, dip: 5, mil: 6, desc: 'Khitan-led northern empire holding Manchuria, Shangjing, and the Sixteen Prefectures including Youzhou (Beijing).' },
  { id: 'xia', name: 'Western Xia', ruler: 'Chongzong', title: 'Huangdi', color: '#387d6d', gov: 'Mountain Sultanate', rel: 'Buddhist', cul: 'Tangut', capitalHint: 'Xingqing', bonus: 'Silk Road & Desert War', adm: 4, dip: 4, mil: 5, desc: 'Tangut empire wedged between Song, Liao, and Tibet, dominating the Hexi Corridor and Ordos loop trade routes.' },
  { id: 'dali', name: 'Dali Kingdom', ruler: 'Duan Zhengchun', title: 'King', color: '#c4536f', gov: 'Valley Kingdom', rel: 'Buddhist', cul: 'Bai', capitalHint: 'Dali', bonus: 'Mountain Defense & Tea', adm: 4, dip: 5, mil: 4, desc: 'Prosperous Bai-ruled Buddhist kingdom around Erhai Lake guarding the Tea Horse Road into Tibet and Burma.' },
  { id: 'kerait', name: 'Kerait Khanate', ruler: 'Markus Buyruk', title: 'Khan', color: '#4d7799', gov: 'Steppe Confederacy', rel: 'Tengrist', cul: 'Mongol', capitalHint: 'Karabalgasun', bonus: 'Horse Archers & Morale', adm: 3, dip: 4, mil: 5, desc: 'Powerful central Mongolian steppe confederation ranging across the Orkhon and Selenga river pastures.' },
  { id: 'tatar', name: 'Tatar Confederation', ruler: 'Kambuk Khan', title: 'Khan', color: '#8f5b3a', gov: 'Steppe Confederacy', rel: 'Tengrist', cul: 'Mongol', capitalHint: 'Buir Nur', bonus: 'Steppe Raiding & Cav', adm: 3, dip: 3, mil: 5, desc: 'Fierce eastern steppe horsemen patrolling the Hulun and Buir grasslands along Liao borders.' },
  { id: 'ongud', name: 'Ongud Steppe', ruler: 'Alaqush', title: 'Khan', color: '#7d8a45', gov: 'Steppe Confederacy', rel: 'Tengrist', cul: 'Mongol', capitalHint: 'Olun Sume', bonus: 'Border Patrol & Caravans', adm: 3, dip: 4, mil: 4, desc: 'Frontier Turkic-Mongol horsemen guarding the northern arc of the Yin Mountains above the Ordos bend.' },
  // --- v1.5 EURASIAN STEPPE, VOLGA & KIEVAN RUS' (5 New Historical 1100 CE Polities) ---
  { id: 'rus', name: "Kievan Rus'", ruler: 'Sviatopolk II', title: 'Grand Prince', color: '#b53838', gov: 'Feudal Mandala', rel: 'Orthodox', cul: 'East Slavic', capitalHint: 'Kiev', bonus: 'River Trade & Infantry', adm: 5, dip: 5, mil: 5, desc: 'Federation of Orthodox principalities anchored at Kiev, Novgorod, and Vladimir-Suzdal along the Dnieper-Volga amber and fur routes.' },
  { id: 'cuman', name: 'Cuman-Kipchak', ruler: 'Bonyak Khan', title: 'Khan', color: '#9e7e34', gov: 'Steppe Confederacy', rel: 'Tengrist', cul: 'Kipchak', capitalHint: 'Sharukan', bonus: 'Horse Archers & Raiding', adm: 3, dip: 4, mil: 6, desc: 'Vast Turkic nomadic confederation commanding the Desht-i Kipchak from the Dnieper and Don across the Caspian north to the Irtysh.' },
  { id: 'volga_bulgar', name: 'Volga Bulgaria', ruler: 'Shamun Khan', title: 'Emir', color: '#2b855e', gov: 'Merchant Monarchy', rel: 'Sunni', cul: 'Bulgar', capitalHint: 'Bolgar', bonus: 'Fur Trade & River Ports', adm: 5, dip: 5, mil: 4, desc: 'Prosperous Islamic trading state at the Volga-Kama confluence linking Rus’ silver and Baltic amber with Khwarazm and Persia.' },
  { id: 'khamag', name: 'Khamag Mongol', ruler: 'Khabul Khan', title: 'Khan', color: '#3c6496', gov: 'Steppe Confederacy', rel: 'Tengrist', cul: 'Mongol', capitalHint: 'Deluun Boldog', bonus: 'Steppe Cavalry & Morale', adm: 3, dip: 4, mil: 6, desc: 'Emerging Borjigin-led Mongol tribal confederation ranging across the Onon, Kherlen, and Burkhan Khaldun valleys.' },
  { id: 'naiman', name: 'Naiman Khanate', ruler: 'Inanch Bilge', title: 'Khan', color: '#7e5a8c', gov: 'Steppe Confederacy', rel: 'Tengrist', cul: 'Turkic', capitalHint: 'Baliklig', bonus: 'Mountain Horse & Craft', adm: 4, dip: 4, mil: 5, desc: 'Literate western Mongolian-Turkic khanate dominating the Altai passes, upper Irtysh meadows, and western steppe trails.' },
  // --- v1.6 ANATOLIA, LEVANT, ARABIA, EGYPT & CAUCASUS (9 New Historical 1100 CE Polities) ---
  { id: 'byzantium', name: 'Byzantine Empire', ruler: 'Alexios I Komnenos', title: 'Basileus', color: '#78295c', gov: 'Imperial Bureaucracy', rel: 'Orthodox', cul: 'Greek', capitalHint: 'Constantinople', bonus: 'Forts, Navy & Diplomacy', adm: 6, dip: 6, mil: 5, desc: 'Restored Roman Empire holding Constantinople, the Aegean coast, Cyprus, and Trebizond in the wake of the First Crusade.' },
  { id: 'rum', name: 'Sultanate of Rum', ruler: 'Kilij Arslan I', title: 'Sultan', color: '#c76b36', gov: 'Imperial Sultanate', rel: 'Sunni', cul: 'Turkic', capitalHint: 'Iconium', bonus: 'Horse Archers & Caravans', adm: 4, dip: 4, mil: 6, desc: 'Seljuk Anatolian sultanate centered at Iconium (Konya), guarding the central plateau passes between Constantinople and Syria.' },
  { id: 'danishmend', name: 'Danishmendids', ruler: 'Danishmend Gazi', title: 'Malik', color: '#4b7a5e', gov: 'Mountain Sultanate', rel: 'Sunni', cul: 'Turkic', capitalHint: 'Sebasteia', bonus: 'Frontier Ghazis & Hills', adm: 4, dip: 3, mil: 6, desc: 'Fierce Turkmen dynasty of Sebasteia (Sivas), Amasya, and Malatya contesting northeastern Anatolia with both Byzantium and the Crusaders.' },
  { id: 'jerusalem', name: 'Kingdom of Jerusalem', ruler: 'Baldwin I', title: 'King', color: '#e3c86f', gov: 'Crusader Realm', rel: 'Catholic', cul: 'Frankish', capitalHint: 'Jerusalem', bonus: 'Heavy Knights & Forts', adm: 4, dip: 5, mil: 6, desc: 'Newly founded Latin kingdom (1099–1100 CE) holding Jerusalem, Jaffa, Acre, and the Levantine coast in the shadow of the First Crusade.' },
  { id: 'edessa', name: 'County of Edessa', ruler: 'Baldwin II', title: 'Count', color: '#c4493b', gov: 'Crusader Realm', rel: 'Catholic', cul: 'Frankish', capitalHint: 'Edessa', bonus: 'Stone Citadels & Lancers', adm: 4, dip: 4, mil: 5, desc: 'First Crusader state (1098 CE), guarding the upper Euphrates crossings between Armenian Cilicia, Aleppo, and Mosul.' },
  { id: 'abbasid', name: 'Abbasid Caliphate', ruler: 'Al-Mustazhir', title: 'Caliph', color: '#375955', gov: 'Imperial Sultanate', rel: 'Sunni', cul: 'Arab', capitalHint: 'Baghdad', bonus: 'Scholarship, Tax & Trade', adm: 6, dip: 5, mil: 4, desc: 'Prestigious Sunni Caliphate seated at Baghdad along the Tigris and Euphrates, nexus of Mesopotamian agriculture and Gulf commerce.' },
  { id: 'fatimid', name: 'Fatimid Caliphate', ruler: "Al-Musta'li", title: 'Caliph', color: '#1f854d', gov: 'Imperial Thalassocracy', rel: 'Ismaili', cul: 'Arab', capitalHint: 'Cairo', bonus: 'Nile Tax, Trade & Fleet', adm: 6, dip: 5, mil: 5, desc: 'Wealthy Ismaili Caliphate ruling Cairo, the fertile Nile valley, Alexandria, Sinai, Ascalon, and the Red Sea Hejaz ports.' },
  { id: 'georgia', name: 'Kingdom of Georgia', ruler: 'David IV', title: 'Mepe', color: '#9e3535', gov: 'Mountain Kingdom', rel: 'Orthodox', cul: 'Georgian', capitalHint: 'Kutaisi', bonus: 'Caucasus Defense & Zeal', adm: 5, dip: 4, mil: 6, desc: 'Resurgent Christian kingdom under David the Builder uniting western Georgia and poised to reclaim Tbilisi and the Kura valley.' },
  { id: 'armenia', name: 'Armenian Cilicia', ruler: 'Constantine I', title: 'Baron', color: '#b87638', gov: 'Mountain Kingdom', rel: 'Orthodox', cul: 'Armenian', capitalHint: 'Sis', bonus: 'Alpine Forts & Trade', adm: 4, dip: 5, mil: 4, desc: 'Rupenid Armenian lordships nestled in the Taurus mountains above Cilicia and eastern Armenian strongholds around Ani and Lake Van.' },
  // --- v1.7 FULL EUROPE & MAGHREB (14 New Historical 1100 CE Polities) ---
  ...EUR_KINGDOMS,
  // --- v1.8 KOREA, JAPAN, MARITIME SE ASIA, PAPUA & AUSTRALIA (23 New 1100 CE Polities) ---
  ...V18_KINGDOMS,
  // --- v1.9 SUB-SAHARAN AFRICA & MADAGASCAR (20 New 1100 CE Polities) ---
  ...AFRICA_KINGDOMS,
  // --- v2.0 THE AMERICAS & NORTH ATLANTIC (23 New 1100 CE Polities) ---
  ...AMERICAS_KINGDOMS,
  // --- v2.1 MISSING CORNERS (8 New Polities: Ryukyu, Maldives, Andaman, Socotra, Aotearoa, Tonga, Hawaii, Siberia) ---
  ...V21_KINGDOMS,
  // --- v2.2 MYTHIC REALMS & LOST CONTINENTS (13 Polities: Atlantis x5, Mu, El Dorado, Shambhala, Agartha, Latveria, Graustark, Luggnagg, Madripoor) ---
  ...V22_KINGDOMS,
  // --- v2.3 WESTEROS & IRON ISLANDS (10 Realms: North, Beyond the Wall, Riverlands, Westerlands, Vale, Crownlands, Reach, Stormlands, Dorne, Iron Islands) ---
  ...WESTEROS_KINGDOMS,
  // --- v2.4 MIDDLE-EARTH (9 Realms: Gondor, Rohan, Mordor, Shire & Eriador, Rivendell & Misty, Lothlorien & Mirkwood, Erebor & Dale, Isengard & Dunland, Harad & Umbar) ---
  ...MIDDLE_EARTH_KINGDOMS,
  // --- v2.6 WARHAMMER OLD WORLD (8 Realms: Empire, Bretonnia, Sylvania, Kislev, Dwarfs, Greenskins, Estalia & Tilea, Norsca) ---
  ...WARHAMMER_KINGDOMS,
];

// ---------------------------------------------------------------------------
// 5. HISTORICAL + MYTHIC + WESTEROS + MIDDLE-EARTH + OLD WORLD (6,213 TOTAL!)
// ---------------------------------------------------------------------------
const REGIONS = [
  // v2.6 WARHAMMER OLD WORLD (+908 Provinces!)
  ...WARHAMMER_REGIONS,
  // v2.4 MIDDLE-EARTH (+200 Provinces!)
  ...MIDDLE_EARTH_REGIONS,
  // v2.3 WESTEROS & IRON ISLANDS (+300 Provinces!)
  ...WESTEROS_REGIONS,
  // v2.2 MYTHIC REALMS & LOST CONTINENTS (+389 Provinces!)
  ...V22_REGIONS,
  // v2.1 MISSING CORNERS (+46 Provinces!)
  ...V21_REGIONS,
  // v2.0 NEW AMERICAS & NORTH ATLANTIC (+480 Provinces!)
  ...AMERICAS_REGIONS,
  // v1.9 NEW SUB-SAHARAN AFRICA & MADAGASCAR (+320 Provinces!)
  ...AFRICA_REGIONS,
  // v1.8 NEW KOREA, JAPAN, MARITIME SE ASIA, PAPUA & AUSTRALIA (+480 Provinces!)
  ...V18_REGIONS,
  // v1.7 NEW FULL EUROPE, MEDITERRANEAN ISLANDS & MAGHREB RIM (+670 Provinces!)
  ...EUR_REGIONS,

  // v1.6 NEW ANATOLIA, LEVANT, MESOPOTAMIA, ARABIA, EGYPT & CAUCASUS (+300 Provinces!)
  { id: 'anatolia_rum', name: 'Anatolia & Rum', count: 55, box: [26.4, 36.3, 41.2, 41.9], owner: 'rum', rel: 'Sunni', cul: 'Turkic', trade: 'anatolia', goods: ['Silk', 'Horses', 'Iron', 'Wheat', 'Carpets'] },
  { id: 'levant_syria', name: 'Levant & Syria', count: 45, box: [34.4, 30.8, 40.6, 37.6], owner: 'jerusalem', rel: 'Sunni', cul: 'Arab', trade: 'levant', goods: ['Silk', 'Spices', 'Olive Oil', 'Glass', 'Raisins'] },
  { id: 'mesopotamia_iraq', name: 'Mesopotamia & Iraq', count: 50, box: [40.2, 29.4, 48.3, 37.6], owner: 'abbasid', rel: 'Sunni', cul: 'Arab', trade: 'baghdad', goods: ['Dates', 'Wheat', 'Carpets', 'Paper', 'Cotton'] },
  { id: 'arabia_hejaz', name: 'Arabia, Hejaz & Yemen', count: 55, box: [35.2, 12.8, 59.4, 30.6], owner: 'abbasid', rel: 'Sunni', cul: 'Arab', trade: 'redsea', goods: ['Incense', 'Dates', 'Pearls', 'Horses', 'Spices'] },
  { id: 'egypt_nile', name: 'Egypt & Nile Valley', count: 55, box: [25.4, 21.9, 36.8, 31.4], owner: 'fatimid', rel: 'Ismaili', cul: 'Arab', trade: 'alexandria', goods: ['Wheat', 'Cotton', 'Glass', 'Spices', 'Gold'] },
  { id: 'caucasus_armenia', name: 'Caucasus & Armenia', count: 40, box: [39.8, 38.2, 48.9, 44.2], owner: 'georgia', rel: 'Orthodox', cul: 'Georgian', trade: 'anatolia', goods: ['Iron', 'Silk', 'Raisins', 'Wool', 'Horses'] },

  // v1.5 NEW EURASIAN STEPPE, VOLGA, RUS' & SIBERIA REGIONS (+250 Provinces!)
  { id: 'cuman_kipchak_steppe', name: 'Desht-i Kipchak Steppe', count: 65, box: [32.0, 43.2, 81.5, 53.2], owner: 'cuman', rel: 'Tengrist', cul: 'Kipchak', trade: 'steppe', goods: ['Horses', 'Wool', 'Salt', 'Wheat', 'Iron'] },
  { id: 'volga_bulgaria', name: 'Volga Bulgaria & Kama', count: 50, box: [41.8, 51.0, 56.5, 58.6], owner: 'volga_bulgar', rel: 'Sunni', cul: 'Bulgar', trade: 'volga', goods: ['Furs', 'Wheat', 'Iron', 'Timber', 'Horses'] },
  { id: 'kievan_rus', name: "Kievan Rus'", count: 55, box: [26.3, 46.6, 43.2, 59.3], owner: 'rus', rel: 'Orthodox', cul: 'East Slavic', trade: 'rus', goods: ['Furs', 'Amber', 'Timber', 'Wheat', 'Iron'] },
  { id: 'mongol_northern_steppe', name: 'Northern Mongol Steppe', count: 50, box: [80.0, 44.8, 121.8, 55.8], owner: 'khamag', rel: 'Tengrist', cul: 'Mongol', trade: 'hexi', goods: ['Horses', 'Furs', 'Wool', 'Gold', 'Iron'] },
  { id: 'ural_siberia_edge', name: 'Urals & West Siberia', count: 30, box: [53.2, 51.8, 86.5, 59.3], owner: 'volga_bulgar', rel: 'Tengrist', cul: 'Kipchak', trade: 'steppe', goods: ['Furs', 'Iron', 'Copper', 'Timber', 'Gold'] },

  // v1.4 NEW CHINA, MANCHURIA & STEPPE REGIONS (+450 Provinces!)
  { id: 'north_china_yellow', name: 'North China & Yellow River', count: 75, box: [108.6, 33.0, 122.4, 39.8], owner: 'song', rel: 'Confucian', cul: 'Han', trade: 'yellow', goods: ['Silk', 'Wheat', 'Iron', 'Porcelain', 'Cotton'] },
  { id: 'yangtze_jiangnan', name: 'Yangtze & Jiangnan', count: 80, box: [110.2, 26.2, 121.8, 33.8], owner: 'song', rel: 'Confucian', cul: 'Han', trade: 'jiangnan', goods: ['Rice', 'Silk', 'Porcelain', 'Tea', 'Paper'] },
  { id: 'sichuan_basin', name: 'Sichuan Basin', count: 50, box: [101.8, 27.6, 110.2, 33.6], owner: 'song', rel: 'Confucian', cul: 'Han', trade: 'jiangnan', goods: ['Silk', 'Tea', 'Salt', 'Rice', 'Iron'] },
  { id: 'south_china_lingnan', name: 'Lingnan & Fujian Coast', count: 60, box: [104.2, 20.6, 120.2, 27.4], owner: 'song', rel: 'Confucian', cul: 'Han', trade: 'pearl', goods: ['Porcelain', 'Silk', 'Spices', 'Tea', 'Rice'] },
  { id: 'yunnan_dali', name: 'Yunnan & Dali', count: 45, box: [98.2, 21.4, 106.4, 28.4], owner: 'dali', rel: 'Buddhist', cul: 'Bai', trade: 'irrawaddy', goods: ['Tea', 'Copper', 'Jade', 'Horses', 'Elephants'] },
  { id: 'western_xia_gansu', name: 'Western Xia & Hexi', count: 45, box: [92.6, 34.4, 109.2, 41.8], owner: 'xia', rel: 'Buddhist', cul: 'Tangut', trade: 'hexi', goods: ['Horses', 'Jade', 'Wool', 'Salt', 'Silk'] },
  { id: 'liao_manchuria', name: 'Liao & Manchuria', count: 50, box: [113.2, 39.2, 123.3, 46.1], owner: 'liao', rel: 'Buddhist', cul: 'Khitan', trade: 'yellow', goods: ['Horses', 'Iron', 'Wool', 'Timber', 'Salt'] },
  { id: 'inner_mongolia_steppe', name: 'Inner Mongolia & Steppe', count: 45, box: [96.2, 40.2, 119.2, 46.2], owner: 'kerait', rel: 'Tengrist', cul: 'Mongol', trade: 'hexi', goods: ['Horses', 'Wool', 'Salt', 'Iron', 'Jade'] },

  // v1.3 NEW PERSIA, KHORASAN & TRANSOXIANA REGIONS (+320 Provinces!)
  { id: 'khorasan_nishapur', name: 'Khorasan & Nishapur', count: 60, box: [53.8, 33.4, 62.6, 38.6], owner: 'seljuk', rel: 'Sunni', cul: 'Persian', trade: 'khorasan', goods: ['Silk', 'Turquoise', 'Carpets', 'Saffron', 'Horses'] },
  { id: 'transoxiana_sogdiana', name: 'Transoxiana & Sogdiana', count: 60, box: [62.4, 37.3, 73.6, 42.8], owner: 'karakhanid', rel: 'Sunni', cul: 'Turkic', trade: 'samarkand', goods: ['Silk', 'Carpets', 'Horses', 'Paper', 'Lapis'] },
  { id: 'khwarazm_oxus', name: 'Khwarazm & Oxus Delta', count: 45, box: [54.2, 38.0, 63.8, 43.4], owner: 'khwarazm', rel: 'Sunni', cul: 'Turkic', trade: 'samarkand', goods: ['Carpets', 'Horses', 'Wool', 'Wheat', 'Salt'] },
  { id: 'fars_isfahan', name: 'Fars & Isfahan', count: 60, box: [48.2, 27.5, 55.6, 35.8], owner: 'seljuk', rel: 'Sunni', cul: 'Persian', trade: 'persia', goods: ['Silk', 'Carpets', 'Raisins', 'Copper', 'Horses'] },
  { id: 'kerman_hormuz', name: 'Kerman & Hormuz', count: 50, box: [54.2, 25.3, 62.2, 32.8], owner: 'kerman', rel: 'Sunni', cul: 'Persian', trade: 'persia', goods: ['Dates', 'Pearls', 'Copper', 'Spices', 'Horses'] },
  { id: 'azerbaijan_tabriz', name: 'Azerbaijan & Daylam', count: 45, box: [44.4, 34.4, 52.2, 41.3], owner: 'azerbaijan', rel: 'Sunni', cul: 'Azeri', trade: 'persia', goods: ['Silk', 'Carpets', 'Iron', 'Raisins', 'Wool'] },

  // v1.2 NEW TIBET, BURMA & SOUTHEAST ASIA REGIONS (+300 Provinces!)
  { id: 'arakan_coastal', name: 'Arakan Coast', count: 30, box: [92.3, 16.0, 94.6, 21.8], owner: 'arakan', rel: 'Buddhist', cul: 'Burmese', trade: 'bengal', goods: ['Rice', 'Salt', 'Fish', 'Timber', 'Spices'] },
  { id: 'irrawaddy_pagan', name: 'Irrawaddy & Pagan', count: 55, box: [94.1, 17.6, 97.6, 26.2], owner: 'pagan', rel: 'Buddhist', cul: 'Burmese', trade: 'irrawaddy', goods: ['Rice', 'Timber', 'Gems', 'Elephants', 'Gold'] },
  { id: 'shan_kachin', name: 'Shan & Kachin Hills', count: 40, box: [96.6, 19.6, 101.9, 27.9], owner: 'shan', rel: 'Buddhist', cul: 'Shan', trade: 'irrawaddy', goods: ['Gems', 'Tea', 'Timber', 'Copper', 'Elephants'] },
  { id: 'mon_lower', name: 'Mon Delta & Tenasserim', count: 35, box: [94.5, 10.2, 99.1, 18.0], owner: 'mon', rel: 'Buddhist', cul: 'Mon', trade: 'irrawaddy', goods: ['Rice', 'Spices', 'Tin', 'Timber', 'Ivory'] },
  { id: 'lanna_siam', name: 'Haripunjaya & Lanna', count: 40, box: [97.9, 14.8, 102.4, 21.6], owner: 'haripunjaya', rel: 'Buddhist', cul: 'Thai', trade: 'irrawaddy', goods: ['Rice', 'Silk', 'Elephants', 'Spices', 'Timber'] },
  { id: 'tibet_central', name: 'Ü-Tsang & Eastern Tibet', count: 50, box: [87.4, 27.9, 104.0, 35.5], owner: 'utsang', rel: 'Vajrayana', cul: 'Tibetan', trade: 'lhasa', goods: ['Wool', 'Salt', 'Gold', 'Horses', 'Tea'] },
  { id: 'tibet_west', name: 'Guge & Western Tibet', count: 50, box: [78.6, 29.2, 88.2, 35.5], owner: 'guge', rel: 'Vajrayana', cul: 'Tibetan', trade: 'lhasa', goods: ['Wool', 'Salt', 'Gold', 'Copper', 'Horses'] },

  // v1.1 WESTERN REGIONS (+300 Provinces!)
  { id: 'baloch_makran', name: 'Makran Coast', count: 28, box: [61.6, 25.1, 66.9, 27.6], owner: 'makran', rel: 'Sunni', cul: 'Baloch', trade: 'gujarat', goods: ['Dates', 'Salt', 'Fish', 'Pearls', 'Horses'] },
  { id: 'baloch_high', name: 'Kalat & Quetta', count: 34, box: [61.2, 27.3, 69.5, 31.6], owner: 'kalat', rel: 'Sunni', cul: 'Baloch', trade: 'indus', goods: ['Wool', 'Salt', 'Copper', 'Horses', 'Raisins'] },
  { id: 'kp_frontier', name: 'Pashtun Marches & Khyber', count: 34, box: [69.0, 31.2, 74.2, 36.8], owner: 'ghaznavid', rel: 'Sunni', cul: 'Afghan', trade: 'khorasan', goods: ['Timber', 'Horses', 'Iron', 'Wool', 'Raisins'] },
  { id: 'kabul_ghazni', name: 'Kabul & Ghazni', count: 46, box: [67.0, 32.5, 71.5, 35.8], owner: 'ghaznavid', rel: 'Sunni', cul: 'Afghan', trade: 'khorasan', goods: ['Horses', 'Iron', 'Raisins', 'Silk', 'Wool'] },
  { id: 'kandahar_helmand', name: 'Zabulistan & Kandahar', count: 42, box: [63.5, 29.7, 68.5, 33.4], owner: 'ghaznavid', rel: 'Sunni', cul: 'Afghan', trade: 'khorasan', goods: ['Raisins', 'Wheat', 'Wool', 'Horses', 'Cotton'] },
  { id: 'sistan_farah', name: 'Sistan & Farah', count: 32, box: [60.7, 29.7, 64.5, 33.5], owner: 'saffarid', rel: 'Sunni', cul: 'Persian', trade: 'khorasan', goods: ['Wheat', 'Dates', 'Salt', 'Copper', 'Raisins'] },
  { id: 'ghor_herat', name: 'Ghor & Herat', count: 44, box: [60.7, 33.2, 67.2, 36.2], owner: 'ghurid', rel: 'Sunni', cul: 'Persian', trade: 'khorasan', goods: ['Carpets', 'Silk', 'Iron', 'Saffron', 'Horses'] },
  { id: 'balkh_badakhshan', name: 'Balkh & Badakhshan', count: 40, box: [64.0, 35.5, 74.5, 38.3], owner: 'seljuk', rel: 'Sunni', cul: 'Persian', trade: 'khorasan', goods: ['Lapis', 'Silk', 'Horses', 'Carpets', 'Gold'] },

  // v1.0 CORE SUBCONTINENT REGIONS (500 Provinces!)
  { id: 'kashmir', name: 'Kashmir & Ladakh', count: 16, box: [73.0, 32.8, 78.9, 36.4], owner: 'lohara', rel: 'Shaiva', cul: 'Kashmiri', trade: 'indus', goods: ['Saffron', 'Wool', 'Timber', 'Iron', 'Silk'] },
  { id: 'punjab', name: 'Punjab & Indus Plains', count: 34, box: [70.0, 29.2, 76.6, 34.4], owner: 'ghaznavid', rel: 'Sunni', cul: 'Punjabi', trade: 'indus', goods: ['Wheat', 'Horses', 'Cotton', 'Salt', 'Iron'] },
  { id: 'sindh', name: 'Sindh', count: 21, box: [66.8, 23.8, 70.8, 29.1], owner: 'sumra', rel: 'Sunni', cul: 'Sindhi', trade: 'gujarat', goods: ['Salt', 'Indigo', 'Cotton', 'Horses', 'Rice'] },
  { id: 'himalaya', name: 'Western Himalaya', count: 14, box: [76.2, 29.3, 81.2, 33.1], owner: 'kangra', rel: 'Shaiva', cul: 'Himalayan', trade: 'indus', goods: ['Timber', 'Iron', 'Wool', 'Tea', 'Salt'] },
  { id: 'rajputana', name: 'Rajputana & Thar', count: 36, box: [69.7, 23.8, 77.2, 29.4], owner: 'chahamana', rel: 'Shaiva', cul: 'Rajasthani', trade: 'gujarat', goods: ['Salt', 'Horses', 'Iron', 'Marble', 'Wheat'] },
  { id: 'gujarat', name: 'Gujarat & Saurashtra', count: 27, box: [68.8, 20.4, 74.2, 24.4], owner: 'solanki', rel: 'Jain', cul: 'Gujarati', trade: 'gujarat', goods: ['Cotton', 'Indigo', 'Silk', 'Spices', 'Salt'] },
  { id: 'delhi', name: 'Kurukshetra & Doab', count: 20, box: [75.8, 27.1, 79.4, 30.4], owner: 'tomara', rel: 'Vaishnava', cul: 'Hindustani', trade: 'indus', goods: ['Wheat', 'Cotton', 'Iron', 'Horses', 'Rice'] },
  { id: 'doab', name: 'Kashi & Mid-Ganga', count: 34, box: [78.6, 24.6, 84.5, 28.6], owner: 'gahadavala', rel: 'Vaishnava', cul: 'Hindustani', trade: 'bengal', goods: ['Wheat', 'Rice', 'Silk', 'Indigo', 'Cotton'] },
  { id: 'bundelkhand', name: 'Bundelkhand', count: 16, box: [77.8, 23.2, 81.8, 25.8], owner: 'chandella', rel: 'Shaiva', cul: 'Hindustani', trade: 'bengal', goods: ['Gems', 'Iron', 'Wheat', 'Timber', 'Cotton'] },
  { id: 'malwa', name: 'Malwa Plateau', count: 22, box: [74.2, 21.6, 78.6, 25.0], owner: 'paramara', rel: 'Shaiva', cul: 'Rajasthani', trade: 'gujarat', goods: ['Cotton', 'Wheat', 'Indigo', 'Iron', 'Opium'] },
  { id: 'chedi', name: 'Chedi & Mahakoshal', count: 18, box: [78.6, 20.8, 83.2, 24.2], owner: 'kalachuri', rel: 'Shaiva', cul: 'Hindustani', trade: 'bengal', goods: ['Iron', 'Timber', 'Elephants', 'Rice', 'Gems'] },
  { id: 'nepal', name: 'Nepal Valley', count: 14, box: [80.8, 26.8, 88.2, 29.5], owner: 'nepal', rel: 'Buddhist', cul: 'Himalayan', trade: 'bengal', goods: ['Timber', 'Wool', 'Iron', 'Copper', 'Tea'] },
  { id: 'bihar', name: 'Magadha & Mithila', count: 22, box: [83.6, 23.0, 88.1, 26.8], owner: 'pala', rel: 'Buddhist', cul: 'Bengali', trade: 'bengal', goods: ['Rice', 'Silk', 'Iron', 'Elephants', 'Indigo'] },
  { id: 'bengal', name: 'Vanga & Gauda', count: 24, box: [87.4, 21.6, 92.2, 26.4], owner: 'sena', rel: 'Vaishnava', cul: 'Bengali', trade: 'bengal', goods: ['Silk', 'Rice', 'Cotton', 'Spices', 'Ivory'] },
  { id: 'assam', name: 'Kamarupa & NE Hills', count: 19, box: [90.2, 22.8, 96.8, 28.8], owner: 'kamarupa', rel: 'Shakta', cul: 'Assamese', trade: 'bengal', goods: ['Elephants', 'Silk', 'Tea', 'Timber', 'Gold'] },
  { id: 'odisha', name: 'Kalinga & Kosala', count: 24, box: [81.6, 18.0, 87.3, 22.6], owner: 'eganga', rel: 'Vaishnava', cul: 'Odia', trade: 'bengal', goods: ['Elephants', 'Rice', 'Iron', 'Timber', 'Gems'] },
  { id: 'konkan', name: 'Konkan & Sahyadri', count: 16, box: [72.8, 14.8, 74.9, 20.5], owner: 'shilahara', rel: 'Shaiva', cul: 'Marathi', trade: 'malabar', goods: ['Spices', 'Timber', 'Rice', 'Ivory', 'Salt'] },
  { id: 'deccan_n', name: 'Northern Deccan', count: 22, box: [74.0, 17.6, 79.4, 21.3], owner: 'yadava', rel: 'Vaishnava', cul: 'Marathi', trade: 'malabar', goods: ['Cotton', 'Horses', 'Iron', 'Wheat', 'Gems'] },
  { id: 'deccan_c', name: 'Kalyani Deccan', count: 22, box: [74.6, 14.8, 78.6, 18.4], owner: 'wchalukya', rel: 'Shaiva', cul: 'Kannada', trade: 'malabar', goods: ['Gold', 'Cotton', 'Iron', 'Gems', 'Horses'] },
  { id: 'telangana', name: 'Telangana & Andhra', count: 21, box: [77.8, 14.4, 82.6, 19.2], owner: 'kakatiya', rel: 'Shaiva', cul: 'Telugu', trade: 'coromandel', goods: ['Gems', 'Rice', 'Cotton', 'Iron', 'Spices'] },
  { id: 'karnataka', name: 'Mysore & Malnad', count: 16, box: [74.8, 11.8, 78.2, 15.0], owner: 'hoysala', rel: 'Jain', cul: 'Kannada', trade: 'malabar', goods: ['Gold', 'Elephants', 'Spices', 'Ivory', 'Silk'] },
  { id: 'malabar', name: 'Malabar Coast', count: 12, box: [74.8, 8.2, 77.2, 13.0], owner: 'chera', rel: 'Shaiva', cul: 'Malayalam', trade: 'malabar', goods: ['Spices', 'Timber', 'Ivory', 'Gold', 'Rice'] },
  { id: 'tamil', name: 'Tamilakam & Chola', count: 20, box: [77.2, 8.1, 80.3, 14.2], owner: 'chola', rel: 'Shaiva', cul: 'Tamil', trade: 'coromandel', goods: ['Cotton', 'Spices', 'Pearls', 'Rice', 'Silk'] },
  { id: 'lanka', name: 'Lanka (Taprobane)', count: 10, box: [79.8, 6.0, 81.8, 9.7], owner: 'lanka', rel: 'Buddhist', cul: 'Sinhalese', trade: 'coromandel', goods: ['Gems', 'Spices', 'Pearls', 'Elephants', 'Ivory'], isLanka: true },
];

// Check sum == 6213
const TARGET_PROVS = 6213;
const totalTarget = REGIONS.reduce((s, r) => s + r.count, 0);
if (totalTarget !== TARGET_PROVS) {
  throw new Error(`Region counts sum to ${totalTarget}, expected ${TARGET_PROVS}`);
}

// Historical Anchor Cities: [name, lon, lat, regionId, ownerOverride?, isCapital?, isSacred?, isPort?, devBoost?]
const ANCHORS = [
  // Kashmir & Ladakh
  ['Srinagar', 74.8, 34.08, 'kashmir', 'lohara', true, true, false, 5],
  ['Lohara', 74.1, 33.75, 'kashmir', 'lohara', false, false, false, 2],
  ['Leh', 77.58, 34.16, 'kashmir', 'ladakh', true, false, false, 2],
  ['Gilgit', 74.31, 35.92, 'kashmir', 'lohara', false, false, false, 1],
  ['Skardu', 75.63, 35.3, 'kashmir', 'ladakh', false, false, false, 1],
  ['Jammu', 74.86, 32.73, 'punjab', 'lohara', false, false, false, 2],
  // Punjab & Indus
  ['Lahore', 74.34, 31.55, 'punjab', 'ghaznavid', true, false, false, 6],
  ['Multan', 71.52, 30.16, 'punjab', 'ghaznavid', false, true, false, 5],
  ['Peshawar', 71.52, 34.01, 'punjab', 'ghaznavid', false, false, false, 3],
  ['Taxila', 72.79, 33.75, 'punjab', 'ghaznavid', false, false, false, 2],
  ['Sialkot', 74.54, 32.49, 'punjab', 'ghaznavid', false, false, false, 2],
  ['Bhatinda', 74.95, 30.21, 'punjab', 'ghaznavid', false, false, false, 3],
  ['Uch', 71.06, 29.24, 'punjab', 'ghaznavid', false, false, false, 2],
  ['Dera Ghazi', 70.64, 30.05, 'punjab', 'ghaznavid', false, false, false, 1],
  ['Jalandhar', 75.57, 31.32, 'punjab', 'ghaznavid', false, false, false, 3],
  ['Sirhind', 76.38, 30.64, 'punjab', 'tomara', false, false, false, 3],
  // Sindh
  ['Mansura', 68.78, 25.88, 'sindh', 'sumra', true, false, false, 4],
  ['Debal', 67.45, 24.75, 'sindh', 'sumra', false, false, true, 4],
  ['Thatta', 67.92, 24.75, 'sindh', 'sumra', false, false, true, 3],
  ['Aror', 68.93, 27.64, 'sindh', 'sumra', false, false, false, 3],
  ['Sehwan', 67.86, 26.42, 'sindh', 'sumra', false, false, false, 2],
  ['Bhakkar', 68.85, 27.7, 'sindh', 'sumra', false, false, false, 2],
  ['Umarkot', 69.74, 25.36, 'sindh', 'sumra', false, false, false, 2],
  // Western Himalaya
  ['Kangra', 76.27, 32.1, 'himalaya', 'kangra', true, false, false, 3],
  ['Chamba', 76.12, 32.55, 'himalaya', 'kangra', false, false, false, 1],
  ['Kullu', 77.1, 31.96, 'himalaya', 'kangra', false, false, false, 1],
  ['Sirmur', 77.29, 30.56, 'himalaya', 'kangra', false, false, false, 1],
  ['Garhwal', 78.78, 30.22, 'himalaya', 'kangra', false, true, false, 2],
  ['Almora', 79.66, 29.6, 'himalaya', 'nepal', false, false, false, 1],
  // Rajputana & Thar
  ['Ajmer', 74.64, 26.45, 'rajputana', 'chahamana', true, false, false, 5],
  ['Shakambhari', 75.15, 26.9, 'rajputana', 'chahamana', false, false, false, 3],
  ['Chittorgarh', 74.63, 24.88, 'rajputana', 'mewar', true, false, false, 4],
  ['Nagda', 73.73, 24.75, 'rajputana', 'mewar', false, false, false, 2],
  ['Ranthambore', 76.45, 26.02, 'rajputana', 'chahamana', false, false, false, 3],
  ['Amber', 75.85, 26.98, 'rajputana', 'chahamana', false, false, false, 2],
  ['Nadol', 73.45, 25.37, 'rajputana', 'marwar', true, false, false, 3],
  ['Mandore', 73.03, 26.35, 'rajputana', 'marwar', false, false, false, 2],
  ['Pali', 73.32, 25.77, 'rajputana', 'marwar', false, false, false, 2],
  ['Lodurva', 70.79, 26.99, 'rajputana', 'jaisalmer', true, false, false, 3],
  ['Bikaner', 73.31, 28.02, 'rajputana', 'marwar', false, false, false, 2],
  ['Bayana', 77.29, 26.91, 'rajputana', 'chahamana', false, false, false, 2],
  ['Jalor', 72.62, 25.35, 'rajputana', 'marwar', false, false, false, 2],
  // Gujarat
  ['Anahilapataka', 72.12, 23.85, 'gujarat', 'solanki', true, false, false, 6],
  ['Somnath', 70.4, 20.89, 'gujarat', 'solanki', false, true, true, 5],
  ['Khambhat', 72.62, 22.31, 'gujarat', 'solanki', false, false, true, 5],
  ['Bharuch', 72.99, 21.7, 'gujarat', 'solanki', false, false, true, 4],
  ['Junagadh', 70.46, 21.52, 'gujarat', 'solanki', false, false, false, 3],
  ['Valabhi', 71.88, 21.88, 'gujarat', 'solanki', false, false, false, 3],
  ['Dwarka', 68.97, 22.24, 'gujarat', 'solanki', false, true, true, 3],
  ['Bhuj', 69.67, 23.24, 'gujarat', 'solanki', false, false, false, 2],
  ['Surat', 72.83, 21.17, 'gujarat', 'solanki', false, false, true, 3],
  ['Vadodara', 73.18, 22.31, 'gujarat', 'solanki', false, false, false, 3],
  // Delhi / Haryana
  ['Dhillika', 77.18, 28.53, 'delhi', 'tomara', true, false, false, 5],
  ['Sthaneshwara', 76.82, 29.97, 'delhi', 'tomara', false, true, false, 3],
  ['Hansi', 75.96, 29.1, 'delhi', 'tomara', false, false, false, 3],
  ['Mathura', 77.67, 27.49, 'delhi', 'tomara', false, true, false, 4],
  ['Meerut', 77.7, 28.98, 'delhi', 'tomara', false, false, false, 2],
  ['Tarain', 76.95, 29.79, 'delhi', 'tomara', false, false, false, 2],
  ['Alwar', 76.62, 27.55, 'delhi', 'chahamana', false, false, false, 2],
  // Doab & Kashi
  ['Kannauj', 79.92, 27.05, 'doab', 'gahadavala', true, true, false, 7],
  ['Varanasi', 83.0, 25.32, 'doab', 'gahadavala', false, true, false, 7],
  ['Prayaga', 81.85, 25.44, 'doab', 'gahadavala', false, true, false, 5],
  ['Ayodhya', 82.2, 26.79, 'doab', 'gahadavala', false, true, false, 4],
  ['Agra', 78.01, 27.18, 'doab', 'gahadavala', false, false, false, 3],
  ['Etawah', 79.02, 26.78, 'doab', 'gahadavala', false, false, false, 2],
  ['Lucknow', 80.95, 26.85, 'doab', 'gahadavala', false, false, false, 3],
  ['Jaunpur', 82.68, 25.75, 'doab', 'gahadavala', false, false, false, 3],
  ['Gorakhpur', 83.37, 26.76, 'doab', 'gahadavala', false, false, false, 2],
  ['Bareilly', 79.42, 28.37, 'doab', 'gahadavala', false, false, false, 2],
  ['Kanpur', 80.33, 26.45, 'doab', 'gahadavala', false, false, false, 3],
  ['Sravasti', 82.05, 27.52, 'doab', 'gahadavala', false, false, false, 2],
  // Bundelkhand
  ['Kalinjar', 80.48, 25.01, 'bundelkhand', 'chandella', true, false, false, 4],
  ['Khajuraho', 79.92, 24.85, 'bundelkhand', 'chandella', false, true, false, 4],
  ['Mahoba', 79.87, 25.29, 'bundelkhand', 'chandella', false, false, false, 3],
  ['Ajaygarh', 80.26, 24.9, 'bundelkhand', 'chandella', false, false, false, 2],
  ['Gwalior', 78.17, 26.22, 'bundelkhand', 'chandella', false, false, false, 4],
  ['Jhansi', 78.57, 25.45, 'bundelkhand', 'chandella', false, false, false, 2],
  // Malwa
  ['Dhara', 75.3, 22.6, 'malwa', 'paramara', true, false, false, 5],
  ['Ujjain', 75.78, 23.18, 'malwa', 'paramara', false, true, false, 5],
  ['Vidisha', 77.81, 23.53, 'malwa', 'paramara', false, false, false, 3],
  ['Mandu', 75.4, 22.35, 'malwa', 'paramara', false, false, false, 3],
  ['Indore', 75.86, 22.72, 'malwa', 'paramara', false, false, false, 2],
  ['Mandsaur', 75.07, 24.07, 'malwa', 'paramara', false, false, false, 2],
  ['Bhopal', 77.41, 23.26, 'malwa', 'paramara', false, false, false, 2],
  // Chedi / Kalachuri
  ['Tripuri', 79.93, 23.17, 'chedi', 'kalachuri', true, false, false, 4],
  ['Jabalpur', 80.02, 23.25, 'chedi', 'kalachuri', false, false, false, 3],
  ['Ratanpur', 82.17, 22.29, 'chedi', 'kalachuri', false, false, false, 3],
  ['Mandla', 80.37, 22.6, 'chedi', 'kalachuri', false, false, false, 2],
  ['Rewa', 81.3, 24.53, 'chedi', 'kalachuri', false, false, false, 2],
  ['Seoni', 79.55, 22.09, 'chedi', 'kalachuri', false, false, false, 1],
  // Nepal
  ['Kathmandu', 85.32, 27.71, 'nepal', 'nepal', true, true, false, 4],
  ['Patan', 85.31, 27.67, 'nepal', 'nepal', false, false, false, 2],
  ['Janakpur', 85.92, 26.73, 'nepal', 'nepal', false, false, false, 2],
  ['Pokhara', 83.99, 28.21, 'nepal', 'nepal', false, false, false, 1],
  ['Jumla', 82.18, 29.27, 'nepal', 'nepal', false, false, false, 1],
  // Bihar
  ['Ramavati', 87.98, 25.02, 'bihar', 'pala', true, false, false, 5],
  ['Nalanda', 85.44, 25.14, 'bihar', 'pala', false, true, false, 5],
  ['Pataliputra', 85.14, 25.6, 'bihar', 'pala', false, false, false, 4],
  ['Vikramashila', 87.28, 25.32, 'bihar', 'pala', false, true, false, 4],
  ['Gaya', 85.0, 24.8, 'bihar', 'pala', false, true, false, 4],
  ['Munger', 86.47, 25.38, 'bihar', 'pala', false, false, false, 3],
  ['Darbhanga', 85.9, 26.15, 'bihar', 'pala', false, false, false, 2],
  ['Sasaram', 84.02, 24.95, 'bihar', 'gahadavala', false, false, false, 2],
  // Bengal
  ['Vikrampur', 90.48, 23.54, 'bengal', 'sena', true, false, false, 5],
  ['Gauda', 88.14, 24.87, 'bengal', 'pala', false, false, false, 6],
  ['Nadia', 88.37, 23.4, 'bengal', 'sena', false, false, false, 4],
  ['Tamralipta', 87.92, 22.3, 'bengal', 'sena', false, false, true, 5],
  ['Chittagong', 91.83, 22.35, 'bengal', 'sena', false, false, true, 4],
  ['Pundravardhana', 89.37, 24.96, 'bengal', 'pala', false, false, false, 4],
  ['Sonargaon', 90.6, 23.65, 'bengal', 'sena', false, false, true, 3],
  ['Sylhet', 91.87, 24.89, 'bengal', 'kamarupa', false, false, false, 2],
  // Assam / Kamarupa / NE
  ['Pragjyotisha', 91.74, 26.14, 'assam', 'kamarupa', true, true, false, 4],
  ['Tezpur', 92.79, 26.65, 'assam', 'kamarupa', false, false, false, 3],
  ['Sibsagar', 94.64, 26.98, 'assam', 'kamarupa', false, false, false, 2],
  ['Dimapur', 93.73, 25.91, 'assam', 'tripura', false, false, false, 1],
  ['Udaipur', 91.49, 23.53, 'assam', 'tripura', true, false, false, 2],
  ['Imphal', 93.94, 24.82, 'assam', 'tripura', false, false, false, 2],
  // Odisha & Kosala
  ['Kalinganagara', 84.11, 18.78, 'odisha', 'eganga', true, false, false, 4],
  ['Puri', 85.83, 19.81, 'odisha', 'eganga', false, true, true, 6],
  ['Cuttack', 85.88, 20.46, 'odisha', 'eganga', false, false, false, 5],
  ['Suvarnapura', 83.92, 20.84, 'odisha', 'kosala', true, false, false, 3],
  ['Sambalpur', 83.97, 21.47, 'odisha', 'kosala', false, false, false, 2],
  ['Bastar', 81.95, 19.1, 'odisha', 'kosala', false, false, false, 2],
  ['Ganjam', 85.05, 19.38, 'odisha', 'eganga', false, false, true, 3],
  ['Balasore', 86.93, 21.49, 'odisha', 'eganga', false, false, true, 3],
  // Konkan
  ['Thane', 72.98, 19.22, 'konkan', 'shilahara', true, false, true, 4],
  ['Sopara', 72.81, 19.42, 'konkan', 'shilahara', false, false, true, 3],
  ['Kolhapur', 74.24, 16.7, 'konkan', 'shilahara', false, true, false, 4],
  ['Goa', 73.83, 15.5, 'konkan', 'kadamba', true, false, true, 5],
  ['Karwar', 74.12, 14.81, 'konkan', 'kadamba', false, false, true, 2],
  ['Ratnagiri', 73.31, 16.99, 'konkan', 'shilahara', false, false, true, 2],
  // Northern Deccan / Yadavas
  ['Devagiri', 75.21, 19.94, 'deccan_n', 'yadava', true, false, false, 5],
  ['Paithan', 75.38, 19.48, 'deccan_n', 'yadava', false, false, false, 4],
  ['Nashik', 73.79, 19.99, 'deccan_n', 'yadava', false, true, false, 3],
  ['Nanded', 77.32, 19.15, 'deccan_n', 'yadava', false, false, false, 3],
  ['Pune', 73.86, 18.52, 'deccan_n', 'yadava', false, false, false, 3],
  ['Burhanpur', 76.23, 21.31, 'deccan_n', 'yadava', false, false, false, 3],
  ['Nagpur', 79.09, 21.15, 'deccan_n', 'kalachuri', false, false, false, 2],
  // Kalyani / Western Chalukya
  ['Kalyani', 76.95, 17.87, 'deccan_c', 'wchalukya', true, false, false, 6],
  ['Manyakheta', 77.15, 17.2, 'deccan_c', 'wchalukya', false, false, false, 5],
  ['Vatapi', 75.68, 15.92, 'deccan_c', 'wchalukya', false, true, false, 4],
  ['Gulbarga', 76.83, 17.33, 'deccan_c', 'wchalukya', false, false, false, 3],
  ['Bijapur', 75.71, 16.83, 'deccan_c', 'wchalukya', false, false, false, 4],
  ['Raichur', 77.36, 16.2, 'deccan_c', 'wchalukya', false, false, false, 4],
  ['Banavasi', 75.02, 14.53, 'deccan_c', 'kadamba', false, false, false, 3],
  ['Solapur', 75.91, 17.66, 'deccan_c', 'wchalukya', false, false, false, 3],
  ['Dharwad', 75.01, 15.46, 'deccan_c', 'wchalukya', false, false, false, 3],
  // Telangana & Andhra
  ['Anamakonda', 79.56, 18.0, 'telangana', 'kakatiya', true, false, false, 5],
  ['Vengi', 81.1, 16.81, 'telangana', 'chola', false, false, false, 5],
  ['Rajamahendri', 81.78, 17.0, 'telangana', 'chola', false, false, true, 4],
  ['Amaravati', 80.36, 16.57, 'telangana', 'kakatiya', false, true, false, 4],
  ['Golconda', 78.4, 17.38, 'telangana', 'kakatiya', false, false, false, 4],
  ['Khammam', 80.15, 17.25, 'telangana', 'kakatiya', false, false, false, 2],
  ['Nellore', 79.99, 14.44, 'telangana', 'chola', false, false, true, 3],
  ['Visakhapatnam', 83.22, 17.69, 'telangana', 'eganga', false, false, true, 4],
  ['Kurnool', 78.04, 15.83, 'telangana', 'wchalukya', false, false, false, 3],
  ['Masulipatnam', 81.14, 16.19, 'telangana', 'chola', false, false, true, 4],
  // Hoysala / Karnataka
  ['Dwarasamudra', 75.99, 13.21, 'karnataka', 'hoysala', true, false, false, 5],
  ['Belur', 75.86, 13.16, 'karnataka', 'hoysala', false, true, false, 4],
  ['Talakad', 77.03, 12.19, 'karnataka', 'hoysala', false, false, false, 3],
  ['Srirangapatna', 76.69, 12.42, 'karnataka', 'hoysala', false, false, false, 3],
  ['Chitradurga', 76.4, 14.23, 'karnataka', 'hoysala', false, false, false, 3],
  ['Hampi', 76.46, 15.34, 'karnataka', 'wchalukya', false, true, false, 4],
  ['Bangalore', 77.59, 12.97, 'karnataka', 'hoysala', false, false, false, 2],
  // Malabar
  ['Mahodayapuram', 76.19, 10.22, 'malabar', 'chera', true, false, true, 5],
  ['Calicut', 75.78, 11.26, 'malabar', 'chera', false, false, true, 4],
  ['Quilon', 76.59, 8.89, 'malabar', 'chera', false, false, true, 4],
  ['Cannanore', 75.37, 11.87, 'malabar', 'chera', false, false, true, 3],
  ['Mangalore', 74.85, 12.91, 'malabar', 'hoysala', false, false, true, 4],
  ['Travancore', 77.15, 8.48, 'malabar', 'chera', false, false, true, 3],
  // Tamilakam
  ['Gangaikondacholapuram', 79.45, 11.21, 'tamil', 'chola', true, true, false, 7],
  ['Thanjavur', 79.14, 10.79, 'tamil', 'chola', false, true, false, 7],
  ['Kanchipuram', 79.7, 12.83, 'tamil', 'chola', false, true, false, 6],
  ['Nagapattinam', 79.84, 10.77, 'tamil', 'chola', false, false, true, 5],
  ['Madurai', 78.12, 9.92, 'tamil', 'pandya', true, true, false, 6],
  ['Rameswaram', 79.31, 9.29, 'tamil', 'pandya', false, true, true, 3],
  ['Uraiyur', 78.68, 10.82, 'tamil', 'chola', false, false, false, 4],
  ['Korkai', 78.06, 8.63, 'tamil', 'pandya', false, false, true, 4],
  ['Vellore', 79.13, 12.92, 'tamil', 'chola', false, false, false, 3],
  ['Salem', 78.15, 11.66, 'tamil', 'chola', false, false, false, 3],
  ['Coimbatore', 76.96, 11.02, 'tamil', 'chera', false, false, false, 3],
  // Sri Lanka
  ['Polonnaruwa', 81.0, 7.94, 'lanka', 'lanka', true, true, false, 5],
  ['Anuradhapura', 80.4, 8.35, 'lanka', 'lanka', false, true, false, 4],
  ['Jaffna', 80.02, 9.66, 'lanka', 'lanka', false, false, true, 3],
  ['Mannar', 79.9, 8.98, 'lanka', 'lanka', false, false, true, 2],
  ['Trincomalee', 81.23, 8.57, 'lanka', 'lanka', false, false, true, 3],
  ['Kandy', 80.63, 7.29, 'lanka', 'lanka', false, false, false, 3],
  ['Galle', 80.22, 6.05, 'lanka', 'lanka', false, false, true, 3],
  ['Batticaloa', 81.7, 7.72, 'lanka', 'lanka', false, false, true, 2],

  // --- v1.1 PAKISTAN: Makran & Balochistan Coast ---
  ['Turbat', 63.05, 26.0, 'baloch_makran', 'makran', true, false, false, 4],
  ['Gwadar', 62.33, 25.13, 'baloch_makran', 'makran', false, false, true, 4],
  ['Pasni', 63.47, 25.27, 'baloch_makran', 'makran', false, false, true, 2],
  ['Ormara', 64.64, 25.21, 'baloch_makran', 'makran', false, false, true, 2],
  ['Panjgur', 64.1, 26.97, 'baloch_makran', 'makran', false, false, false, 3],
  ['Bela', 66.31, 26.23, 'baloch_makran', 'makran', false, false, false, 3],
  ['Khuzdar', 66.61, 27.8, 'baloch_makran', 'kalat', false, false, false, 3],
  ['Jiwani', 61.74, 25.05, 'baloch_makran', 'makran', false, false, true, 2],

  // --- v1.1 PAKISTAN: Kalat & Quetta Highlands ---
  ['Kalat', 66.59, 29.02, 'baloch_high', 'kalat', true, false, false, 4],
  ['Quetta', 67.01, 30.18, 'baloch_high', 'kalat', false, false, false, 4],
  ['Sibi', 67.88, 29.55, 'baloch_high', 'kalat', false, false, false, 3],
  ['Mastung', 66.85, 29.8, 'baloch_high', 'kalat', false, false, false, 2],
  ['Nushki', 66.02, 29.55, 'baloch_high', 'kalat', false, false, false, 2],
  ['Chagai', 64.7, 29.3, 'baloch_high', 'kalat', false, false, false, 1],
  ['Zhob', 69.45, 31.34, 'baloch_high', 'ghaznavid', false, false, false, 2],
  ['Loralai', 68.6, 30.37, 'baloch_high', 'kalat', false, false, false, 2],

  // --- v1.1 PAKISTAN: Khyber, Swat, Chitral & Waziristan ---
  ['Chitral', 71.78, 35.85, 'kp_frontier', 'chitral', true, false, false, 3],
  ['Mingora', 72.36, 34.78, 'kp_frontier', 'chitral', false, true, false, 3],
  ['Dir', 71.88, 35.2, 'kp_frontier', 'chitral', false, false, false, 2],
  ['Khyber', 71.15, 34.1, 'kp_frontier', 'ghaznavid', false, false, false, 3],
  ['Kohat', 71.44, 33.59, 'kp_frontier', 'ghaznavid', false, false, false, 3],
  ['Bannu', 70.61, 32.99, 'kp_frontier', 'ghaznavid', false, false, false, 3],
  ['Wana', 69.57, 32.3, 'kp_frontier', 'ghaznavid', false, false, false, 2],
  ['Dera Ismail', 70.9, 31.83, 'kp_frontier', 'ghaznavid', false, false, false, 3],
  ['Parachinar', 70.1, 33.9, 'kp_frontier', 'ghaznavid', false, false, false, 2],

  // --- v1.1 AFGHANISTAN: Kabul, Ghazni & Bamiyan ---
  ['Ghazni', 68.42, 33.55, 'kabul_ghazni', 'ghaznavid', true, true, false, 7],
  ['Kabul', 69.17, 34.53, 'kabul_ghazni', 'ghaznavid', false, true, false, 6],
  ['Jalalabad', 70.45, 34.43, 'kabul_ghazni', 'ghaznavid', false, false, false, 4],
  ['Gardez', 69.23, 33.6, 'kabul_ghazni', 'ghaznavid', false, false, false, 3],
  ['Khost', 69.92, 33.33, 'kabul_ghazni', 'ghaznavid', false, false, false, 3],
  ['Bamiyan', 67.82, 34.82, 'kabul_ghazni', 'bamiyan', true, true, false, 5],
  ['Bagram', 69.29, 34.97, 'kabul_ghazni', 'ghaznavid', false, false, false, 3],
  ['Panjshir', 69.53, 35.28, 'kabul_ghazni', 'bamiyan', false, false, false, 2],
  ['Charikar', 69.17, 35.01, 'kabul_ghazni', 'ghaznavid', false, false, false, 2],
  ['Laghman', 70.22, 34.67, 'kabul_ghazni', 'ghaznavid', false, false, false, 2],

  // --- v1.1 AFGHANISTAN: Kandahar, Bust & Helmand ---
  ['Kandahar', 65.71, 31.63, 'kandahar_helmand', 'ghaznavid', false, false, false, 5],
  ['Bust', 64.36, 31.49, 'kandahar_helmand', 'ghaznavid', false, false, false, 5],
  ['Qalat Zabul', 66.91, 32.11, 'kandahar_helmand', 'ghaznavid', false, false, false, 3],
  ['Girishk', 64.57, 31.82, 'kandahar_helmand', 'ghaznavid', false, false, false, 3],
  ['Tarin Kot', 65.87, 32.63, 'kandahar_helmand', 'ghurid', false, false, false, 2],
  ['Spin Boldak', 66.4, 31.0, 'kandahar_helmand', 'ghaznavid', false, false, false, 2],
  ['Sangin', 64.83, 32.07, 'kandahar_helmand', 'ghaznavid', false, false, false, 2],
  ['Garmser', 64.15, 31.11, 'kandahar_helmand', 'saffarid', false, false, false, 2],

  // --- v1.1 AFGHANISTAN: Sistan & Farah ---
  ['Zaranj', 61.86, 30.96, 'sistan_farah', 'saffarid', true, false, false, 5],
  ['Farah', 62.12, 32.37, 'sistan_farah', 'saffarid', false, false, false, 4],
  ['Delaram', 63.43, 32.16, 'sistan_farah', 'saffarid', false, false, false, 2],
  ['Shindand', 62.14, 33.3, 'sistan_farah', 'seljuk', false, false, false, 3],
  ['Anar Dara', 61.65, 32.76, 'sistan_farah', 'saffarid', false, false, false, 2],
  ['Khash', 62.79, 31.53, 'sistan_farah', 'saffarid', false, false, false, 2],

  // --- v1.1 AFGHANISTAN: Ghor & Herat ---
  ['Firozkoh', 64.52, 34.39, 'ghor_herat', 'ghurid', true, true, false, 5],
  ['Herat', 62.2, 34.35, 'ghor_herat', 'seljuk', true, true, false, 7],
  ['Chaghcharan', 65.25, 34.52, 'ghor_herat', 'ghurid', false, false, false, 3],
  ['Taywara', 64.42, 33.51, 'ghor_herat', 'ghurid', false, false, false, 2],
  ['Qala-e-Naw', 63.13, 34.99, 'ghor_herat', 'seljuk', false, false, false, 3],
  ['Ghurian', 61.49, 34.34, 'ghor_herat', 'seljuk', false, false, false, 3],
  ['Obe', 63.18, 34.37, 'ghor_herat', 'ghurid', false, false, false, 2],
  ['Nili', 66.13, 33.72, 'ghor_herat', 'ghurid', false, false, false, 2],

  // --- v1.1 AFGHANISTAN: Balkh, Kunduz & Badakhshan ---
  ['Balkh', 66.9, 36.76, 'balkh_badakhshan', 'seljuk', false, true, false, 6],
  ['Khayr', 67.11, 36.71, 'balkh_badakhshan', 'seljuk', false, true, false, 4],
  ['Kunduz', 68.86, 36.73, 'balkh_badakhshan', 'seljuk', false, false, false, 4],
  ['Faizabad', 70.58, 37.12, 'balkh_badakhshan', 'badakhshan', true, false, false, 4],
  ['Wakhan', 72.7, 36.98, 'balkh_badakhshan', 'badakhshan', false, false, false, 2],
  ['Taloqan', 69.53, 36.74, 'balkh_badakhshan', 'badakhshan', false, false, false, 3],
  ['Baghlan', 68.71, 36.13, 'balkh_badakhshan', 'bamiyan', false, false, false, 3],
  ['Maimana', 64.78, 35.92, 'balkh_badakhshan', 'seljuk', false, false, false, 4],
  ['Sheberghan', 65.75, 36.67, 'balkh_badakhshan', 'seljuk', false, false, false, 3],
  ['Samangan', 68.02, 36.27, 'balkh_badakhshan', 'seljuk', false, false, false, 3],
  ['Andkhoy', 65.12, 36.95, 'balkh_badakhshan', 'seljuk', false, false, false, 2],

  // --- v1.2 ARAKAN COAST ---
  ['Vesali', 93.15, 20.66, 'arakan_coastal', 'arakan', true, true, true, 5],
  ['Dhanyawadi', 93.06, 20.88, 'arakan_coastal', 'arakan', false, true, false, 4],
  ['Akyab', 92.9, 20.15, 'arakan_coastal', 'arakan', false, false, true, 3],
  ['Sandoway', 94.37, 18.46, 'arakan_coastal', 'arakan', false, false, true, 3],
  ['Ramree', 93.86, 19.09, 'arakan_coastal', 'arakan', false, false, true, 2],
  ['Kyaukpyu', 93.55, 19.43, 'arakan_coastal', 'arakan', false, false, true, 2],
  ['Taungup', 94.25, 18.85, 'arakan_coastal', 'arakan', false, false, false, 2],

  // --- v1.2 IRRAWADDY & PAGAN EMPIRE ---
  ['Pagan', 94.86, 21.17, 'irrawaddy_pagan', 'pagan', true, true, false, 7],
  ['Tagaung', 96.01, 23.5, 'irrawaddy_pagan', 'pagan', false, true, false, 5],
  ['Prome', 95.22, 18.82, 'irrawaddy_pagan', 'pagan', false, false, false, 5],
  ['Taungoo', 96.43, 18.94, 'irrawaddy_pagan', 'pagan', false, false, false, 4],
  ['Mandalay', 96.09, 21.97, 'irrawaddy_pagan', 'pagan', false, false, false, 5],
  ['Sagaing', 95.98, 21.88, 'irrawaddy_pagan', 'pagan', false, true, false, 4],
  ['Kyaukse', 96.13, 21.61, 'irrawaddy_pagan', 'pagan', false, false, false, 4],
  ['Monywa', 95.13, 22.11, 'irrawaddy_pagan', 'pagan', false, false, false, 3],
  ['Bhamo', 97.23, 24.25, 'irrawaddy_pagan', 'pagan', false, false, false, 3],
  ['Myitkyina', 97.39, 25.39, 'irrawaddy_pagan', 'shan', false, false, false, 3],
  ['Kalewa', 94.3, 23.2, 'irrawaddy_pagan', 'pagan', false, false, false, 2],
  ['Magway', 94.93, 20.15, 'irrawaddy_pagan', 'pagan', false, false, false, 3],
  ['Toungdwin', 95.55, 20.0, 'irrawaddy_pagan', 'pagan', false, false, false, 2],

  // --- v1.2 SHAN & KACHIN HILLS ---
  ['Hsenwi', 97.96, 23.31, 'shan_kachin', 'shan', true, false, false, 4],
  ['Mong Mao', 97.87, 23.95, 'shan_kachin', 'shan', false, false, false, 4],
  ['Hsipaw', 97.3, 22.62, 'shan_kachin', 'shan', false, false, false, 3],
  ['Yawnghwe', 96.92, 20.66, 'shan_kachin', 'shan', false, false, false, 3],
  ['Kengtung', 99.61, 21.29, 'shan_kachin', 'shan', false, false, false, 4],
  ['Lashio', 97.75, 22.94, 'shan_kachin', 'shan', false, false, false, 3],
  ['Taunggyi', 97.04, 20.79, 'shan_kachin', 'shan', false, false, false, 2],
  ['Mong Nai', 97.87, 20.51, 'shan_kachin', 'shan', false, false, false, 2],
  ['Putao', 97.43, 27.33, 'shan_kachin', 'shan', false, false, false, 1],

  // --- v1.2 MON DELTA & TENASSERIM ---
  ['Pegu', 96.48, 17.33, 'mon_lower', 'mon', true, true, false, 6],
  ['Thaton', 97.37, 16.92, 'mon_lower', 'mon', false, true, true, 5],
  ['Martaban', 97.6, 16.53, 'mon_lower', 'mon', false, false, true, 4],
  ['Dagon', 96.16, 16.78, 'mon_lower', 'mon', false, true, true, 5],
  ['Bassein', 94.73, 16.78, 'mon_lower', 'mon', false, false, true, 4],
  ['Tavoy', 98.19, 14.08, 'mon_lower', 'mon', false, false, true, 4],
  ['Mergui', 98.6, 12.44, 'mon_lower', 'mon', false, false, true, 3],
  ['Tenasserim', 99.01, 12.09, 'mon_lower', 'mon', false, false, false, 3],
  ['Moulmein', 97.63, 16.49, 'mon_lower', 'mon', false, false, true, 3],

  // --- v1.2 HARIPUNJAYA & LANNA ---
  ['Lamphun', 99.01, 18.58, 'lanna_siam', 'haripunjaya', true, true, false, 6],
  ['Chiang Mai', 98.98, 18.79, 'lanna_siam', 'haripunjaya', false, false, false, 5],
  ['Chiang Saen', 100.09, 20.27, 'lanna_siam', 'haripunjaya', false, false, false, 4],
  ['Chiang Rai', 99.83, 19.91, 'lanna_siam', 'haripunjaya', false, false, false, 4],
  ['Lampang', 99.5, 18.29, 'lanna_siam', 'haripunjaya', false, false, false, 4],
  ['Nan', 100.77, 18.78, 'lanna_siam', 'haripunjaya', false, false, false, 3],
  ['Phrae', 100.14, 18.14, 'lanna_siam', 'haripunjaya', false, false, false, 3],
  ['Phayao', 99.9, 19.17, 'lanna_siam', 'haripunjaya', false, false, false, 3],
  ['Sukhothai', 99.7, 17.02, 'lanna_siam', 'haripunjaya', false, true, false, 4],
  ['Tak', 99.13, 16.88, 'lanna_siam', 'haripunjaya', false, false, false, 2],

  // --- v1.2 Ü-TSANG & EASTERN TIBET ---
  ['Lhasa', 91.11, 29.65, 'tibet_central', 'utsang', true, true, false, 7],
  ['Samye', 91.5, 29.33, 'tibet_central', 'utsang', false, true, false, 5],
  ['Shigatse', 88.88, 29.27, 'tibet_central', 'utsang', false, true, false, 5],
  ['Gyantse', 89.6, 28.92, 'tibet_central', 'utsang', false, false, false, 4],
  ['Sakya', 88.02, 28.9, 'tibet_central', 'utsang', false, true, false, 5],
  ['Nyingchi', 94.36, 29.65, 'tibet_central', 'utsang', false, false, false, 3],
  ['Chamdo', 97.17, 31.14, 'tibet_central', 'utsang', false, false, false, 4],
  ['Nagqu', 92.05, 31.48, 'tibet_central', 'utsang', false, false, false, 2],
  ['Yarlung', 91.77, 29.23, 'tibet_central', 'utsang', false, true, false, 4],
  ['Tsetang', 91.76, 29.25, 'tibet_central', 'utsang', false, false, false, 3],
  ['Derge', 98.58, 31.8, 'tibet_central', 'utsang', false, false, false, 3],
  ['Litang', 100.27, 30.0, 'tibet_central', 'utsang', false, false, false, 2],
  ['Jyekundo', 97.0, 33.0, 'tibet_central', 'utsang', false, false, false, 2],

  // --- v1.2 GUGE & WESTERN TIBET ---
  ['Tsaparang', 79.67, 31.47, 'tibet_west', 'guge', true, true, false, 5],
  ['Tholing', 79.8, 31.48, 'tibet_west', 'guge', false, true, false, 5],
  ['Purang', 81.18, 30.3, 'tibet_west', 'guge', false, true, false, 4],
  ['Kailash', 81.31, 31.07, 'tibet_west', 'guge', false, true, false, 4],
  ['Gartok', 80.36, 31.75, 'tibet_west', 'guge', false, false, false, 3],
  ['Rutog', 79.73, 33.39, 'tibet_west', 'guge', false, false, false, 2],
  ['Saga', 85.23, 29.33, 'tibet_west', 'guge', false, false, false, 2],
  ['Kyirong', 85.3, 28.4, 'tibet_west', 'guge', false, false, false, 3],
  ['Tingri', 87.12, 28.66, 'tibet_west', 'utsang', false, false, false, 2],
  ['Gerze', 84.06, 32.15, 'tibet_west', 'guge', false, false, false, 2],

  // --- v1.3 KHORASAN & NISHAPUR ---
  ['Nishapur', 58.79, 36.21, 'khorasan_nishapur', 'seljuk', false, true, false, 7],
  ['Merv', 62.19, 37.66, 'khorasan_nishapur', 'seljuk', false, true, false, 7],
  ['Tus', 59.52, 36.48, 'khorasan_nishapur', 'seljuk', false, true, false, 5],
  ['Sarakhs', 61.15, 36.54, 'khorasan_nishapur', 'seljuk', false, false, false, 4],
  ['Sabzevar', 57.68, 36.21, 'khorasan_nishapur', 'seljuk', false, false, false, 4],
  ['Gorgan', 54.44, 36.84, 'khorasan_nishapur', 'seljuk', false, false, true, 5],
  ['Damghan', 54.35, 36.17, 'khorasan_nishapur', 'seljuk', false, false, false, 4],
  ['Semnan', 53.39, 35.58, 'khorasan_nishapur', 'seljuk', false, false, false, 3],
  ['Bistam', 55.0, 36.48, 'khorasan_nishapur', 'seljuk', false, true, false, 3],
  ['Tabas', 56.92, 33.6, 'khorasan_nishapur', 'alamut', false, false, false, 3],
  ['Tun', 58.17, 34.02, 'khorasan_nishapur', 'alamut', false, false, false, 2],
  ['Qain', 59.18, 33.73, 'khorasan_nishapur', 'alamut', false, false, false, 3],
  ['Birjand', 59.22, 32.87, 'khorasan_nishapur', 'seljuk', false, false, false, 3],
  ['Abiward', 59.62, 37.55, 'khorasan_nishapur', 'seljuk', false, false, false, 3],
  ['Nisa', 58.19, 37.97, 'khorasan_nishapur', 'seljuk', false, false, false, 4],

  // --- v1.3 TRANSOXIANA & SOGDIANA ---
  ['Samarkand', 66.96, 39.65, 'transoxiana_sogdiana', 'karakhanid', true, true, false, 7],
  ['Bukhara', 64.42, 39.77, 'transoxiana_sogdiana', 'karakhanid', false, true, false, 7],
  ['Tashkent', 69.24, 41.3, 'transoxiana_sogdiana', 'karakhanid', false, false, false, 5],
  ['Fergana', 71.78, 40.38, 'transoxiana_sogdiana', 'karakhanid', false, false, false, 4],
  ['Khujand', 69.62, 40.28, 'transoxiana_sogdiana', 'karakhanid', false, false, false, 5],
  ['Termez', 67.28, 37.22, 'transoxiana_sogdiana', 'seljuk', false, false, false, 4],
  ['Kish', 66.83, 39.06, 'transoxiana_sogdiana', 'karakhanid', false, false, false, 4],
  ['Nasaf', 65.79, 38.86, 'transoxiana_sogdiana', 'karakhanid', false, false, false, 4],
  ['Osh', 72.8, 40.53, 'transoxiana_sogdiana', 'karakhanid', false, false, false, 3],
  ['Andijan', 72.34, 40.78, 'transoxiana_sogdiana', 'karakhanid', false, false, false, 4],
  ['Otrar', 68.3, 42.85, 'transoxiana_sogdiana', 'karakhanid', false, false, false, 4],
  ['Chach', 69.05, 41.05, 'transoxiana_sogdiana', 'karakhanid', false, false, false, 3],
  ['Ushrusana', 68.5, 39.9, 'transoxiana_sogdiana', 'karakhanid', false, false, false, 3],
  ['Chaganiyan', 67.9, 38.25, 'transoxiana_sogdiana', 'seljuk', false, false, false, 3],

  // --- v1.3 KHWARAZM & OXUS DELTA ---
  ['Gurganj', 59.16, 42.33, 'khwarazm_oxus', 'khwarazm', true, true, false, 6],
  ['Kath', 60.75, 41.68, 'khwarazm_oxus', 'khwarazm', false, false, false, 5],
  ['Khiva', 60.36, 41.38, 'khwarazm_oxus', 'khwarazm', false, false, false, 4],
  ['Amul', 63.57, 39.1, 'khwarazm_oxus', 'khwarazm', false, false, false, 4],
  ['Hazarasp', 61.07, 41.32, 'khwarazm_oxus', 'khwarazm', false, false, false, 3],
  ['Zamakhshar', 59.72, 42.02, 'khwarazm_oxus', 'khwarazm', false, false, false, 3],
  ['Darghan', 62.18, 40.48, 'khwarazm_oxus', 'khwarazm', false, false, false, 3],
  ['Jand', 62.65, 43.1, 'khwarazm_oxus', 'khwarazm', false, false, false, 3],
  ['Dihistan', 54.65, 38.25, 'khwarazm_oxus', 'seljuk', false, false, false, 3],

  // --- v1.3 FARS, ISFAHAN & JIBAL ---
  ['Isfahan', 51.67, 32.65, 'fars_isfahan', 'seljuk', true, true, false, 8],
  ['Shiraz', 52.53, 29.59, 'fars_isfahan', 'fars', true, true, false, 7],
  ['Rayy', 51.43, 35.6, 'fars_isfahan', 'seljuk', false, true, false, 6],
  ['Hamadan', 48.51, 34.8, 'fars_isfahan', 'seljuk', false, false, false, 5],
  ['Qom', 50.88, 34.64, 'fars_isfahan', 'seljuk', false, true, false, 4],
  ['Kashan', 51.44, 33.99, 'fars_isfahan', 'seljuk', false, false, false, 4],
  ['Yazd', 54.36, 31.9, 'fars_isfahan', 'fars', false, false, false, 5],
  ['Istakhr', 52.91, 29.98, 'fars_isfahan', 'fars', false, true, false, 4],
  ['Siraf', 52.34, 27.67, 'fars_isfahan', 'fars', false, false, true, 5],
  ['Bushehr', 50.84, 28.97, 'fars_isfahan', 'fars', false, false, true, 4],
  ['Ahvaz', 48.68, 31.32, 'fars_isfahan', 'seljuk', false, false, false, 5],
  ['Shushtar', 48.86, 32.05, 'fars_isfahan', 'seljuk', false, false, false, 4],
  ['Darab', 54.55, 28.75, 'fars_isfahan', 'fars', false, false, false, 3],
  ['Fasa', 53.65, 28.94, 'fars_isfahan', 'fars', false, false, false, 3],

  // --- v1.3 KERMAN & HORMUZ ---
  ['Kerman', 57.08, 30.28, 'kerman_hormuz', 'kerman', true, false, false, 6],
  ['Hormuz', 56.45, 27.06, 'kerman_hormuz', 'hormuz', true, false, true, 6],
  ['Sirjan', 55.68, 29.45, 'kerman_hormuz', 'kerman', false, false, false, 4],
  ['Bam', 58.36, 29.11, 'kerman_hormuz', 'kerman', false, false, false, 4],
  ['Jiroft', 57.74, 28.68, 'kerman_hormuz', 'kerman', false, false, false, 5],
  ['Qishm', 55.88, 26.86, 'kerman_hormuz', 'hormuz', false, false, true, 4],
  ['Minab', 57.08, 27.15, 'kerman_hormuz', 'hormuz', false, false, true, 3],
  ['Jask', 57.77, 25.64, 'kerman_hormuz', 'hormuz', false, false, true, 3],
  ['Tiz', 60.62, 25.35, 'kerman_hormuz', 'hormuz', false, false, true, 4],
  ['Lar', 54.34, 27.68, 'kerman_hormuz', 'hormuz', false, false, false, 3],
  ['Bardsir', 56.57, 29.93, 'kerman_hormuz', 'kerman', false, false, false, 3],
  ['Khabis', 57.72, 30.42, 'kerman_hormuz', 'kerman', false, false, false, 2],

  // --- v1.3 AZERBAIJAN, DAYLAM & ALAMUT ---
  ['Tabriz', 46.29, 38.08, 'azerbaijan_tabriz', 'azerbaijan', true, true, false, 6],
  ['Alamut', 50.59, 36.44, 'azerbaijan_tabriz', 'alamut', true, true, false, 5],
  ['Maragha', 46.24, 37.39, 'azerbaijan_tabriz', 'azerbaijan', false, false, false, 5],
  ['Ardabil', 48.3, 38.25, 'azerbaijan_tabriz', 'azerbaijan', false, true, false, 5],
  ['Qazvin', 50.0, 36.27, 'azerbaijan_tabriz', 'seljuk', false, false, false, 5],
  ['Zanjan', 48.48, 36.67, 'azerbaijan_tabriz', 'azerbaijan', false, false, false, 4],
  ['Rasht', 49.59, 37.28, 'azerbaijan_tabriz', 'alamut', false, false, true, 4],
  ['Amol', 52.35, 36.47, 'azerbaijan_tabriz', 'alamut', false, false, true, 4],
  ['Urmia', 45.07, 37.55, 'azerbaijan_tabriz', 'azerbaijan', false, false, false, 4],
  ['Nakhchivan', 45.41, 39.21, 'azerbaijan_tabriz', 'azerbaijan', false, false, false, 4],
  ['Ganja', 46.36, 40.68, 'azerbaijan_tabriz', 'azerbaijan', false, false, false, 5],
  ['Kermanshah', 47.07, 34.31, 'azerbaijan_tabriz', 'seljuk', false, false, false, 4],

  // --- v1.4 NORTH CHINA & YELLOW RIVER (Song heartland + Liao southern border) ---
  ['Kaifeng', 114.35, 34.8, 'north_china_yellow', 'song', true, true, false, 9],
  ['Luoyang', 112.45, 34.62, 'north_china_yellow', 'song', false, true, false, 8],
  ['Changan', 108.94, 34.27, 'north_china_yellow', 'song', false, true, false, 7],
  ['Daming', 115.15, 36.28, 'north_china_yellow', 'song', false, false, false, 6],
  ['Taiyuan', 112.55, 37.87, 'north_china_yellow', 'song', false, false, false, 6],
  ['Jinan', 117.0, 36.65, 'north_china_yellow', 'song', false, false, false, 6],
  ['Qingzhou', 118.48, 36.68, 'north_china_yellow', 'song', false, false, false, 5],
  ['Dengzhou', 120.75, 37.81, 'north_china_yellow', 'song', false, false, true, 5],
  ['Zhending', 114.57, 38.14, 'north_china_yellow', 'song', false, false, false, 5],
  ['Cangzhou', 116.84, 38.3, 'north_china_yellow', 'song', false, false, true, 4],
  ['Yanzhou', 116.83, 35.55, 'north_china_yellow', 'song', false, true, false, 5],
  ['Xuzhou', 117.28, 34.2, 'north_china_yellow', 'song', false, false, false, 5],
  ['Shangqiu', 115.65, 34.41, 'north_china_yellow', 'song', false, false, false, 5],
  ['Zhengzhou', 113.63, 34.75, 'north_china_yellow', 'song', false, false, false, 4],
  ['Hejian', 116.1, 38.44, 'north_china_yellow', 'song', false, false, false, 4],
  ['Yizhou', 118.35, 35.1, 'north_china_yellow', 'song', false, false, false, 4],

  // --- v1.4 YANGTZE & JIANGNAN ---
  ['Hangzhou', 120.15, 30.27, 'yangtze_jiangnan', 'song', false, true, true, 8],
  ['Suzhou', 120.58, 31.3, 'yangtze_jiangnan', 'song', false, false, true, 7],
  ['Jiankang', 118.8, 32.06, 'yangtze_jiangnan', 'song', false, true, false, 8],
  ['Yangzhou', 119.41, 32.39, 'yangtze_jiangnan', 'song', false, false, true, 7],
  ['Ezhou', 114.3, 30.55, 'yangtze_jiangnan', 'song', false, false, false, 6],
  ['Changsha', 112.94, 28.23, 'yangtze_jiangnan', 'song', false, true, false, 6],
  ['Nanchang', 115.86, 28.68, 'yangtze_jiangnan', 'song', false, false, false, 6],
  ['Mingzhou', 121.55, 29.87, 'yangtze_jiangnan', 'song', false, false, true, 7],
  ['Wenzhou', 120.69, 28.0, 'yangtze_jiangnan', 'song', false, false, true, 5],
  ['Huaiyin', 119.01, 33.61, 'yangtze_jiangnan', 'song', false, false, false, 5],
  ['Hefei', 117.28, 31.86, 'yangtze_jiangnan', 'song', false, false, false, 5],
  ['Runzhou', 119.45, 32.2, 'yangtze_jiangnan', 'song', false, false, false, 5],
  ['Xiangyang', 112.12, 32.01, 'yangtze_jiangnan', 'song', false, false, false, 6],
  ['Jiangling', 112.23, 30.33, 'yangtze_jiangnan', 'song', false, false, false, 5],
  ['Yuezhou', 113.13, 29.36, 'yangtze_jiangnan', 'song', false, false, false, 5],
  ['Jiujiang', 116.0, 29.7, 'yangtze_jiangnan', 'song', false, false, false, 5],

  // --- v1.4 SICHUAN BASIN ---
  ['Chengdu', 104.07, 30.67, 'sichuan_basin', 'song', false, true, false, 8],
  ['Chongqing', 106.55, 29.56, 'sichuan_basin', 'song', false, false, false, 6],
  ['Hanzhong', 107.02, 33.07, 'sichuan_basin', 'song', false, false, false, 5],
  ['Mianzhou', 104.68, 31.47, 'sichuan_basin', 'song', false, false, false, 4],
  ['Luzhou', 105.44, 28.87, 'sichuan_basin', 'song', false, false, false, 5],
  ['Xuzhou Shu', 104.64, 28.75, 'sichuan_basin', 'song', false, false, false, 4],
  ['Jiazhou', 103.76, 29.55, 'sichuan_basin', 'song', false, true, false, 4],
  ['Langzhou', 105.97, 31.56, 'sichuan_basin', 'song', false, false, false, 4],
  ['Kuizhou', 109.47, 31.02, 'sichuan_basin', 'song', false, false, false, 4],
  ['Dazhou', 107.47, 31.21, 'sichuan_basin', 'song', false, false, false, 3],

  // --- v1.4 SOUTH CHINA: LINGNAN & FUJIAN ---
  ['Guangzhou', 113.26, 23.13, 'south_china_lingnan', 'song', false, false, true, 8],
  ['Quanzhou', 118.68, 24.87, 'south_china_lingnan', 'song', false, true, true, 8],
  ['Fuzhou', 119.3, 26.07, 'south_china_lingnan', 'song', false, false, true, 7],
  ['Guilin', 110.29, 25.27, 'south_china_lingnan', 'song', false, true, false, 5],
  ['Nanning', 108.37, 22.82, 'south_china_lingnan', 'song', false, false, false, 5],
  ['Chaozhou', 116.62, 23.66, 'south_china_lingnan', 'song', false, false, true, 5],
  ['Jianzhou Min', 118.32, 27.04, 'south_china_lingnan', 'song', false, false, false, 5],
  ['Wuzhou', 111.28, 23.48, 'south_china_lingnan', 'song', false, false, false, 4],
  ['Shaozhou', 113.6, 24.81, 'south_china_lingnan', 'song', false, true, false, 4],
  ['Qinzhou', 108.65, 21.98, 'south_china_lingnan', 'song', false, false, true, 4],
  ['Leizhou', 110.1, 20.91, 'south_china_lingnan', 'song', false, false, true, 3],

  // --- v1.4 YUNNAN & DALI KINGDOM ---
  ['Dali', 100.16, 25.69, 'yunnan_dali', 'dali', true, true, false, 7],
  ['Shancheng', 102.71, 25.04, 'yunnan_dali', 'dali', false, true, false, 6],
  ['Lijiang', 100.23, 26.86, 'yunnan_dali', 'dali', false, false, false, 4],
  ['Tengchong', 98.49, 25.02, 'yunnan_dali', 'dali', false, false, false, 4],
  ['Chuxiong', 101.53, 25.04, 'yunnan_dali', 'dali', false, false, false, 3],
  ['Yongchang', 99.16, 25.11, 'yunnan_dali', 'dali', false, false, false, 4],
  ['Jinghong', 100.8, 22.01, 'yunnan_dali', 'dali', false, false, false, 3],
  ['Qujing', 103.8, 25.49, 'yunnan_dali', 'dali', false, false, false, 3],
  ['Mengzi', 103.38, 23.36, 'yunnan_dali', 'dali', false, false, false, 3],

  // --- v1.4 WESTERN XIA & HEXI CORRIDOR ---
  ['Xingqing', 106.27, 38.47, 'western_xia_gansu', 'xia', true, true, false, 7],
  ['Liangzhou', 102.64, 37.93, 'western_xia_gansu', 'xia', false, true, false, 5],
  ['Ganzhou', 100.45, 38.93, 'western_xia_gansu', 'xia', false, false, false, 5],
  ['Jiuquan', 98.49, 39.73, 'western_xia_gansu', 'xia', false, false, false, 4],
  ['Dunhuang', 94.66, 40.14, 'western_xia_gansu', 'xia', false, true, false, 6],
  ['Xining', 101.78, 36.62, 'western_xia_gansu', 'xia', false, true, false, 5],
  ['Lanzhou', 103.83, 36.06, 'western_xia_gansu', 'song', false, false, false, 5],
  ['Lingzhou', 106.34, 38.1, 'western_xia_gansu', 'xia', false, false, false, 4],
  ['Xiazhou', 108.9, 37.95, 'western_xia_gansu', 'xia', false, false, false, 4],
  ['Shazhou', 94.9, 40.4, 'western_xia_gansu', 'xia', false, false, false, 3],

  // --- v1.4 LIAO DYNASTY & MANCHURIA ---
  ['Shangjing', 119.38, 43.96, 'liao_manchuria', 'liao', true, true, false, 7],
  ['Youzhou', 116.4, 39.9, 'liao_manchuria', 'liao', false, true, false, 7],
  ['Liaoyang', 122.85, 41.27, 'liao_manchuria', 'liao', false, false, false, 6],
  ['Zhongjing', 119.29, 41.58, 'liao_manchuria', 'liao', false, false, false, 5],
  ['Datong', 113.3, 40.08, 'liao_manchuria', 'liao', false, true, false, 5],
  ['Shenzhou', 122.85, 41.8, 'liao_manchuria', 'liao', false, false, false, 5],
  ['Jinzhou Liao', 121.13, 41.1, 'liao_manchuria', 'liao', false, false, true, 4],
  ['Pingzhou', 118.88, 39.75, 'liao_manchuria', 'liao', false, false, true, 4],
  ['Chifeng', 118.89, 42.26, 'liao_manchuria', 'liao', false, false, false, 4],
  ['Jining', 113.12, 41.03, 'liao_manchuria', 'liao', false, false, false, 3],

  // --- v1.4 INNER MONGOLIA & NORTHERN STEPPE ---
  ['Karabalgasun', 102.66, 45.4, 'inner_mongolia_steppe', 'kerait', true, true, false, 5],
  ['Buir Nur', 117.7, 45.8, 'inner_mongolia_steppe', 'tatar', true, false, false, 4],
  ['Olun Sume', 110.45, 41.9, 'inner_mongolia_steppe', 'ongud', true, false, false, 4],
  ['Khara-Khoto', 101.14, 41.77, 'inner_mongolia_steppe', 'xia', false, false, false, 4],
  ['Hohhot', 111.75, 40.84, 'inner_mongolia_steppe', 'ongud', false, false, false, 4],
  ['Baotou', 109.84, 40.66, 'inner_mongolia_steppe', 'ongud', false, false, false, 3],
  ['Xilin Gol', 116.05, 43.93, 'inner_mongolia_steppe', 'tatar', false, false, false, 3],
  ['Ordos', 109.78, 39.6, 'inner_mongolia_steppe', 'xia', false, false, false, 3],
  ['Erenhot', 111.98, 43.65, 'inner_mongolia_steppe', 'kerait', false, false, false, 3],

  // --- v1.5 KIEVAN RUS' (capital Kiev + Novgorod & Vladimir-Suzdal key cities) ---
  ['Kiev', 30.52, 50.45, 'kievan_rus', 'rus', true, true, false, 8],
  ['Novgorod', 31.27, 58.52, 'kievan_rus', 'rus', false, true, false, 7],
  ['Vladimir', 40.41, 56.13, 'kievan_rus', 'rus', false, true, false, 6],
  ['Suzdal', 40.45, 56.42, 'kievan_rus', 'rus', false, false, false, 5],
  ['Chernigov', 31.29, 51.49, 'kievan_rus', 'rus', false, false, false, 6],
  ['Pereyaslavl', 31.45, 50.07, 'kievan_rus', 'rus', false, false, false, 5],
  ['Smolensk', 32.04, 54.78, 'kievan_rus', 'rus', false, false, false, 6],
  ['Polotsk', 28.76, 55.49, 'kievan_rus', 'rus', false, true, false, 5],
  ['Halych', 24.73, 49.12, 'kievan_rus', 'rus', false, false, false, 5],
  ['Ryazan', 39.74, 54.62, 'kievan_rus', 'rus', false, false, false, 5],
  ['Pskov', 28.33, 57.82, 'kievan_rus', 'rus', false, false, false, 5],
  ['Rostov Veliky', 39.42, 57.19, 'kievan_rus', 'rus', false, true, false, 5],
  ['Murom', 42.04, 55.57, 'kievan_rus', 'rus', false, false, false, 4],

  // --- v1.5 VOLGA BULGARIA & KAMA ---
  ['Bolgar', 49.06, 54.98, 'volga_bulgaria', 'volga_bulgar', true, true, false, 7],
  ['Bilyar', 50.39, 54.99, 'volga_bulgaria', 'volga_bulgar', false, true, false, 6],
  ['Suvar', 49.68, 54.66, 'volga_bulgaria', 'volga_bulgar', false, false, false, 5],
  ['Kazan', 49.12, 55.79, 'volga_bulgaria', 'volga_bulgar', false, false, false, 5],
  ['Jukatau', 50.65, 55.34, 'volga_bulgaria', 'volga_bulgar', false, false, false, 4],
  ['Oshel', 48.72, 54.82, 'volga_bulgaria', 'volga_bulgar', false, false, false, 4],
  ['Elabuga', 52.05, 55.76, 'volga_bulgaria', 'volga_bulgar', false, false, false, 4],
  ['Ukek', 45.97, 51.45, 'volga_bulgaria', 'volga_bulgar', false, false, false, 4],
  ['Samara Bend', 50.15, 53.2, 'volga_bulgaria', 'volga_bulgar', false, false, false, 3],

  // --- v1.5 CUMAN-KIPCHAK CONFEDERATION (Desht-i Kipchak) ---
  ['Sharukan', 36.68, 49.84, 'cuman_kipchak_steppe', 'cuman', true, false, false, 6],
  ['Sarkel', 42.12, 47.7, 'cuman_kipchak_steppe', 'cuman', false, false, false, 5],
  ['Saqsin', 48.03, 46.35, 'cuman_kipchak_steppe', 'cuman', false, true, false, 6],
  ['Tmutarakan', 36.71, 45.22, 'cuman_kipchak_steppe', 'cuman', false, false, true, 5],
  ['Cherson', 33.49, 44.61, 'cuman_kipchak_steppe', 'cuman', false, true, true, 5],
  ['Sugdaea', 34.97, 44.84, 'cuman_kipchak_steppe', 'cuman', false, false, true, 4],
  ['Saraishyq', 51.88, 47.52, 'cuman_kipchak_steppe', 'cuman', false, false, false, 5],
  ['Jankent', 61.93, 45.62, 'cuman_kipchak_steppe', 'cuman', false, false, false, 4],
  ['Sugrov', 37.8, 49.1, 'cuman_kipchak_steppe', 'cuman', false, false, false, 4],
  ['Balikh Steppe', 68.4, 51.2, 'cuman_kipchak_steppe', 'cuman', false, false, false, 3],
  ['Mangyshlak', 51.15, 43.65, 'cuman_kipchak_steppe', 'cuman', false, false, true, 3],
  ['Qayaliq', 78.2, 45.5, 'cuman_kipchak_steppe', 'cuman', false, false, false, 4],
  ['Sozaq', 68.45, 44.14, 'cuman_kipchak_steppe', 'cuman', false, false, false, 4],

  // --- v1.5 NORTHERN MONGOL STEPPE (Khamag Mongol, Keraites & Naimans) ---
  ['Deluun Boldog', 111.05, 49.02, 'mongol_northern_steppe', 'khamag', true, true, false, 6],
  ['Burkhan Khaldun', 109.02, 48.78, 'mongol_northern_steppe', 'khamag', false, true, false, 5],
  ['Kherlen Bars', 114.2, 48.05, 'mongol_northern_steppe', 'khamag', false, false, false, 4],
  ['Chikoy', 108.5, 50.8, 'mongol_northern_steppe', 'khamag', false, false, false, 3],
  ['Onon Ford', 115.2, 50.9, 'mongol_northern_steppe', 'khamag', false, false, false, 3],
  ['Barguzin Fort', 109.6, 53.6, 'mongol_northern_steppe', 'khamag', false, false, false, 3],
  ['Baliklig', 91.65, 47.98, 'mongol_northern_steppe', 'naiman', true, true, false, 6],
  ['Zaisan', 84.87, 47.46, 'mongol_northern_steppe', 'naiman', false, false, false, 4],
  ['Almaliq', 80.55, 44.2, 'mongol_northern_steppe', 'naiman', false, false, false, 5],
  ['Uliastai North', 96.84, 47.74, 'mongol_northern_steppe', 'naiman', false, false, false, 4],
  ['Selenga Ford', 106.5, 50.3, 'mongol_northern_steppe', 'kerait', false, false, false, 4],
  ['Sarysu', 98.5, 49.8, 'mongol_northern_steppe', 'kerait', false, false, false, 4],
  ['Barskoon', 77.6, 42.16, 'mongol_northern_steppe', 'karakhanid', false, false, false, 4],
  ['Nerchinsk', 116.62, 51.97, 'mongol_northern_steppe', 'khamag', false, false, false, 3],

  // --- v1.5 URALS & WEST SIBERIA ---
  ['Perm', 56.25, 58.01, 'ural_siberia_edge', 'volga_bulgar', false, false, false, 5],
  ['Cherdyn', 56.48, 60.0, 'ural_siberia_edge', 'volga_bulgar', false, false, false, 4],
  ['Bashkurt', 55.97, 54.73, 'ural_siberia_edge', 'volga_bulgar', false, false, false, 4],
  ['Chingi-Tura', 65.53, 57.15, 'ural_siberia_edge', 'cuman', false, false, false, 5],
  ['Isker', 68.25, 58.2, 'ural_siberia_edge', 'naiman', false, false, false, 4],
  ['Yugra', 74.5, 58.4, 'ural_siberia_edge', 'naiman', false, false, false, 3],
  ['Qyzyl Jar', 69.15, 54.88, 'ural_siberia_edge', 'cuman', false, false, false, 3],
  ['Yaik', 51.37, 51.23, 'ural_siberia_edge', 'cuman', false, false, false, 4],

  // --- v1.6 ANATOLIA, BYZANTIUM, RUM & DANISHMENDIDS ---
  // Thrace is now merged into the European mainland (landId = 0) across the Bosphorus from Asia!
  ['Constantinople', 28.68, 41.04, 'anatolia_rum', 'byzantium', true, true, true, 9],
  ['Adrianople', 26.55, 41.67, 'anatolia_rum', 'byzantium', false, false, false, 6],
  ['Gallipoli', 26.58, 40.55, 'anatolia_rum', 'byzantium', false, false, true, 4],
  ['Rodosto', 27.51, 41.0, 'anatolia_rum', 'byzantium', false, false, true, 4],
  ['Nicomedia', 29.92, 40.77, 'anatolia_rum', 'byzantium', false, false, true, 5],
  ['Nicaea', 29.72, 40.43, 'anatolia_rum', 'byzantium', false, true, false, 6],
  ['Smyrna', 27.14, 38.42, 'anatolia_rum', 'byzantium', false, false, true, 6],
  ['Ephesus', 27.34, 37.94, 'anatolia_rum', 'byzantium', false, true, true, 5],
  ['Attaleia', 30.71, 36.89, 'anatolia_rum', 'byzantium', false, false, true, 5],
  ['Trebizond', 39.72, 41.0, 'anatolia_rum', 'byzantium', false, false, true, 6],
  ['Sinope', 35.15, 42.02, 'anatolia_rum', 'byzantium', false, false, true, 4],
  ['Iconium', 32.48, 37.87, 'anatolia_rum', 'rum', true, true, false, 7],
  ['Ancyra', 32.86, 39.93, 'anatolia_rum', 'rum', false, false, false, 5],
  ['Caesarea', 35.48, 38.73, 'anatolia_rum', 'rum', false, false, false, 5],
  ['Dorylaeum', 30.52, 39.78, 'anatolia_rum', 'rum', false, false, false, 4],
  ['Philomelion', 31.42, 38.36, 'anatolia_rum', 'rum', false, false, false, 3],
  ['Sebasteia', 37.02, 39.75, 'anatolia_rum', 'danishmend', true, false, false, 6],
  ['Amasya', 35.83, 40.65, 'anatolia_rum', 'danishmend', false, false, false, 5],
  ['Tokat', 36.55, 40.31, 'anatolia_rum', 'danishmend', false, false, false, 4],
  ['Melitene', 38.31, 38.35, 'anatolia_rum', 'danishmend', false, false, false, 5],
  ['Sis', 35.81, 37.44, 'anatolia_rum', 'armenia', true, false, false, 5],
  ['Tarsus', 34.89, 36.92, 'anatolia_rum', 'armenia', false, false, true, 5],

  // --- v1.6 LEVANT, CRUSADER STATES, CYPRUS & SYRIA ---
  ['Nicosia', 33.38, 35.18, 'levant_syria', 'byzantium', false, false, false, 5, 2],
  ['Limassol', 33.04, 34.68, 'levant_syria', 'byzantium', false, false, true, 4, 2],
  ['Famagusta', 33.94, 35.12, 'levant_syria', 'byzantium', false, false, true, 4, 2],
  ['Jerusalem', 35.22, 31.78, 'levant_syria', 'jerusalem', true, true, false, 8],
  ['Jaffa', 34.75, 32.05, 'levant_syria', 'jerusalem', false, false, true, 5],
  ['Acre', 35.07, 32.92, 'levant_syria', 'jerusalem', false, false, true, 6],
  ['Bethlehem', 35.2, 31.7, 'levant_syria', 'jerusalem', false, true, false, 4],
  ['Hebron', 35.1, 31.53, 'levant_syria', 'jerusalem', false, true, false, 4],
  ['Antioch', 36.16, 36.2, 'levant_syria', 'jerusalem', false, true, true, 7],
  ['Edessa', 38.79, 37.16, 'levant_syria', 'edessa', true, true, false, 6],
  ['Turbessel', 37.39, 36.88, 'levant_syria', 'edessa', false, false, false, 4],
  ['Samosata', 38.48, 37.58, 'levant_syria', 'edessa', false, false, false, 4],
  ['Aleppo', 37.16, 36.2, 'levant_syria', 'seljuk', false, false, false, 7],
  ['Damascus', 36.29, 33.51, 'levant_syria', 'seljuk', false, true, false, 8],
  ['Homs', 36.71, 34.73, 'levant_syria', 'seljuk', false, false, false, 5],
  ['Tripoli Levant', 35.85, 34.44, 'levant_syria', 'fatimid', false, false, true, 5],
  ['Tyre', 35.2, 33.27, 'levant_syria', 'fatimid', false, false, true, 5],
  ['Ascalon', 34.55, 31.66, 'levant_syria', 'fatimid', false, false, true, 5],

  // --- v1.6 MESOPOTAMIA & IRAQ ---
  ['Baghdad', 44.36, 33.31, 'mesopotamia_iraq', 'abbasid', true, true, false, 9],
  ['Basra', 47.82, 30.51, 'mesopotamia_iraq', 'abbasid', false, false, true, 7],
  ['Kufa', 44.4, 32.03, 'mesopotamia_iraq', 'abbasid', false, true, false, 5],
  ['Wasit', 46.29, 32.19, 'mesopotamia_iraq', 'abbasid', false, false, false, 5],
  ['Samarra', 43.88, 34.2, 'mesopotamia_iraq', 'abbasid', false, true, false, 5],
  ['Tikrit', 43.68, 34.61, 'mesopotamia_iraq', 'abbasid', false, false, false, 4],
  ['Mosul', 43.13, 36.34, 'mesopotamia_iraq', 'seljuk', false, false, false, 7],
  ['Diyarbakir', 40.23, 37.91, 'mesopotamia_iraq', 'seljuk', false, false, false, 5],
  ['Harran', 39.03, 36.86, 'mesopotamia_iraq', 'edessa', false, false, false, 4],
  ['Raqqa', 39.02, 35.95, 'mesopotamia_iraq', 'seljuk', false, false, false, 5],
  ['Najaf', 44.33, 32.0, 'mesopotamia_iraq', 'abbasid', false, true, false, 5],
  ['Karbala', 44.02, 32.62, 'mesopotamia_iraq', 'abbasid', false, true, false, 5],
  ['Hilla', 44.43, 32.47, 'mesopotamia_iraq', 'abbasid', false, false, false, 4],

  // --- v1.6 ARABIA, HEJAZ, OMAN & YEMEN ---
  ['Mecca', 39.82, 21.42, 'arabia_hejaz', 'fatimid', false, true, false, 8],
  ['Medina', 39.61, 24.47, 'arabia_hejaz', 'fatimid', false, true, false, 7],
  ['Jeddah', 39.17, 21.54, 'arabia_hejaz', 'fatimid', false, false, true, 5],
  ['Yanbu', 38.06, 24.09, 'arabia_hejaz', 'fatimid', false, false, true, 4],
  ['Taif', 40.41, 21.27, 'arabia_hejaz', 'fatimid', false, false, false, 4],
  ['Tabuk', 36.58, 28.38, 'arabia_hejaz', 'fatimid', false, false, false, 3],
  ['Aden', 45.03, 12.78, 'arabia_hejaz', 'fatimid', false, false, true, 6],
  ['Sanaa', 44.21, 15.35, 'arabia_hejaz', 'abbasid', false, false, false, 5],
  ['Zabid', 43.32, 14.2, 'arabia_hejaz', 'abbasid', false, false, false, 4],
  ['Muscat', 58.59, 23.59, 'arabia_hejaz', 'abbasid', false, false, true, 5],
  ['Sohar', 56.75, 24.36, 'arabia_hejaz', 'abbasid', false, false, true, 5],
  ['Awal', 50.56, 26.22, 'arabia_hejaz', 'abbasid', false, false, true, 4],
  ['Qatif', 50.0, 26.56, 'arabia_hejaz', 'abbasid', false, false, true, 4],
  ['Hajr', 46.72, 24.64, 'arabia_hejaz', 'abbasid', false, false, false, 4],
  ['Shibam', 48.63, 15.93, 'arabia_hejaz', 'abbasid', false, false, false, 3],
  ['Dhofar', 54.09, 17.02, 'arabia_hejaz', 'abbasid', false, false, true, 4],

  // --- v1.6 EGYPT & NILE VALLEY ---
  ['Cairo', 31.23, 30.05, 'egypt_nile', 'fatimid', true, true, false, 9],
  ['Alexandria', 29.92, 31.2, 'egypt_nile', 'fatimid', false, true, true, 8],
  ['Damietta', 31.81, 31.42, 'egypt_nile', 'fatimid', false, false, true, 6],
  ['Rosetta', 30.42, 31.4, 'egypt_nile', 'fatimid', false, false, true, 5],
  ['Tinnis', 32.23, 31.2, 'egypt_nile', 'fatimid', false, false, true, 5],
  ['Qulzum', 32.55, 29.97, 'egypt_nile', 'fatimid', false, false, true, 5],
  ['Asyut', 31.18, 27.18, 'egypt_nile', 'fatimid', false, false, false, 5],
  ['Qus', 32.76, 25.91, 'egypt_nile', 'fatimid', false, false, false, 5],
  ['Aswan', 32.9, 24.09, 'egypt_nile', 'fatimid', false, false, false, 5],
  ['Quseir', 34.28, 26.1, 'egypt_nile', 'fatimid', false, false, true, 4],
  ['Aydhab', 36.48, 22.33, 'egypt_nile', 'fatimid', false, false, true, 4],
  ['Fustat', 31.23, 30.0, 'egypt_nile', 'fatimid', false, false, false, 6],
  ['Siwa', 25.52, 29.2, 'egypt_nile', 'fatimid', false, false, false, 3],
  ['Kharga', 30.55, 25.44, 'egypt_nile', 'fatimid', false, false, false, 3],
  ['Gaza', 34.47, 31.5, 'egypt_nile', 'fatimid', false, false, true, 5],

  // --- v1.6 CAUCASUS, GEORGIA & ARMENIA ---
  ['Kutaisi', 42.7, 42.27, 'caucasus_armenia', 'georgia', true, true, false, 6],
  ['Tbilisi', 44.8, 41.72, 'caucasus_armenia', 'georgia', false, true, false, 6],
  ['Ani', 43.57, 40.51, 'caucasus_armenia', 'armenia', false, true, false, 6],
  ['Kars', 43.1, 40.6, 'caucasus_armenia', 'armenia', false, false, false, 5],
  ['Dvin', 44.57, 40.0, 'caucasus_armenia', 'armenia', false, false, false, 4],
  ['Erzurum', 41.27, 39.9, 'caucasus_armenia', 'armenia', false, false, false, 5],
  ['Van', 43.38, 38.49, 'caucasus_armenia', 'armenia', false, false, false, 5],
  ['Shamkir', 46.02, 40.83, 'caucasus_armenia', 'seljuk', false, false, false, 5],
  ['Derbent', 48.29, 42.06, 'caucasus_armenia', 'seljuk', false, false, true, 5],
  ['Mtskheta', 44.72, 41.84, 'caucasus_armenia', 'georgia', false, true, false, 4],
  ['Batumi', 41.64, 41.64, 'caucasus_armenia', 'georgia', false, false, true, 4],
  // --- v1.7 FULL EUROPE, BRITISH ISLES, MED ISLANDS, MAGHREB & MOSCOW ---
  ...EUR_ANCHORS,
  // --- v1.8 KOREA, JAPAN, DAI VIET, KHMER, CHAMPA, MARITIME SE ASIA, PAPUA & AUSTRALIA ---
  ...V18_ANCHORS,
  // --- v1.9 SUB-SAHARAN AFRICA & MADAGASCAR ---
  ...AFRICA_ANCHORS,
  // --- v2.0 THE AMERICAS & NORTH ATLANTIC ---
  ...AMERICAS_ANCHORS,
  // --- v2.1 MISSING CORNERS ---
  ...V21_ANCHORS,
  // --- v2.2 MYTHIC REALMS & LOST CONTINENTS ---
  ...V22_ANCHORS,
  // --- v2.3 WESTEROS & IRON ISLANDS ---
  ...WESTEROS_ANCHORS,
  // --- v2.4 MIDDLE-EARTH ---
  ...MIDDLE_EARTH_ANCHORS,
  // --- v2.6 WARHAMMER OLD WORLD ---
  ...WARHAMMER_ANCHORS,
];

// Regional syllables/names to guarantee 6,213 distinct province names!
const EXTRA_NAMES = {
  ...EUR_EXTRA_NAMES,
  ...V18_EXTRA_NAMES,
  ...AFRICA_EXTRA_NAMES,
  ...AMERICAS_EXTRA_NAMES,
  ...V21_EXTRA_NAMES,
  ...V22_EXTRA_NAMES,
  ...WESTEROS_EXTRA_NAMES,
  ...MIDDLE_EARTH_EXTRA_NAMES,
  ...WARHAMMER_EXTRA_NAMES,
  anatolia_rum: ['Prusa', 'Cyzicus', 'Lampsacus', 'Pergamon', 'Phocaea', 'Magnesia', 'Sardis', 'Miletus', 'Halicarnassus', 'Tralles', 'Laodicea', 'Colossae', 'Myra', 'Side', 'Alanya', 'Anamur', 'Seleucia Cil', 'Adana', 'Anazarbus', 'Corycus', 'Lystra', 'Laranda', 'Tyana', 'Aksehir', 'Amorium', 'Kotyaion', 'Pessinus', 'Gordium', 'Aksaray', 'Nigde', 'Nevsehir', 'Malatya West', 'Kastamonu', 'Gangra', 'Amastris', 'Heraclea', 'Claudiopolis', 'Sangarius', 'Paphlagonia', 'Chaldia', 'Kerasous', 'Rize', 'Artvin', 'Zela', 'Comana', 'Neocaesarea', 'Koloneia', 'Divrigi', 'Kemah', 'Erzincan', 'Harput', 'Bayburt', 'Marash', 'Elbistan', 'Adiyaman'],
  levant_syria: ['Latakia', 'Jabala', 'Tartus', 'Tortosa', 'Marqab', 'Krak', 'Byblos', 'Beirut', 'Sidon', 'Haifa', 'Caesarea Pal', 'Arsuf', 'Nablus', 'Ramla', 'Lydda', 'Tiberias', 'Nazareth', 'Safed', 'Beisan', 'Jericho', 'Kerak', 'Montreal', 'Hama', 'Apamea', 'Maarrat', 'Shaizar', 'Palmyra', 'Salamiya', 'Baalbek', 'Banyas', 'Bosra', 'Daraa', 'Jarash', 'Amman', 'Salt Levant', 'Manbij', 'Azaz', 'Marra', 'Qinnasrin', 'Barbalissos', 'Masyaf', 'Harem', 'Artah', 'Zerdana', 'Birejik'],
  mesopotamia_iraq: ['Anbar', 'Hit', 'Haditha', 'Ana', 'Deir Zor', 'Qarqisiya', 'Sinjar', 'Tal Afar', 'Nisibis', 'Mardin', 'Midyat', 'Mayyafariqin', 'Amida', 'Cizre', 'Irbil', 'Kirkuk', 'Shahrizor', 'Hulwan', 'Khanaqin', 'Baquba', 'Diyala', 'Ctesiphon', 'Nahrawan', 'Kut', 'Amara', 'Qurna', 'Abadan', 'Uruk', 'Nasiriya', 'Samawa', 'Diwaniya', 'Fallujah', 'Baqiyya', 'Balad', 'Dujail', 'Al-Ukhaydir', 'Ayn Tamr', 'Ukhaidir', 'Shafatha', 'Tuz Khurmatu', 'Makhmur', 'Zakhov', 'Dohuk', 'Amadiya', 'Zakho', 'Badr', 'Mandali', 'Jalula', 'Qadisiyya', 'Suq Shuyukh'],
  arabia_hejaz: ['Aqaba', 'Ayla', 'Al-Wajh', 'Rabigh', 'Jizan', 'Hali', 'Qunfudhah', 'Najran', 'Sadah', 'Marib', 'Taiz', 'Mokha', 'Ibb', 'Dhamar', 'Mukalla', 'Shihr', 'Sayun', 'Tarim', 'Salalah', 'Mirbat', 'Masirah', 'Sur Oman', 'Nizwa', 'Ibri', 'Buraimi', 'Julfar', 'Dibba', 'Khor Fakkan', 'Hajar', 'Qalaat Bahrain', 'Hasa', 'Hofuf', 'Jubail', 'Kuwait Bay', 'Kazima', 'Hafar', 'Buraydah', 'Unayzah', 'Hail', 'Tayma', 'Al-Ula', 'Khaybar', 'Fadak', 'Dumat', 'Sakaka', 'Arar', 'Rafha', 'Layla', 'Bisha', 'Abha', 'Khamis', 'Ranya', 'Aflaj', 'Dawadmi', 'Shaqra'],
  egypt_nile: ['Sallum', 'Matruh', 'El-Alamein', 'Damanhur', 'Kafr Sheikh', 'Tanta', 'Mansura Egypt', 'Zagazig', 'Bilbeis', 'Pelusium', 'El-Arish', 'Rafah', 'Farama', 'Qantara', 'Heliopolis', 'Memphis', 'Giza', 'Faiyum', 'Beni Suef', 'Minya', 'Hermopolis', 'Akhmim', 'Sohag', 'Girga', 'Abydos', 'Dendera', 'Thebes', 'Esna', 'Edfu', 'Kom Ombo', 'Philae', 'Ibrim', 'Faras', 'Berenike', 'Safaga', 'Hurghada', 'Ras Gharib', 'Tor Sinai', 'St Catherine', 'Nakhl', 'Bahariya', 'Farafra', 'Dakhla', 'Baris', 'Selima', 'Wadi Allaqi', 'Wadi Natrun', 'Karanis', 'Oxyrhynchus', 'Antinoe', 'Armant', 'Al-Qasr', 'Shalateen', 'Halaib', 'Kolzoum North'],
  caucasus_armenia: ['Sokhumi', 'Poti', 'Zugdidi', 'Gori', 'Akhaltsikhe', 'Akhalkalaki', 'Telavi', 'Sighnaghi', 'Rustavi', 'Bolnisi', 'Dmanisi', 'Lori', 'Alaverdi', 'Gyumri', 'Vagharshapat', 'Yerevan', 'Sevan', 'Goris', 'Kaghizman', 'Kars East', 'Ardahan', 'Artanudji', 'Olti', 'Igdir', 'Bayazid', 'Manzikert', 'Bitlis', 'Mush', 'Ahlat', 'Ercis', 'Shamkhor', 'Kabala', 'Sheki', 'Shusha', 'Quba', 'Makhachkala', 'Tarki', 'Kubachi', 'Khunzakh', 'Darial'],
  cuman_kipchak_steppe: ['Balin', 'Oleshky', 'Sambatas', 'Korsun', 'Caffa', 'Kerch', 'Panticapaeum', 'Tamatarha', 'Azak', 'Tana', 'Voronezh Steppe', 'Buzuluk', 'Aksay', 'Kuma', 'Terek', 'Sunzha', 'Derbent North', 'Itil Delta', 'Krasny Yar', 'Cherny Yar', 'Enotaev', 'Kamyshin', 'Volga Bend', 'Khoper', 'Medveditsa', 'Donets', 'Kalmius', 'Mius', 'Samar Steppe', 'Orel Steppe', 'Vorskla', 'Sula', 'Ingul', 'Bug Steppe', 'Dniester Ford', 'Bender Steppe', 'Bozok', 'Ulytau', 'Betpak', 'Chu River', 'Talas', 'Ili Steppe', 'Emil', 'Alakol', 'Turgay', 'Irgiz', 'Emba', 'Sagiz', 'Uil', 'Hobda', 'Ilek', 'Orsk Steppe', 'Tobol South', 'Ishim', 'Nura', 'Korgalzhyn', 'Tengiz Steppe', 'Saryarka', 'Karkaraly', 'Bayanauyl', 'Zhayik', 'Muzbel', 'Aqtobe Steppe', 'Shalkar', 'Kyzylorda Steppe'],
  volga_bulgaria: ['Tetyushi', 'Kresh', 'Sviyazhsk', 'Arsk', 'Alatyr', 'Cheboksary', 'Mari', 'Kozmodemyansk', 'Vyatka', 'Khlynov', 'Glazov', 'Sarapul', 'Chistopol', 'Menzelinsk', 'Bugulma', 'Buzdyak', 'Birsk', 'Belebey', 'Sterlitamak', 'Kungur', 'Solikamsk', 'Berezovka', 'Osa Kama', 'Okhansk', 'Votkinsk', 'Sarapul Bend', 'Nizhnekamsk', 'Almetyevsk', 'Syzran', 'Khvalynsk', 'Volsk', 'Balakovo', 'Pokrovsk', 'Krasny Kut', 'Kuznetsk', 'Penza', 'Saransk', 'Temnikov', 'Narushat', 'Kadom', 'Kasimov', 'Murom East', 'Gorokhovets', 'Balakhna', 'Nizhny', 'Kostroma East', 'Makaryev', 'Vetluga', 'Yaransk', 'Semenov'],
  kievan_rus: ['Turov', 'Pinsk', 'Brest', 'Lutsk', 'Volodymyr', 'Kremenets', 'Peremyshl', 'Zvenyhorod', 'Terebovlia', 'Dorohochyn', 'Berestye', 'Minsk', 'Iziaslavl', 'Druck', 'Vitebsk', 'Orsha', 'Mogilev', 'Gomel', 'Lyubech', 'Oster', 'Vyshgorod', 'Belgorod Kiev', 'Vasylkiv', 'Kaniv', 'Korsun Rus', 'Putivl', 'Kursk', 'Rylsk', 'Sevsk', 'Trubchevsk', 'Starodub', 'Bryansk', 'Karachev', 'Mtsensk', 'Kozelsk', 'Kaluga', 'Mozhaysk', 'Volokolamsk', 'Tver', 'Torzhok', 'Vologda', 'Beloozero', 'Uglich', 'Yaroslavl', 'Kostroma', 'Galich Merya', 'Pereslavl Zal', 'Yuryev Polsky', 'Kolomna', 'Pronsk', 'Ladoga', 'Izborsk', 'Velikiye Luki', 'Staraya Russa', 'Kholm'],
  mongol_northern_steppe: ['Onon Source', 'Ingoda', 'Shilka', 'Argun', 'Ergune', 'Dauria', 'Chita', 'Uda Valley', 'Barguzin', 'Olkhon', 'Angara', 'Bratsk', 'Irkut', 'Kyakhta', 'Darkhan North', 'Sukhbaatar North', 'Ulaangom', 'Bayannuur', 'Hovd Gol', 'Altai Tavan', 'Bayan Ulgii', 'Katon', 'Bukhtarma', 'Kurchum', 'Uba', 'Charysh', 'Biysk', 'Katun', 'Teleut', 'Kuznetsk Altai', 'Ob Forest', 'Yenisei', 'Tuva', 'Kyzyl', 'Abakan', 'Minusinsk', 'Sayan', 'Khakass', 'Buryat', 'Khori', 'Barghut', 'Oirat', 'Telengit', 'Uriankhai', 'Tatar North', 'Kerulen East', 'Halha', 'Tamsag', 'Numrug', 'Mungun'],
  ural_siberia_edge: ['Vishera', 'Chusovaya', 'Sylva', 'Tagil', 'Tura River', 'Nitsa', 'Iset', 'Miass', 'Uy River', 'Tavda', 'Konda', 'Pelym', 'Lozva', 'Sosva', 'Vagai', 'Ishim North', 'Irtysh Bend', 'Tara', 'Irtysh Mid', 'Vasyugan', 'Kargat', 'Chany', 'Baraba', 'Om River', 'Narym', 'Siberian Taiga', 'Kazymsky', 'Tura East', 'Kama Upper', 'Ural Peak'],
  north_china_yellow: ['Tongguan', 'Weinan', 'Xianyang', 'Baoji', 'Fengxiang', 'Huazhou', 'Shanzhou', 'Ruzhou', 'Xuchang', 'Bianzhou', 'Chenzhou', 'Yingtian', 'Bozhou', 'Caizhou', 'Weizhou', 'Huazhou Henan', 'Cizhou', 'Xingzhou', 'Zhaozhou', 'Dingzhou', 'Baoding', 'Xiongzhou', 'Bazhou', 'Mozhou', 'Yingzhou', 'Dezhou', 'Binzhou', 'Puzhou', 'Yunzhou', 'Qizhou', 'Zizhou', 'Chuzhou Lu', 'Laizhou', 'Weifang', 'Yantai', 'Wendeng', 'Jimo', 'Mizhi', 'Yanan', 'Qingyang', 'Pingliang', 'Tianshui', 'Longxi', 'Fuzhou Shaan', 'Tongzhou', 'Jincheng', 'Luzhou Shan', 'Pingyang', 'Puzhou Shan', 'Fenzhou', 'Xinzhou', 'Daizhou', 'Shuozhou', 'Yulin', 'Hengshan', 'Anyang', 'Hebi', 'Xinxiang', 'Jiaozuo', 'Jiyuan', 'Sanmenxia', 'Nanyang', 'Zhumadian', 'Luohe', 'Zhoukou', 'Puyang', 'Liaocheng', 'Taian', 'Linyi', 'Rizhao', 'Zaozhuang', 'Jining Lu', 'Heze', 'Xingtai', 'Handan'],
  yangtze_jiangnan: ['Huzhou', 'Jiaxing', 'Shaoxing', 'Taizhou Zhe', 'Quzhou', 'Jinhua', 'Yanzhou Zhe', 'Chuzhou Zhe', 'Changzhou', 'Wuxi', 'Songjiang', 'Taicang', 'Nantong', 'Gaoyou', 'Baoying', 'Xuyi', 'Chuzhou Huai', 'Sizhou', 'Suzhou Huai', 'Shouchun', 'Luzhou Huai', 'Anqing', 'Chizhou', 'Xuancheng', 'Huizhou', 'Taiping', 'Wuhu', 'Maanshan', 'Tongling', 'Huangshan', 'Raozhou', 'Xinzhou Jiang', 'Fuzhou Jiang', 'Jizhou', 'Ganzhou Jiang', 'Yuanzhou', 'Ruizhou', 'Linjiang', 'Nankang', 'Qizhou Hu', 'Huangzhou', 'Suizhou', 'Anlu', 'Hanyang', 'Wuchang', 'Jingmen', 'Yichang', 'Enshi', 'Jingzhou', 'Shashi', 'Lizhou', 'Dingzhou Hu', 'Tanzhou', 'Hengzhou', 'Yongzhou', 'Chenzhou Hu', 'Daozhou', 'Shaozhou Hu', 'Qianzhou', 'Chenxi', 'Huaihua', 'Zhuzhou', 'Xiangtan', 'Yiyang', 'Loudi', 'Pingxiang', 'Yichun', 'Xinyu', 'Yingtan', 'Shangrao', 'Jingdezhen', 'Wuyuan', 'Tunxi', 'Qimen', 'Jianchang', 'Nanfeng', 'Dongtai', 'Yancheng', 'Suqian', 'Baimen'],
  sichuan_basin: ['Pengzhou', 'Chongzhou', 'Qiongzhou', 'Meizhou', 'Ziyang', 'Neijiang', 'Zizhong', 'Rongzhou', 'Fushun', 'Hezhou', 'Suining', 'Nanchong', 'Guangan', 'Bazhong', 'Guangyuan', 'Jianzhou', 'Mianzhu', 'Deyang', 'Leshan', 'Emei', 'Yaan', 'Kangding', 'Luding', 'Xichang', 'Huili', 'Panzhihua', 'Yibin', 'Changning', 'Hejiang', 'Jiangjin', 'Fuling', 'Wanzhou', 'Fengjie', 'Wushan', 'Shizhu', 'Qianjiang', 'Youyang', 'Pengshui', 'Xiushan', 'Tongliang', 'Dazu', 'Yongchuan', 'Bishan', 'Qijiang', 'Nanchuan', 'Ankang', 'Shiquan', 'Yangxian', 'Ningqiang', 'Qingchuan'],
  south_china_lingnan: ['Xinhui', 'Shunde', 'Dongguan', 'Huizhou Yue', 'Xunzhou', 'Meizhou Yue', 'Shantou', 'Jieyang', 'Shanwei', 'Qingyuan', 'Yingde', 'Lianzhou', 'Nanxiong', 'Zhaoqing', 'Deqing', 'Luoding', 'Yunfu', 'Maoming', 'Gaozhou', 'Huazhou Yue', 'Zhanjiang', 'Beihai', 'Hepu', 'Yulin Gui', 'Guigang', 'Laibin', 'Liuzhou', 'Rongshui', 'Hechi', 'Baise', 'Chongzuo', 'Longzhou', 'Pingxiang Gui', 'Hezhou Gui', 'Yongfu', 'Quanzhou Gui', 'Zhangzhou', 'Longyan', 'Dingzhou Min', 'Shaowu', 'Nanping', 'Sanming', 'Putian', 'Ningde', 'Fuan', 'Fuding', 'Gutian', 'Yongtai', 'Fuqing', 'Jinjiang', 'Tongan', 'Anxi', 'Dehua', 'Youxi', 'Shaxian', 'Chongan', 'Pucheng', 'Wuyi', 'Zhenhe', 'Dongning'],
  yunnan_dali: ['Weishan', 'Heqing', 'Jianchuan', 'Eryuan', 'Xiangyun', 'Binchuan', 'Midian', 'Yaoan', 'Dayao', 'Yongren', 'Yuanmou', 'Wuding', 'Luquan', 'Fumin', 'Jinning', 'Chenggong', 'Yuxi', 'Tonghai', 'Heshun', 'Jianshui', 'Shiping', 'Gejiu', 'Kaiyuan', 'Mile', 'Luxi', 'Shilin', 'Luoping', 'Xuanwei', 'Huize', 'Zhaotong', 'Suijiang', 'Yiliang', 'Yanjin', 'Lincang', 'Gengma', 'Cangyuan', 'Puer', 'Mojiang', 'Simao', 'Menghai', 'Mengla', 'Ruili', 'Mangshi', 'Longchuan', 'Yingjiang'],
  western_xia_gansu: ['Yumen', 'Guazhou', 'Anxi Hexi', 'Subei', 'Aksai', 'Jiayuguan', 'Gaotai', 'Linze', 'Shandan', 'Yongchang Hexi', 'Minqin', 'Gulang', 'Tianzhu', 'Yongdeng', 'Linxia', 'Hezhou Gan', 'Taozhou', 'Minzhou', 'Lintao', 'Dingxi', 'Huining', 'Jingyuan', 'Guyuan', 'Zhongwei', 'Wuzhong', 'Qingtongxia', 'Shizuishan', 'Alxa', 'Bayinhot', 'Ejin', 'Jinta', 'Haiyuan', 'Tongxin', 'Yanchi', 'Dingbian', 'Jingbian', 'Hengshan Xia', 'Shenmu', 'Fugu', 'Wuhai', 'Linhe', 'Huangyuan', 'Haidong', 'Ledu', 'Hualong'],
  liao_manchuria: ['Zuzhou', 'Huaizhou', 'Qingzhou Liao', 'Keshikten', 'Bairin', 'Linxi', 'Ongniud', 'Aohan', 'Naiman', 'Kalaqin', 'Lingyuan', 'Jianping', 'Chaoyang', 'Fuxin', 'Beipiao', 'Yixian', 'Jinzhou West', 'Huludao', 'Suizhong', 'Shanhaiguan', 'Qinhuangdao', 'Luanzhou', 'Tangshan', 'Jizhou Liao', 'Baodi', 'Miyun', 'Huairou', 'Yanqing', 'Zhuozhou', 'Fangshan', 'Xuanhua', 'Huailai', 'Zhangjiakou', 'Yuzhou Liao', 'Yingzhou Liao', 'Hunyuan', 'Shanyin', 'Tianjin', 'Panjin', 'Anshan', 'Haicheng', 'Dalian', 'Dandong', 'Benxi', 'Fushun Liao', 'Tieling', 'Kaiyuan Liao', 'Siping', 'Tongliao', 'Hure'],
  inner_mongolia_steppe: ['Avarga', 'Kherlen', 'Onon', 'Delger', 'Uliastai', 'Khovd', 'Altai Steppe', 'Uvs', 'Khuvsgul', 'Selenga', 'Orkhon', 'Tuul', 'Tsetserleg', 'Bayankhongor', 'Arvaikheer', 'Mandalgovi', 'Sainshand', 'Dalanzadgad', 'Baruun-Urt', 'Choibalsan', 'Undurkhaan', 'Zuunmod', 'Darkhan', 'Erdenet', 'Bulgan', 'Murun', 'Khalkhin', 'Khentii', 'Sukhbaatar', 'Dornod', 'Dornogovi', 'Umnugovi', 'Govi-Altai', 'Zavkhan', 'Darhad', 'Ulaan', 'Bayan', 'Chagan', 'Tsagaan', 'Khara', 'Borjigin', 'Merkid', 'Naiman West', 'Jalayir', 'Sunit'],
  khorasan_nishapur: ['Bayhaq', 'Juvayn', 'Isfarayin', 'Khabushan', 'Ustuva', 'Radkan', 'Jam', 'Khwaf', 'Zuzan', 'Turbat Jam', 'Kharjird', 'Zava', 'Buzjan', 'Bakharz', 'Mashhad', 'Kalat Naderi', 'Dargaz', 'Bojnurd', 'Shirvan', 'Jajarm', 'Azadvar', 'Davudabad', 'Shahrud', 'Mayamey', 'Astarabad', 'Kabud Jama', 'Bafq Khor', 'Tabas Gilaki', 'Ferdows', 'Boshruyeh', 'Deyhuk', 'Sarayan', 'Khezri', 'Gonabad', 'Bajestan', 'Kashmar', 'Torshiz', 'Bardaskan', 'Sangan', 'Taybad', 'Kariz', 'Fariman', 'Chenaran', 'Torqabeh', 'Quchan', 'Lutfabad', 'Kaka', 'Yolatan', 'Bayram Ali', 'Tejen', 'Kushk Steppe', 'Dandanaqan', 'Shalmi', 'Mayhana', 'Khorram', 'Bavanat East', 'Razi', 'Khaf', 'Jiristan', 'Alim'],
  transoxiana_sogdiana: ['Kermine', 'Paykand', 'Vardanzi', 'Rometan', 'Gijduvan', 'Nurata', 'Katta Kurgan', 'Dabusia', 'Panjakent', 'Ishtikhan', 'Zamin', 'Jizzakh', 'Shahrisabz', 'Karshi', 'Guzar', 'Sherabad', 'Baysun', 'Denau', 'Sariosiyo', 'Hisar', 'Dushanbe', 'Vakhsh', 'Khatlon', 'Kulob', 'Qubadiyan', 'Kurgan Teppe', 'Asht', 'Isfara', 'Kanibadam', 'Sokh', 'Kokand', 'Margilan', 'Namangan', 'Chust', 'Kasansay', 'Uzgen', 'Akhsikath', 'Ahangaran', 'Banakat', 'Sayram', 'Isfijab', 'Taraz', 'Turkistan', 'Sauran', 'Sygnak', 'Farab', 'Keles', 'Parkent', 'Angren', 'Piskent', 'Buka', 'Bekabad', 'Yangi Kurgan', 'Kyzyl Tepe', 'Navoi', 'Zarafshan', 'Aini', 'Garm', 'Karategin', 'Darvaz'],
  khwarazm_oxus: ['Kunya Urgench', 'Nukus', 'Beruni', 'Turtkul', 'Gurlen', 'Shavat', 'Mangit', 'Khodjeyli', 'Kungrad', 'Muynak', 'Mizdahkan', 'Kyzyl Kala', 'Toprak Kala', 'Ayaz Kala', 'Kavat Kala', 'Baghdat', 'Kosh Kupyr', 'Yangi Aryk', 'Khanka', 'Pitnak', 'Darganata', 'Lebap', 'Kerkis', 'Charjou', 'Sakhar', 'Farap', 'Karabek', 'Hojambaz', 'Atamurat', 'Koytendag', 'Sarykamish', 'Ustyurt', 'Barsa Kelmes', 'Barjikend', 'Kunya Merv', 'Akhal', 'Yangikent', 'Kyzylkum', 'Balkanabad', 'Kizyl Arvat', 'Bakharden', 'Geok Tepe', 'Shurakhan', 'Khoresm', 'Serdar'],
  fars_isfahan: ['Natanz', 'Ardestan', 'Naein', 'Golpayegan', 'Khansar', 'Faridan', 'Shahreza', 'Semirom', 'Abadeh', 'Eqlid', 'Pasargad', 'Marvdasht', 'Kazerun', 'Bishapur', 'Firuzabad', 'Jahrom', 'Estahban', 'Neyriz', 'Laristan', 'Lamerd', 'Khonj', 'Kangan', 'Ganaveh', 'Kazerun Pass', 'Behbahan', 'Ramhormoz', 'Shush', 'Dezful', 'Andimeshk', 'Khorramabad', 'Borujerd', 'Nahavand', 'Malayer', 'Tuyserkan', 'Arak', 'Saveh', 'Tafresh', 'Delijan', 'Mahallat', 'Khomein', 'Varamin', 'Damavand', 'Firuzkuh', 'Sari', 'Babol', 'Garamsar', 'Meybod', 'Ardakan', 'Taft', 'Abarkuh', 'Bavanat', 'Arsanjan', 'Sarvestan', 'Kharameh', 'Zarqan', 'Sepidan', 'Mamasani', 'Yasuj', 'Gachsaran', 'Omidiyeh'],
  kerman_hormuz: ['Zarand', 'Rafsanjan', 'Shahr Babak', 'Ravar', 'Kuhbanan', 'Mahan', 'Rayen', 'Rigan', 'Fahraj', 'Narmashir', 'Anbarabad', 'Kahnuj', 'Manujan', 'Rudan', 'Baft', 'Orzueiyeh', 'Hajiabad', 'Tarom', 'Bastak', 'Lengeh', 'Charak', 'Kish Island', 'Larak', 'Hengam', 'Gombroon', 'Bender', 'Kuhl', 'Sargaz', 'Bashagard', 'Jagin', 'Sirik', 'Chahbahar', 'Konarak', 'Nikshahr', 'Sarbaz', 'Iranshahr', 'Khash Iran', 'Saravan', 'Bampur', 'Bazman', 'Nosratabad', 'Zahidan', 'Rask', 'Qasr-e Qand', 'Fanuj', 'Bint', 'Rostamabad', 'Golbaf', 'Shahdad', 'Gok'],
  azerbaijan_tabriz: ['Marand', 'Jolfa', 'Khoy', 'Salmas', 'Maku', 'Ahar Iran', 'Meshgin Shahr', 'Sarab', 'Mianeh', 'Bonab', 'Miandoab', 'Mahabad', 'Saqqez', 'Sanandaj', 'Bijar', 'Takab', 'Sain Qaleh', 'Abhar', 'Sultaniyeh', 'Tarom Upper', 'Rudbar Daylam', 'Lamsar', 'Maymundiz', 'Lahijan', 'Langarud', 'Astara', 'Lenkoran', 'Ardabil North', 'Parsabad', 'Khalkhal', 'Fuman', 'Masuleh', 'Tonekabon', 'Chalus', 'Kelardasht', 'Kojur', 'Nur', 'Savadkuh', 'Dailam', 'Shamiran', 'Shirvan West', 'Baku', 'Shamakhi', 'Beylagan', 'Barda', 'Ordubad', 'Julfa North', 'Sisian', 'Kapan', 'Zangezur'],
  arakan_coastal: ['Mrauk-U', 'Minbya', 'Myebon', 'Pauktaw', 'Rathedaung', 'Buthidaung', 'Maungdaw', 'Ponnagyun', 'Kyauktaw', 'Myohaung', 'An', 'Gwa', 'Thandwe', 'Taungup East', 'Manung', 'Cheduba', 'Yanbye', 'Ngathaing', 'Kyeintali', 'Kandaw', 'Sittwe', 'Mayu', 'Kaladan', 'Lemro', 'Mrohaung', 'Naf', 'Teknaf', 'Arakan Yoma', 'Bawli', 'Wra'],
  irrawaddy_pagan: ['Salin', 'Minbu', 'Pakokku', 'Myingyan', 'Nyaung-U', 'Meiktila', 'Yamethin', 'Pyinmana', 'Thayet', 'Allanmyo', 'Chauk', 'Yenangyaung', 'Sinbyugyun', 'Ngape', 'Sidoktaya', 'Tilin', 'Gangaw', 'Saw', 'Pauk', 'Yesagyo', 'Myaung', 'Budalin', 'Tabayin', 'Shwebo', 'Ye-U', 'Khin-U', 'Kanbalu', 'Kawlin', 'Wuntho', 'Indaw', 'Katha', 'Tigyaing', 'Thabeikkyin', 'Mogok', 'Singu', 'Madaya', 'Amarapura', 'Ava', 'Pindaya', 'Myittha', 'Tada-U', 'Wundwin', 'Thazi', 'Mahlaing', 'Natmauk', 'Taungdwingyi', 'Aunglan', 'Mindon', 'Kamma', 'Homalin', 'Paungbyin', 'Mawlaik', 'Kalay', 'Mingin'],
  shan_kachin: ['Mogaung', 'Mohnyin', 'Bhamo East', 'Shwegu', 'Momauk', 'Mansi', 'Sumprabum', 'Machanbaw', 'Nawngmun', 'Tanai', 'Hpakant', 'Sadon', 'Chipwi', 'Tsawlaw', 'Waingmaw', 'Kutkai', 'Muse', 'Namhkam', 'Namtu', 'Kyaukme', 'Nawnghkio', 'Manton', 'Namhsan', 'Kunlong', 'Hopang', 'Laukkaing', 'Panghsang', 'Tangyan', 'Mongyai', 'Kehsi', 'Mong Hsu', 'Laikha', 'Loilem', 'Namsang', 'Kunhing', 'Mong Pan', 'Langkho', 'Mawkmai', 'Hsi Hseng', 'Pekon'],
  mon_lower: ['Hanthawaddy', 'Syriam', 'Dala', 'Twante', 'Maubin', 'Myaungmya', 'Pyapon', 'Bogale', 'Labutta', 'Einme', 'Hinthada', 'Zalun', 'Danubyu', 'Nyaungdon', 'Kawa', 'Waw', 'Thanatpin', 'Shwegyin', 'Bilin', 'Kyaikto', 'Sittaung', 'Paung', 'Kyaikkami', 'Ye', 'Dawei', 'Yebyu', 'Thayetchaung', 'Palaw', 'Myeik', 'Tanintharyi', 'Bokpyin', 'Kawthaung', 'Hpa-An', 'Kawkareik', 'Kyainseikgyi'],
  lanna_siam: ['Mae Hong Son', 'Pai', 'Fang', 'Chiang Dao', 'Mae Rim', 'San Sai', 'Doi Saket', 'Hang Dong', 'San Pa Tong', 'Chom Thong', 'Hot', 'Omkoi', 'Mae Sariang', 'Samoeng', 'Wiang Pa Pao', 'Mae Suai', 'Phan', 'Thoeng', 'Chiang Khong', 'Mae Sai', 'Mae Chan', 'Chiang Kham', 'Pua', 'Thung Chang', 'Mae Charim', 'Long', 'Sung Men', 'Thoen', 'Li', 'Ban Hong', 'Si Satchanalai', 'Uttaradit', 'Sawankhalok', 'Kamphaeng Phet', 'Phitsanulok', 'Phichit', 'Nakhon Sawan', 'Phetchabun', 'Lom Sak', 'Mae Sot'],
  tibet_central: ['Damxung', 'Nyemo', 'Lhundrub', 'Maizhokunggar', 'Quxu', 'Gonggar', 'Zhanang', 'Nedong', 'Qonggyai', 'Lhozha', 'Nagarze', 'Comai', 'Cona', 'Lhuntse', 'Sangri', 'Gyaca', 'Nang', 'Mainling', 'Medog', 'Bomi', 'Zayu', 'Bainang', 'Namling', 'Xaitongmoin', 'Lhatse', 'Gamba', 'Yadong', 'Dinggye', 'Nyalam', 'Sog', 'Baqen', 'Biru', 'Nyainrong', 'Amdo', 'Bainoin', 'Riwoqe', 'Dengqen', 'Karub', 'Jomda', 'Gonjo', 'Zhagab', 'Markam', 'Zogang', 'Baxoi', 'Batang', 'Garze', 'Nyagrong', 'Dawu', 'Serta', 'Nangqen', 'Yushu'],
  tibet_west: ['Zanda', 'Burang', 'Shiquanhe', 'Geji', 'Coqen', 'Gegye', 'Tsochen', 'Zhongba', 'Nyima', 'Xainza', 'Bange', 'Shuanghu', 'Ngamring', 'Dajia', 'Mapam', 'Langqag', 'Barga', 'Moincer', 'Khorzhag', 'Chuvang', 'Rongma', 'Ombu', 'Targo', 'Dangra', 'Peltso', 'Luma', 'Aru', 'Sumxi', 'Domar', 'Bangong', 'Pangong', 'Ritu', 'Demchok', 'Chumar', 'Koyul', 'Hanle', 'Tashigang', 'Luoza', 'Senge', 'Kargung', 'Ngangla', 'Zhari North', 'Tsonyi', 'Saling', 'Chaka', 'Drotso', 'Qarhan', 'Nyang', 'Dorma', 'Lunggar', 'Yagra'],
  baloch_makran: ['Awaran', 'Washuk', 'Kech', 'Tump', 'Mand', 'Buleda', 'Hoshab', 'Kolwah', 'Gishkor', 'Balgatar', 'Suntsar', 'Ganz', 'Kalmat', 'Kund Malir', 'Uthal', 'Sonmiani', 'Winder', 'Dureji', 'Mashkay', 'Jhao', 'Gaj', 'Nok', 'Bolan Coast', 'Chahbar East', 'Surbandar', 'Gwadar Bay', 'Pishukan'],
  baloch_high: ['Dalbandin', 'Taftan', 'Kharan', 'Surab', 'Wadh', 'Naal', 'Zehri', 'Manguchar', 'Johi', 'Dhadar', 'Harnai', 'Ziarat', 'Pishin', 'Chaman', 'Qila Abdullah', 'Qila Saifullah', 'Muslim Bagh', 'Duki', 'Barkhan', 'Kohlu', 'Dera Bugti', 'Sui', 'Lehri', 'Bhag', 'Gandawa', 'Jhal Magsi', 'Kachhi', 'Toba', 'Kakar', 'Sanzai', 'Sherani', 'Musakhel'],
  kp_frontier: ['Mardan', 'Swabi', 'Charsadda', 'Nowshera', 'Buner', 'Malakand', 'Shangla', 'Battagram', 'Kohistan', 'Mansehra', 'Abbottabad', 'Haripur', 'Hangu', 'Karak', 'Lakki Marwat', 'Tank', 'Miranshah', 'Razmak', 'Makin', 'Ladha', 'Tora Bora', 'Landi Kotal', 'Jamrud', 'Thall', 'Garam Chashma', 'Mastuj', 'Booni', 'Kalam', 'Bahrain', 'Timergara', 'Khar', 'Barikot'],
  kabul_ghazni: ['Wardak', 'Logar', 'Pul-e Alam', 'Paghman', 'Istalif', 'Maidan', 'Behsud', 'Jaghatu', 'Andar', 'Qarabagh', 'Muqur', 'Nawa', 'Giro', 'Jaghori', 'Malistan', 'Ajristan', 'Urgun', 'Sharana', 'Paktika', 'Zarmat', 'Sayed Karam', 'Jaji', 'Tani', 'Matun', 'Mehtarlam', 'Alingar', 'Nuristan', 'Parun', 'Kamdesh', 'Asadabad', 'Kunar', 'Nangarhar', 'Surkh Rod', 'Achin', 'Shinwar', 'Kapisa', 'Mahmud Raqi', 'Tagab', 'Nijrab', 'Jabal Saraj', 'Ghorband', 'Shibar', 'Kahmard', 'Saighan'],
  kandahar_helmand: ['Panjwayi', 'Arghandab', 'Zhari', 'Maiwand', 'Maruf', 'Shaga', 'Marucha', 'Shah Wali', 'Khakrez', 'Ghorak', 'Nesh', 'Shorabak', 'Reg', 'Dishu', 'Khan Neshin', 'Nad Ali', 'Marja', 'Lashkar Gah', 'Musa Qala', 'Kajaki', 'Nawzad', 'Baghran', 'Washeer', 'Nawa Barak', 'Deh Rawood', 'Chora', 'Khas Uruzgan', 'Gizab', 'Shah Joi', 'Shinkai', 'Arghandab Valley', 'Daychopan', 'Mizan', 'Atghar', 'Nawbahar', 'Registan', 'Boldak', 'Sargah', 'Tirin', 'Mianishin', 'Kajran'],
  sistan_farah: ['Bakwa', 'Gulistan', 'Bala Buluk', 'Pur Chaman', 'Khak-e Safed', 'Lash Juwayn', 'Shib Koh', 'Pusht Rod', 'Qala Kah', 'Chakhansur', 'Kang', 'Chahar Burjak', 'Rudbar', 'Hamun', 'Lash', 'Juwayn', 'Dilaram West', 'Khash Rud', 'Laki', 'Ribat', 'Sistan Oasis', 'Nehbandan', 'Hirmand', 'Zabol', 'Faramurz', 'Sabz', 'Bostan', 'Tagaz', 'Sarawan', 'Deshu', 'Pish'],
  ghor_herat: ['Karukh', 'Pashtun Zarghun', 'Chisht', 'Zendeh Jan', 'Kushk', 'Gulran', 'Kohsan', 'Adraskan', 'Farsi', 'Enjil', 'Guzara', 'Bala Murghab', 'Ghormach', 'Muqur Badghis', 'Jawand', 'Ab Kamari', 'Qadis', 'Sangcharak', 'Shahrak', 'Tulak', 'Saghar', 'Pasaband', 'Dawlat Yar', 'Lal Sarjangal', 'Shahristan', 'Miramor', 'Khedir', 'Ashtarlay', 'Sangi Takht', 'Giti', 'Pato', 'Dara-e Takht', 'Yam', 'Chahar Sadda', 'Firozkoh East', 'Kushk Kuhna', 'Ribati', 'Badghis', 'Maruchak', 'Hari Valley', 'Ghorian North', 'Jangak'],
  balkh_badakhshan: ['Hairatan', 'Khulm', 'Balkhab', 'Dawlatabad', 'Chahar Bolak', 'Chimtal', 'Sholgara', 'Kishindih', 'Zari', 'Nahr-e Shahi', 'Kaldar', 'Aqcha', 'Khamyab', 'Qarqin', 'Mingajik', 'Tashkurghan', 'Khwaja Dukoh', 'Qaisar', 'Almar', 'Pashtun Kot', 'Shirin Tagab', 'Kohistanat', 'Gosfandi', 'Sozma Qala', 'Sayyad', 'Imam Sahib', 'Khanabad', 'Chahar Dara', 'Aliabad', 'Qalay-e Zal', 'Dushi', 'Pul-e Khumri', 'Nahrin', 'Andarab', 'Khost Fereng', 'Rustaq', 'Ishkashim', 'Jurm', 'Baharak', 'Zebak', 'Shighnan', 'Ragh', 'Khwahan'],
  kashmir: ['Baramulla', 'Anantnag', 'Pulwama', 'Sopore', 'Poonch', 'Rajouri', 'Kishtwar', 'Zanskar', 'Dras', 'Kargil', 'Nubra', 'Chilas', 'Bandipore', 'Uri'],
  punjab: ['Kasur', 'Gujrat', 'Wazirabad', 'Sargodha', 'Jhang', 'Pakpattan', 'Dipalpur', 'Firozpur', 'Amritsar', 'Ludhiana', 'Patiala', 'Hoshiarpur', 'Moga', 'Fazilka', 'Rawalpindi', 'Attock', 'Pind Dadan', 'Chiniot', 'Sahiwal', 'Okara', 'Sheikhupura', 'Bahawalpur', 'Harappa', 'Sandal Bar', 'Jhelum', 'Chakwal', 'Mianwali', 'Layyah', 'Kapurthala', 'Gurdaspur', 'Rupnagar'],
  sindh: ['Sakrand', 'Mirpur', 'Badin', 'Tando', 'Chandka', 'Shikarpur', 'Khangarh', 'Sukkur', 'Khairpur', 'Dadu', 'Matiari', 'Sanghar', 'Tharparkar', 'Ghotki', 'Kandhkot', 'Hala', 'Moro', 'Naushero', 'Matli', 'Tatta', 'Sujawal'],
  himalaya: ['Shimla', 'Mandi', 'Bilaspur', 'Kinnaur', 'Lahaul', 'Spiti', 'Nahan', 'Tehri', 'Pauri', 'Chamoli', 'Pithoragarh', 'Nainital', 'Uttarkashi', 'Bageshwar'],
  rajputana: ['Sikar', 'Jhunjhunu', 'Churu', 'Nagaur', 'Sirohi', 'Banswara', 'Dungarpur', 'Ahar', 'Bundi', 'Kota', 'Baran', 'Jhalawar', 'Sawaimadhav', 'Tonk', 'Bhilwara', 'Pindwara', 'Barmer', 'Phalodi', 'Pokaran', 'Osian', 'Shekhawati', 'Dausa', 'Karauli', 'Dholpur', 'Bharatpur', 'Deeg', 'Jaisalmer', 'Merta', 'Sojat', 'Bhinmal', 'Abu', 'Kumbhalgarh', 'Mandalgarh'],
  gujarat: ['Patanwadi', 'Mehsana', 'Banaskantha', 'Sabarkantha', 'Palanpur', 'Idar', 'Modhera', 'Kadi', 'Pethapur', 'Karnavati', 'Kheda', 'Anand', 'Godhra', 'Dahod', 'Navsari', 'Valsad', 'Daman', 'Veraval', 'Porbandar', 'Jamnagar', 'Morbi', 'Rajkot', 'Amreli', 'Bhavnagar', 'Wadhwan', 'Dhrangadhra', 'Radhanpur', 'Rapar', 'Anjar', 'Mandvi'],
  delhi: ['Panipat', 'Karnal', 'Sonipat', 'Rohtak', 'Hisar', 'Sirsa', 'Jind', 'Kaithal', 'Rewari', 'Narnaul', 'Tilpat', 'Gurugama', 'Ghaziabad', 'Bulandshahr', 'Muzaffarnagar', 'Saharanpur', 'Bijnor', 'Hapur', 'Baghpat', 'Palwal', 'Nuh', 'Bhiwani'],
  doab: ['Aligarh', 'Mainpuri', 'Farrukhabad', 'Shahjahanpur', 'Pilibhit', 'Rampur', 'Moradabad', 'Budaun', 'Hardoi', 'Sitapur', 'Unnao', 'Rae Bareli', 'Fatehpur', 'Banda', 'Kaushambi', 'Pratapgarh', 'Sultanpur', 'Tanda', 'Barabanki', 'Bahraich', 'Gonda', 'Basti', 'Maghar', 'Azamgarh', 'Mau', 'Ballia', 'Ghazipur', 'Chandauli', 'Mirzapur', 'Bhadohi', 'Deoria', 'Kushinagar', 'Kheri'],
  bundelkhand: ['Chhatarpur', 'Tikamgarh', 'Panna', 'Damoh', 'Sagar', 'Datia', 'Orchha', 'Chanderi', 'Lalitpur', 'Hamirpur', 'Jalaun', 'Shivpuri', 'Morena', 'Bhind'],
  malwa: ['Ratlam', 'Dhar', 'Dewas', 'Shajapur', 'Rajgarh', 'Sehore', 'Raisen', 'Hoshangabad', 'Khandwa', 'Khargone', 'Barwani', 'Jhabua', 'Alirajpur', 'Neemuch', 'Guna', 'Ashoknagar', 'Betul', 'Harda', 'Narsinghpur'],
  chedi: ['Katni', 'Umaria', 'Shahdol', 'Anuppur', 'Sidhi', 'Singrauli', 'Balaghat', 'Chhindwara', 'Dindori', 'Korba', 'Lormi', 'Raipur', 'Durg', 'Rajnandgaon', 'Kanker', 'Raigarh', 'Surguja', 'Jashpur'],
  nepal: ['Bhaktapur', 'Mustang', 'Gorkha', 'Palpa', 'Ilam', 'Dhankuta', 'Lumbini', 'Dingla', 'Tansen', 'Doti', 'Humla', 'Solukhumbu', 'Rasuwa'],
  bihar: ['Gopalganj', 'Siwan', 'Saran', 'Champaran', 'Muzaffarpur', 'Vaishali', 'Samastipur', 'Begusarai', 'Madhubani', 'Supaul', 'Saharsa', 'Purnia', 'Katihar', 'Bhagalpur', 'Banka', 'Jamui', 'Lakhisarai', 'Sheikhpura', 'Nawada', 'Deo', 'Rohtas', 'Bhojpur', 'Buxar', 'Arwal', 'Jehanabad', 'Hazaribagh', 'Ranchi', 'Dhanbad', 'Palamu', 'Chaibasa'],
  bengal: ['Malda', 'Murshidabad', 'Birbhum', 'Bardhaman', 'Bankura', 'Purulia', 'Hooghly', 'Howrah', 'Midnapore', 'Navadvipa', 'Jessore', 'Khulna', 'Barisal', 'Patuakhali', 'Faridpur', 'Dhaka', 'Tangail', 'Mymensingh', 'Comilla', 'Noakhali', 'Feni', 'Brahmanbaria', 'Rangpur', 'Dinajpur', 'Bogra', 'Pabna', 'Rajshahi', 'Kushtia'],
  assam: ['Dhubri', 'Goalpara', 'Bongaigaon', 'Barpeta', 'Nalbari', 'Kamrup', 'Nagaon', 'Morigaon', 'Jorhat', 'Golaghat', 'Dibrugarh', 'Tinsukia', 'Lakhimpur', 'Dhemaji', 'Cachar', 'Karimganj', 'Shillong', 'Tura', 'Aizawl', 'Kohima', 'Agartala', 'Itanagar'],
  odisha: ['Mayurbhanj', 'Keonjhar', 'Sundargarh', 'Jharsuguda', 'Bargarh', 'Balangir', 'Nuapada', 'Kalahandi', 'Rayagada', 'Koraput', 'Malkangiri', 'Nabarangpur', 'Kandhamal', 'Boudh', 'Angul', 'Dhenkanal', 'Jajpur', 'Kendrapara', 'Jagatsinghpur', 'Nayagarh', 'Khordha', 'Gajapati', 'Bhadrak'],
  konkan: ['Palghar', 'Raigad', 'Alibag', 'Mahad', 'Chiplun', 'Sindhudurg', 'Sawantwadi', 'Dapoli', 'Vengurla', 'Malvan', 'Kudal', 'Panvel', 'Kalyan', 'Bhiwandi'],
  deccan_n: ['Jalgaon', 'Dhule', 'Nandurbar', 'Aurangabad', 'Jalna', 'Parbhani', 'Hingoli', 'Beed', 'Latur', 'Osmanabad', 'Ahmednagar', 'Satara', 'Sangli', 'Akola', 'Amravati', 'Buldhana', 'Washim', 'Yavatmal', 'Wardha', 'Chandrapur', 'Gadchiroli', 'Gondia', 'Bhandara'],
  deccan_c: ['Bidar', 'Kalaburagi', 'Yadgir', 'Vijayapura', 'Bagalkot', 'Koppal', 'Gadag', 'Haveri', 'Bellary', 'Belgaum', 'Ankola', 'Mudhol', 'Basavakalyan', 'Aihole', 'Pattadakal', 'Lakkundi', 'Maski', 'Shorapur'],
  telangana: ['Adilabad', 'Nizamabad', 'Karimnagar', 'Medak', 'Nalgonda', 'Mahbubnagar', 'Srikakulam', 'Vizianagaram', 'Kakinada', 'Eluru', 'Guntur', 'Ongole', 'Kadapa', 'Anantapur', 'Chittoor', 'Tirupati', 'Nandyal', 'Kovvur', 'Srisailam', 'Palnad'],
  karnataka: ['Shimoga', 'Chikmagalur', 'Hassan', 'Mandya', 'Mysore', 'Chamarajanagar', 'Kodagu', 'Tumkur', 'Kolar', 'Davanagere', 'Sira', 'Nanjangud', 'Kundapura', 'Udupi'],
  malabar: ['Kasaragod', 'Kannur', 'Wayanad', 'Kozhikode', 'Malappuram', 'Palakkad', 'Thrissur', 'Ernakulam', 'Idukki', 'Kottayam', 'Alappuzha', 'Pathanamthitta'],
  tamil: ['Pallavaram', 'Tiruvallur', 'Villupuram', 'Cuddalore', 'Ariyalur', 'Perambalur', 'Tiruchi', 'Karur', 'Dindigul', 'Erode', 'Namakkal', 'Dharmapuri', 'Krishnagiri', 'Pudukkottai', 'Sivaganga', 'Theni', 'Virudhunagar', 'Ramanathapuram', 'Thoothukudi', 'Tirunelveli', 'Kanyakumari', 'Mayiladuthurai', 'Chidambaram', 'Tiruvarur'],
  lanka: ['Vavuniya', 'Mullaitivu', 'Matale', 'Kurunegala', 'Puttalam', 'Gampaha', 'Colombo', 'Kalutara', 'Ratnapura', 'Badulla', 'Ampara', 'Hambantota', 'Matara'],
};

// ---------------------------------------------------------------------------
// 6. GEOMETRY HELPERS
// ---------------------------------------------------------------------------
function pointInPoly(pt, poly) {
  const [x, y] = pt;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect = ((yi > y) !== (yj > y)) &&
      (x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function distSq(a, b) {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  return dx * dx + dy * dy;
}

function distToSegSq(p, a, b) {
  const vx = b[0] - a[0], vy = b[1] - a[1];
  const wx = p[0] - a[0], wy = p[1] - a[1];
  const lenSq = vx * vx + vy * vy;
  if (lenSq < 1e-9) return distSq(p, a);
  let t = (wx * vx + wy * vy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return distSq(p, [a[0] + t * vx, a[1] + t * vy]);
}

function distToPolyBoundary(p, poly) {
  let minD = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const d = distToSegSq(p, poly[i], poly[(i + 1) % poly.length]);
    if (d < minD) minD = d;
  }
  return Math.sqrt(minD);
}

// Deterministic PRNG (Mulberry32)
function mulberry32(a) {
  return function () {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(11002026);

// ---------------------------------------------------------------------------
// 7. GENERATE 500 PROVINCE SEEDS (Anchors + Jittered Poisson Inside Regions)
// ---------------------------------------------------------------------------
const usedNames = new Set();
const seeds = []; // { name, lon, lat, x, y, regionId, owner, isCapital, isSacred, isPort, devBoost, isLanka }

function uniqueName(raw, fallbackPool, idx) {
  if (raw && !usedNames.has(raw)) {
    usedNames.add(raw);
    return raw;
  }
  for (const n of fallbackPool) {
    if (!usedNames.has(n)) {
      usedNames.add(n);
      return n;
    }
  }
  let c = 2;
  const base = raw || fallbackPool[idx % fallbackPool.length] || 'Pargana';
  while (usedNames.has(`${base} ${c}`)) c++;
  const finalN = `${base} ${c}`;
  usedNames.add(finalN);
  return finalN;
}

function isOnLand(pt, landId = 0) {
  const poly = LAND_POLY_MAP.get(landId) || MAINLAND_POLY;
  if (!pointInPoly(pt, poly)) return false;
  if (landId === 0 || landId === 35) {
    for (let i = 0; i < INLAND_SEAS_LIST.length; i++) {
      if (pointInPoly(pt, INLAND_SEAS_LIST[i])) return false;
    }
  }
  return true;
}

const regionCounts = Object.fromEntries(REGIONS.map(r => [r.id, 0]));
const regionMap = Object.fromEntries(REGIONS.map(r => [r.id, r]));

// Add anchors first
for (const a of ANCHORS) {
  const [name, lon, lat, regionId, ownerOverride, isCapital, isSacred, isPort, devBoost, landOverride] = a;
  const r = regionMap[regionId];
  const landId = landOverride !== undefined ? landOverride : (r.isLanka ? 1 : 0);
  let [x, y] = project([lon, lat]);
  // Slightly nudge coastal/border/lakeshore anchors inside valid land if outside
  if (!isOnLand([x, y], landId)) {
    let bestPt = [x, y], bestD = Infinity;
    for (let rad = 2; rad <= 120 && bestD === Infinity; rad += 2) {
      for (let ang = 0; ang < 16; ang++) {
        const tx = x + Math.cos(ang * Math.PI / 8) * rad;
        const ty = y + Math.sin(ang * Math.PI / 8) * rad;
        if (isOnLand([tx, ty], landId)) {
          const d = distSq([x, y], [tx, ty]);
          if (d < bestD) { bestD = d; bestPt = [tx, ty]; }
        }
      }
    }
    [x, y] = bestPt;
  }
  usedNames.add(name);
  regionCounts[regionId]++;
  seeds.push({
    name, x, y,
    regionId,
    owner: ownerOverride || r.owner,
    isCapital: !!isCapital,
    isSacred: !!isSacred,
    isPort: !!isPort,
    devBoost: devBoost || 0,
    isLanka: landId === 1,
    landId,
    isAnchor: true,
    fixedOwner: !!ownerOverride,
  });
}

// Fill each region up to its target count using Poisson-like best-candidate sampling
for (const r of REGIONS) {
  const landId = r.landId !== undefined ? r.landId : (r.isLanka ? 1 : 0);
  const [minLon, minLat, maxLon, maxLat] = r.box;
  const [x0, y1] = project([minLon, minLat]);
  const [x1, y0] = project([maxLon, maxLat]);
  const extraPool = EXTRA_NAMES[r.id] || [];
  let attempts = 0;
  while (regionCounts[r.id] < r.count && attempts < 4000) {
    attempts++;
    // Pick best of K random candidates inside the region box & landmass polygon
    const K = 20;
    let best = null, bestScore = -1;
    for (let k = 0; k < K; k++) {
      const tx = x0 + rand() * (x1 - x0);
      const ty = y0 + rand() * (y1 - y0);
      if (!isOnLand([tx, ty], landId)) continue;
      // Avoid crowding near existing seeds in the same island/mainland
      let minD2 = Infinity;
      for (const s of seeds) {
        if (s.landId !== landId) continue;
        const d2 = distSq([tx, ty], [s.x, s.y]);
        if (d2 < minD2) minD2 = d2;
      }
      if (minD2 > bestScore) {
        bestScore = minD2;
        best = [tx, ty];
      }
    }
    if (!best) {
      // Slightly widen search box if tight
      const pad = 22;
      const tx = (x0 - pad) + rand() * ((x1 - x0) + 2 * pad);
      const ty = (y0 - pad) + rand() * ((y1 - y0) + 2 * pad);
      if (isOnLand([tx, ty], landId)) best = [tx, ty];
    }
    if (best) {
      const idx = regionCounts[r.id];
      const name = uniqueName(null, extraPool, idx);
      regionCounts[r.id]++;
      seeds.push({
        name, x: best[0], y: best[1],
        regionId: r.id,
        owner: r.owner,
        isCapital: false,
        isSacred: false,
        isPort: false,
        devBoost: 0,
        isLanka: landId === 1,
        landId,
        isAnchor: false,
        fixedOwner: false,
      });
    }
  }
}

console.log(`Generated ${seeds.length} seeds (target ${TARGET_PROVS}).`);
if (seeds.length !== TARGET_PROVS) {
  throw new Error(`Expected ${TARGET_PROVS} seeds, got ${seeds.length}`);
}

// ---------------------------------------------------------------------------
// 8. HALF-PLANE CLIPPING VORONOI + LLOYD RELAXATION (3 passes)
//    Add subtle coastal barrier ghost seeds just outside narrow gulfs
// ---------------------------------------------------------------------------
function clipHalfPlane(poly, a, b, c) {
  // Keep points where a*x + b*y <= c
  if (poly.length === 0) return [];
  const out = [];
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const p1 = poly[i];
    const p2 = poly[(i + 1) % n];
    const d1 = a * p1[0] + b * p1[1] - c;
    const d2 = a * p2[0] + b * p2[1] - c;
    const in1 = d1 <= 1e-6;
    const in2 = d2 <= 1e-6;
    if (in1 && in2) {
      out.push(p2);
    } else if (in1 && !in2) {
      const t = d1 / (d1 - d2);
      out.push([p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])]);
    } else if (!in1 && in2) {
      const t = d1 / (d1 - d2);
      out.push([p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])]);
      out.push(p2);
    }
  }
  return out;
}

function polyCentroid(poly) {
  let area = 0, cx = 0, cy = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    const f = x1 * y2 - x2 * y1;
    area += f;
    cx += (x1 + x2) * f;
    cy += (y1 + y2) * f;
  }
  if (Math.abs(area) < 1e-5) {
    return poly.reduce((acc, p) => [acc[0] + p[0] / poly.length, acc[1] + p[1] / poly.length], [0, 0]);
  }
  area *= 0.5;
  return [cx / (6 * area), cy / (6 * area)];
}

// Compute Voronoi cell for seed i within its landmass group (mainland vs Lanka)
function computeVoronoiCells(pts, computeEdges = true) {
  // Build ocean ghost seeds around Gulf of Khambhat, Gulf of Kutch, Palk Strait & outer bbox
  const bbox = [[-40, -40], [MAP_W + 40, -40], [MAP_W + 40, MAP_H + 40], [-40, MAP_H + 40]];
  const cells = [];
  const adjSet = pts.map(() => new Set());
  const sharedEdges = []; // { a, b, p1, p2 }

  for (let i = 0; i < pts.length; i++) {
    const si = pts[i];
    let cell = bbox.map(p => [p[0], p[1]]);
    // Sort neighbors by distance to speed clipping & track which neighbor produced each edge
    const neighbors = [];
    for (let j = 0; j < pts.length; j++) {
      if (i === j) continue;
      if (si.landId !== pts[j].landId) continue;
      const d2 = distSq([si.x, si.y], [pts[j].x, pts[j].y]);
      if (d2 < 560 * 560) neighbors.push({ j, d2 });
    }
    neighbors.sort((u, v) => u.d2 - v.d2);

    // Clip sequentially by perpendicular bisector of (si, sj)
    for (const nb of neighbors) {
      const sj = pts[nb.j];
      const dx = sj.x - si.x;
      const dy = sj.y - si.y;
      const mx = (si.x + sj.x) * 0.5;
      const my = (si.y + sj.y) * 0.5;
      const c = dx * mx + dy * my;
      cell = clipHalfPlane(cell, dx, dy, c);
      if (cell.length < 3) break;
    }
    cells.push(cell);
  }

  if (!computeEdges) return { cells, adjSet, sharedEdges };

  // Detect shared Voronoi edges by checking which neighbor bisector contains each edge midpoint
  // (and ensuring the midpoint actually lies on land for cross-gulf/inland-sea safety!)
  for (let i = 0; i < pts.length; i++) {
    const cell = cells[i];
    const si = pts[i];
    for (let e = 0; e < cell.length; e++) {
      const p1 = cell[e];
      const p2 = cell[(e + 1) % cell.length];
      const mx = (p1[0] + p2[0]) * 0.5;
      const my = (p1[1] + p2[1]) * 0.5;
      const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      if (len < 0.8) continue; // ignore degenerate corner touches

      // Find nearest other seed j equidistant to (mx, my)
      let bestJ = -1;
      const di = Math.hypot(mx - si.x, my - si.y);
      let bestDiff = 0.8;
      for (let j = 0; j < pts.length; j++) {
        if (i === j || pts[j].landId !== si.landId) continue;
        if (Math.abs(pts[j].x - mx) > di + 1.0 || Math.abs(pts[j].y - my) > di + 1.0) continue;
        const dj = Math.hypot(mx - pts[j].x, my - pts[j].y);
        const diff = Math.abs(dj - di);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestJ = j;
        }
      }
      if (bestJ > i) {
        // Verify at least one point along the edge is inside valid land (prevents across-sea leaks)
        const s1 = [p1[0] + (p2[0] - p1[0]) * 0.25, p1[1] + (p2[1] - p1[1]) * 0.25];
        const s2 = [p1[0] + (p2[0] - p1[0]) * 0.75, p1[1] + (p2[1] - p1[1]) * 0.75];
        if (isOnLand([mx, my], si.landId) || isOnLand(s1, si.landId) || isOnLand(s2, si.landId)) {
          adjSet[i].add(bestJ);
          adjSet[bestJ].add(i);
          sharedEdges.push([i, bestJ, Number(p1[0].toFixed(1)), Number(p1[1].toFixed(1)), Number(p2[0].toFixed(1)), Number(p2[1].toFixed(1))]);
        }
      }
    }
  }

  return { cells, adjSet, sharedEdges };
}

// Run Lloyd relaxation iterations (anchoring capital/historical anchors softly so cities stay near true spot!)
for (let pass = 0; pass < 4; pass++) {
  const { cells } = computeVoronoiCells(seeds, false);
  for (let i = 0; i < seeds.length; i++) {
    const s = seeds[i];
    // Clamp vertices roughly toward land when computing centroid (sample clipped grid inside cell bbox)
    const cell = cells[i];
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [vx, vy] of cell) {
      if (vx < minX) minX = vx; if (vx > maxX) maxX = vx;
      if (vy < minY) minY = vy; if (vy > maxY) maxY = vy;
    }
    let sx = 0, sy = 0, cnt = 0;
    const step = 5;
    for (let x = minX; x <= maxX; x += step) {
      for (let y = minY; y <= maxY; y += step) {
        if (pointInPoly([x, y], cell) && isOnLand([x, y], s.landId)) {
          sx += x; sy += y; cnt++;
        }
      }
    }
    if (cnt > 0) {
      const cx = sx / cnt;
      const cy = sy / cnt;
      const weight = s.isCapital ? 0.12 : (s.isAnchor ? 0.25 : 0.72);
      const nx = s.x + (cx - s.x) * weight;
      const ny = s.y + (cy - s.y) * weight;
      if (isOnLand([nx, ny], s.landId)) {
        s.x = nx; s.y = ny;
      }
    }
  }
}

// Final Voronoi pass
const { cells, adjSet, sharedEdges } = computeVoronoiCells(seeds, true);

// Subdivide shared Voronoi edges deterministically with midpoint displacement
// Keyed by canonical unordered quantized endpoints so adjacent provinces share exact vertices (zero gaps!)
function _edgeHash(a, b, salt) {
  let h = 2166136261 ^ salt;
  const vals = [a, b, Math.floor(salt * 31)];
  for (let k = 0; k < vals.length; k++) {
    h = Math.imul(h ^ (vals[k] | 0), 16777619);
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
    h ^= h >>> 15;
  }
  return ((h >>> 0) / 4294967296); // [0, 1)
}

function subdivideOrganicBorders(polyCells) {
  const edgeCache = new Map();
  const qPt = (x, y) => `${Math.round(x * 2)},${Math.round(y * 2)}`;
  const roundHalf = (v) => Math.round(v * 2) / 2;

  function getInteriorPoints(p1, p2) {
    const k1 = qPt(p1[0], p1[1]);
    const k2 = qPt(p2[0], p2[1]);
    if (k1 === k2) return [];
    const flipped = k1 > k2;
    const key = flipped ? `${k2}|${k1}` : `${k1}|${k2}`;
    let cached = edgeCache.get(key);
    if (!cached) {
      const a = flipped ? [p2[0], p2[1]] : [p1[0], p1[1]];
      const b = flipped ? [p1[0], p1[1]] : [p2[0], p2[1]];
      const dx0 = b[0] - a[0];
      const dy0 = b[1] - a[1];
      const baseLen = Math.hypot(dx0, dy0);
      // Skip tiny degenerate corners or far-off outer bbox segments
      const isOuter = (a[0] < -20 || a[0] > MAP_W + 20 || a[1] < -20 || a[1] > MAP_H + 20)
        && (b[0] < -20 || b[0] > MAP_W + 20 || b[1] < -20 || b[1] > MAP_H + 20);
      if (baseLen < 4.5 || isOuter) {
        cached = [];
      } else {
        const depth = baseLen >= 34 ? 3 : 2;
        const seedA = Math.imul(Math.round(a[0] * 2), 73856093) ^ Math.imul(Math.round(a[1] * 2), 19349663);
        const seedB = Math.imul(Math.round(b[0] * 2), 83492791) ^ Math.imul(Math.round(b[1] * 2), 2971215073);
        let pts = [a, b];
        let amp = Math.min(baseLen * 0.135, 3.6);
        for (let lv = 0; lv < depth; lv++) {
          const next = [pts[0]];
          for (let s = 0; s < pts.length - 1; s++) {
            const u = pts[s], v = pts[s + 1];
            const ex = v[0] - u[0], ey = v[1] - u[1];
            const slen = Math.hypot(ex, ey);
            if (slen > 1.2) {
              const nx = -ey / slen, ny = ex / slen;
              const r = _edgeHash(seedA ^ (lv * 97), seedB ^ (s * 131), (lv + 1) * 17 + s * 7);
              // Slight bias away from zero so borders stay visibly hand-drawn
              const signed = (r * 2 - 1);
              const d = signed * Math.min(amp, slen * 0.22);
              next.push([roundHalf((u[0] + v[0]) * 0.5 + nx * d), roundHalf((u[1] + v[1]) * 0.5 + ny * d)]);
            }
            next.push(v);
          }
          pts = next;
          amp *= 0.52;
        }
        cached = pts.slice(1, -1);
      }
      edgeCache.set(key, cached);
    }
    if (!cached.length) return cached;
    return flipped ? cached.slice().reverse() : cached;
  }

  for (let i = 0; i < polyCells.length; i++) {
    const cell = polyCells[i];
    if (cell.length < 3) continue;
    const out = [];
    for (let e = 0; e < cell.length; e++) {
      const p1 = cell[e];
      const p2 = cell[(e + 1) % cell.length];
      out.push([roundHalf(p1[0]), roundHalf(p1[1])]);
      const mid = getInteriorPoints(p1, p2);
      for (let m = 0; m < mid.length; m++) out.push(mid[m]);
    }
    polyCells[i] = out;
  }
  console.log(`Organic borders: subdivided ${edgeCache.size} unique Voronoi edges.`);
}
subdivideOrganicBorders(cells);

// Assign non-fixed filler seeds to the nearest fixed-owner anchor inside the same region (authentic organic borders!)
for (let i = 0; i < seeds.length; i++) {
  const s = seeds[i];
  if (s.fixedOwner) continue;
  let bestOwner = s.owner;
  let bestD = Infinity;
  for (let j = 0; j < seeds.length; j++) {
    const o = seeds[j];
    if (!o.fixedOwner || o.landId !== s.landId) continue;
    // Strong preference for same-region anchors so kingdoms stay historically coherent
    const regionBias = (o.regionId === s.regionId) ? 0.52 : 1.15;
    const d = Math.hypot(s.x - o.x, s.y - o.y) * regionBias;
    if (d < bestD) { bestD = d; bestOwner = o.owner; }
  }
  s.owner = bestOwner;
}

// Smooth isolated non-capital enclaves (EU4-clean contiguous borders!)
for (let pass = 0; pass < 3; pass++) {
  for (let i = 0; i < seeds.length; i++) {
    const s = seeds[i];
    if (s.isCapital || s.isSacred) continue;
    const nbs = Array.from(adjSet[i]);
    if (nbs.length === 0) continue;
    const counts = {};
    let same = 0;
    for (const j of nbs) {
      const o = seeds[j].owner;
      counts[o] = (counts[o] || 0) + 1;
      if (o === s.owner) same++;
    }
    if (same <= 1) {
      let bestO = s.owner, bestC = 0;
      for (const [o, c] of Object.entries(counts)) {
        if (c > bestC) { bestC = c; bestO = o; }
      }
      if (bestC >= 2) s.owner = bestO;
    }
  }
}
// Fold any 100%-surrounded non-capital sacred anchor (e.g., Roraima tepui) inside a mythic enclave
for (let i = 0; i < seeds.length; i++) {
  const s = seeds[i];
  if (s.isCapital) continue;
  const nbs = Array.from(adjSet[i]).filter(j => seeds[j].landId === s.landId);
  if (nbs.length >= 3 && nbs.every(j => seeds[j].owner === seeds[nbs[0]].owner && seeds[j].owner !== s.owner)) {
    const encOwner = seeds[nbs[0]].owner;
    if (['el_dorado', 'shambhala', 'agartha', 'latveria', 'graustark'].includes(encOwner)) {
      s.owner = encOwner;
    }
  }
}

// Explicit Strait Crossings & Sea Lanes
const byName = (n) => seeds.findIndex(s => s.name === n);
function linkPair(a, b) {
  if (a >= 0 && b >= 0 && a !== b) {
    adjSet[a].add(b);
    adjSet[b].add(a);
  }
}
const rameswaram = byName('Rameswaram');
const mannar = byName('Mannar');
const jaffna = byName('Jaffna');
const nagapattinam = byName('Nagapattinam');
const trincomalee = byName('Trincomalee');
const vesali = byName('Vesali');
const pegu = byName('Pegu');
const hormuz = byName('Hormuz');
const gwadar = byName('Gwadar');
const debal = byName('Debal');
const somnath = byName('Somnath');
// v1.6 Mediterranean & Red Sea straits
const constantinople = byName('Constantinople');
const nicomedia = byName('Nicomedia');
const gallipoli = byName('Gallipoli');
const smyrna = byName('Smyrna');
const alexandria = byName('Alexandria');
const limassol = byName('Limassol');
const famagusta = byName('Famagusta');
const acre = byName('Acre');
const antioch = byName('Antioch');
const quseir = byName('Quseir');
const jeddah = byName('Jeddah');

const SEA_LANE_DEFS = [
  [rameswaram, mannar, 'strait'],
  [rameswaram, jaffna, 'strait'],
  [nagapattinam, trincomalee, 'strait'],
  // Bay of Bengal sea lanes (v1.3)
  [nagapattinam, vesali, 'sea'],
  [nagapattinam, pegu, 'sea'],
  // Arabian Sea lanes (v1.3)
  [hormuz, gwadar, 'sea'],
  [hormuz, debal, 'sea'],
  [hormuz, somnath, 'sea'],
  // Bosphorus & Aegean straits (v1.6)
  [constantinople, nicomedia, 'strait'],
  [gallipoli, smyrna, 'strait'],
  // Mediterranean & Cyprus sea lanes (v1.6)
  [alexandria, limassol, 'sea'],
  [limassol, acre, 'sea'],
  [famagusta, antioch, 'sea'],
  // Red Sea crossing (v1.6)
  [quseir, jeddah, 'strait'],
  // v1.7 Europe, Mediterranean & Baltic straits / sea lanes
  [byName('Algeciras'), byName('Tangier'), 'strait'],
  [byName('Algeciras'), byName('Ceuta'), 'strait'],
  [byName('Dover'), byName('Calais'), 'strait'],
  [byName('Messina'), byName('Reggio Calabria'), 'strait'],
  [byName('Otranto'), byName('Valona'), 'strait'],
  [byName('Brindisi'), byName('Durazzo'), 'strait'],
  [byName('Trapani'), byName('Tunis'), 'sea'],
  [byName('Mazara'), byName('Mahdia'), 'sea'],
  [byName('Syracuse'), byName('Alexandria'), 'sea'],
  [byName('Candia'), byName('Alexandria'), 'sea'],
  [byName('Palermo'), byName('Cagliari'), 'sea'],
  [byName('Olbia'), byName('Bonifacio'), 'strait'],
  [byName('Bastia'), byName('Pisa'), 'sea'],
  [byName('Palma'), byName('Valencia'), 'sea'],
  [byName('Alcudia'), byName('Barcelona'), 'sea'],
  [byName('Kissamos'), byName('Monemvasia'), 'sea'],
  [byName('Rhodes'), byName('Ephesus'), 'strait'],
  [byName('Lindos'), byName('Attaleia'), 'sea'],
  [byName('Dublin'), byName('Bangor Wales'), 'strait'],
  [byName('Belfast'), byName('Ayr'), 'strait'],
  [byName('Wexford'), byName('Pembroke'), 'strait'],
  [byName('Roskilde'), byName('Aarhus'), 'strait'],
  [byName('Ringsted'), byName('Ribe'), 'strait'],
  [byName('Copenhagen'), byName('Malmo'), 'strait'],
  // v1.8 Korea Strait, Japan, Luzon/Formosa, Malacca, Sunda, Wallacea, Torres & Bass Straits
  // Korea Strait & Jeju
  [byName('Busan'), byName('Tsushima'), 'strait'],
  [byName('Tsushima'), byName('Hakata'), 'strait'],
  [byName('Mokpo'), byName('Tamna'), 'strait'],
  [byName('Haenam'), byName('Tamna'), 'strait'],
  // Japan Internal Straits
  [byName('Hakata'), byName('Shimonoseki'), 'strait'],
  [byName('Kokura'), byName('Shimonoseki'), 'strait'],
  [byName('Oita'), byName('Matsuyama'), 'strait'],
  [byName('Oita'), byName('Uwajima'), 'strait'],
  [byName('Imabari'), byName('Hiroshima'), 'strait'],
  [byName('Takamatsu'), byName('Okayama'), 'strait'],
  [byName('Tokushima'), byName('Wakayama'), 'strait'],
  [byName('Aomori'), byName('Hakodate'), 'strait'],
  [byName('Mutsu'), byName('Matsumae'), 'strait'],
  // Formosa & Luzon Straits
  [byName('Fuzhou'), byName('Taipei'), 'sea'],
  [byName('Quanzhou'), byName('Tainan'), 'sea'],
  [byName('Kaohsiung'), byName('Laoag'), 'strait'],
  [byName('Tainan'), byName('Vigan'), 'sea'],
  // Maritime Silk Road / South China Sea
  [byName('Quanzhou'), byName('Van Don'), 'sea'],
  [byName('Nagapattinam'), byName('Kedah'), 'sea'],
  // Strait of Malacca & Sunda Strait
  [byName('Pasai'), byName('Kedah'), 'strait'],
  [byName('Medan'), byName('Penang'), 'strait'],
  [byName('Siak'), byName('Malacca'), 'strait'],
  [byName('Jambi'), byName('Malacca'), 'strait'],
  [byName('Palembang'), byName('Temasek'), 'strait'],
  [byName('Lampung'), byName('Banten'), 'strait'],
  // Java, Bali, Borneo, Philippines, Sulawesi & Moluccas
  [byName('Banyuwangi'), byName('Buleleng'), 'strait'],
  [byName('Banyuwangi'), byName('Bedulu'), 'strait'],
  [byName('Palembang'), byName('Pontianak'), 'sea'],
  [byName('Temasek'), byName('Santubong'), 'sea'],
  [byName('Sunda Kelapa'), byName('Tanjungpura'), 'sea'],
  [byName('Surabaya'), byName('Banjarmasin'), 'sea'],
  [byName('Brunei'), byName('Tondo'), 'sea'],
  [byName('Kudat'), byName('Zamboanga'), 'sea'],
  [byName('Sandakan'), byName('Zamboanga'), 'sea'],
  [byName('Batangas'), byName('Cagayan'), 'sea'],
  [byName('Legazpi'), byName('Surigao'), 'strait'],
  [byName('Naga'), byName('Butuan'), 'sea'],
  [byName('Tarakan'), byName('Palu'), 'sea'],
  [byName('Balikpapan'), byName('Makassar'), 'sea'],
  [byName('Banjarmasin'), byName('Makassar'), 'sea'],
  [byName('Surabaya'), byName('Makassar'), 'sea'],
  [byName('Manado'), byName('Sarangani'), 'sea'],
  [byName('Manado'), byName('Ternate'), 'sea'],
  [byName('Kendari'), byName('Ambon'), 'sea'],
  [byName('Jailolo'), byName('Sorong'), 'strait'],
  [byName('Seram'), byName('Fakfak'), 'sea'],
  [byName('Seram'), byName('Kaimana'), 'sea'],
  // Torres Strait, Arafura Sea & Bass Strait
  [byName('Daru'), byName('Cape York'), 'strait'],
  [byName('Merauke'), byName('Cape York'), 'strait'],
  [byName('Port Moresby'), byName('Cooktown'), 'sea'],
  [byName('Makassar'), byName('Larrakia'), 'sea'],
  [byName('Seram'), byName('Yirrkala'), 'sea'],
  [byName('Narrm'), byName('Launceston'), 'strait'],
  [byName('Gippsland'), byName('St Helens'), 'strait'],
  [byName('Warrnambool'), byName('Burnie'), 'strait'],
  // v1.9 Trans-Saharan Caravan Routes & Indian Ocean / Red Sea African Sea Lanes
  // Trans-Saharan Caravan Routes (Maghreb <-> Ghana / Mali / Songhai / Kanem-Bornu / Egypt)
  [byName('Marrakesh'), byName('Sijilmasa'), 'caravan'],
  [byName('Sijilmasa'), byName('Taghaza'), 'caravan'],
  [byName('Taghaza'), byName('Timbuktu'), 'caravan'],
  [byName('Sijilmasa'), byName('Awdaghost'), 'caravan'],
  [byName('Awdaghost'), byName('Koumbi Saleh'), 'caravan'],
  [byName('Chinguetti'), byName('Tekrur'), 'caravan'],
  [byName('Fez'), byName('Touat'), 'caravan'],
  [byName('Touat'), byName('Gao'), 'caravan'],
  [byName('Gao'), byName('Agadez'), 'caravan'],
  [byName('Agadez'), byName('Kano'), 'caravan'],
  [byName('Tripoli Maghreb'), byName('Ghadames'), 'caravan'],
  [byName('Ghadames'), byName('Murzuq'), 'caravan'],
  [byName('Murzuq'), byName('Bilma'), 'caravan'],
  [byName('Bilma'), byName('Njimi'), 'caravan'],
  [byName('Kharga'), byName('Kufra'), 'caravan'],
  [byName('Kufra'), byName('Murzuq'), 'caravan'],
  // Red Sea & Gulf of Aden Crossings
  [byName('Jeddah'), byName('Suakin'), 'strait'],
  [byName('Jeddah'), byName('Massawa'), 'strait'],
  [byName('Aden'), byName('Zeila'), 'strait'],
  [byName('Aden'), byName('Berbera'), 'sea'],
  // Indian Ocean Monsoon Sea Lanes (Swahili Coast / Mogadishu / Madagascar <-> Yemen / Oman / Gujarat / Malabar)
  [byName('Aden'), byName('Mogadishu'), 'sea'],
  [byName('Dhofar'), byName('Mogadishu'), 'sea'],
  [byName('Muscat'), byName('Mogadishu'), 'sea'],
  [byName('Muscat'), byName('Kilwa'), 'sea'],
  [byName('Somnath'), byName('Mogadishu'), 'sea'],
  [byName('Somnath'), byName('Mombasa'), 'sea'],
  [byName('Somnath'), byName('Kilwa'), 'sea'],
  [byName('Calicut'), byName('Kilwa'), 'sea'],
  [byName('Quilon'), byName('Vohemar'), 'sea'],
  // Swahili Straits, Zanzibar, Pemba, Comoros & Madagascar Channel
  [byName('Bagamoyo'), byName('Unguja'), 'strait'],
  [byName('Dar es Salaam'), byName('Unguja'), 'strait'],
  [byName('Tanga'), byName('Pemba Isl'), 'strait'],
  [byName('Unguja'), byName('Pemba Isl'), 'strait'],
  [byName('Kilwa'), byName('Ngazidja'), 'sea'],
  [byName('Ngazidja'), byName('Mahajanga'), 'sea'],
  [byName('Anjouan'), byName('Nosy Be'), 'sea'],
  [byName('Mozambique Isl'), byName('Mahajanga'), 'sea'],
  [byName('Sofala'), byName('Morondava'), 'sea'],
  [byName('Inhambane'), byName('Toliara'), 'sea'],
  // v2.0 Caribbean Islands, North Atlantic Stepping Stones, Bering Strait & Strait of Magellan
  // Caribbean Islands
  [byName('Habana'), byName('Calusa'), 'sea'],
  [byName('Grand Bahama'), byName('Tequesta'), 'sea'],
  [byName('Lucaya'), byName('Habana'), 'strait'],
  [byName('Inagua'), byName('Baracoa'), 'strait'],
  [byName('Guanahacabibes'), byName('Tulum'), 'sea'],
  [byName('Baracoa'), byName('Marien'), 'strait'],
  [byName('Santiago Cuba'), byName('Xaymaca'), 'strait'],
  [byName('Trinidad Cuba'), byName('Montego'), 'sea'],
  [byName('Higuey'), byName('Mayaguez'), 'strait'],
  [byName('Boriken'), byName('Antigua'), 'strait'],
  [byName('Grenada'), byName('Kairi'), 'strait'],
  [byName('Kairi'), byName('Orinoco Delta'), 'strait'],
  [byName('San Fernando'), byName('Orinoco Delta'), 'strait'],
  [byName('Maguana'), byName('Tayrona'), 'sea'],
  // North Atlantic Stepping Stones (Norway <-> Iceland <-> Greenland <-> Vinland <-> Canada)
  [byName('Bergen'), byName('Holar'), 'sea'],
  [byName('Nidaros'), byName('Holar'), 'sea'],
  [byName('Reykjavik'), byName('Gardar'), 'sea'],
  [byName('Brattahlid'), byName('Vinland'), 'sea'],
  [byName('Vinland'), byName('Labrador'), 'strait'],
  [byName('Beothuk'), byName('Gaspe'), 'strait'],
  [byName('Beothuk'), byName('Halifax'), 'sea'],
  // Bering Strait (REAL Siberia/Chukotka <-> Alaska, wrapped across antimeridian!)
  [byName('Uelen'), byName('Nome'), 'wrap'],
  [byName('Anadyr'), byName('Bethel'), 'wrap'],
  [byName('Petropavlovsk'), byName('Nemuro'), 'strait'],
  [byName('Nikolaevsk'), byName('Wakkanai'), 'strait'],
  // Strait of Magellan (Patagonia <-> Tierra del Fuego)
  [byName('Punta Arenas'), byName('Selknam'), 'strait'],
  [byName('Rio Gallegos'), byName('Selknam'), 'strait'],
  // v2.1 Missing Corners: Ryukyu, Maldives, Andaman & Nicobar, Socotra, New Zealand & Polynesia
  [byName('Kagoshima'), byName('Amami'), 'strait'],
  [byName('Amami'), byName('Okinawa'), 'strait'],
  [byName('Okinawa'), byName('Taipei'), 'sea'],
  [byName('Quilon'), byName('Male'), 'sea'],
  [byName('Galle'), byName('Male'), 'sea'],
  [byName('Male'), byName('Addu'), 'strait'],
  [byName('Bassein'), byName('Andaman'), 'sea'],
  [byName('Nagapattinam'), byName('Andaman'), 'sea'],
  [byName('Andaman'), byName('Nicobar'), 'strait'],
  [byName('Nicobar'), byName('Lamuri'), 'strait'],
  [byName('Aden'), byName('Socotra'), 'sea'],
  [byName('Dhofar'), byName('Socotra'), 'sea'],
  [byName('Guardafui'), byName('Socotra'), 'strait'],
  [byName('Te Whanganui'), byName('Whakatu'), 'strait'],
  [byName('Warrane'), byName('Tamaki'), 'sea'],
  [byName('Nipaluna'), byName('Awarua'), 'sea'],
  [byName('Tamaki'), byName('Tongatapu'), 'wrap'],
  [byName('Tongatapu'), byName('Samoa'), 'strait'],
  [byName('Samoa'), byName('Hawaii'), 'sea'],
  [byName('Hawaii'), byName('Maui'), 'strait'],
  [byName('Maui'), byName('Oahu'), 'strait'],
  [byName('Oahu'), byName('Unalaska'), 'sea'],
  [byName('Hawaii'), byName('Chumash'), 'sea'],
  // v2.2 Mythic Realms: Atlantis <-> Eumelos <-> Iberia / Ireland / Maghreb / North America
  [byName('Ochre Bay'), byName('Aurelia East'), 'strait'],
  [byName('Kernos'), byName('Nautilus Cay'), 'strait'],
  [byName('Pillaria'), byName('Eumelia'), 'strait'],
  [byName('Pelagos East'), byName('Lisbon'), 'sea'],
  [byName('Albatross'), byName('Porto'), 'sea'],
  [byName('Eumelia'), byName('Cadiz'), 'sea'],
  [byName('Aetheris'), byName('Galway'), 'sea'],
  [byName('Gadeiros'), byName('Cork'), 'sea'],
  [byName('Pillar View'), byName('Limerick'), 'sea'],
  [byName('Eumelia'), byName('Tangier'), 'sea'],
  [byName('Pelagos East'), byName('Rabat'), 'sea'],
  [byName('Pillaria'), byName('Taroudant'), 'sea'],
  [byName('Chalcos'), byName('Halifax'), 'sea'],
  [byName('Anvilia'), byName('Beothuk'), 'sea'],
  [byName('Orichalcum'), byName('Penobscot'), 'sea'],
  [byName('Atlas Gate'), byName('Grand Bahama'), 'sea'],
  // Mu Empire <-> Polynesia / Luggnagg / Japan / Australia / Andes
  [byName('Raro'), byName('Hawaii'), 'sea'],
  [byName('Maha Mu'), byName('Samoa'), 'strait'],
  [byName('Ualana'), byName('Tongatapu'), 'strait'],
  [byName('Maha Mu'), byName('Lillip Reach'), 'wrap'],
  [byName('Raro'), byName('Choshi'), 'wrap'],
  [byName('Moorea Mu'), byName('Warrane'), 'wrap'],
  [byName('Ualana'), byName('Meanjin'), 'wrap'],
  [byName('Koro Mu'), byName('Chan Chan'), 'sea'],
  [byName('Kahiki'), byName('Nazca'), 'sea'],
  [byName('Nukuhiva'), byName('Pachacamac'), 'sea'],
  // Luggnagg <-> Heian Japan & Hokkaido
  [byName('Kumo Bay'), byName('Choshi'), 'strait'],
  [byName('Traldragdubb'), byName('Sendai'), 'sea'],
  [byName('Nami'), byName('Nemuro'), 'sea'],
  [byName('Clumegnig'), byName('Odawara'), 'sea'],
  // Madripoor <-> Strait of Malacca / Srivijaya / Borneo
  [byName('Riau Gate'), byName('Temasek'), 'strait'],
  [byName('Cinder Cove'), byName('Palembang'), 'strait'],
  [byName('Princess Bar'), byName('Jambi'), 'strait'],
  [byName('Pearl Reach'), byName('Pontianak'), 'strait'],
  [byName('Lotus Dock'), byName('Malacca'), 'sea'],
  [byName('Tiger Quay'), byName('Santubong'), 'sea'],
  // v2.3 Westeros <-> Atlantis / Ireland / Britain / North America & Iron Islands straits
  [byName('Gulltown'), byName('Anvilia'), 'sea'],
  [byName("King's Landing"), byName('Orichalcum'), 'sea'],
  [byName('Dragonstone'), byName('Chalcos'), 'sea'],
  [byName("Storm's End"), byName('Atlas Gate'), 'sea'],
  [byName('Sunspear'), byName('Atlas Gate'), 'sea'],
  [byName('White Harbor'), byName('Gadeiros'), 'sea'],
  [byName('Eastwatch'), byName('Galway'), 'sea'],
  [byName('White Harbor'), byName('Cork'), 'sea'],
  [byName('Hardhome'), byName('Reykjavik'), 'sea'],
  [byName('Bear Island'), byName('Beothuk'), 'strait'],
  [byName('White Harbor'), byName('Halifax'), 'sea'],
  [byName('Pyke'), byName('Chesapeake'), 'sea'],
  [byName('Lannisport'), byName('Roanoke'), 'sea'],
  [byName('Oldtown'), byName('Tequesta'), 'sea'],
  [byName('Sunspear'), byName('Antigua'), 'sea'],
  [byName('Pyke'), byName('Lannisport'), 'strait'],
  [byName('Great Wyk'), byName('Casterly Rock'), 'strait'],
  [byName('Harlaw'), byName('Fair Isle'), 'strait'],
  [byName('Old Wyk'), byName('Kayce'), 'strait'],
  // v2.4 Middle-earth <-> South America, Southern Africa, Atlantis & Westeros
  [byName('Grey Havens'), byName('Salvador'), 'sea'],
  [byName('Dol Amroth'), byName('Guanabara'), 'sea'],
  [byName('Dol Amroth'), byName('Porto Alegre'), 'sea'],
  [byName('Umbar'), byName('Montevideo'), 'sea'],
  [byName('Umbar'), byName('Mar del Plata'), 'sea'],
  [byName('Iron Hills'), byName('Luanda'), 'sea'],
  [byName('Barad-dur'), byName('Benguela'), 'sea'],
  [byName('Pelargir'), byName('Walvis'), 'sea'],
  [byName('Umbar'), byName('Hui Gaeb'), 'sea'],
  [byName('Harondor'), byName('Agulhas'), 'sea'],
  [byName('Grey Havens'), byName('Atlas Gate'), 'sea'],
  [byName('Fornost'), byName('Pillaria'), 'sea'],
  [byName('Iron Hills'), byName('Eumelia'), 'sea'],
  [byName('Grey Havens'), byName('Sunspear'), 'sea'],
  [byName('Fornost'), byName('Starfall'), 'sea'],
  [byName('Grey Havens'), byName('Oldtown'), 'sea'],
  // v2.6 Warhammer Old World <-> South America, Mu, Southern Australia / NZ & Internal Straits
  [byName('Karaz-a-Karak'), byName('Nazca'), 'sea'],
  [byName('Karak Azul'), byName('Arica'), 'sea'],
  [byName('Volksgrad'), byName('Pachacamac'), 'sea'],
  [byName('Black Crag'), byName('Valparaiso'), 'sea'],
  [byName('Karak Eight Peaks'), byName('Arauco'), 'sea'],
  [byName('Ekrund'), byName('Chiloe'), 'sea'],
  [byName('Graeling Hold'), byName('Koro Mu'), 'sea'],
  [byName('Couronne'), byName('Kahiki'), 'sea'],
  [byName('Bordeleaux'), byName('Raivavae'), 'sea'],
  [byName('Magritta'), byName('Naacal'), 'sea'],
  [byName('Sartosa'), byName('Lemura'), 'sea'],
  [byName('Magritta'), byName('Warrane'), 'wrap'],
  [byName('Sartosa'), byName('Narrm'), 'wrap'],
  [byName('Black Crag'), byName('Nipaluna'), 'wrap'],
  [byName('Luccini'), byName('Awarua'), 'wrap'],
  [byName('Bilbali'), byName('Tamaki'), 'wrap'],
  [byName('Sartosa'), byName('Luccini'), 'strait'],
  [byName('Sartosa'), byName('Remas'), 'strait'],
  [byName('Sartosa'), byName('Magritta'), 'sea'],
  [byName('Marienburg'), byName('Graeling Hold'), 'strait'],
  [byName('Salzenmund'), byName('Vanaheimling'), 'strait'],
  [byName('Couronne'), byName('Bjornling'), 'sea'],
];
const seaLanes = [];
for (const [a, b, kind] of SEA_LANE_DEFS) {
  if (a >= 0 && b >= 0 && a !== b) {
    linkPair(a, b);
    seaLanes.push([a, b, kind]);
  }
}
console.log(`Added ${seaLanes.length} explicit sea-lane/strait edges.`);
// Ensure Kutch & Kathiawar stay connected
linkPair(byName('Bhuj'), byName('Dwarka'));
linkPair(byName('Bhuj'), byName('Jamnagar'));
linkPair(byName('Bhavnagar'), byName('Bharuch'));

// Guarantee single connected component across all 500 provinces!
function getComponents() {
  const seen = new Array(seeds.length).fill(false);
  const comps = [];
  for (let i = 0; i < seeds.length; i++) {
    if (seen[i]) continue;
    const q = [i]; seen[i] = true; const comp = [i];
    while (q.length) {
      const u = q.shift();
      for (const v of adjSet[u]) {
        if (!seen[v]) { seen[v] = true; q.push(v); comp.push(v); }
      }
    }
    comps.push(comp);
  }
  return comps;
}
let comps = getComponents();
while (comps.length > 1) {
  comps.sort((a, b) => b.length - a.length);
  const main = comps[0];
  const minor = comps[1];
  let bestU = -1, bestV = -1, bestD = Infinity;
  for (const u of main) {
    for (const v of minor) {
      const d = distSq([seeds[u].x, seeds[u].y], [seeds[v].x, seeds[v].y]);
      if (d < bestD) { bestD = d; bestU = u; bestV = v; }
    }
  }
  console.log(`Bridging disconnected component (${minor.length} provs): ${seeds[bestU].name} <-> ${seeds[bestV].name}`);
  linkPair(bestU, bestV);
  comps = getComponents();
}

// ---------------------------------------------------------------------------
// 9. TERRAIN, RIVERS, COAST, DEVELOPMENT, TRADE GOODS
// ---------------------------------------------------------------------------
const RIVERS_XY = Object.fromEntries(
  Object.entries(RIVERS_LL).map(([k, arr]) => [k, arr.map(project)])
);

function minDistToRivers(pt) {
  let minD = Infinity;
  for (const pts of Object.values(RIVERS_XY)) {
    for (let i = 0; i < pts.length - 1; i++) {
      const d = Math.sqrt(distToSegSq(pt, pts[i], pts[i + 1]));
      if (d < minD) minD = d;
    }
  }
  return minD;
}

function unproject(x, y) {
  const xr = x / WORLD_SCALE + NE_X_MIN;
  const yr = NE_Y_MAX - y / WORLD_SCALE;
  return neInverse(xr, yr);
}

function classifyTerrain(s, nearRiver, nearCoast) {
  const [lon, lat] = unproject(s.x, s.y);
  const eurT = classifyEurTerrain(s, lon, lat, nearRiver, nearCoast, rand);
  if (eurT) return eurT;
  const v18T = classifyV18Terrain(s, lon, lat, nearRiver, nearCoast, rand);
  if (v18T) return v18T;
  const afrT = classifyAfricaTerrain(s, lon, lat, nearRiver, nearCoast, rand);
  if (afrT) return afrT;
  const ameT = classifyAmericasTerrain(s, lon, lat, nearRiver, nearCoast, rand);
  if (ameT) return ameT;
  const v21T = classifyV21Terrain(s, lon, lat, nearRiver, nearCoast, rand);
  if (v21T) return v21T;
  const v22T = classifyV22Terrain(s, lon, lat, nearRiver, nearCoast, rand);
  if (v22T) return v22T;
  const wT = classifyWesterosTerrain(s, lon, lat, nearRiver, nearCoast, rand);
  if (wT) return wT;
  const meT = classifyMiddleEarthTerrain(s, lon, lat, nearRiver, nearCoast, rand);
  if (meT) return meT;
  const whT = classifyWarhammerTerrain(s, lon, lat, nearRiver, nearCoast, rand);
  if (whT) return whT;
  // v1.6 Middle East, Anatolia, Levant, Mesopotamia, Arabia, Egypt & Caucasus terrain
  if (s.regionId === 'anatolia_rum') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    if (lon > 36.8 || lat > 40.6 || (lat < 37.3 && lon > 29.0 && lon < 35.8)) return 'Mountains';
    return (lon < 30.8) ? 'Hills' : 'Plains';
  }
  if (s.regionId === 'levant_syria') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    if (lon > 37.2 && lat < 35.5) return 'Desert';
    return (lat > 33.4 && lon < 36.4) ? 'Hills' : (lat < 32.6 ? 'Hills' : 'Plains');
  }
  if (s.regionId === 'mesopotamia_iraq') {
    if (nearCoast) return 'Marsh';
    if (nearRiver) return 'Farmland';
    if (lat > 36.2 || lon > 45.2) return 'Hills';
    return 'Desert';
  }
  if (s.regionId === 'arabia_hejaz') {
    if (nearCoast && (lat < 26.8 && lon > 49.0 || lat < 17.5)) return 'Coast';
    if (lat < 16.5 && lon < 45.5) return 'Mountains';
    if (lon < 41.5 && lat > 19.0 && lat < 26.5) return 'Hills';
    return 'Desert';
  }
  if (s.regionId === 'egypt_nile') {
    if (nearRiver) return 'Farmland';
    if (nearCoast) return 'Coast';
    return (lon > 33.0 && lat < 29.2) ? 'Hills' : 'Desert';
  }
  if (s.regionId === 'caucasus_armenia') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Hills';
    return 'Mountains';
  }
  // v1.5 Kievan Rus', Volga Bulgaria, Desht-i Kipchak Steppe, Mongol Steppe & Urals/Siberia terrain
  if (s.regionId === 'kievan_rus') {
    if (nearRiver) return 'Farmland';
    if (lat > 54.0 || lon < 30.0) return 'Forest';
    return (lat < 50.6 && lon > 31.5) ? 'Plains' : (rand() < 0.55 ? 'Forest' : 'Plains');
  }
  if (s.regionId === 'volga_bulgaria') {
    if (nearRiver) return 'Farmland';
    return (lat > 55.2 || lon > 53.5) ? 'Forest' : (rand() < 0.4 ? 'Forest' : 'Plains');
  }
  if (s.regionId === 'cuman_kipchak_steppe') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Plains';
    if (lon > 48.0 && lon < 62.0 && lat < 46.5) return 'Desert';
    if (lon > 58.0 && lon < 74.0 && lat < 48.5) return 'Desert';
    return (lon > 40.0 && lat < 44.5) ? 'Mountains' : 'Plains';
  }
  if (s.regionId === 'mongol_northern_steppe') {
    if (nearRiver) return 'Plains';
    if (lon < 92.0 && lat < 50.0) return 'Mountains';
    if (lat > 52.0) return 'Forest';
    return (lon > 94.0 && lat < 48.5) ? 'Hills' : 'Plains';
  }
  if (s.regionId === 'ural_siberia_edge') {
    if (nearRiver) return 'Forest';
    if (lon > 57.5 && lon < 61.5) return 'Mountains';
    return (lat > 54.5 || lon > 64.0) ? 'Forest' : 'Plains';
  }
  // v1.4 China, Manchuria & Inner Mongolia Steppe terrain
  if (s.regionId === 'north_china_yellow') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    return (lon < 113.5 && lat > 35.0) ? 'Hills' : 'Plains';
  }
  if (s.regionId === 'yangtze_jiangnan') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    return (lat < 29.8 && lon > 113.8) ? 'Hills' : (rand() < 0.35 ? 'Forest' : 'Plains');
  }
  if (s.regionId === 'sichuan_basin') {
    if (nearRiver) return 'Farmland';
    return (lon < 103.5 || lat > 32.0 || lat < 28.8) ? 'Mountains' : 'Hills';
  }
  if (s.regionId === 'south_china_lingnan') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    return (lon < 112.0 && lat < 23.6) ? 'Jungle' : (rand() < 0.5 ? 'Hills' : 'Forest');
  }
  if (s.regionId === 'yunnan_dali') {
    if (lat > 26.2 || lon < 99.6) return 'Mountains';
    return rand() < 0.5 ? 'Hills' : 'Jungle';
  }
  if (s.regionId === 'western_xia_gansu') {
    if (nearRiver) return 'Farmland';
    if (lat < 37.8 && lon < 103.0) return 'Mountains';
    return (lat > 38.6 || lon < 101.0) ? 'Desert' : 'Plains';
  }
  if (s.regionId === 'liao_manchuria') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Plains';
    return (lon > 121.0 && lat > 41.0) ? 'Forest' : (lat > 43.2 ? 'Plains' : 'Hills');
  }
  if (s.regionId === 'inner_mongolia_steppe') {
    if (nearRiver) return 'Plains';
    return (lat < 43.2 && lon < 108.0) ? 'Desert' : 'Plains';
  }
  // v1.3 Persia, Khorasan, Transoxiana & Azerbaijan terrain
  if (s.regionId === 'khorasan_nishapur') {
    if (nearRiver) return 'Farmland';
    if (lat > 36.2 && lon < 56.5) return 'Mountains';
    if (lat < 35.0 && lon < 58.2) return 'Desert';
    return (lat > 36.0 && lon > 56.5) ? 'Hills' : 'Plains';
  }
  if (s.regionId === 'transoxiana_sogdiana') {
    if (nearRiver) return 'Farmland';
    if (lon > 70.2 || lat < 38.6) return 'Mountains';
    if (lon < 65.5 && lat > 40.4) return 'Desert';
    return 'Plains';
  }
  if (s.regionId === 'khwarazm_oxus') {
    if (nearRiver) return 'Farmland';
    return (lat > 41.2 && lon > 58.0 && lon < 61.5) ? 'Marsh' : 'Desert';
  }
  if (s.regionId === 'fars_isfahan') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    if (lon > 52.8 && lat > 31.2) return 'Desert';
    return (lon < 51.0 || lat < 30.8) ? 'Mountains' : 'Hills';
  }
  if (s.regionId === 'kerman_hormuz') {
    if (nearCoast) return 'Coast';
    if (lat > 29.0 && lon < 58.5) return 'Hills';
    if (lat < 27.8 && lon > 57.2) return 'Hills';
    return 'Desert';
  }
  if (s.regionId === 'azerbaijan_tabriz') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    if (lon > 49.0 && lat < 37.5) return 'Forest';
    return (lat > 37.0 || lon < 47.2) ? 'Mountains' : 'Hills';
  }
  // v1.2 Tibet, Burma & Southeast Asia terrain
  if (s.regionId === 'tibet_west' || s.regionId === 'tibet_central') {
    if (nearRiver && lat < 30.2 && lon > 86.0 && lon < 95.0) return 'Hills'; // Yarlung Tsangpo fertile valley
    return 'Mountains';
  }
  if (s.regionId === 'arakan_coastal') {
    return nearCoast ? 'Coast' : (lon > 93.8 ? 'Jungle' : 'Forest');
  }
  if (s.regionId === 'irrawaddy_pagan') {
    if (nearRiver && lat < 23.8) return 'Farmland';
    if (lat > 24.5) return 'Mountains';
    return rand() < 0.45 ? 'Forest' : 'Plains';
  }
  if (s.regionId === 'shan_kachin') {
    if (lat > 25.5) return 'Mountains';
    return rand() < 0.55 ? 'Hills' : 'Jungle';
  }
  if (s.regionId === 'mon_lower') {
    if (nearCoast || nearRiver) return (lat > 15.8 ? 'Farmland' : 'Coast');
    return 'Jungle';
  }
  if (s.regionId === 'lanna_siam') {
    if (nearRiver) return 'Farmland';
    return (lon < 99.0 || lat > 19.6) ? 'Hills' : 'Forest';
  }
  // v1.1 Afghanistan & Pakistan terrain
  if (s.regionId === 'baloch_makran') {
    return nearCoast ? 'Coast' : (nearRiver ? 'Plains' : 'Desert');
  }
  if (s.regionId === 'baloch_high') {
    if (lon < 65.5 && lat < 29.8) return 'Desert';
    return (lat > 28.5 || lon > 67.2) ? 'Mountains' : 'Hills';
  }
  if (s.regionId === 'sistan_farah') {
    return nearRiver ? 'Farmland' : (lat < 32.0 ? 'Desert' : 'Plains');
  }
  if (s.regionId === 'kandahar_helmand') {
    if (nearRiver) return 'Farmland';
    if (lat < 31.3) return 'Desert';
    return lat > 32.4 ? 'Hills' : 'Plains';
  }
  if (s.regionId === 'ghor_herat') {
    if (nearRiver) return 'Farmland';
    if (lon > 63.5) return 'Mountains';
    return rand() < 0.5 ? 'Hills' : 'Plains';
  }
  if (s.regionId === 'balkh_badakhshan') {
    if (lon > 69.8) return 'Mountains';
    if (nearRiver) return 'Farmland';
    return lat > 36.2 ? 'Plains' : 'Hills';
  }
  if (s.regionId === 'kabul_ghazni') {
    if (nearRiver && lat > 33.8 && lon > 68.8) return 'Plains';
    return (lat > 34.4 || lon < 68.4) ? 'Mountains' : 'Hills';
  }
  if (s.regionId === 'kp_frontier') {
    if (lat > 34.5) return 'Mountains';
    return nearRiver ? 'Plains' : 'Hills';
  }
  // Himalayas / Karakoram / Ladakh
  if (lat > 33.4 || (lat > 30.8 && lon > 76.4) || (lat > 27.6 && lon > 81.2 && lon < 96.5 && !['assam'].includes(s.regionId))) {
    return 'Mountains';
  }
  if (s.regionId === 'himalaya' || s.regionId === 'nepal' || s.regionId === 'kashmir') {
    return (lat > 32.2 || lon > 78.2) ? 'Mountains' : 'Hills';
  }
  // Thar Desert
  if (lon > 69.2 && lon < 73.6 && lat > 24.6 && lat < 28.9) {
    return nearRiver ? 'Plains' : 'Desert';
  }
  // Sundarbans / Rann of Kutch
  if ((lon > 88.2 && lon < 91.2 && lat < 22.7) || (lon > 68.7 && lon < 71.1 && lat > 23.0 && lat < 24.3)) {
    return 'Marsh';
  }
  // Western Ghats / Malabar / Assam Jungle
  if (s.regionId === 'assam') return nearRiver ? 'Farmland' : (lon > 93.4 || lat < 25.4 ? 'Jungle' : 'Forest');
  if (s.regionId === 'malabar') return nearCoast ? 'Coast' : 'Jungle';
  if (s.regionId === 'konkan') return nearCoast ? 'Coast' : 'Hills';
  if (s.regionId === 'lanka') return nearCoast ? 'Coast' : (lat < 7.6 && lon < 81.1 ? 'Hills' : 'Jungle');
  // Central India forests (Chota Nagpur / Bastar / Satpura)
  if ((s.regionId === 'chedi' || s.regionId === 'odisha') && !nearCoast && !nearRiver) {
    return (lon > 81.5 && lon < 84.8 && lat < 22.5) ? 'Jungle' : (rand() < 0.55 ? 'Forest' : 'Hills');
  }
  if (s.regionId === 'bundelkhand' || s.regionId === 'deccan_c' || s.regionId === 'deccan_n' || s.regionId === 'karnataka') {
    if (nearRiver) return 'Plains';
    if (lon < 76.0 && lat > 12.2 && lat < 19.5) return 'Hills';
    return rand() < 0.35 ? 'Hills' : 'Plains';
  }
  if (s.regionId === 'rajputana') return lon < 73.5 ? 'Desert' : (rand() < 0.45 ? 'Hills' : 'Plains');
  if (s.regionId === 'sindh') return nearRiver ? 'Farmland' : (nearCoast ? 'Marsh' : 'Desert');
  if (s.regionId === 'doab' || s.regionId === 'bihar' || s.regionId === 'bengal' || s.regionId === 'punjab' || s.regionId === 'delhi') {
    return nearRiver ? 'Farmland' : 'Plains';
  }
  if (s.regionId === 'tamil' || s.regionId === 'telangana' || s.regionId === 'gujarat') {
    return nearCoast ? 'Coast' : (nearRiver ? 'Farmland' : 'Plains');
  }
  return 'Plains';
}

const LANDLOCKED_REGIONS = new Set([
  'kashmir', 'himalaya', 'nepal', 'punjab', 'delhi', 'doab', 'bundelkhand', 'malwa',
  'chedi', 'deccan_n', 'deccan_c', 'karnataka', 'rajputana',
  'baloch_high', 'kp_frontier', 'kabul_ghazni', 'kandahar_helmand', 'sistan_farah',
  'ghor_herat', 'balkh_badakhshan',
  'tibet_central', 'tibet_west', 'shan_kachin', 'lanna_siam', 'irrawaddy_pagan',
  'transoxiana_sogdiana', 'khwarazm_oxus',
  'sichuan_basin', 'yunnan_dali', 'western_xia_gansu', 'inner_mongolia_steppe',
  'volga_bulgaria', 'kievan_rus', 'mongol_northern_steppe', 'ural_siberia_edge',
]);

const MAJOR_FORTS = new Set([
  'Chittorgarh', 'Kalinjar', 'Gwalior', 'Ranthambore', 'Devagiri', 'Raichur', 'Bhatinda', 'Lahore',
  'Ghazni', 'Kabul', 'Herat', 'Balkh', 'Kandahar', 'Bust', 'Firozkoh', 'Kalat', 'Quetta', 'Bamiyan', 'Zaranj', 'Khyber', 'Multan',
  'Pagan', 'Lhasa', 'Tsaparang', 'Pegu', 'Thaton', 'Lamphun', 'Vesali', 'Hsenwi', 'Shigatse', 'Sakya', 'Prome',
  'Isfahan', 'Shiraz', 'Rayy', 'Nishapur', 'Merv', 'Samarkand', 'Bukhara', 'Gurganj', 'Tabriz', 'Alamut', 'Kerman', 'Hormuz', 'Bam', 'Qazvin', 'Tabas',
  'Kaifeng', 'Luoyang', 'Changan', 'Taiyuan', 'Daming', 'Jiankang', 'Hangzhou', 'Xiangyang', 'Chengdu', 'Chongqing', 'Quanzhou', 'Guangzhou', 'Dali', 'Xingqing', 'Dunhuang', 'Shangjing', 'Youzhou', 'Datong', 'Liaoyang',
  'Kiev', 'Novgorod', 'Vladimir', 'Suzdal', 'Smolensk', 'Polotsk', 'Halych', 'Chernigov', 'Ryazan', 'Bolgar', 'Bilyar', 'Sarkel', 'Cherson', 'Sharukan', 'Saqsin', 'Otrar', 'Deluun Boldog', 'Baliklig', 'Chingi-Tura',
  'Constantinople', 'Nicaea', 'Iconium', 'Sebasteia', 'Antioch', 'Edessa', 'Jerusalem', 'Acre', 'Damascus', 'Aleppo', 'Baghdad', 'Mosul', 'Cairo', 'Alexandria', 'Mecca', 'Medina', 'Aden', 'Kutaisi', 'Tbilisi', 'Ani', 'Sis', 'Derbent', 'Krak',
  ...EUR_MAJOR_FORTS,
  ...V18_MAJOR_FORTS,
  ...AFRICA_MAJOR_FORTS,
  ...AMERICAS_MAJOR_FORTS,
  ...V21_MAJOR_FORTS,
  ...V22_MAJOR_FORTS,
  ...WESTEROS_MAJOR_FORTS,
  ...MIDDLE_EARTH_MAJOR_FORTS,
  ...WARHAMMER_MAJOR_FORTS,
]);

const provinces = seeds.map((s, i) => {
  const r = regionMap[s.regionId];
  const poly = LAND_POLY_MAP.get(s.landId) || MAINLAND_POLY;
  const coastDist = distToPolyBoundary([s.x, s.y], poly);
  const nearCoast = s.isPort || (coastDist < 13 && !LANDLOCKED_REGIONS.has(s.regionId));
  const riverDist = minDistToRivers([s.x, s.y]);
  const nearRiver = riverDist < 13;
  const terrain = classifyTerrain(s, nearRiver, nearCoast);

  // Authentic EU4-style base Tax/Prod/Manpower
  let baseTax = 2, baseProd = 2, baseMan = 2;
  if (terrain === 'Farmland') { baseTax += 2; baseProd += 1; baseMan += 2; }
  else if (terrain === 'Plains' || terrain === 'Coast') { baseTax += 1; baseProd += 1; baseMan += 1; }
  else if (terrain === 'Mountains' || terrain === 'Desert' || terrain === 'Marsh') { baseTax = 1; baseProd = 1; baseMan = 1; }
  if (nearRiver) { baseTax += 1; baseProd += 1; }
  if (nearCoast) { baseProd += 1; }
  if (s.devBoost > 0) {
    baseTax += Math.ceil(s.devBoost * 0.45);
    baseProd += Math.ceil(s.devBoost * 0.35);
    baseMan += Math.floor(s.devBoost * 0.35);
  }
  baseTax = Math.max(1, Math.min(8, baseTax));
  baseProd = Math.max(1, Math.min(8, baseProd));
  baseMan = Math.max(1, Math.min(7, baseMan));
  // Low-dev frontier override for uncolonized New Zealand (Aotearoa) & East Siberia
  if (s.owner === 'aotearoa') { baseTax = 1; baseProd = 1; baseMan = 1; }
  else if (s.regionId === 'siberia_yakutia_kamchatka' && !s.isCapital) { baseTax = 1; baseProd = Math.min(2, baseProd); baseMan = 1; }
  // v2.2 Mythic trait province overrides (high-gold El Dorado, high-fort Latveria, rich trade Madripoor, monastic Shambhala/Agartha)
  if (s.owner === 'el_dorado') { baseTax = Math.min(8, baseTax + 2); baseProd = Math.min(8, baseProd + 2); }
  else if (s.owner === 'madripoor') { baseTax = Math.max(5, Math.min(8, baseTax + 2)); baseProd = Math.max(6, Math.min(8, baseProd + 2)); }
  else if (s.owner === 'poseidonis' || s.owner === 'mu_empire') { baseTax = Math.min(8, baseTax + 1); baseProd = Math.min(8, baseProd + 1); }
  else if (s.owner === 'latveria') { baseProd = Math.min(8, baseProd + 1); baseMan = Math.min(7, baseMan + 1); }
  else if (s.owner === 'shambhala' || s.owner === 'agartha') { baseTax = Math.min(8, baseTax + 1); }
  // v2.3 Westeros trait province overrides
  else if (s.owner === 'beyond_wall' && !s.isCapital) { baseTax = 1; baseProd = 1; baseMan = 1; }
  else if (s.owner === 'westerlands') { baseTax = Math.min(8, baseTax + 1); baseProd = Math.min(8, baseProd + 2); }
  else if (s.owner === 'the_reach') { baseTax = Math.min(8, baseTax + 2); baseMan = Math.min(7, baseMan + 2); }
  else if (s.owner === 'crownlands' && s.isCapital) { baseTax = 8; baseProd = 7; baseMan = 7; }
  // v2.4 Middle-earth trait province overrides
  else if (s.owner === 'eriador_shire') { baseTax = Math.min(8, baseTax + 2); }
  else if (s.owner === 'erebor_dale') { baseProd = Math.min(8, baseProd + 2); baseTax = Math.min(8, baseTax + 1); }
  else if (s.owner === 'mordor') { baseMan = Math.min(7, baseMan + 2); }
  else if (s.owner === 'gondor' && s.isCapital) { baseTax = 8; baseProd = 7; baseMan = 7; }
  // v2.6 Warhammer Old World trait province overrides
  else if (s.owner === 'the_empire' && s.name === 'Marienburg') { baseTax = 8; baseProd = 8; baseMan = 6; }
  else if (s.owner === 'the_empire' && s.isCapital) { baseTax = 8; baseProd = 7; baseMan = 7; }
  else if (s.owner === 'dwarfs_wem') { baseProd = Math.min(8, baseProd + 2); baseTax = Math.min(8, baseTax + 1); }
  else if (s.owner === 'greenskins') { baseMan = Math.min(7, baseMan + 2); }
  else if (s.owner === 'estalia_tilea') { baseProd = Math.min(8, baseProd + 1); baseTax = Math.min(8, baseTax + 1); }
  else if (s.owner === 'norsca' && !s.isCapital) { baseTax = 1; baseProd = Math.min(2, baseProd); baseMan = Math.min(2, baseMan); }

  let good = r.goods[i % r.goods.length];
  if (s.owner === 'el_dorado') good = (i % 5 === 0) ? 'Gems' : 'Gold';
  else if (s.owner === 'dwarfs_wem' && (i % 4 === 0 || ['Karaz-a-Karak', 'Karak Kadrin', 'Karak Azul', 'Zhufbar'].includes(s.name))) good = (i % 8 === 0) ? 'Gems' : 'Gold';
  else if (s.owner === 'the_empire' && s.name === 'Marienburg') good = 'Spices';
  else if (s.owner === 'bretonnia' && i % 2 === 0) good = 'Horses';
  else if (s.owner === 'estalia_tilea' && i % 2 === 0) good = (i % 4 === 0) ? 'Silk' : 'Pearls';
  else if (s.owner === 'norsca') good = (i % 2 === 0) ? 'Furs' : 'Fish';
  else if (s.owner === 'westerlands' && (i % 3 === 0 || s.name === 'Casterly Rock' || s.name === 'Castamere' || s.name === 'Lannisport')) good = 'Gold';
  else if (s.owner === 'erebor_dale' && (i % 2 === 0 || s.name === 'Erebor' || s.name === 'Iron Hills')) good = (i % 4 === 0) ? 'Gems' : 'Gold';
  else if (s.owner === 'eriador_shire' && i % 2 === 0) good = 'Wheat';
  else if (s.owner === 'harad_umbar') good = (i % 3 === 0) ? 'Spices' : (i % 3 === 1 ? 'Horses' : 'Pearls');
  else if (s.owner === 'mordor') good = (i % 2 === 0) ? 'Iron' : 'Copper';
  else if (s.owner === 'the_reach' && i % 2 === 0) good = 'Wheat';
  else if (s.owner === 'beyond_wall') good = (i % 2 === 0) ? 'Furs' : 'Timber';
  else if (s.owner === 'dorne') good = (i % 3 === 0) ? 'Spices' : (i % 3 === 1 ? 'Horses' : 'Salt');
  else if (s.owner === 'orichalcum' && i % 2 === 0) good = 'Orichalcum';
  else if (s.owner === 'poseidonis' && i % 3 === 0) good = 'Orichalcum';
  let fort = s.isCapital ? 2 : (s.devBoost >= 4 || MAJOR_FORTS.has(s.name) ? 1 : 0);
  if (s.owner === 'latveria') fort = s.isCapital ? 3 : Math.max(fort, (i % 2 === 0 ? 2 : 1));
  else if (s.owner === 'the_vale') fort = s.isCapital ? 3 : Math.max(fort, (i % 2 === 0 ? 2 : 1));
  else if (s.owner === 'dwarfs_wem' && (s.isCapital || ['Karak Kadrin', 'Zhufbar', 'Karak Azul', 'Barak Varr'].includes(s.name) || i % 5 === 0)) fort = Math.max(fort, s.isCapital ? 3 : 2);
  else if (s.owner === 'gondor' && (s.isCapital || ['Osgiliath', 'Dol Amroth', 'Cair Andros', 'Pelargir'].includes(s.name))) fort = 3;
  else if (['Altdorf', 'Middenheim', 'Talabheim', 'Castle Drakenhof', 'Kislev City', 'Praag', 'Karaz-a-Karak', 'Black Crag', 'Karak Eight Peaks', 'Minas Tirith', 'Barad-dur', 'Black Gate', 'Minas Morgul', 'Rivendell', 'Moria', 'Erebor', 'Orthanc', 'Helms Deep', 'Umbar', 'Dol Guldur', 'Castle Black', 'Eastwatch', 'Shadow Tower', 'Moat Cailin', 'Winterfell', "King's Landing", 'Dragonstone', "Storm's End", 'Casterly Rock', 'The Eyrie'].includes(s.name)) fort = 3;
  else if (s.owner === 'graustark' && s.isCapital) fort = 3;
  else if ((s.owner === 'poseidonis' || s.owner === 'shambhala' || s.owner === 'agartha') && s.isCapital) fort = 3;

  // Authentic religion & culture overrides
  let rel = r.rel;
  let cul = r.cul;
  if (s.owner === 'badakhshan' || s.owner === 'alamut' || s.owner === 'fatimid') rel = 'Ismaili';
  else if (s.owner === 'guge' || s.owner === 'utsang' || s.owner === 'shambhala' || s.owner === 'agartha') rel = 'Vajrayana';
  else if (['poseidonis', 'orichalcum', 'atlas_heg', 'eumelos', 'gadeiros'].includes(s.owner)) rel = 'Atlantean';
  else if (s.owner === 'mu_empire') rel = 'Solar Mu';
  else if (['westeros_north', 'beyond_wall'].includes(s.owner)) rel = 'Old Gods';
  else if (['riverlands', 'westerlands', 'the_vale', 'crownlands', 'the_reach', 'stormlands', 'dorne'].includes(s.owner)) rel = 'Seven';
  else if (s.owner === 'iron_islands') rel = 'Drowned God';
  else if (['gondor', 'rohan', 'eriador_shire', 'rivendell_misty', 'lothlorien_mirkwood', 'erebor_dale'].includes(s.owner)) rel = 'Valar';
  else if (['mordor', 'isengard_dunland', 'harad_umbar'].includes(s.owner)) rel = 'Shadow';
  else if (s.owner === 'the_empire') rel = 'Sigmar';
  else if (s.owner === 'bretonnia') rel = 'The Lady';
  else if (s.owner === 'sylvania') rel = 'Undeath';
  else if (s.owner === 'kislev') rel = 'Ursun';
  else if (s.owner === 'dwarfs_wem') rel = 'Ancestors';
  else if (s.owner === 'greenskins') rel = 'Gork Mork';
  else if (s.owner === 'estalia_tilea') rel = 'Myrmidia';
  else if (s.owner === 'norsca') rel = 'Chaos';
  else if (s.owner === 'song') rel = 'Confucian';
  else if (['rus', 'byzantium', 'georgia', 'armenia', 'graustark'].includes(s.owner)) rel = 'Orthodox';
  else if (['jerusalem', 'edessa', 'hre', 'france', 'england', 'scotland', 'castile', 'papacy', 'venice', 'sicily', 'hungary', 'poland', 'denmark', 'norway', 'sweden', 'iceland', 'latveria'].includes(s.owner)) rel = 'Catholic';
  else if (['kerait', 'tatar', 'ongud', 'cuman', 'khamag', 'naiman', 'siberia'].includes(s.owner)) rel = 'Tengrist';
  else if (['chitral', 'pagan', 'arakan', 'mon', 'haripunjaya', 'shan', 'liao', 'xia', 'dali', 'goryeo', 'daiviet', 'srivijaya', 'brunei', 'tondo', 'maldives', 'luggnagg', 'madripoor'].includes(s.owner)) rel = 'Buddhist';
  else if (s.owner === 'heian') rel = 'Shinto';
  else if (['ainu', 'formosa', 'ternate', 'papua', 'mali', 'hausa', 'ife', 'buganda', 'kongo', 'luba', 'mapungubwe', 'zimbabwe', 'khoikhoi', 'merina', 'sakalava', 'mississippi', 'iroquois', 'cherokee', 'pueblo', 'plains', 'haida', 'cree', 'toltec', 'maya', 'zapotec', 'mixtec', 'taino', 'carib', 'muisca', 'chimu', 'cusco', 'tiwanaku', 'amazon', 'tupi', 'guarani', 'mapuche', 'tehuelche', 'ryukyu', 'andaman', 'aotearoa', 'tonga', 'hawaii', 'el_dorado'].includes(s.owner)) rel = 'Animist';
  else if (['nubia', 'ethiopia', 'socotra'].includes(s.owner)) rel = 'Coptic';
  else if (['yolngu', 'yuggera', 'wiradjuri', 'kulin', 'noongar', 'anangu', 'palawa'].includes(s.owner)) rel = 'Dreaming';
  else if (['khmer', 'champa', 'sunda', 'kutai', 'butuan'].includes(s.owner)) rel = 'Shaiva';
  else if (s.owner === 'kediri') rel = 'Vaishnava';
  else if (['ghaznavid', 'ghurid', 'seljuk', 'saffarid', 'bamiyan', 'makran', 'kalat', 'sumra', 'khwarazm', 'karakhanid', 'kerman', 'fars', 'azerbaijan', 'hormuz', 'volga_bulgar', 'rum', 'danishmend', 'abbasid', 'almoravid', 'ghana', 'takrur', 'songhai', 'kanem', 'adal', 'mogadishu', 'kilwa'].includes(s.owner)) rel = 'Sunni';
  if (s.owner === 'byzantium') cul = 'Greek';
  else if (s.owner === 'georgia') cul = 'Georgian';
  else if (s.owner === 'armenia') cul = 'Armenian';
  else if (['jerusalem', 'edessa'].includes(s.owner)) cul = 'Frankish';
  else if (['abbasid', 'fatimid'].includes(s.owner)) cul = 'Arab';
  else if (['rum', 'danishmend'].includes(s.owner)) cul = 'Turkic';
  else if (s.owner === 'hre') cul = 'German';
  else if (s.owner === 'france') cul = 'French';
  else if (s.owner === 'england') cul = 'English';
  else if (s.owner === 'scotland') cul = 'Scottish';
  else if (s.owner === 'castile') cul = 'Castilian';
  else if (s.owner === 'almoravid') cul = 'Berber';
  else if (s.owner === 'papacy' || s.owner === 'venice') cul = 'Italian';
  else if (s.owner === 'sicily') cul = 'Norman';
  else if (s.owner === 'hungary') cul = 'Hungarian';
  else if (s.owner === 'poland') cul = 'Polish';
  else if (['denmark', 'norway', 'sweden', 'iceland'].includes(s.owner)) cul = 'Norse';
  else if (s.owner === 'goryeo') cul = 'Korean';
  else if (s.owner === 'heian') cul = 'Japanese';
  else if (s.owner === 'ainu') cul = 'Ainu';
  else if (s.owner === 'daiviet') cul = 'Vietnamese';
  else if (s.owner === 'khmer') cul = 'Khmer';
  else if (s.owner === 'champa') cul = 'Cham';
  else if (s.owner === 'srivijaya' || s.owner === 'brunei') cul = 'Malay';
  else if (s.owner === 'sunda') cul = 'Sundanese';
  else if (s.owner === 'kediri') cul = 'Javanese';
  else if (s.owner === 'kutai') cul = 'Dayak';
  else if (s.owner === 'tondo') cul = 'Tagalog';
  else if (s.owner === 'butuan') cul = 'Visayan';
  else if (s.owner === 'ternate') cul = 'Moluccan';
  else if (s.owner === 'formosa') cul = 'Formosan';
  else if (['yolngu', 'yuggera', 'wiradjuri', 'kulin', 'noongar', 'anangu'].includes(s.owner)) cul = 'Aboriginal';
  else if (s.owner === 'papua') cul = 'Papuan';
  else if (s.owner === 'palawa') cul = 'Palawa';
  else if (s.owner === 'ghana') cul = 'Soninke';
  else if (s.owner === 'takrur') cul = 'Wolof';
  else if (s.owner === 'mali') cul = 'Mandinka';
  else if (s.owner === 'songhai') cul = 'Songhai';
  else if (s.owner === 'kanem') cul = 'Kanuri';
  else if (s.owner === 'hausa') cul = 'Hausa';
  else if (s.owner === 'ife') cul = 'Yoruba';
  else if (s.owner === 'nubia') cul = 'Nubian';
  else if (s.owner === 'ethiopia') cul = 'Ethiopian';
  else if (s.owner === 'adal' || s.owner === 'mogadishu') cul = 'Somali';
  else if (s.owner === 'kilwa') cul = 'Swahili';
  else if (s.owner === 'buganda') cul = 'Ganda';
  else if (s.owner === 'kongo') cul = 'Kongo';
  else if (s.owner === 'luba') cul = 'Luba';
  else if (s.owner === 'mapungubwe' || s.owner === 'zimbabwe') cul = 'Shona';
  else if (s.owner === 'khoikhoi') cul = 'Khoisan';
  else if (s.owner === 'merina' || s.owner === 'sakalava') cul = 'Malagasy';
  else if (s.owner === 'mississippi') cul = 'Mississippian';
  else if (s.owner === 'iroquois') cul = 'Iroquoian';
  else if (s.owner === 'cherokee') cul = 'Muskogean';
  else if (s.owner === 'pueblo') cul = 'Puebloan';
  else if (s.owner === 'plains') cul = 'Plains';
  else if (s.owner === 'haida') cul = 'Salish';
  else if (s.owner === 'cree') cul = 'Algonquian';
  else if (s.owner === 'toltec') cul = 'Nahua';
  else if (s.owner === 'maya') cul = 'Maya';
  else if (s.owner === 'zapotec') cul = 'Zapotec';
  else if (s.owner === 'mixtec') cul = 'Mixtec';
  else if (s.owner === 'taino') cul = 'Taino';
  else if (s.owner === 'carib') cul = 'Carib';
  else if (s.owner === 'muisca') cul = 'Muisca';
  else if (s.owner === 'chimu') cul = 'Chimu';
  else if (s.owner === 'cusco') cul = 'Quechua';
  else if (s.owner === 'tiwanaku') cul = 'Aymara';
  else if (s.owner === 'amazon') cul = 'Amazonian';
  else if (s.owner === 'tupi') cul = 'Tupi';
  else if (s.owner === 'guarani') cul = 'Guarani';
  else if (s.owner === 'mapuche') cul = 'Mapuche';
  else if (s.owner === 'tehuelche') cul = 'Patagonian';
  else if (s.owner === 'ryukyu') cul = 'Ryukyuan';
  else if (s.owner === 'maldives') cul = 'Dhivehi';
  else if (s.owner === 'andaman') cul = 'Andamanese';
  else if (s.owner === 'socotra') cul = 'Arab';
  else if (['aotearoa', 'tonga', 'hawaii'].includes(s.owner)) cul = 'Polynesian';
  else if (s.owner === 'siberia') cul = 'Siberian';
  else if (['poseidonis', 'orichalcum', 'atlas_heg', 'eumelos', 'gadeiros'].includes(s.owner)) cul = 'Atlantean';
  else if (s.owner === 'mu_empire') cul = 'Mu';
  else if (s.owner === 'el_dorado') cul = 'ElDoradan';
  else if (s.owner === 'shambhala') cul = 'Shambhalan';
  else if (s.owner === 'agartha') cul = 'Agarthan';
  else if (s.owner === 'latveria') cul = 'Latverian';
  else if (s.owner === 'graustark') cul = 'Graustarkian';
  else if (s.owner === 'luggnagg') cul = 'Luggnaggian';
  else if (s.owner === 'madripoor') cul = 'Madripooran';
  else if (s.owner === 'westeros_north') cul = 'Northman';
  else if (s.owner === 'beyond_wall') cul = 'FreeFolk';
  else if (s.owner === 'riverlands') cul = 'Riverman';
  else if (s.owner === 'westerlands') cul = 'Westerman';
  else if (s.owner === 'the_vale') cul = 'Valeman';
  else if (s.owner === 'crownlands') cul = 'Crownlander';
  else if (s.owner === 'the_reach') cul = 'Reachman';
  else if (s.owner === 'stormlands') cul = 'Stormlander';
  else if (s.owner === 'dorne') cul = 'Dornish';
  else if (s.owner === 'iron_islands') cul = 'Ironborn';
  else if (s.owner === 'gondor') cul = 'Gondorian';
  else if (s.owner === 'rohan') cul = 'Rohirrim';
  else if (s.owner === 'mordor') cul = 'Mordorim';
  else if (s.owner === 'eriador_shire') cul = 'Hobbit';
  else if (s.owner === 'rivendell_misty') cul = 'Noldor';
  else if (s.owner === 'lothlorien_mirkwood') cul = 'Sindar';
  else if (s.owner === 'erebor_dale') cul = 'Dwarf';
  else if (s.owner === 'isengard_dunland') cul = 'Dunlending';
  else if (s.owner === 'harad_umbar') cul = 'Haradrim';
  else if (s.owner === 'the_empire') cul = 'Reiklander';
  else if (s.owner === 'bretonnia') cul = 'Bretonnian';
  else if (s.owner === 'sylvania') cul = 'Sylvanian';
  else if (s.owner === 'kislev') cul = 'Kislevite';
  else if (s.owner === 'dwarfs_wem') cul = 'Dawi';
  else if (s.owner === 'greenskins') cul = 'Orc';
  else if (s.owner === 'estalia_tilea') cul = 'Tilean';
  else if (s.owner === 'norsca') cul = 'Norscan';

  // Compact Voronoi cell polygon
  const cellPoly = cells[i].map(([vx, vy]) => [Number(vx.toFixed(1)), Number(vy.toFixed(1))]);

  return {
    id: i,
    name: s.name,
    x: Number(s.x.toFixed(1)),
    y: Number(s.y.toFixed(1)),
    region: s.regionId,
    owner: s.owner,
    terrain,
    river: nearRiver ? 1 : 0,
    coast: nearCoast ? 1 : 0,
    sacred: s.isSacred ? 1 : 0,
    isCapital: s.isCapital ? 1 : 0,
    isLanka: s.landId === 1 ? 1 : 0,
    landId: s.landId,
    rel,
    cul,
    trade: r.trade,
    good,
    tax: baseTax,
    prod: baseProd,
    man: baseMan,
    fort,
    adj: Array.from(adjSet[i]).sort((a, b) => a - b),
    poly: cellPoly,
  };
});

// Verify every kingdom has at least 2 provinces and an explicit capital
const ownedBy = {};
for (const k of KINGDOMS) ownedBy[k.id] = [];
for (const p of provinces) {
  if (!ownedBy[p.owner]) {
    console.warn(`Unknown owner ${p.owner} on ${p.name}, assigning to wchalukya`);
    p.owner = 'wchalukya';
  }
  ownedBy[p.owner].push(p.id);
}
const activeKingdoms = KINGDOMS.filter(k => ownedBy[k.id].length > 0).map(k => {
  const plist = ownedBy[k.id].map(id => provinces[id]);
  let cap = plist.find(p => p.name === k.capitalHint) || plist.find(p => p.isCapital) || plist.sort((a, b) => (b.tax + b.prod + b.man) - (a.tax + a.prod + a.man))[0];
  for (const p of plist) p.isCapital = (p.id === cap.id) ? 1 : 0;
  return { ...k, capital: cap.id, count: plist.length };
});

console.log(`Active kingdoms: ${activeKingdoms.length}`);
for (const k of activeKingdoms.sort((a, b) => b.count - a.count)) {
  console.log(`  ${k.name.padEnd(22)} ${String(k.count).padStart(3)} provs  cap=${provinces[k.capital].name}`);
}

const stats = {
  provinces: provinces.length,
  kingdoms: activeKingdoms.length,
  edges: sharedEdges.length,
  seaLanes: seaLanes.length,
  components: comps.length,
  coastal: provinces.filter(p => p.coast).length,
  river: provinces.filter(p => p.river).length,
  sacred: provinces.filter(p => p.sacred).length,
  avgAdj: (provinces.reduce((s, p) => s + p.adj.length, 0) / provinces.length).toFixed(2),
};
console.log('Map Stats:', stats);

// Quantize polygons slightly to keep bundle lean!
const compactData = {
  w: MAP_W,
  h: MAP_H,
  proj: GLOBAL_PROJ,
  mainland: MAINLAND_POLY.map(([x, y]) => [Math.round(x * 2) / 2, Math.round(y * 2) / 2]),
  lanka: LANKA_POLY.map(([x, y]) => [Math.round(x * 2) / 2, Math.round(y * 2) / 2]),
  cyprus: CYPRUS_POLY.map(([x, y]) => [Math.round(x * 2) / 2, Math.round(y * 2) / 2]),
  landmasses: LANDMASS_META.map(lm => ({ id: lm.id, key: lm.key, pts: lm.poly.map(([x, y]) => [Math.round(x * 2) / 2, Math.round(y * 2) / 2]) })),
  lakes: Object.fromEntries(
    Object.entries(INLAND_SEAS_XY).map(([k, arr]) => [k, arr.map(([x, y]) => [Math.round(x * 2) / 2, Math.round(y * 2) / 2])])
  ),
  rivers: Object.fromEntries(
    Object.entries(RIVERS_XY).map(([k, arr]) => [k, arr.map(([x, y]) => [Math.round(x), Math.round(y)])])
  ),
  regions: REGIONS.map(r => ({ id: r.id, name: r.name })),
  kingdoms: activeKingdoms,
  seaLanes,
  provinces: provinces.map(p => ({
    i: p.id, n: p.name, x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10,
    r: p.region, o: p.owner, t: p.terrain, rv: p.river, c: p.coast, sc: p.sacred,
    lk: p.landId, rl: p.rel, cu: p.cul, tr: p.trade, g: p.good,
    tx: p.tax, pr: p.prod, mn: p.man, f: p.fort, a: p.adj,
    p: p.poly.map(([vx, vy]) => [Math.round(vx * 2) / 2, Math.round(vy * 2) / 2]),
  })),
  edges: sharedEdges.map(e => [e[0], e[1], Math.round(e[2]), Math.round(e[3]), Math.round(e[4]), Math.round(e[5])]),
};

const uniqueCheck = new Set(provinces.map(p => p.name));
if (uniqueCheck.size !== TARGET_PROVS) {
  throw new Error(`Expected ${TARGET_PROVS} unique province names, got ${uniqueCheck.size}`);
}

const outDir = path.resolve('data');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'india_map.json');
const jsonStr = JSON.stringify(compactData);
fs.writeFileSync(outPath, jsonStr);
console.log(`Wrote ${outPath} (${(jsonStr.length / 1024).toFixed(1)} KB)`);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const kColor = Object.fromEntries(activeKingdoms.map(k => [k.id, k.color]));
const makeSvgGroup = (landId, clipId, withLakes = false) => {
  const polys = provinces.filter(p => p.landId === landId).map(p => {
    const pts = p.poly.map(v => v.join(',')).join(' ');
    return `<polygon points="${pts}" fill="${kColor[p.owner]}" stroke="#241a11" stroke-width="0.6" stroke-opacity="0.45"/>`;
  }).join('\n');
  const borders = sharedEdges.filter(([a, b]) => provinces[a].landId === landId && provinces[a].owner !== provinces[b].owner)
    .map(([, , x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#140c06" stroke-width="2" stroke-linecap="round"/>`).join('\n');
  const lakesSvg = withLakes ? INLAND_SEAS_LIST.map(arr => `<polygon points="${arr.map(v => v.join(',')).join(' ')}" fill="#234257" stroke="#140c06" stroke-width="1.8"/>`).join('\n') : '';
  const riversSvg = withLakes ? Object.values(RIVERS_XY).map(arr => `<polyline points="${arr.map(v => v.join(',')).join(' ')}" fill="none" stroke="#4d8eb8" stroke-width="1.6" stroke-opacity="0.72"/>`).join('\n') : '';
  return `<g clip-path="url(#${clipId})">${polys}${riversSvg}${borders}${lakesSvg}</g>`;
};
const svgSeaLanes = seaLanes.map(([a, b, kind]) => {
  const pa = provinces[a], pb = provinces[b];
  if (kind === 'wrap') {
    const west = pa.x < pb.x ? pa : pb;
    const east = pa.x < pb.x ? pb : pa;
    const my = (west.y + east.y) * 0.5;
    return `<line x1="${west.x}" y1="${west.y}" x2="0" y2="${my}" stroke="#a8dcf0" stroke-width="1.6" stroke-dasharray="5,3"/><line x1="${MAP_W}" y1="${my}" x2="${east.x}" y2="${east.y}" stroke="#a8dcf0" stroke-width="1.6" stroke-dasharray="5,3"/>`;
  }
  if (kind === 'caravan') {
    return `<line x1="${pa.x}" y1="${pa.y}" x2="${pb.x}" y2="${pb.y}" stroke="#f2c464" stroke-width="1.5" stroke-opacity="0.88" stroke-dasharray="4,3"/>`;
  }
  if (kind === 'strait') {
    return `<line x1="${pa.x}" y1="${pa.y}" x2="${pb.x}" y2="${pb.y}" stroke="#f2dfb3" stroke-width="1.4" stroke-dasharray="3,2"/>`;
  }
  const mx = (pa.x + pb.x) * 0.5;
  const my = (pa.y + pb.y) * 0.5 + 45;
  return `<path d="M ${pa.x} ${pa.y} Q ${mx} ${my} ${pb.x} ${pb.y}" fill="none" stroke="#f2dfb3" stroke-width="1.4" stroke-opacity="0.75" stroke-dasharray="6,4"/>`;
}).join('\n');
const svgDefs = LANDMASS_META.map(lm => `<clipPath id="${lm.key}"><polygon points="${lm.poly.map(v => v.join(',')).join(' ')}"/></clipPath>`).join('\n    ');
const svgGroups = LANDMASS_META.map(lm => makeSvgGroup(lm.id, lm.key, lm.id === 0 || lm.id === 35)).join('\n  ');
const svgOutlines = LANDMASS_META.map(lm => `<polygon points="${lm.poly.map(v => v.join(',')).join(' ')}" fill="none" stroke="#140c06" stroke-width="${lm.id === 0 ? 2.2 : 1.8}"/>`).join('\n  ');
const svgCaps = activeKingdoms.map(k => {
  const plist = provinces.filter(p => p.owner === k.id);
  const cx = plist.reduce((s, p) => s + p.x, 0) / plist.length;
  const cy = plist.reduce((s, p) => s + p.y, 0) / plist.length;
  const cap = provinces[k.capital];
  return `<circle cx="${cap.x}" cy="${cap.y}" r="2.8" fill="#f7dd8c" stroke="#1a120a" stroke-width="0.9"/><text x="${cx}" y="${cy}" font-size="9" font-family="Georgia, serif" font-weight="bold" text-anchor="middle" fill="#fff7e2" stroke="#18100a" stroke-width="2.4" paint-order="stroke">${esc(k.name)}</text>`;
}).join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}">
  <defs>
    ${svgDefs}
  </defs>
  <rect width="${MAP_W}" height="${MAP_H}" fill="#234257"/>
  ${svgGroups}
  ${svgOutlines}
  ${svgSeaLanes}
  ${svgCaps}
</svg>`;
const svgPath = path.join(outDir, 'preview.svg');
fs.writeFileSync(svgPath, svg);
console.log(`Wrote ${svgPath}`);
