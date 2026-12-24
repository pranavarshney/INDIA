import fs from 'node:fs';
import path from 'node:path';

// ---------------------------------------------------------------------------
// 1. GEOGRAPHIC PROJECTION (Equirectangular cos(24.75 deg)) — v1.3
//    Lon: 44.0 .. 105.5, Lat: 5.5 .. 44.0 -> Map space: 1850 x ~1275
//    Includes Persia + Transoxiana + Khwarazm + Afghanistan + Pakistan +
//    India + Tibet + Burma + Lanna + Sri Lanka
// ---------------------------------------------------------------------------
const LON_MIN = 44.0, LON_MAX = 105.5;
const LAT_MIN = 5.5, LAT_MAX = 44.0;
const COS_MID = Math.cos(24.75 * Math.PI / 180); // ~0.9081
const MAP_W = 1850;
const SCALE = MAP_W / ((LON_MAX - LON_MIN) * COS_MID);
const MAP_H = Math.round((LAT_MAX - LAT_MIN) * SCALE); // ~1275

export function project([lon, lat]) {
  const x = (lon - LON_MIN) * COS_MID * SCALE;
  const y = (LAT_MAX - lat) * SCALE;
  return [Number(x.toFixed(2)), Number(y.toFixed(2))];
}

// ---------------------------------------------------------------------------
// 2. ACCURATE 1100 CE PERSIA + TRANSOXIANA + SOUTH ASIA + TIBET + BURMA + LANNA
//    Clockwise from Makran -> Indus -> Gujarat -> Malabar -> Coromandel ->
//    Bengal -> Arakan -> Irrawaddy -> Tenasserim -> Lanna -> Shan -> Tibet ->
//    Pamirs -> Fergana/Syr Darya -> Aral/Khwarazm -> Caspian -> Azerbaijan ->
//    Zagros/Tigris-Euphrates -> Persian Gulf -> Hormuz -> Iranian Makran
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
  [98.62, 10.95], [98.58, 10.05], [99.12, 9.95],
  // Tenasserim eastern flank -> Lanna / Northern Siam (Haripunjaya)
  [99.45, 11.2], [99.32, 12.6], [99.05, 13.95], [99.65, 14.7], [100.65, 14.9],
  [101.65, 15.35], [102.35, 16.25], [102.6, 17.55], [102.15, 18.95],
  // Upper Mekong / Lanna -> Shan Plateau -> Kachin / Yunnan Frontier
  [101.55, 19.85], [101.75, 20.95], [102.2, 21.85], [101.65, 22.85],
  [100.8, 23.75], [99.95, 24.85], [99.35, 26.05], [98.95, 27.25], [98.7, 28.45],
  // Eastern Tibet (Kham border, within LON_MAX = 105.5)
  [99.5, 29.2], [101.2, 29.9], [102.8, 30.8], [104.2, 31.8], [104.55, 33.1],
  [103.6, 34.2], [102.1, 34.95],
  // Northern Tibetan Plateau (Kunlun / Changtang -> Aksai Chin -> Karakoram)
  [99.8, 35.45], [97.2, 35.72], [94.4, 35.88], [91.5, 35.92], [88.6, 35.85],
  [85.8, 35.72], [83.2, 35.58], [80.8, 35.45], [78.85, 35.25], [77.55, 35.15],
  [76.55, 35.7], [75.45, 36.2], [74.85, 36.95],
  // Pamirs -> Alay -> Fergana Valley -> Syr Darya (Transoxiana northern frontier)
  [74.65, 37.45], [73.95, 38.35], [74.35, 39.65], [73.85, 41.05], [72.65, 41.85],
  [71.15, 42.3], [69.45, 42.65], [68.1, 43.25],
  // Kyzylkum / Lower Syr Darya -> Aral Sea south shore -> Khwarazm plateau
  [66.2, 43.75], [63.8, 43.55], [61.6, 43.3], [60.2, 42.85], [58.9, 43.35],
  [57.5, 43.55], [55.9, 42.9], [54.6, 42.2],
  // Eastern Caspian Sea shore (Mangyshlak -> Kara-Bogaz -> Gorgan)
  [53.85, 41.25], [53.4, 40.35], [53.75, 39.35], [54.1, 38.35], [53.85, 37.35],
  [53.35, 36.78],
  // Southern Caspian Sea shore (Mazandaran -> Gilan -> Talesh -> Baku/Shirvan)
  [52.15, 36.68], [50.95, 36.65], [49.9, 37.05], [49.15, 37.85], [48.85, 38.85],
  [49.05, 39.65], [49.75, 40.4], [48.85, 41.2],
  // Caucasus & Azerbaijan northern / western frontier
  [47.2, 41.4], [45.65, 41.1], [44.45, 40.6], [44.32, 39.6], [44.45, 38.45],
  [44.65, 37.3], [45.1, 36.2],
  // Western Iran / Zagros / Tigris-Euphrates edge to Shatt al-Arab
  [45.65, 35.1], [45.55, 33.9], [46.3, 32.8], [47.3, 31.8], [47.95, 30.8], [48.45, 30.0],
  // Northern Persian Gulf coast (Abadan -> Bushehr -> Siraf -> Strait of Hormuz)
  [49.25, 30.1], [50.15, 29.85], [50.85, 28.95], [51.55, 27.95], [52.35, 27.6],
  [53.45, 27.08], [54.65, 26.62], [55.7, 26.92], [56.3, 27.12],
  // Iranian Makran coast back to Jiwani
  [57.05, 26.65], [57.45, 25.85], [58.35, 25.65], [59.35, 25.45], [60.6, 25.28],
];

const LANKA_LL = [
  [80.02, 9.78], [80.52, 9.6], [80.98, 9.02], [81.28, 8.55], [81.72, 7.9],
  [81.86, 7.15], [81.62, 6.48], [81.05, 6.08], [80.5, 5.95], [80.12, 6.18],
  [79.88, 6.82], [79.78, 7.52], [79.82, 8.22], [79.75, 8.95], [79.88, 9.45]
];

const MAINLAND_POLY = MAINLAND_LL.map(project);
const LANKA_POLY = LANKA_LL.map(project);

// ---------------------------------------------------------------------------
// 3. MAJOR RIVERS (lon, lat) — Persia + Transoxiana + South Asia + Tibet + SE Asia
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
  AmuDarya: [[73.5, 37.0], [71.8, 36.8], [71.1, 37.6], [70.4, 38.0], [69.4, 37.1], [67.8, 37.1], [66.5, 37.2], [65.3, 37.0], [64.0, 38.3], [62.8, 39.2], [61.6, 40.3], [60.5, 41.3], [59.7, 42.1], [59.2, 42.9]],
  SyrDarya: [[73.2, 40.9], [71.7, 40.6], [70.4, 40.3], [69.4, 40.2], [68.8, 41.0], [68.1, 42.0], [66.8, 42.6], [65.2, 43.1], [63.5, 43.4], [61.9, 43.4]],
  Zarafshan: [[69.8, 39.4], [68.4, 39.5], [67.0, 39.65], [65.8, 39.8], [64.4, 39.77], [63.6, 39.4]],
  Murghab: [[64.2, 35.4], [63.3, 36.1], [62.5, 36.9], [61.8, 37.6], [61.5, 38.1]],
  // Persia & Azerbaijan Rivers
  TigrisEdge: [[45.4, 34.4], [45.9, 33.4], [46.6, 32.4], [47.3, 31.5], [47.9, 30.8], [48.5, 30.0]],
  Karun: [[50.6, 32.1], [49.7, 31.8], [48.9, 31.3], [48.6, 30.5], [48.4, 30.0]],
  SefidRud: [[47.4, 36.2], [48.2, 36.5], [49.1, 36.7], [49.6, 37.2], [49.9, 37.4]],
  ZayandehRud: [[50.2, 32.6], [51.1, 32.6], [51.67, 32.65], [52.5, 32.5]],
  Aras: [[44.6, 39.7], [45.6, 39.2], [46.7, 38.9], [47.8, 39.4], [48.9, 39.8]],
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
];

// ---------------------------------------------------------------------------
// 5. HISTORICAL REGIONS + ANCHOR CITIES (1,420 TOTAL: 1,100 + 320 Persia/Oxus!)
// ---------------------------------------------------------------------------
const REGIONS = [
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

// Check sum == 1420
const TARGET_PROVS = 1420;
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
];

// Regional syllables/names to guarantee 1,420 distinct authentic historical province names!
const EXTRA_NAMES = {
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

const regionCounts = Object.fromEntries(REGIONS.map(r => [r.id, 0]));
const regionMap = Object.fromEntries(REGIONS.map(r => [r.id, r]));

// Add anchors first
for (const a of ANCHORS) {
  const [name, lon, lat, regionId, ownerOverride, isCapital, isSacred, isPort, devBoost] = a;
  const r = regionMap[regionId];
  let [x, y] = project([lon, lat]);
  const poly = r.isLanka ? LANKA_POLY : MAINLAND_POLY;
  // Slightly nudge coastal anchors inside polygon if just barely outside
  if (!pointInPoly([x, y], poly)) {
    let bestPt = [x, y], bestD = Infinity;
    for (let rad = 2; rad <= 30 && bestD === Infinity; rad += 2) {
      for (let ang = 0; ang < 16; ang++) {
        const tx = x + Math.cos(ang * Math.PI / 8) * rad;
        const ty = y + Math.sin(ang * Math.PI / 8) * rad;
        if (pointInPoly([tx, ty], poly)) {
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
    isLanka: !!r.isLanka,
    isAnchor: true,
    fixedOwner: !!ownerOverride,
  });
}

// Fill each region up to its target count using Poisson-like best-candidate sampling
for (const r of REGIONS) {
  const poly = r.isLanka ? LANKA_POLY : MAINLAND_POLY;
  const [minLon, minLat, maxLon, maxLat] = r.box;
  const [x0, y1] = project([minLon, minLat]);
  const [x1, y0] = project([maxLon, maxLat]);
  const extraPool = EXTRA_NAMES[r.id] || [];
  let attempts = 0;
  while (regionCounts[r.id] < r.count && attempts < 3500) {
    attempts++;
    // Pick best of K random candidates inside the region box & landmass polygon
    const K = 20;
    let best = null, bestScore = -1;
    for (let k = 0; k < K; k++) {
      const tx = x0 + rand() * (x1 - x0);
      const ty = y0 + rand() * (y1 - y0);
      if (!pointInPoly([tx, ty], poly)) continue;
      // Avoid crowding near existing seeds in the same island/mainland
      let minD2 = Infinity;
      for (const s of seeds) {
        if (s.isLanka !== !!r.isLanka) continue;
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
      if (pointInPoly([tx, ty], poly)) best = [tx, ty];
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
        isLanka: !!r.isLanka,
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
function computeVoronoiCells(pts) {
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
      if (si.isLanka !== pts[j].isLanka) continue;
      const d2 = distSq([si.x, si.y], [pts[j].x, pts[j].y]);
      if (d2 < 280 * 280) neighbors.push({ j, d2 });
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

  // Detect shared Voronoi edges by checking which neighbor bisector contains each edge midpoint
  // (and ensuring the midpoint actually lies on land for cross-gulf safety!)
  for (let i = 0; i < pts.length; i++) {
    const cell = cells[i];
    const si = pts[i];
    const landPoly = si.isLanka ? LANKA_POLY : MAINLAND_POLY;
    for (let e = 0; e < cell.length; e++) {
      const p1 = cell[e];
      const p2 = cell[(e + 1) % cell.length];
      const mx = (p1[0] + p2[0]) * 0.5;
      const my = (p1[1] + p2[1]) * 0.5;
      const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      if (len < 1.2) continue; // ignore degenerate corner touches

      // Find nearest other seed j equidistant to (mx, my)
      let bestJ = -1;
      const di = Math.hypot(mx - si.x, my - si.y);
      let bestDiff = 0.8;
      for (let j = 0; j < pts.length; j++) {
        if (i === j || pts[j].isLanka !== si.isLanka) continue;
        const dj = Math.hypot(mx - pts[j].x, my - pts[j].y);
        const diff = Math.abs(dj - di);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestJ = j;
        }
      }
      if (bestJ > i) {
        // Verify at least one point along the edge is inside land polygon (prevents across-gulf neighbor leaks)
        const s1 = [p1[0] + (p2[0] - p1[0]) * 0.25, p1[1] + (p2[1] - p1[1]) * 0.25];
        const s2 = [p1[0] + (p2[0] - p1[0]) * 0.75, p1[1] + (p2[1] - p1[1]) * 0.75];
        if (pointInPoly([mx, my], landPoly) || pointInPoly(s1, landPoly) || pointInPoly(s2, landPoly)) {
          adjSet[i].add(bestJ);
          adjSet[bestJ].add(i);
          sharedEdges.push([i, bestJ, Number(p1[0].toFixed(1)), Number(p1[1].toFixed(1)), Number(p2[0].toFixed(1)), Number(p2[1].toFixed(1))]);
        }
      }
    }
  }

  return { cells, adjSet, sharedEdges };
}

// Run 3 Lloyd relaxation iterations (anchoring capital/historical anchors softly so cities stay near true spot!)
for (let pass = 0; pass < 4; pass++) {
  const { cells } = computeVoronoiCells(seeds);
  for (let i = 0; i < seeds.length; i++) {
    const s = seeds[i];
    const poly = s.isLanka ? LANKA_POLY : MAINLAND_POLY;
    // Clamp vertices roughly toward land when computing centroid (sample clipped grid inside cell bbox)
    const cell = cells[i];
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [vx, vy] of cell) {
      if (vx < minX) minX = vx; if (vx > maxX) maxX = vx;
      if (vy < minY) minY = vy; if (vy > maxY) maxY = vy;
    }
    let sx = 0, sy = 0, cnt = 0;
    const step = 6;
    for (let x = minX; x <= maxX; x += step) {
      for (let y = minY; y <= maxY; y += step) {
        if (pointInPoly([x, y], cell) && pointInPoly([x, y], poly)) {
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
      if (pointInPoly([nx, ny], poly)) {
        s.x = nx; s.y = ny;
      }
    }
  }
}

// Final Voronoi pass
const { cells, adjSet, sharedEdges } = computeVoronoiCells(seeds);

// Assign non-fixed filler seeds to the nearest fixed-owner anchor inside the same region (authentic organic borders!)
for (let i = 0; i < seeds.length; i++) {
  const s = seeds[i];
  if (s.fixedOwner) continue;
  let bestOwner = s.owner;
  let bestD = Infinity;
  for (let j = 0; j < seeds.length; j++) {
    const o = seeds[j];
    if (!o.fixedOwner || o.isLanka !== s.isLanka) continue;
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

// Add Adam's Bridge (Rama Setu) strait crossing between Rameswaram & Mannar/Jaffna,
// plus Gulf of Kutch / Khambhat sea-ferry crossing if needed.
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
  const lon = x / (COS_MID * SCALE) + LON_MIN;
  const lat = LAT_MAX - y / SCALE;
  return [lon, lat];
}

function classifyTerrain(s, nearRiver, nearCoast) {
  const [lon, lat] = unproject(s.x, s.y);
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
]);

const MAJOR_FORTS = new Set([
  'Chittorgarh', 'Kalinjar', 'Gwalior', 'Ranthambore', 'Devagiri', 'Raichur', 'Bhatinda', 'Lahore',
  'Ghazni', 'Kabul', 'Herat', 'Balkh', 'Kandahar', 'Bust', 'Firozkoh', 'Kalat', 'Quetta', 'Bamiyan', 'Zaranj', 'Khyber', 'Multan',
  'Pagan', 'Lhasa', 'Tsaparang', 'Pegu', 'Thaton', 'Lamphun', 'Vesali', 'Hsenwi', 'Shigatse', 'Sakya', 'Prome',
  'Isfahan', 'Shiraz', 'Rayy', 'Nishapur', 'Merv', 'Samarkand', 'Bukhara', 'Gurganj', 'Tabriz', 'Alamut', 'Kerman', 'Hormuz', 'Bam', 'Qazvin', 'Tabas',
]);

const provinces = seeds.map((s, i) => {
  const r = regionMap[s.regionId];
  const poly = s.isLanka ? LANKA_POLY : MAINLAND_POLY;
  const coastDist = distToPolyBoundary([s.x, s.y], poly);
  const nearCoast = s.isPort || (coastDist < 17 && !LANDLOCKED_REGIONS.has(s.regionId));
  const riverDist = minDistToRivers([s.x, s.y]);
  const nearRiver = riverDist < 17;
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

  const good = r.goods[i % r.goods.length];
  const fort = s.isCapital ? 2 : (s.devBoost >= 4 || MAJOR_FORTS.has(s.name) ? 1 : 0);

  // Authentic religion override
  let rel = r.rel;
  if (s.owner === 'badakhshan' || s.owner === 'alamut') rel = 'Ismaili';
  else if (s.owner === 'guge' || s.owner === 'utsang') rel = 'Vajrayana';
  else if (['chitral', 'pagan', 'arakan', 'mon', 'haripunjaya', 'shan'].includes(s.owner)) rel = 'Buddhist';
  else if (['ghaznavid', 'ghurid', 'seljuk', 'saffarid', 'bamiyan', 'makran', 'kalat', 'sumra', 'khwarazm', 'karakhanid', 'kerman', 'fars', 'azerbaijan', 'hormuz'].includes(s.owner)) rel = 'Sunni';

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
    isLanka: s.isLanka ? 1 : 0,
    rel,
    cul: r.cul,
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
  mainland: MAINLAND_POLY.map(([x, y]) => [Math.round(x * 2) / 2, Math.round(y * 2) / 2]),
  lanka: LANKA_POLY.map(([x, y]) => [Math.round(x * 2) / 2, Math.round(y * 2) / 2]),
  rivers: Object.fromEntries(
    Object.entries(RIVERS_XY).map(([k, arr]) => [k, arr.map(([x, y]) => [Math.round(x), Math.round(y)])])
  ),
  regions: REGIONS.map(r => ({ id: r.id, name: r.name })),
  kingdoms: activeKingdoms,
  seaLanes,
  provinces: provinces.map(p => ({
    i: p.id, n: p.name, x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10,
    r: p.region, o: p.owner, t: p.terrain, rv: p.river, c: p.coast, sc: p.sacred,
    lk: p.isLanka, rl: p.rel, cu: p.cul, tr: p.trade, g: p.good,
    tx: p.tax, pr: p.prod, mn: p.man, f: p.fort, a: p.adj,
    p: p.poly.map(([vx, vy]) => [Math.round(vx), Math.round(vy)]),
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
const svgMainPolys = provinces.filter(p => !p.isLanka).map(p => {
  const pts = p.poly.map(v => v.join(',')).join(' ');
  return `<polygon points="${pts}" fill="${kColor[p.owner]}" stroke="#241a11" stroke-width="0.6" stroke-opacity="0.45"/>`;
}).join('\n');
const svgLankaPolys = provinces.filter(p => p.isLanka).map(p => {
  const pts = p.poly.map(v => v.join(',')).join(' ');
  return `<polygon points="${pts}" fill="${kColor[p.owner]}" stroke="#241a11" stroke-width="0.6" stroke-opacity="0.45"/>`;
}).join('\n');
const svgMainBorders = sharedEdges.filter(([a, b]) => !provinces[a].isLanka && provinces[a].owner !== provinces[b].owner)
  .map(([, , x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#140c06" stroke-width="2" stroke-linecap="round"/>`).join('\n');
const svgLankaBorders = sharedEdges.filter(([a, b]) => provinces[a].isLanka && provinces[a].owner !== provinces[b].owner)
  .map(([, , x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#140c06" stroke-width="2" stroke-linecap="round"/>`).join('\n');
const svgRivers = Object.values(RIVERS_XY).map(arr => `<polyline points="${arr.map(v => v.join(',')).join(' ')}" fill="none" stroke="#4d8eb8" stroke-width="1.6" stroke-opacity="0.72"/>`).join('\n');
const svgSeaLanes = seaLanes.map(([a, b, kind]) => {
  const pa = provinces[a], pb = provinces[b];
  if (kind === 'strait') {
    return `<line x1="${pa.x}" y1="${pa.y}" x2="${pb.x}" y2="${pb.y}" stroke="#f2dfb3" stroke-width="1.4" stroke-dasharray="3,2"/>`;
  }
  const mx = (pa.x + pb.x) * 0.5;
  const my = (pa.y + pb.y) * 0.5 + 55;
  return `<path d="M ${pa.x} ${pa.y} Q ${mx} ${my} ${pb.x} ${pb.y}" fill="none" stroke="#f2dfb3" stroke-width="1.4" stroke-opacity="0.75" stroke-dasharray="6,4"/>`;
}).join('\n');
const svgMain = MAINLAND_POLY.map(v => v.join(',')).join(' ');
const svgLanka = LANKA_POLY.map(v => v.join(',')).join(' ');
const svgCaps = activeKingdoms.map(k => {
  const plist = provinces.filter(p => p.owner === k.id);
  const cx = plist.reduce((s, p) => s + p.x, 0) / plist.length;
  const cy = plist.reduce((s, p) => s + p.y, 0) / plist.length;
  const cap = provinces[k.capital];
  return `<circle cx="${cap.x}" cy="${cap.y}" r="2.8" fill="#f7dd8c" stroke="#1a120a" stroke-width="0.9"/><text x="${cx}" y="${cy}" font-size="9" font-family="Georgia, serif" font-weight="bold" text-anchor="middle" fill="#fff7e2" stroke="#18100a" stroke-width="2.4" paint-order="stroke">${esc(k.name)}</text>`;
}).join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}">
  <defs>
    <clipPath id="mainland"><polygon points="${svgMain}"/></clipPath>
    <clipPath id="lanka"><polygon points="${svgLanka}"/></clipPath>
  </defs>
  <rect width="${MAP_W}" height="${MAP_H}" fill="#234257"/>
  <g clip-path="url(#mainland)">
    ${svgMainPolys}
    ${svgRivers}
    ${svgMainBorders}
  </g>
  <g clip-path="url(#lanka)">
    ${svgLankaPolys}
    ${svgLankaBorders}
  </g>
  <polygon points="${svgMain}" fill="none" stroke="#140c06" stroke-width="2.2"/>
  <polygon points="${svgLanka}" fill="none" stroke="#140c06" stroke-width="2.2"/>
  ${svgSeaLanes}
  ${svgCaps}
</svg>`;
const svgPath = path.join(outDir, 'preview.svg');
fs.writeFileSync(svgPath, svg);
console.log(`Wrote ${svgPath}`);
