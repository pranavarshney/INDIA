// ---------------------------------------------------------------------------
// MANDALA 1100 v1.8 — Korea, Japan, Maritime SE Asia, Papua & Australia (1100 CE)
// ---------------------------------------------------------------------------

// Spliced into MAINLAND_LL replacing [98.58, 10.05] .. [106.5, 20.8]
// Covers Kra Isthmus -> West Malay Peninsula -> Singapore -> East Malay Peninsula
// -> Gulf of Thailand -> Cambodia -> Mekong Delta -> Champa -> Dai Viet Red River Delta.
export const SEASIA_MAINLAND_LL = [
  // West Malay Peninsula (Kra -> Phuket -> Penang -> Perak -> Malacca -> Johor/Singapore)
  [98.42, 9.4], [98.28, 8.2], [98.65, 7.6], [99.45, 7.0], [100.12, 6.2],
  [100.38, 5.25], [100.62, 4.1], [101.25, 3.1], [101.9, 2.35], [102.35, 2.05],
  [103.05, 1.72], [103.52, 1.28], [103.88, 1.32], [104.22, 1.48],
  // East Malay Peninsula (Pahang -> Terengganu -> Kelantan -> Pattani -> Songkhla -> Kra East)
  [103.55, 2.65], [103.42, 3.8], [103.32, 4.85], [102.95, 5.65], [102.25, 6.22],
  [101.35, 6.88], [100.62, 7.25], [100.15, 8.45], [99.95, 9.25], [99.2, 10.45],
  // Gulf of Thailand (Chumphon -> Phetchaburi -> Chao Phraya/Bangkok -> Rayong -> Chantaburi -> Trat)
  [99.65, 11.45], [100.05, 12.65], [100.15, 13.48], [100.68, 13.52], [100.92, 13.15],
  [101.25, 12.65], [102.15, 12.55], [102.75, 11.85],
  // Cambodia Coast (Koh Kong -> Sihanoukville -> Kampot -> Ha Tien)
  [103.15, 11.15], [103.55, 10.6], [104.25, 10.55], [104.52, 10.35],
  // Mekong Delta (Ca Mau -> Soc Trang -> Can Tho/Delta -> Vung Tau)
  [104.88, 9.2], [104.78, 8.6], [105.45, 9.05], [106.25, 9.55], [106.85, 10.35],
  [107.18, 10.48],
  // Champa Coast (Phan Thiet -> Phan Rang -> Nha Trang -> Quy Nhon -> Hoi An -> Da Nang -> Hue)
  [108.15, 10.95], [109.02, 11.6], [109.25, 12.25], [109.38, 13.05], [109.25, 13.78],
  [108.9, 14.95], [108.35, 15.85], [108.25, 16.12], [107.62, 16.58],
  // North-Central & Northern Dai Viet (Quang Tri -> Dong Hoi -> Vinh -> Thanh Hoa -> Red River Delta -> Haiphong)
  [107.12, 17.1], [106.58, 17.72], [105.78, 18.72], [105.82, 19.65], [106.15, 20.12],
  [106.58, 20.52], [106.72, 20.82],
];

// Spliced into MAINLAND_LL replacing [123.35, 40.15] .. [123.4, 43.4]
// Covers Yalu Estuary -> Korean Peninsula -> Tumen River -> compact Primorye/Manchuria return
export const KOREA_MAINLAND_LL = [
  [124.25, 39.88], [124.65, 39.55], [125.15, 39.35], [125.18, 38.72],
  // Hwanghae / Ongjin -> Incheon / Gyeonggi Bay -> Taean Peninsula -> Gunsan
  [124.75, 37.92], [125.55, 37.82], [126.25, 37.55], [126.52, 37.12],
  [126.15, 36.75], [126.45, 36.15], [126.42, 35.62],
  // Honam / Mokpo -> Haenam -> Yeosu -> Geoje -> Busan
  [126.15, 34.82], [126.48, 34.35], [127.32, 34.48], [127.78, 34.72],
  [128.45, 34.85], [129.08, 35.12],
  // East Sea Coast (Ulsan -> Pohang -> Uljin -> Gangneung -> Wonsan Bay)
  [129.42, 35.52], [129.48, 36.12], [129.42, 36.98], [129.15, 37.52],
  [128.88, 37.82], [128.35, 38.28], [127.85, 38.85], [127.42, 39.2],
  // Hamgyong Coast (Hamhung -> Songjin -> Chongjin -> Tumen Estuary)
  [127.68, 39.82], [128.62, 40.35], [129.22, 40.72], [129.85, 41.25],
  [129.88, 41.82], [130.42, 42.18], [130.68, 42.4],
  // Compact NE frontier curving cleanly back into Manchuria [123.4, 43.4]
  [130.25, 43.15], [128.4, 43.55], [126.1, 43.65], [124.3, 43.52],
];

// ---------------------------------------------------------------------------
// New v1.8 Island Polygons (landId 12..30; 0..11 come from v1.0–v1.7)
// ---------------------------------------------------------------------------
export const V18_ISLANDS_LL = [
  {
    id: 12, key: 'jeju', name: 'Jeju',
    pts: [
      [126.16, 33.32], [126.52, 33.56], [126.96, 33.48], [126.92, 33.24], [126.5, 33.16],
    ],
  },
  {
    id: 13, key: 'tsushima', name: 'Tsushima',
    pts: [
      [129.22, 34.72], [129.55, 34.62], [129.48, 34.08], [129.15, 34.18],
    ],
  },
  {
    id: 14, key: 'kyushu', name: 'Kyushu',
    pts: [
      [130.88, 33.92], [131.65, 33.65], [131.95, 33.15], [131.68, 32.52],
      [131.48, 31.82], [131.12, 31.32], [130.68, 31.02], [130.18, 31.28],
      [130.15, 32.02], [129.72, 32.72], [129.62, 33.35], [130.12, 33.68],
    ],
  },
  {
    id: 15, key: 'shikoku', name: 'Shikoku',
    pts: [
      [132.45, 33.45], [133.15, 34.12], [134.05, 34.36], [134.68, 34.18],
      [134.72, 33.72], [134.12, 33.22], [133.55, 33.48], [133.0, 32.75],
      [132.35, 32.92],
    ],
  },
  {
    id: 16, key: 'honshu', name: 'Honshu',
    pts: [
      // Chugoku West (Shimonoseki) -> Seto Inland Sea -> Kansai/Osaka -> Wakayama -> Kii
      [130.95, 33.95], [131.65, 34.0], [132.55, 34.25], [133.85, 34.48],
      [134.95, 34.68], [135.42, 34.6], [135.12, 33.88], [135.75, 33.45],
      [136.35, 34.05], [136.85, 34.48],
      // Ise Bay -> Tokai -> Izu -> Kanto / Tokyo Bay -> Boso -> Ibaraki -> Tohoku Pacific
      [136.92, 34.92], [137.45, 34.68], [138.35, 34.68], [138.95, 34.62],
      [139.25, 35.18], [139.75, 35.22], [140.15, 34.95], [140.78, 35.72],
      [140.68, 36.75], [141.05, 37.75], [141.42, 38.38], [141.98, 39.65],
      [141.55, 40.55], [141.32, 41.42], [140.68, 41.22], [140.32, 40.82],
      // Sea of Japan Coast (Akita -> Niigata -> Noto -> Wakasa -> San'in -> Shimonoseki)
      [139.95, 40.12], [139.78, 38.92], [139.02, 37.92], [137.92, 37.05],
      [137.32, 37.5], [136.72, 37.18], [136.22, 36.12], [135.38, 35.58],
      [134.25, 35.55], [133.05, 35.55], [131.85, 34.95], [130.92, 34.35],
    ],
  },
  {
    id: 17, key: 'hokkaido', name: 'Hokkaido',
    pts: [
      [140.08, 41.48], [140.95, 41.75], [140.92, 42.32], [141.75, 42.65],
      [143.15, 42.02], [144.38, 42.98], [145.62, 43.32], [145.12, 44.12],
      [144.12, 44.08], [142.85, 44.65], [141.95, 45.42], [141.52, 44.45],
      [141.32, 43.32], [140.35, 43.28], [139.88, 42.35],
    ],
  },
  {
    id: 18, key: 'taiwan', name: 'Formosa',
    pts: [
      [121.52, 25.28], [121.95, 24.82], [121.65, 23.85], [121.18, 22.72],
      [120.82, 21.92], [120.42, 22.35], [120.12, 23.15], [120.42, 24.18],
      [120.92, 24.92],
    ],
  },
  {
    id: 19, key: 'sumatra', name: 'Sumatra',
    pts: [
      [95.32, 5.55], [96.65, 5.22], [97.72, 4.78], [98.95, 3.65],
      [100.25, 2.25], [101.65, 1.38], [102.78, 0.35], [103.65, -0.58],
      [104.35, -1.25], [104.95, -2.35], [105.82, -3.55], [105.78, -5.05],
      [105.62, -5.85], [104.58, -5.75], [103.52, -4.85], [102.25, -3.78],
      [101.18, -2.42], [100.25, -0.95], [99.18, 0.72], [98.35, 1.98],
      [97.12, 3.12], [95.92, 4.25],
    ],
  },
  {
    id: 20, key: 'java', name: 'Java',
    pts: [
      [105.25, -6.58], [105.98, -5.92], [106.85, -6.08], [107.82, -6.22],
      [108.58, -6.68], [109.78, -6.82], [110.95, -6.52], [112.15, -6.78],
      [113.05, -7.25], [114.25, -7.75], [114.48, -8.35], [113.65, -8.48],
      [112.35, -8.38], [110.95, -8.12], [109.25, -7.78], [107.65, -7.45],
      [106.35, -7.08],
    ],
  },
  {
    id: 21, key: 'bali', name: 'Bali',
    pts: [
      [114.52, -8.12], [115.25, -8.08], [115.72, -8.35], [115.48, -8.78],
      [114.78, -8.48],
    ],
  },
  {
    id: 22, key: 'borneo', name: 'Borneo',
    pts: [
      [109.62, 1.95], [110.55, 1.68], [111.75, 2.75], [113.05, 3.25],
      [114.12, 4.48], [115.18, 5.15], [116.25, 6.25], [116.82, 6.92],
      [117.75, 6.28], [118.45, 5.38], [118.98, 4.88], [117.85, 3.55],
      [117.95, 2.15], [118.78, 1.05], [117.55, -0.35], [116.75, -1.65],
      [116.12, -3.55], [114.48, -3.65], [113.05, -3.22], [111.45, -3.45],
      [110.12, -2.85], [109.18, -1.25], [108.95, 0.25], [109.18, 1.48],
    ],
  },
  {
    id: 23, key: 'luzon', name: 'Luzon',
    pts: [
      [120.58, 18.55], [122.05, 18.48], [122.42, 17.12], [121.65, 15.88],
      [122.55, 14.35], [123.75, 13.72], [124.12, 12.68], [123.42, 12.62],
      [122.52, 13.52], [121.48, 13.72], [120.68, 14.15], [120.12, 15.12],
      [119.88, 16.25], [120.32, 17.35],
    ],
  },
  {
    id: 24, key: 'mindanao', name: 'Mindanao',
    pts: [
      [125.45, 9.72], [126.25, 8.95], [126.55, 7.35], [126.12, 6.25],
      [125.22, 5.65], [124.08, 6.38], [123.25, 7.12], [122.08, 6.92],
      [122.25, 7.62], [123.48, 8.48], [124.55, 8.85], [125.15, 9.35],
    ],
  },
  {
    id: 25, key: 'sulawesi', name: 'Sulawesi',
    pts: [
      [120.55, 0.85], [122.55, 0.72], [124.95, 1.55], [125.05, 1.02],
      [122.75, 0.15], [121.15, -0.55], [123.45, -1.05], [123.25, -1.65],
      [121.85, -1.85], [122.55, -3.55], [121.62, -4.42], [120.95, -3.15],
      [120.38, -5.45], [119.42, -5.32], [119.05, -3.25], [118.85, -1.78],
      [119.82, -0.32],
    ],
  },
  {
    id: 26, key: 'halmahera', name: 'Halmahera',
    pts: [
      [127.85, 2.02], [128.62, 1.38], [128.95, 0.45], [128.25, -0.68],
      [127.68, -0.55], [127.28, 0.72],
    ],
  },
  {
    id: 27, key: 'seram', name: 'Seram & Banda',
    pts: [
      [128.05, -3.38], [129.12, -2.85], [130.72, -3.35], [130.48, -3.95],
      [129.02, -3.72], [128.02, -3.78],
    ],
  },
  {
    id: 28, key: 'australia', name: 'Australia',
    pts: [
      // Cape York -> Arnhem Land -> Kimberley -> Pilbara -> Ningaloo -> SW/Perth
      [142.52, -10.72], [141.68, -12.68], [141.05, -16.85], [139.05, -17.35],
      [136.45, -15.52], [136.75, -12.35], [135.25, -12.15], [132.55, -11.35],
      [130.85, -12.45], [129.25, -14.85], [126.85, -13.92], [124.25, -16.35],
      [122.25, -17.95], [119.85, -19.85], [117.15, -20.65], [114.12, -21.85],
      [113.45, -24.85], [114.35, -27.72], [115.65, -31.85], [115.05, -34.22],
      // South Coast (Albany -> Esperance -> Nullarbor/Bight -> Eyre -> Adelaide -> Victoria)
      [117.85, -35.02], [121.88, -33.85], [125.65, -32.92], [129.02, -31.65],
      [132.65, -32.22], [135.85, -34.85], [137.45, -33.25], [137.72, -35.55],
      [138.55, -34.92], [139.85, -36.55], [141.05, -38.12], [143.52, -38.75],
      [144.88, -38.15], [146.42, -39.02], [149.85, -37.55],
      // East Coast (Sydney -> Newcastle -> Brisbane -> Rockhampton -> Townsville -> Cairns -> Cape York)
      [150.78, -35.15], [151.28, -33.82], [152.75, -31.42], [153.55, -28.62],
      [153.22, -26.45], [152.52, -24.65], [150.78, -22.85], [149.18, -20.92],
      [147.25, -19.22], [145.78, -16.85], [144.95, -14.85], [143.35, -12.32],
    ],
  },
  {
    id: 29, key: 'papua', name: 'Papua',
    pts: [
      // Bird's Head -> North Coast -> Sepik -> Madang -> Huon -> Milne Bay
      [131.05, -1.25], [133.25, -0.82], [134.85, -1.95], [135.95, -3.15],
      [138.05, -1.95], [140.95, -2.55], [143.85, -3.65], [145.85, -5.05],
      [147.82, -6.42], [149.15, -8.55], [150.72, -10.32],
      // South Coast (Port Moresby -> Gulf of Papua -> Fly -> Merauke -> Arafura -> Fakfak)
      [149.25, -10.22], [147.15, -9.45], [145.25, -8.22], [143.35, -8.72],
      [141.95, -9.22], [140.35, -8.45], [138.05, -8.22], [138.55, -6.55],
      [136.45, -4.85], [134.05, -3.95], [132.25, -2.92], [131.35, -2.25],
    ],
  },
  {
    id: 30, key: 'tasmania', name: 'Tasmania',
    pts: [
      [144.78, -40.75], [146.35, -41.02], [147.88, -40.82], [148.28, -41.88],
      [147.55, -43.18], [146.75, -43.58], [145.65, -43.05], [144.95, -41.85],
    ],
  },
];

// ---------------------------------------------------------------------------
// Major v1.8 Rivers (note: China's Han river already uses key 'Han'!)
// ---------------------------------------------------------------------------
export const V18_RIVERS_LL = {
  HanKorea: [[128.9, 37.35], [128.1, 37.1], [127.65, 37.35], [127.0, 37.55], [126.55, 37.7]],
  Nakdong: [[128.98, 37.12], [128.5, 36.2], [128.55, 35.55], [128.92, 35.12]],
  Taedong: [[126.95, 40.1], [126.35, 39.45], [125.75, 39.02], [125.22, 38.75]],
  Shinano: [[138.35, 36.15], [138.22, 36.68], [138.68, 37.15], [139.05, 37.92]],
  Tone: [[138.95, 36.75], [139.45, 36.2], [140.25, 35.85], [140.82, 35.74]],
  Mekong: [
    [99.6, 25.0], [100.3, 22.8], [100.65, 20.4], [102.13, 19.88], [101.68, 17.92],
    [102.63, 17.96], [104.78, 17.35], [105.62, 15.12], [105.82, 13.52], [104.92, 11.55],
    [105.55, 10.25], [106.58, 9.85],
  ],
  RedRiver: [[102.7, 23.2], [103.98, 22.48], [104.92, 21.75], [105.85, 21.03], [106.52, 20.38]],
  ChaoPhraya: [[100.12, 15.7], [100.45, 14.95], [100.58, 14.35], [100.52, 13.75], [100.58, 13.52]],
  Kapuas: [[113.1, 0.85], [111.5, 0.12], [110.2, 0.02], [109.32, 0.02]],
  Mahakam: [[115.4, 0.55], [116.5, -0.35], [117.15, -0.52], [117.55, -0.55]],
  Murray: [[148.1, -36.5], [146.92, -36.08], [144.78, -36.12], [142.15, -34.18], [140.78, -34.12], [139.65, -34.95], [138.92, -35.55]],
  Darling: [[150.15, -28.6], [148.15, -29.95], [145.95, -30.12], [143.38, -31.58], [142.45, -32.42], [141.92, -34.12]],
  Fly: [[141.2, -5.85], [141.3, -6.95], [142.15, -7.85], [143.35, -8.52]],
  Sepik: [[141.35, -4.65], [142.65, -4.22], [143.88, -4.15], [144.52, -3.88]],
};

// ---------------------------------------------------------------------------
// 22 New 1100 CE Asia-Pacific Polities (89 + 22 = 111 Total!)
// ---------------------------------------------------------------------------
export const V18_KINGDOMS = [
  { id: 'goryeo', name: 'Goryeo Dynasty', ruler: 'Sukjong', title: 'Wang', color: '#4a82a8', gov: 'Imperial Bureaucracy', rel: 'Buddhist', cul: 'Korean', capitalHint: 'Kaesong', bonus: 'Tripitaka, Forts & Navy', adm: 5, dip: 5, mil: 5, desc: 'Unified Korean dynasty centered at Kaesong, famed for celadon porcelain, Tripitaka scholarship, and fierce defenses along the Yalu frontier.' },
  { id: 'heian', name: 'Heian Japan', ruler: 'Emperor Horikawa', title: 'Tenno', color: '#c43c4c', gov: 'Imperial Bureaucracy', rel: 'Shinto', cul: 'Japanese', capitalHint: 'Heian-kyo', bonus: 'Prestige, Steel & Culture', adm: 5, dip: 5, mil: 5, desc: 'Refined courtly empire of Heian-kyo (Kyoto) governing Honshu, Shikoku, and Kyushu as samurai clans rise in the eastern provinces.' },
  { id: 'ainu', name: 'Ezo (Ainu)', ruler: 'Kamuy Elder', title: 'Ekashi', color: '#5c7c85', gov: 'Tribal Confederacy', rel: 'Animist', cul: 'Ainu', capitalHint: 'Saru', bonus: 'Furs, Cold Attrition & Ambush', adm: 3, dip: 3, mil: 5, desc: 'Maritime hunter-traders of Ezo (Hokkaido) trading furs, hawk feathers, and salmon across the Tsugaru Strait.' },
  { id: 'daiviet', name: 'Dai Viet', ruler: 'Ly Nhan Tong', title: 'Hoang De', color: '#b8882c', gov: 'Imperial Bureaucracy', rel: 'Buddhist', cul: 'Vietnamese', capitalHint: 'Thang Long', bonus: 'River Forts, Rice & Zeal', adm: 5, dip: 4, mil: 6, desc: 'Resurgent Ly Dynasty state anchored at Thang Long in the Red River Delta, fiercely guarding independence from Song China and Champa.' },
  { id: 'khmer', name: 'Khmer Empire', ruler: 'Jayavarman VI', title: 'Devaraja', color: '#7a3e6b', gov: 'Temple Empire', rel: 'Shaiva', cul: 'Khmer', capitalHint: 'Angkor', bonus: 'Temples, Rice & Elephants', adm: 6, dip: 4, mil: 5, desc: 'Hydraulic civilization of Angkor commanding vast baray reservoirs, Tonle Sap fisheries, and armies spanning the lower Mekong.' },
  { id: 'champa', name: 'Kingdom of Champa', ruler: 'Jaya Indravarman II', title: 'Maharaja', color: '#d46a34', gov: 'Merchant Monarchy', rel: 'Shaiva', cul: 'Cham', capitalHint: 'Vijaya', bonus: 'Maritime Trade & Corsairs', adm: 4, dip: 5, mil: 4, desc: 'Seafaring Cham principalities along central Vietnam linking South China Sea junk lanes with Malacca and Angkor.' },
  { id: 'srivijaya', name: 'Srivijaya', ruler: 'Sri Maharaja', title: 'Maharaja', color: '#288c72', gov: 'Imperial Thalassocracy', rel: 'Buddhist', cul: 'Malay', capitalHint: 'Palembang', bonus: 'Malacca Trade & Fleets', adm: 5, dip: 6, mil: 4, desc: 'Legendary maritime empire straddling Sumatra and the Malay Peninsula, gatekeeper of the Strait of Malacca spice trade.' },
  { id: 'sunda', name: 'Sunda Kingdom', ruler: 'Sri Jayabhupati', title: 'Prabu', color: '#559148', gov: 'Merchant Monarchy', rel: 'Shaiva', cul: 'Sundanese', capitalHint: 'Pakuan', bonus: 'Sunda Strait & Pepper', adm: 4, dip: 4, mil: 4, desc: 'Prosperous western Javanese kingdom guarding Sunda Strait harbors between Srivijayan Sumatra and central Java.' },
  { id: 'kediri', name: 'Kediri Kingdom', ruler: 'Jayawarsa', title: 'Maharaja', color: '#9c622b', gov: 'Temple Empire', rel: 'Vaishnava', cul: 'Javanese', capitalHint: 'Kediri', bonus: 'Spices, Rice & Fleet', adm: 5, dip: 5, mil: 5, desc: 'Golden literary heir to Mataram in central and eastern Java, commanding fertile volcanic rice terraces and Spice Island shipping.' },
  { id: 'brunei', name: 'Po-ni (Brunei)', ruler: 'Awang Alak', title: 'Raja', color: '#3b8c88', gov: 'Coastal Duchy', rel: 'Buddhist', cul: 'Malay', capitalHint: 'Brunei', bonus: 'Camphor & Sea Trade', adm: 4, dip: 5, mil: 3, desc: 'Wealthy Borneo trading entrepot documented by Song envoys, exporting camphor, tortoiseshell, and exotic forest resins.' },
  { id: 'kutai', name: 'Kutai Martadipura', ruler: 'Mulawarman', title: 'Maharaja', color: '#4e7346', gov: 'Forest Kingdom', rel: 'Shaiva', cul: 'Dayak', capitalHint: 'Muara Kaman', bonus: 'Gold, Timber & Jungle', adm: 3, dip: 4, mil: 4, desc: 'Ancient Mahakam River Hindu polity uniting coastal traders with interior Dayak gold-panning and timber networks.' },
  { id: 'tondo', name: 'Kingdom of Tondo', ruler: 'Lakan Jayadewa', title: 'Lakan', color: '#3c70a3', gov: 'Merchant Monarchy', rel: 'Buddhist', cul: 'Tagalog', capitalHint: 'Tondo', bonus: 'Porcelain Trade & Ports', adm: 4, dip: 5, mil: 4, desc: 'Preeminent Luzon thalassocracy on Manila Bay trading gold, porcelain, and silk with Song China and Borneo.' },
  { id: 'butuan', name: 'Rajahnate of Butuan', ruler: 'Rajah Kiling', title: 'Rajah', color: '#c4783b', gov: 'Merchant Monarchy', rel: 'Shaiva', cul: 'Visayan', capitalHint: 'Butuan', bonus: 'Goldsmithing & Ships', adm: 4, dip: 5, mil: 4, desc: 'Golden maritime polity of Mindanao and the Visayas famed for balangay warships and tribute missions to Song China.' },
  { id: 'ternate', name: 'Moluccas (Ternate)', ruler: 'Kolano Momole', title: 'Kolano', color: '#8f427a', gov: 'Merchant Thalassocracy', rel: 'Animist', cul: 'Moluccan', capitalHint: 'Ternate', bonus: 'Clove & Nutmeg Monopoly', adm: 4, dip: 6, mil: 3, desc: 'Confederated clove and nutmeg kingdoms of Ternate, Banda, and Sulawesi — the fabled origin of the world spice trade.' },
  { id: 'formosa', name: 'Formosa Tribes', ruler: 'Paiwan Chief', title: 'Chief', color: '#68915c', gov: 'Tribal Confederacy', rel: 'Animist', cul: 'Formosan', capitalHint: 'Taipei', bonus: 'Mountain Defense & Deer', adm: 3, dip: 3, mil: 4, desc: 'Independent Austronesian highland and coastal polities straddling the Formosa and Luzon maritime straits.' },
  { id: 'yolngu', name: 'Yolngu Nation', ruler: 'Djugurr Elder', title: 'Elder', color: '#c97836', gov: 'Tribal Confederacy', rel: 'Dreaming', cul: 'Aboriginal', capitalHint: 'Yirrkala', bonus: 'Monsoon Coast & Sea Lore', adm: 3, dip: 4, mil: 4, desc: 'Ancient maritime Aboriginal nation across Arnhem Land and the Top End welcoming seasonal Makassar and Torres voyages.' },
  { id: 'yuggera', name: 'Yuggera & Reef', ruler: 'Meanjin Elder', title: 'Elder', color: '#4d8c7a', gov: 'Tribal Confederacy', rel: 'Dreaming', cul: 'Aboriginal', capitalHint: 'Meanjin', bonus: 'Fisheries & Reef Defense', adm: 3, dip: 3, mil: 4, desc: 'Eastern coastal nations spanning Cape York, Great Barrier Reef lagoons, and subtropical Moreton Bay.' },
  { id: 'wiradjuri', name: 'Wiradjuri Nation', ruler: 'Council of Elders', title: 'Elder', color: '#b85e32', gov: 'Tribal Confederacy', rel: 'Dreaming', cul: 'Aboriginal', capitalHint: 'Wagga', bonus: 'River Supply & Trade', adm: 4, dip: 4, mil: 4, desc: 'Nation of the Three Rivers commanding the fertile plains and trading networks of the Murray-Darling Basin.' },
  { id: 'kulin', name: 'Kulin Nation', ruler: 'Wurundjeri Elder', title: 'Elder', color: '#3b6d8c', gov: 'Tribal Confederacy', rel: 'Dreaming', cul: 'Aboriginal', capitalHint: 'Narrm', bonus: 'Diplomacy & Eel Weirs', adm: 4, dip: 5, mil: 3, desc: 'Confederated southern nations centered around Port Phillip and the lower Murray linked across Bass Strait.' },
  { id: 'noongar', name: 'Noongar Nation', ruler: 'Whadjuk Elder', title: 'Elder', color: '#8f4f3c', gov: 'Tribal Confederacy', rel: 'Dreaming', cul: 'Aboriginal', capitalHint: 'Boorloo', bonus: 'Coastal Foraging & Resilience', adm: 3, dip: 4, mil: 4, desc: 'Ancient southwestern peoples spanning the Swan River woodlands, Karri forests, and Indian Ocean shores.' },
  { id: 'anangu', name: 'Anangu Nation', ruler: 'Uluru Keeper', title: 'Elder', color: '#b0452e', gov: 'Desert Confederacy', rel: 'Dreaming', cul: 'Aboriginal', capitalHint: 'Uluru', bonus: 'Desert Attrition & Songlines', adm: 3, dip: 4, mil: 5, desc: 'Custodians of the vast Red Centre and western desert songlines centered around sacred Uluru and Kata Tjuta.' },
  { id: 'papua', name: 'Papuan Clans', ruler: 'Sepik Chief', title: 'Chief', color: '#4a6e42', gov: 'Highland Confederacy', rel: 'Animist', cul: 'Papuan', capitalHint: 'Port Moresby', bonus: 'Jungle Citadels & Sago', adm: 3, dip: 3, mil: 5, desc: 'Ancient agricultural highland and coastal clans spanning the Fly, Sepik, and Bird\'s Head trade routes above Torres Strait.' },
  { id: 'palawa', name: 'Palawa Nation', ruler: 'Lutruwita Elder', title: 'Elder', color: '#785c48', gov: 'Island Confederacy', rel: 'Dreaming', cul: 'Palawa', capitalHint: 'Nipaluna', bonus: 'Island Defense & Cold Lore', adm: 3, dip: 3, mil: 4, desc: 'Southernmost Aboriginal peoples of Lutruwita (Tasmania), guardians of temperate rainforests and Bass Strait shores.' },
];

// ---------------------------------------------------------------------------
// 7 New v1.8 Regions (Exact 480 New Provinces!)
// ---------------------------------------------------------------------------
export const V18_REGIONS = [
  { id: 'korea_goryeo', name: 'Korea (Goryeo)', count: 70, box: [124.2, 33.1, 130.7, 43.4], owner: 'goryeo', rel: 'Buddhist', cul: 'Korean', trade: 'korea', goods: ['Porcelain', 'Silk', 'Iron', 'Rice', 'Furs'] },
  { id: 'japan_heian', name: 'Japan (Heian & Ezo)', count: 150, box: [129.1, 31.0, 145.6, 45.4], owner: 'heian', rel: 'Shinto', cul: 'Japanese', trade: 'japan', goods: ['Iron', 'Silk', 'Rice', 'Gold', 'Timber'], landId: 16 },
  { id: 'dai_viet_khmer_champa', name: 'Dai Viet, Khmer & Champa', count: 55, box: [100.0, 8.6, 109.4, 21.8], owner: 'khmer', rel: 'Shaiva', cul: 'Khmer', trade: 'mekong', goods: ['Rice', 'Spices', 'Silk', 'Elephants', 'Ivory'] },
  { id: 'malay_sumatra_java', name: 'Malay, Sumatra & Java', count: 55, box: [95.3, -8.8, 115.7, 10.4], owner: 'srivijaya', rel: 'Buddhist', cul: 'Malay', trade: 'malacca', goods: ['Spices', 'Gold', 'Tin', 'Rice', 'Silk'] },
  { id: 'borneo_philippines_moluccas', name: 'Borneo, Luzon & Moluccas', count: 45, box: [109.0, -5.5, 130.7, 25.3], owner: 'brunei', rel: 'Buddhist', cul: 'Malay', trade: 'spices', goods: ['Spices', 'Gold', 'Pearls', 'Timber', 'Porcelain'], landId: 22 },
  { id: 'australia_coast_interior', name: 'Australia', count: 75, box: [113.4, -39.0, 153.5, -10.7], owner: 'wiradjuri', rel: 'Dreaming', cul: 'Aboriginal', trade: 'australia', goods: ['Pearls', 'Timber', 'Fish', 'Gold', 'Wool'], landId: 28 },
  { id: 'papua_tasmania', name: 'Papua & Tasmania', count: 30, box: [131.0, -43.6, 150.7, -0.8], owner: 'papua', rel: 'Animist', cul: 'Papuan', trade: 'spices', goods: ['Spices', 'Timber', 'Pearls', 'Fish', 'Gold'], landId: 29 },
];

// ---------------------------------------------------------------------------
// EXACT 480 Historical/Geographic Anchors (zero filler needed -> crisp islands!)
// Format: [name, lon, lat, regionId, owner, isCapital, isSacred, isPort, devBoost, landId]
// ---------------------------------------------------------------------------
export const V18_ANCHORS = [
  // ================= 1. KOREA (GORYEO) — EXACT 70 =================
  // 69 on mainland (landId=0) + 1 Jeju (landId=12)
  ['Kaesong', 126.56, 37.97, 'korea_goryeo', 'goryeo', true, true, true, 9],
  ['Pyongyang', 125.75, 39.03, 'korea_goryeo', 'goryeo', false, true, false, 8],
  ['Namgyeong', 126.98, 37.57, 'korea_goryeo', 'goryeo', false, false, false, 7],
  ['Gyeongju', 129.22, 35.86, 'korea_goryeo', 'goryeo', false, true, true, 8],
  ['Busan', 129.04, 35.16, 'korea_goryeo', 'goryeo', false, false, true, 7],
  ['Incheon', 126.64, 37.45, 'korea_goryeo', 'goryeo', false, false, true, 5],
  ['Suwon', 127.03, 37.26, 'korea_goryeo', 'goryeo', false, false, false, 5],
  ['Chungju', 127.93, 36.99, 'korea_goryeo', 'goryeo', false, false, false, 5],
  ['Cheongju', 127.49, 36.64, 'korea_goryeo', 'goryeo', false, false, false, 5],
  ['Gongju', 127.12, 36.45, 'korea_goryeo', 'goryeo', false, false, false, 5],
  ['Buyeo', 126.91, 36.28, 'korea_goryeo', 'goryeo', false, true, false, 5],
  ['Jeonju', 127.15, 35.82, 'korea_goryeo', 'goryeo', false, false, false, 6],
  ['Naju', 126.72, 35.02, 'korea_goryeo', 'goryeo', false, false, true, 5],
  ['Mokpo', 126.39, 34.81, 'korea_goryeo', 'goryeo', false, false, true, 4],
  ['Yeosu', 127.66, 34.76, 'korea_goryeo', 'goryeo', false, false, true, 4],
  ['Suncheon', 127.49, 34.95, 'korea_goryeo', 'goryeo', false, false, true, 4],
  ['Jinju', 128.11, 35.18, 'korea_goryeo', 'goryeo', false, false, false, 5],
  ['Gimhae', 128.89, 35.23, 'korea_goryeo', 'goryeo', false, false, true, 5],
  ['Miryang', 128.75, 35.5, 'korea_goryeo', 'goryeo', false, false, false, 4],
  ['Daegu', 128.6, 35.87, 'korea_goryeo', 'goryeo', false, false, false, 6],
  ['Sangju', 128.16, 36.41, 'korea_goryeo', 'goryeo', false, false, false, 5],
  ['Andong', 128.73, 36.57, 'korea_goryeo', 'goryeo', false, true, false, 5],
  ['Ulsan', 129.31, 35.54, 'korea_goryeo', 'goryeo', false, false, true, 5],
  ['Pohang', 129.36, 36.02, 'korea_goryeo', 'goryeo', false, false, true, 5],
  ['Yeongju', 128.62, 36.81, 'korea_goryeo', 'goryeo', false, false, false, 4],
  ['Uljin', 129.4, 36.99, 'korea_goryeo', 'goryeo', false, false, true, 3],
  ['Gangneung', 128.88, 37.75, 'korea_goryeo', 'goryeo', false, false, true, 5],
  ['Samcheok', 129.17, 37.45, 'korea_goryeo', 'goryeo', false, false, true, 3],
  ['Wonju', 127.92, 37.34, 'korea_goryeo', 'goryeo', false, false, false, 4],
  ['Chuncheon', 127.73, 37.88, 'korea_goryeo', 'goryeo', false, false, false, 4],
  ['Cheorwon', 127.21, 38.15, 'korea_goryeo', 'goryeo', false, false, false, 4],
  ['Wonsan', 127.44, 39.15, 'korea_goryeo', 'goryeo', false, false, true, 5],
  ['Hamhung', 127.54, 39.92, 'korea_goryeo', 'goryeo', false, false, true, 5],
  ['Haeju', 125.71, 38.04, 'korea_goryeo', 'goryeo', false, false, true, 5],
  ['Sariwon', 125.76, 38.51, 'korea_goryeo', 'goryeo', false, false, false, 4],
  ['Anju', 125.66, 39.62, 'korea_goryeo', 'goryeo', false, false, false, 5],
  ['Uiju', 124.53, 40.2, 'korea_goryeo', 'goryeo', false, false, false, 5],
  ['Sinuiju', 124.4, 40.09, 'korea_goryeo', 'goryeo', false, false, true, 4],
  ['Kanggye', 126.59, 40.97, 'korea_goryeo', 'goryeo', false, false, false, 3],
  ['Chongjin', 129.78, 41.8, 'korea_goryeo', 'goryeo', false, false, true, 4],
  ['Songjin', 129.2, 40.67, 'korea_goryeo', 'goryeo', false, false, true, 3],
  ['Tanchon', 128.9, 40.46, 'korea_goryeo', 'goryeo', false, false, true, 3],
  ['Kilju', 129.33, 40.96, 'korea_goryeo', 'goryeo', false, false, false, 3],
  ['Hoeryong', 129.75, 42.44, 'korea_goryeo', 'goryeo', false, false, false, 3],
  ['Kyongwon', 130.18, 42.81, 'korea_goryeo', 'goryeo', false, false, false, 3],
  ['Musan', 129.21, 42.22, 'korea_goryeo', 'goryeo', false, false, false, 2],
  ['Hyesan', 128.18, 41.4, 'korea_goryeo', 'goryeo', false, false, false, 2],
  ['Kapsan', 128.29, 41.09, 'korea_goryeo', 'goryeo', false, false, false, 2],
  ['Huichon', 126.28, 40.17, 'korea_goryeo', 'goryeo', false, false, false, 3],
  ['Kusong', 125.25, 39.98, 'korea_goryeo', 'goryeo', false, false, false, 3],
  ['Sunchon', 125.93, 39.43, 'korea_goryeo', 'goryeo', false, false, false, 3],
  ['Nampo', 125.41, 38.74, 'korea_goryeo', 'goryeo', false, false, true, 4],
  ['Ongjin', 125.36, 37.94, 'korea_goryeo', 'goryeo', false, false, true, 3],
  ['Seosan', 126.45, 36.78, 'korea_goryeo', 'goryeo', false, false, true, 4],
  ['Hongseong', 126.66, 36.6, 'korea_goryeo', 'goryeo', false, false, false, 3],
  ['Boryeong', 126.61, 36.33, 'korea_goryeo', 'goryeo', false, false, true, 3],
  ['Gunsan', 126.74, 35.97, 'korea_goryeo', 'goryeo', false, false, true, 4],
  ['Iksan', 126.96, 35.95, 'korea_goryeo', 'goryeo', false, true, false, 4],
  ['Namwon', 127.39, 35.42, 'korea_goryeo', 'goryeo', false, false, false, 4],
  ['Gwangju', 126.85, 35.16, 'korea_goryeo', 'goryeo', false, false, false, 5],
  ['Haenam', 126.6, 34.57, 'korea_goryeo', 'goryeo', false, false, true, 3],
  ['Jangheung', 126.91, 34.68, 'korea_goryeo', 'goryeo', false, false, true, 3],
  ['Tongyeong', 128.43, 34.85, 'korea_goryeo', 'goryeo', false, false, true, 4],
  ['Gyeongsan', 128.74, 35.82, 'korea_goryeo', 'goryeo', false, false, false, 3],
  ['Yeongdeok', 129.37, 36.41, 'korea_goryeo', 'goryeo', false, false, true, 3],
  ['Sokcho', 128.59, 38.21, 'korea_goryeo', 'goryeo', false, false, true, 3],
  ['Kosong', 128.34, 38.68, 'korea_goryeo', 'goryeo', false, false, true, 3],
  ['Kowon', 127.24, 39.44, 'korea_goryeo', 'goryeo', false, false, false, 3],
  ['Longjing', 129.42, 42.77, 'korea_goryeo', 'goryeo', false, false, false, 3],
  ['Tamna', 126.53, 33.49, 'korea_goryeo', 'goryeo', false, false, true, 5, 12], // Jeju Island

  // ================= 2. JAPAN (HEIAN & EZO) — EXACT 150 =================
  // Tsushima (1, landId=13)
  ['Tsushima', 129.29, 34.39, 'japan_heian', 'heian', false, false, true, 4, 13],
  // Kyushu (19, landId=14)
  ['Hakata', 130.4, 33.59, 'japan_heian', 'heian', false, true, true, 8, 14],
  ['Dazaifu', 130.52, 33.51, 'japan_heian', 'heian', false, true, false, 7, 14],
  ['Kokura', 130.88, 33.88, 'japan_heian', 'heian', false, false, true, 5, 14],
  ['Nakatsu', 131.19, 33.6, 'japan_heian', 'heian', false, false, true, 4, 14],
  ['Oita', 131.61, 33.24, 'japan_heian', 'heian', false, false, true, 5, 14],
  ['Usuki', 131.8, 33.12, 'japan_heian', 'heian', false, false, true, 4, 14],
  ['Saiki', 131.9, 32.96, 'japan_heian', 'heian', false, false, true, 3, 14],
  ['Nobeoka', 131.67, 32.58, 'japan_heian', 'heian', false, false, true, 3, 14],
  ['Miyazaki', 131.42, 31.91, 'japan_heian', 'heian', false, false, true, 4, 14],
  ['Nichinan', 131.38, 31.6, 'japan_heian', 'heian', false, false, true, 3, 14],
  ['Kagoshima', 130.56, 31.59, 'japan_heian', 'heian', false, false, true, 5, 14],
  ['Osumi', 130.85, 31.38, 'japan_heian', 'heian', false, false, true, 3, 14],
  ['Satsuma', 130.31, 31.81, 'japan_heian', 'heian', false, false, true, 4, 14],
  ['Kumamoto', 130.71, 32.8, 'japan_heian', 'heian', false, false, false, 6, 14],
  ['Aso', 131.1, 32.93, 'japan_heian', 'heian', false, true, false, 3, 14],
  ['Hitoyoshi', 130.76, 32.21, 'japan_heian', 'heian', false, false, false, 3, 14],
  ['Kurume', 130.51, 33.32, 'japan_heian', 'heian', false, false, false, 4, 14],
  ['Hizen', 130.3, 33.26, 'japan_heian', 'heian', false, false, false, 4, 14],
  ['Nagasaki', 129.87, 32.75, 'japan_heian', 'heian', false, false, true, 5, 14],
  // Shikoku (10, landId=15)
  ['Takamatsu', 134.05, 34.34, 'japan_heian', 'heian', false, false, true, 5, 15],
  ['Marugame', 133.8, 34.29, 'japan_heian', 'heian', false, false, true, 4, 15],
  ['Tokushima', 134.55, 34.07, 'japan_heian', 'heian', false, false, true, 5, 15],
  ['Anan', 134.66, 33.92, 'japan_heian', 'heian', false, false, true, 3, 15],
  ['Muroto', 134.15, 33.29, 'japan_heian', 'heian', false, false, true, 2, 15],
  ['Kochi', 133.53, 33.56, 'japan_heian', 'heian', false, false, true, 5, 15],
  ['Sukumo', 132.73, 32.94, 'japan_heian', 'heian', false, false, true, 3, 15],
  ['Uwajima', 132.56, 33.22, 'japan_heian', 'heian', false, false, true, 4, 15],
  ['Matsuyama', 132.77, 33.84, 'japan_heian', 'heian', false, true, true, 5, 15],
  ['Imabari', 133.0, 34.07, 'japan_heian', 'heian', false, false, true, 4, 15],
  // Honshu (102, landId=16)
  ['Heian-kyo', 135.77, 35.01, 'japan_heian', 'heian', true, true, false, 10, 16],
  ['Nara', 135.8, 34.68, 'japan_heian', 'heian', false, true, false, 8, 16],
  ['Osaka', 135.5, 34.69, 'japan_heian', 'heian', false, false, true, 8, 16],
  ['Sakai', 135.48, 34.57, 'japan_heian', 'heian', false, false, true, 6, 16],
  ['Kobe', 135.19, 34.69, 'japan_heian', 'heian', false, false, true, 6, 16],
  ['Himeji', 134.69, 34.82, 'japan_heian', 'heian', false, false, true, 5, 16],
  ['Wakayama', 135.17, 34.23, 'japan_heian', 'heian', false, false, true, 5, 16],
  ['Koyasan', 135.59, 34.21, 'japan_heian', 'heian', false, true, false, 5, 16],
  ['Kumano', 135.99, 33.72, 'japan_heian', 'heian', false, true, true, 4, 16],
  ['Otsu', 135.87, 35.0, 'japan_heian', 'heian', false, true, false, 6, 16],
  ['Nagahama', 136.28, 35.38, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Tsuruga', 136.07, 35.65, 'japan_heian', 'heian', false, false, true, 5, 16],
  ['Maizuru', 135.38, 35.45, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Fukuchiyama', 135.12, 35.3, 'japan_heian', 'heian', false, false, false, 3, 16],
  ['Toyooka', 134.82, 35.54, 'japan_heian', 'heian', false, false, true, 3, 16],
  ['Tottori', 134.24, 35.5, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Kurayoshi', 133.83, 35.43, 'japan_heian', 'heian', false, false, false, 3, 16],
  ['Matsue', 133.05, 35.47, 'japan_heian', 'heian', false, true, true, 5, 16],
  ['Izumo', 132.75, 35.37, 'japan_heian', 'heian', false, true, true, 5, 16],
  ['Hamada', 132.08, 34.9, 'japan_heian', 'heian', false, false, true, 3, 16],
  ['Hagi', 131.4, 34.41, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Shimonoseki', 130.94, 33.96, 'japan_heian', 'heian', false, false, true, 6, 16],
  ['Yamaguchi', 131.47, 34.18, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Iwakuni', 132.22, 34.17, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Hiroshima', 132.46, 34.39, 'japan_heian', 'heian', false, true, true, 6, 16],
  ['Fukuyama', 133.36, 34.49, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Okayama', 133.93, 34.66, 'japan_heian', 'heian', false, false, true, 6, 16],
  ['Tsuyama', 134.0, 35.07, 'japan_heian', 'heian', false, false, false, 3, 16],
  ['Miyoshi', 132.85, 34.81, 'japan_heian', 'heian', false, false, false, 3, 16],
  ['Tsu', 136.51, 34.72, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Ise', 136.71, 34.49, 'japan_heian', 'heian', false, true, true, 6, 16],
  ['Kuwana', 136.68, 35.06, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Gifu', 136.76, 35.42, 'japan_heian', 'heian', false, false, false, 5, 16],
  ['Takayama', 137.25, 36.15, 'japan_heian', 'heian', false, false, false, 3, 16],
  ['Nagoya', 136.91, 35.18, 'japan_heian', 'heian', false, false, true, 6, 16],
  ['Okazaki', 137.17, 34.96, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Toyohashi', 137.39, 34.77, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Hamamatsu', 137.73, 34.71, 'japan_heian', 'heian', false, false, true, 5, 16],
  ['Kakegawa', 138.01, 34.77, 'japan_heian', 'heian', false, false, false, 3, 16],
  ['Shizuoka', 138.38, 34.98, 'japan_heian', 'heian', false, false, true, 5, 16],
  ['Numazu', 138.86, 35.1, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Shimoda', 138.94, 34.68, 'japan_heian', 'heian', false, false, true, 3, 16],
  ['Odawara', 139.15, 35.25, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Kamakura', 139.55, 35.32, 'japan_heian', 'heian', false, true, true, 7, 16],
  ['Edo', 139.77, 35.69, 'japan_heian', 'heian', false, false, true, 6, 16],
  ['Chiba', 140.12, 35.61, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Tateyama', 139.87, 34.99, 'japan_heian', 'heian', false, false, true, 3, 16],
  ['Choshi', 140.83, 35.73, 'japan_heian', 'heian', false, false, true, 3, 16],
  ['Narita', 140.32, 35.78, 'japan_heian', 'heian', false, true, false, 4, 16],
  ['Kashima', 140.65, 35.97, 'japan_heian', 'heian', false, true, true, 4, 16],
  ['Kofu', 138.57, 35.66, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Kawagoe', 139.48, 35.92, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Kumagaya', 139.39, 36.15, 'japan_heian', 'heian', false, false, false, 3, 16],
  ['Takasaki', 139.01, 36.32, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Maebashi', 139.06, 36.39, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Utsunomiya', 139.88, 36.56, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Nikko', 139.6, 36.75, 'japan_heian', 'heian', false, true, false, 4, 16],
  ['Nasuno', 140.05, 36.93, 'japan_heian', 'heian', false, false, false, 3, 16],
  ['Mito', 140.47, 36.37, 'japan_heian', 'heian', false, false, true, 5, 16],
  ['Hitachi', 140.65, 36.6, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Iwaki', 140.89, 37.05, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Shirakawa', 140.21, 37.13, 'japan_heian', 'heian', false, false, false, 3, 16],
  ['Aizu', 139.93, 37.49, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Koriyama', 140.36, 37.4, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Fukushima', 140.47, 37.76, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Soma', 140.92, 37.8, 'japan_heian', 'heian', false, false, true, 3, 16],
  ['Sendai', 140.87, 38.27, 'japan_heian', 'heian', false, false, true, 6, 16],
  ['Ishinomaki', 141.3, 38.43, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Hiraizumi', 141.11, 38.99, 'japan_heian', 'heian', false, true, false, 7, 16],
  ['Kesennuma', 141.57, 38.91, 'japan_heian', 'heian', false, false, true, 3, 16],
  ['Tono', 141.53, 39.33, 'japan_heian', 'heian', false, false, false, 3, 16],
  ['Morioka', 141.15, 39.7, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Miyako', 141.95, 39.64, 'japan_heian', 'heian', false, false, true, 3, 16],
  ['Kuji', 141.77, 40.19, 'japan_heian', 'heian', false, false, true, 2, 16],
  ['Hachinohe', 141.49, 40.51, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Mutsu', 141.22, 41.29, 'japan_heian', 'heian', false, false, true, 3, 16],
  ['Aomori', 140.74, 40.82, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Hirosaki', 140.46, 40.6, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Odate', 140.56, 40.27, 'japan_heian', 'heian', false, false, false, 3, 16],
  ['Noshiro', 140.03, 40.21, 'japan_heian', 'heian', false, false, true, 3, 16],
  ['Akita', 140.1, 39.72, 'japan_heian', 'heian', false, false, true, 5, 16],
  ['Yokote', 140.56, 39.31, 'japan_heian', 'heian', false, false, false, 3, 16],
  ['Sakata', 139.84, 38.91, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Tsuruoka', 139.83, 38.73, 'japan_heian', 'heian', false, false, false, 3, 16],
  ['Yamagata', 140.34, 38.26, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Yonezawa', 140.12, 37.92, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Murakami', 139.48, 38.22, 'japan_heian', 'heian', false, false, true, 3, 16],
  ['Niigata', 139.04, 37.92, 'japan_heian', 'heian', false, false, true, 5, 16],
  ['Nagaoka', 138.85, 37.45, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Joetsu', 138.24, 37.15, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Nagano', 138.19, 36.65, 'japan_heian', 'heian', false, true, false, 5, 16],
  ['Matsumoto', 137.97, 36.24, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Iida', 137.82, 35.51, 'japan_heian', 'heian', false, false, false, 3, 16],
  ['Toyama', 137.21, 36.7, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Nanao', 136.97, 37.04, 'japan_heian', 'heian', false, false, true, 3, 16],
  ['Wajima', 136.9, 37.39, 'japan_heian', 'heian', false, false, true, 3, 16],
  ['Kanazawa', 136.66, 36.56, 'japan_heian', 'heian', false, false, true, 6, 16],
  ['Komatsu', 136.45, 36.41, 'japan_heian', 'heian', false, false, true, 3, 16],
  ['Fukui', 136.22, 36.06, 'japan_heian', 'heian', false, false, false, 4, 16],
  ['Obama', 135.75, 35.5, 'japan_heian', 'heian', false, false, true, 4, 16],
  ['Ayabe', 135.26, 35.3, 'japan_heian', 'heian', false, false, false, 2, 16],
  ['Shingu', 135.99, 33.72, 'japan_heian', 'heian', false, false, true, 3, 16],
  // Hokkaido / Ezo (18, landId=17)
  ['Saru', 142.08, 42.5, 'japan_heian', 'ainu', true, false, true, 4, 17],
  ['Hakodate', 140.73, 41.77, 'japan_heian', 'ainu', false, false, true, 4, 17],
  ['Matsumae', 140.11, 41.43, 'japan_heian', 'ainu', false, false, true, 4, 17],
  ['Otaru', 140.99, 43.19, 'japan_heian', 'ainu', false, false, true, 3, 17],
  ['Ishikari', 141.35, 43.06, 'japan_heian', 'ainu', false, false, true, 4, 17],
  ['Muroran', 140.97, 42.32, 'japan_heian', 'ainu', false, false, true, 3, 17],
  ['Shiraoi', 141.35, 42.55, 'japan_heian', 'ainu', false, true, true, 3, 17],
  ['Erimo', 143.15, 42.02, 'japan_heian', 'ainu', false, false, true, 2, 17],
  ['Obihiro', 143.2, 42.92, 'japan_heian', 'ainu', false, false, false, 3, 17],
  ['Kushiro', 144.38, 42.99, 'japan_heian', 'ainu', false, false, true, 3, 17],
  ['Nemuro', 145.58, 43.33, 'japan_heian', 'ainu', false, false, true, 3, 17],
  ['Shiretoko', 145.0, 44.08, 'japan_heian', 'ainu', false, false, true, 2, 17],
  ['Abashiri', 144.27, 44.02, 'japan_heian', 'ainu', false, false, true, 3, 17],
  ['Kitami', 143.89, 43.8, 'japan_heian', 'ainu', false, false, false, 2, 17],
  ['Asahikawa', 142.37, 43.77, 'japan_heian', 'ainu', false, false, false, 3, 17],
  ['Wakkanai', 141.67, 45.42, 'japan_heian', 'ainu', false, false, true, 3, 17],
  ['Rumoi', 141.64, 43.94, 'japan_heian', 'ainu', false, false, true, 2, 17],
  ['Suttsu', 140.23, 42.79, 'japan_heian', 'ainu', false, false, true, 2, 17],

  // ================= 3. DAI VIET, KHMER & CHAMPA — EXACT 55 =================
  // All on mainland (landId=0)
  // Dai Viet (18)
  ['Thang Long', 105.85, 21.03, 'dai_viet_khmer_champa', 'daiviet', true, true, false, 9],
  ['Haiphong', 106.68, 20.85, 'dai_viet_khmer_champa', 'daiviet', false, false, true, 6],
  ['Hoa Lu', 105.91, 20.28, 'dai_viet_khmer_champa', 'daiviet', false, true, false, 6],
  ['Nam Dinh', 106.17, 20.43, 'dai_viet_khmer_champa', 'daiviet', false, false, true, 5],
  ['Thanh Hoa', 105.78, 19.81, 'dai_viet_khmer_champa', 'daiviet', false, false, true, 6],
  ['Nghe An', 105.68, 18.68, 'dai_viet_khmer_champa', 'daiviet', false, false, true, 5],
  ['Ha Tinh', 105.9, 18.34, 'dai_viet_khmer_champa', 'daiviet', false, false, true, 4],
  ['Quang Binh', 106.62, 17.47, 'dai_viet_khmer_champa', 'daiviet', false, false, true, 4],
  ['Bac Ninh', 106.07, 21.18, 'dai_viet_khmer_champa', 'daiviet', false, true, false, 5],
  ['Lang Son', 106.76, 21.85, 'dai_viet_khmer_champa', 'daiviet', false, false, false, 4],
  ['Thai Nguyen', 105.84, 21.59, 'dai_viet_khmer_champa', 'daiviet', false, false, false, 4],
  ['Lao Cai', 103.97, 22.49, 'dai_viet_khmer_champa', 'daiviet', false, false, false, 4],
  ['Yen Bai', 104.88, 21.71, 'dai_viet_khmer_champa', 'daiviet', false, false, false, 3],
  ['Son La', 103.91, 21.33, 'dai_viet_khmer_champa', 'daiviet', false, false, false, 3],
  ['Dien Bien', 103.02, 21.39, 'dai_viet_khmer_champa', 'daiviet', false, false, false, 3],
  ['Cao Bang', 106.26, 22.67, 'dai_viet_khmer_champa', 'daiviet', false, false, false, 3],
  ['Van Don', 107.42, 21.06, 'dai_viet_khmer_champa', 'daiviet', false, false, true, 5],
  ['Phu Tho', 105.23, 21.4, 'dai_viet_khmer_champa', 'daiviet', false, true, false, 4],
  // Champa (11)
  ['Vijaya', 109.18, 13.78, 'dai_viet_khmer_champa', 'champa', true, true, true, 7],
  ['Indrapura', 108.33, 15.88, 'dai_viet_khmer_champa', 'champa', false, true, true, 6],
  ['My Son', 108.12, 15.76, 'dai_viet_khmer_champa', 'champa', false, true, false, 5],
  ['Da Nang', 108.22, 16.07, 'dai_viet_khmer_champa', 'champa', false, false, true, 5],
  ['Hue', 107.59, 16.46, 'dai_viet_khmer_champa', 'champa', false, false, true, 5],
  ['Quang Tri', 107.18, 16.75, 'dai_viet_khmer_champa', 'champa', false, false, true, 4],
  ['Quang Ngai', 108.8, 15.12, 'dai_viet_khmer_champa', 'champa', false, false, true, 4],
  ['Kauthara', 109.19, 12.25, 'dai_viet_khmer_champa', 'champa', false, true, true, 5],
  ['Phu Yen', 109.3, 13.09, 'dai_viet_khmer_champa', 'champa', false, false, true, 4],
  ['Panduranga', 108.99, 11.56, 'dai_viet_khmer_champa', 'champa', false, false, true, 5],
  ['Phan Thiet', 108.1, 10.93, 'dai_viet_khmer_champa', 'champa', false, false, true, 4],
  // Khmer Empire (26)
  ['Angkor', 103.87, 13.41, 'dai_viet_khmer_champa', 'khmer', true, true, false, 9],
  ['Hariharalaya', 104.0, 13.34, 'dai_viet_khmer_champa', 'khmer', false, true, false, 6],
  ['Battambang', 103.2, 13.1, 'dai_viet_khmer_champa', 'khmer', false, false, false, 5],
  ['Koh Ker', 104.54, 13.78, 'dai_viet_khmer_champa', 'khmer', false, true, false, 5],
  ['Preah Vihear', 104.68, 14.39, 'dai_viet_khmer_champa', 'khmer', false, true, false, 4],
  ['Phnom Penh', 104.92, 11.56, 'dai_viet_khmer_champa', 'khmer', false, false, false, 6],
  ['Kampot', 104.18, 10.61, 'dai_viet_khmer_champa', 'khmer', false, false, true, 4],
  ['Koh Kong', 102.98, 11.62, 'dai_viet_khmer_champa', 'khmer', false, false, true, 3],
  ['Kampong Cham', 105.46, 12.0, 'dai_viet_khmer_champa', 'khmer', false, false, false, 5],
  ['Sambor', 105.98, 12.53, 'dai_viet_khmer_champa', 'khmer', false, true, false, 5],
  ['Stung Treng', 105.97, 13.53, 'dai_viet_khmer_champa', 'khmer', false, false, false, 4],
  ['Wat Phu', 105.82, 14.85, 'dai_viet_khmer_champa', 'khmer', false, true, false, 5],
  ['Savannakhet', 104.75, 16.57, 'dai_viet_khmer_champa', 'khmer', false, false, false, 4],
  ['Vientiane', 102.63, 17.97, 'dai_viet_khmer_champa', 'khmer', false, true, false, 5],
  ['Luang Prabang', 102.13, 19.89, 'dai_viet_khmer_champa', 'khmer', false, true, false, 5],
  ['Phimai', 102.49, 15.22, 'dai_viet_khmer_champa', 'khmer', false, true, false, 6],
  ['Korat', 102.1, 14.97, 'dai_viet_khmer_champa', 'khmer', false, false, false, 5],
  ['Ubon', 104.85, 15.23, 'dai_viet_khmer_champa', 'khmer', false, false, false, 4],
  ['Lopburi', 100.65, 14.8, 'dai_viet_khmer_champa', 'khmer', false, true, false, 6],
  ['Ayutthaya', 100.56, 14.35, 'dai_viet_khmer_champa', 'khmer', false, false, true, 6],
  ['Bangkok', 100.5, 13.75, 'dai_viet_khmer_champa', 'khmer', false, false, true, 5],
  ['Chantaburi', 102.1, 12.61, 'dai_viet_khmer_champa', 'khmer', false, false, true, 4],
  ['Oc Eo', 105.15, 10.25, 'dai_viet_khmer_champa', 'khmer', false, false, true, 5],
  ['Ca Mau', 105.15, 9.18, 'dai_viet_khmer_champa', 'khmer', false, false, true, 4],
  ['Prey Nokor', 106.7, 10.78, 'dai_viet_khmer_champa', 'khmer', false, false, true, 6],
  ['Kon Tum', 108.0, 14.35, 'dai_viet_khmer_champa', 'khmer', false, false, false, 3],

  // ================= 4. MALAY, SUMATRA & JAVA — EXACT 55 =================
  // Malay Peninsula (16, landId=0)
  ['Malacca', 102.25, 2.19, 'malay_sumatra_java', 'srivijaya', false, false, true, 7],
  ['Temasek', 103.85, 1.29, 'malay_sumatra_java', 'srivijaya', false, false, true, 6],
  ['Johor', 103.75, 1.65, 'malay_sumatra_java', 'srivijaya', false, false, true, 4],
  ['Pahang', 103.32, 3.81, 'malay_sumatra_java', 'srivijaya', false, false, true, 4],
  ['Kelantan', 102.24, 6.13, 'malay_sumatra_java', 'srivijaya', false, false, true, 5],
  ['Terengganu', 103.14, 5.33, 'malay_sumatra_java', 'srivijaya', false, false, true, 4],
  ['Pattani', 101.25, 6.87, 'malay_sumatra_java', 'srivijaya', false, false, true, 5],
  ['Kedah', 100.42, 5.75, 'malay_sumatra_java', 'srivijaya', false, true, true, 7],
  ['Penang', 100.34, 5.41, 'malay_sumatra_java', 'srivijaya', false, false, true, 5],
  ['Perak', 101.08, 4.59, 'malay_sumatra_java', 'srivijaya', false, false, true, 4],
  ['Selangor', 101.44, 3.04, 'malay_sumatra_java', 'srivijaya', false, false, true, 4],
  ['Songkhla', 100.59, 7.2, 'malay_sumatra_java', 'srivijaya', false, false, true, 4],
  ['Tambralinga', 99.96, 8.43, 'malay_sumatra_java', 'srivijaya', false, true, true, 6],
  ['Chaiya', 99.2, 9.39, 'malay_sumatra_java', 'srivijaya', false, true, true, 5],
  ['Phuket', 98.39, 7.88, 'malay_sumatra_java', 'srivijaya', false, false, true, 4],
  ['Phetchaburi', 99.95, 13.11, 'malay_sumatra_java', 'khmer', false, false, true, 4],
  // Sumatra (20, landId=19)
  ['Palembang', 104.75, -2.99, 'malay_sumatra_java', 'srivijaya', true, true, true, 9, 19],
  ['Jambi', 103.61, -1.61, 'malay_sumatra_java', 'srivijaya', false, true, true, 7, 19],
  ['Lampung', 105.26, -5.42, 'malay_sumatra_java', 'srivijaya', false, false, true, 5, 19],
  ['Bengkulu', 102.27, -3.79, 'malay_sumatra_java', 'srivijaya', false, false, true, 4, 19],
  ['Lahat', 103.54, -3.79, 'malay_sumatra_java', 'srivijaya', false, false, false, 3, 19],
  ['Kerinci', 101.39, -2.07, 'malay_sumatra_java', 'srivijaya', false, false, false, 3, 19],
  ['Indragiri', 102.55, -0.37, 'malay_sumatra_java', 'srivijaya', false, false, true, 4, 19],
  ['Kampar', 101.44, 0.51, 'malay_sumatra_java', 'srivijaya', false, false, true, 5, 19],
  ['Siak', 102.05, 0.8, 'malay_sumatra_java', 'srivijaya', false, false, true, 4, 19],
  ['Pagaruyung', 100.62, -0.47, 'malay_sumatra_java', 'srivijaya', false, true, false, 5, 19],
  ['Padang', 100.36, -0.95, 'malay_sumatra_java', 'srivijaya', false, false, true, 5, 19],
  ['Natal', 99.12, 0.55, 'malay_sumatra_java', 'srivijaya', false, false, true, 3, 19],
  ['Barus', 98.4, 2.01, 'malay_sumatra_java', 'srivijaya', false, false, true, 5, 19],
  ['Sibolga', 98.78, 1.74, 'malay_sumatra_java', 'srivijaya', false, false, true, 3, 19],
  ['Pannai', 99.9, 1.65, 'malay_sumatra_java', 'srivijaya', false, true, false, 4, 19],
  ['Asahan', 99.8, 2.98, 'malay_sumatra_java', 'srivijaya', false, false, true, 4, 19],
  ['Medan', 98.67, 3.59, 'malay_sumatra_java', 'srivijaya', false, false, true, 5, 19],
  ['Tamiang', 98.06, 4.29, 'malay_sumatra_java', 'srivijaya', false, false, true, 3, 19],
  ['Pasai', 97.14, 5.18, 'malay_sumatra_java', 'srivijaya', false, false, true, 6, 19],
  ['Lamuri', 95.32, 5.55, 'malay_sumatra_java', 'srivijaya', false, false, true, 5, 19],
  // Java (17, landId=20)
  ['Pakuan', 106.8, -6.6, 'malay_sumatra_java', 'sunda', true, true, false, 7, 20],
  ['Banten', 106.15, -6.12, 'malay_sumatra_java', 'sunda', false, false, true, 6, 20],
  ['Sunda Kelapa', 106.82, -6.15, 'malay_sumatra_java', 'sunda', false, false, true, 6, 20],
  ['Karawang', 107.3, -6.32, 'malay_sumatra_java', 'sunda', false, false, true, 4, 20],
  ['Cirebon', 108.56, -6.71, 'malay_sumatra_java', 'sunda', false, false, true, 5, 20],
  ['Priangan', 107.61, -6.91, 'malay_sumatra_java', 'sunda', false, false, false, 4, 20],
  ['Sukabumi', 106.92, -6.92, 'malay_sumatra_java', 'sunda', false, false, false, 3, 20],
  ['Kediri', 112.01, -7.82, 'malay_sumatra_java', 'kediri', true, true, false, 8, 20],
  ['Tegal', 109.13, -6.87, 'malay_sumatra_java', 'kediri', false, false, true, 4, 20],
  ['Mataram', 110.36, -7.79, 'malay_sumatra_java', 'kediri', false, true, false, 7, 20],
  ['Semarang', 110.42, -6.97, 'malay_sumatra_java', 'kediri', false, false, true, 6, 20],
  ['Rembang', 111.34, -6.7, 'malay_sumatra_java', 'kediri', false, false, true, 4, 20],
  ['Tuban', 112.06, -6.9, 'malay_sumatra_java', 'kediri', false, false, true, 6, 20],
  ['Surabaya', 112.75, -7.25, 'malay_sumatra_java', 'kediri', false, false, true, 7, 20],
  ['Malang', 112.63, -7.98, 'malay_sumatra_java', 'kediri', false, true, false, 5, 20],
  ['Lumajang', 113.22, -8.13, 'malay_sumatra_java', 'kediri', false, false, false, 4, 20],
  ['Banyuwangi', 114.37, -8.22, 'malay_sumatra_java', 'kediri', false, false, true, 5, 20],
  // Bali (2, landId=21)
  ['Bedulu', 115.29, -8.52, 'malay_sumatra_java', 'kediri', false, true, true, 5, 21],
  ['Buleleng', 115.09, -8.12, 'malay_sumatra_java', 'kediri', false, false, true, 4, 21],

  // ================= 5. BORNEO, PHILIPPINES & MOLUCCAS — EXACT 45 =================
  // Taiwan / Formosa (4, landId=18)
  ['Taipei', 121.56, 25.03, 'borneo_philippines_moluccas', 'formosa', true, false, true, 6, 18],
  ['Hualien', 121.6, 23.98, 'borneo_philippines_moluccas', 'formosa', false, false, true, 4, 18],
  ['Tainan', 120.23, 22.99, 'borneo_philippines_moluccas', 'formosa', false, false, true, 5, 18],
  ['Kaohsiung', 120.3, 22.62, 'borneo_philippines_moluccas', 'formosa', false, false, true, 4, 18],
  // Borneo (15, landId=22) -> 7 Brunei + 8 Kutai
  ['Brunei', 114.94, 4.9, 'borneo_philippines_moluccas', 'brunei', true, false, true, 6, 22],
  ['Kudat', 116.82, 6.88, 'borneo_philippines_moluccas', 'brunei', false, false, true, 4, 22],
  ['Sandakan', 118.12, 5.84, 'borneo_philippines_moluccas', 'brunei', false, false, true, 4, 22],
  ['Miri', 113.99, 4.4, 'borneo_philippines_moluccas', 'brunei', false, false, true, 4, 22],
  ['Santubong', 110.33, 1.72, 'borneo_philippines_moluccas', 'brunei', false, false, true, 5, 22],
  ['Pontianak', 109.34, -0.02, 'borneo_philippines_moluccas', 'brunei', false, false, true, 5, 22],
  ['Sambas', 109.3, 1.36, 'borneo_philippines_moluccas', 'brunei', false, false, true, 4, 22],
  ['Muara Kaman', 116.72, -0.17, 'borneo_philippines_moluccas', 'kutai', true, true, false, 6, 22],
  ['Samarinda', 117.15, -0.5, 'borneo_philippines_moluccas', 'kutai', false, false, true, 5, 22],
  ['Berau', 117.49, 2.15, 'borneo_philippines_moluccas', 'kutai', false, false, true, 4, 22],
  ['Tarakan', 117.59, 3.3, 'borneo_philippines_moluccas', 'kutai', false, false, true, 3, 22],
  ['Balikpapan', 116.85, -1.24, 'borneo_philippines_moluccas', 'kutai', false, false, true, 4, 22],
  ['Banjarmasin', 114.59, -3.32, 'borneo_philippines_moluccas', 'kutai', false, false, true, 6, 22],
  ['Tanjungpura', 110.12, -1.85, 'borneo_philippines_moluccas', 'kutai', false, false, true, 4, 22],
  ['Sintang', 111.5, 0.07, 'borneo_philippines_moluccas', 'kutai', false, false, false, 3, 22],
  // Luzon (10, landId=23)
  ['Tondo', 120.97, 14.62, 'borneo_philippines_moluccas', 'tondo', true, false, true, 7, 23],
  ['Laoag', 120.59, 18.2, 'borneo_philippines_moluccas', 'tondo', false, false, true, 5, 23],
  ['Vigan', 120.39, 17.57, 'borneo_philippines_moluccas', 'tondo', false, false, true, 5, 23],
  ['Tuguegarao', 121.73, 17.61, 'borneo_philippines_moluccas', 'tondo', false, false, false, 4, 23],
  ['Lingayen', 120.23, 16.02, 'borneo_philippines_moluccas', 'tondo', false, false, true, 4, 23],
  ['Baler', 121.56, 15.76, 'borneo_philippines_moluccas', 'tondo', false, false, true, 3, 23],
  ['Subic', 120.28, 14.88, 'borneo_philippines_moluccas', 'tondo', false, false, true, 4, 23],
  ['Batangas', 121.06, 13.76, 'borneo_philippines_moluccas', 'tondo', false, false, true, 4, 23],
  ['Naga', 123.19, 13.62, 'borneo_philippines_moluccas', 'tondo', false, false, true, 4, 23],
  ['Legazpi', 123.74, 13.14, 'borneo_philippines_moluccas', 'tondo', false, false, true, 4, 23],
  // Mindanao (7, landId=24)
  ['Butuan', 125.54, 8.95, 'borneo_philippines_moluccas', 'butuan', true, true, true, 7, 24],
  ['Surigao', 125.49, 9.79, 'borneo_philippines_moluccas', 'butuan', false, false, true, 4, 24],
  ['Davao', 125.61, 7.07, 'borneo_philippines_moluccas', 'butuan', false, false, true, 5, 24],
  ['Sarangani', 125.27, 5.95, 'borneo_philippines_moluccas', 'butuan', false, false, true, 4, 24],
  ['Cotabato', 124.25, 7.22, 'borneo_philippines_moluccas', 'butuan', false, false, true, 5, 24],
  ['Cagayan', 124.64, 8.48, 'borneo_philippines_moluccas', 'butuan', false, false, true, 4, 24],
  ['Zamboanga', 122.07, 6.92, 'borneo_philippines_moluccas', 'butuan', false, false, true, 5, 24],
  // Sulawesi (5, landId=25)
  ['Makassar', 119.43, -5.14, 'borneo_philippines_moluccas', 'ternate', false, false, true, 6, 25],
  ['Palu', 119.87, -0.9, 'borneo_philippines_moluccas', 'ternate', false, false, true, 4, 25],
  ['Manado', 124.84, 1.48, 'borneo_philippines_moluccas', 'ternate', false, false, true, 5, 25],
  ['Luwu', 120.2, -2.95, 'borneo_philippines_moluccas', 'ternate', false, false, true, 4, 25],
  ['Kendari', 122.52, -3.98, 'borneo_philippines_moluccas', 'ternate', false, false, true, 4, 25],
  // Halmahera / Ternate (2, landId=26)
  ['Ternate', 127.55, 0.78, 'borneo_philippines_moluccas', 'ternate', true, true, true, 7, 26],
  ['Jailolo', 128.05, 1.45, 'borneo_philippines_moluccas', 'ternate', false, false, true, 4, 26],
  // Seram & Banda (2, landId=27)
  ['Ambon', 128.5, -3.55, 'borneo_philippines_moluccas', 'ternate', false, false, true, 6, 27],
  ['Seram', 130.15, -3.65, 'borneo_philippines_moluccas', 'ternate', false, false, true, 5, 27],

  // ================= 6. AUSTRALIA — EXACT 75 (landId=28) =================
  // Yolngu / Top End & Kimberley (14)
  ['Yirrkala', 136.75, -12.25, 'australia_coast_interior', 'yolngu', true, true, true, 5, 28],
  ['Larrakia', 130.85, -12.46, 'australia_coast_interior', 'yolngu', false, false, true, 5, 28],
  ['Maningrida', 134.23, -12.05, 'australia_coast_interior', 'yolngu', false, false, true, 3, 28],
  ['Kakadu', 132.5, -12.85, 'australia_coast_interior', 'yolngu', false, true, false, 4, 28],
  ['Katherine', 132.26, -14.47, 'australia_coast_interior', 'yolngu', false, false, false, 3, 28],
  ['Borroloola', 136.31, -16.07, 'australia_coast_interior', 'yolngu', false, false, true, 3, 28],
  ['Tennant', 134.19, -19.65, 'australia_coast_interior', 'yolngu', false, false, false, 2, 28],
  ['Kununurra', 128.74, -15.77, 'australia_coast_interior', 'yolngu', false, false, false, 3, 28],
  ['Kalumburu', 126.64, -14.29, 'australia_coast_interior', 'yolngu', false, false, true, 3, 28],
  ['Kimberley', 123.63, -17.3, 'australia_coast_interior', 'yolngu', false, false, true, 3, 28],
  ['Broome', 122.24, -17.96, 'australia_coast_interior', 'yolngu', false, false, true, 4, 28],
  ['Fitzroy', 125.56, -18.19, 'australia_coast_interior', 'yolngu', false, false, false, 2, 28],
  ['Halls Creek', 127.67, -18.23, 'australia_coast_interior', 'yolngu', false, false, false, 2, 28],
  ['Tanami', 130.0, -19.8, 'australia_coast_interior', 'yolngu', false, false, false, 2, 28],
  // Yuggera & Reef / Cape York / Queensland (13)
  ['Meanjin', 153.03, -27.47, 'australia_coast_interior', 'yuggera', true, false, true, 6, 28],
  ['Cape York', 142.53, -10.75, 'australia_coast_interior', 'yuggera', false, false, true, 4, 28],
  ['Weipa', 141.88, -12.63, 'australia_coast_interior', 'yuggera', false, false, true, 3, 28],
  ['Kowanyama', 141.75, -15.48, 'australia_coast_interior', 'yuggera', false, false, true, 3, 28],
  ['Burketown', 139.55, -17.74, 'australia_coast_interior', 'yuggera', false, false, true, 3, 28],
  ['Cooktown', 145.25, -15.47, 'australia_coast_interior', 'yuggera', false, false, true, 3, 28],
  ['Cairns', 145.77, -16.92, 'australia_coast_interior', 'yuggera', false, false, true, 4, 28],
  ['Townsville', 146.82, -19.26, 'australia_coast_interior', 'yuggera', false, false, true, 4, 28],
  ['Mackay', 149.19, -21.14, 'australia_coast_interior', 'yuggera', false, false, true, 3, 28],
  ['Rockhampton', 150.51, -23.38, 'australia_coast_interior', 'yuggera', false, false, true, 4, 28],
  ['Bundaberg', 152.35, -24.87, 'australia_coast_interior', 'yuggera', false, false, true, 3, 28],
  ['Mount Isa', 139.49, -20.73, 'australia_coast_interior', 'yuggera', false, false, false, 2, 28],
  ['Longreach', 144.25, -23.44, 'australia_coast_interior', 'yuggera', false, false, false, 2, 28],
  // Wiradjuri / Murray-Darling & NSW Coast (14)
  ['Wagga', 147.37, -35.12, 'australia_coast_interior', 'wiradjuri', true, false, false, 5, 28],
  ['Warrane', 151.21, -33.87, 'australia_coast_interior', 'wiradjuri', false, false, true, 6, 28],
  ['Newcastle Aus', 151.78, -32.93, 'australia_coast_interior', 'wiradjuri', false, false, true, 4, 28],
  ['Byron', 153.55, -28.64, 'australia_coast_interior', 'wiradjuri', false, false, true, 3, 28],
  ['Coffs', 153.11, -30.3, 'australia_coast_interior', 'wiradjuri', false, false, true, 3, 28],
  ['Wollongong', 150.89, -34.42, 'australia_coast_interior', 'wiradjuri', false, false, true, 3, 28],
  ['Bega', 149.84, -36.67, 'australia_coast_interior', 'wiradjuri', false, false, true, 3, 28],
  ['Albury', 146.92, -36.08, 'australia_coast_interior', 'wiradjuri', false, false, false, 4, 28],
  ['Bathurst', 149.58, -33.42, 'australia_coast_interior', 'wiradjuri', false, false, false, 4, 28],
  ['Dubbo', 148.6, -32.24, 'australia_coast_interior', 'wiradjuri', false, false, false, 4, 28],
  ['Bourke', 145.94, -30.09, 'australia_coast_interior', 'wiradjuri', false, false, false, 4, 28],
  ['Broken Hill', 141.45, -31.96, 'australia_coast_interior', 'wiradjuri', false, false, false, 3, 28],
  ['Roma', 148.79, -26.57, 'australia_coast_interior', 'wiradjuri', false, false, false, 3, 28],
  ['Charleville', 146.24, -26.4, 'australia_coast_interior', 'wiradjuri', false, false, false, 2, 28],
  // Kulin / Victoria & Lower Murray / South Australia (12)
  ['Narrm', 144.96, -37.81, 'australia_coast_interior', 'kulin', true, false, true, 6, 28],
  ['Geelong', 144.36, -38.15, 'australia_coast_interior', 'kulin', false, false, true, 4, 28],
  ['Gippsland', 147.62, -37.83, 'australia_coast_interior', 'kulin', false, false, true, 3, 28],
  ['Warrnambool', 142.48, -38.38, 'australia_coast_interior', 'kulin', false, false, true, 3, 28],
  ['Bendigo', 144.28, -36.76, 'australia_coast_interior', 'kulin', false, false, false, 4, 28],
  ['Mildura', 142.16, -34.18, 'australia_coast_interior', 'kulin', false, false, false, 4, 28],
  ['Mount Gambier', 140.78, -37.83, 'australia_coast_interior', 'kulin', false, false, true, 3, 28],
  ['Kaurna', 138.6, -34.93, 'australia_coast_interior', 'kulin', false, false, true, 5, 28],
  ['Port Augusta', 137.76, -32.49, 'australia_coast_interior', 'kulin', false, false, true, 3, 28],
  ['Eyre', 135.86, -34.72, 'australia_coast_interior', 'kulin', false, false, true, 3, 28],
  ['Ceduna', 133.68, -32.13, 'australia_coast_interior', 'kulin', false, false, true, 2, 28],
  ['Cooper', 140.3, -27.5, 'australia_coast_interior', 'kulin', false, false, false, 2, 28],
  // Noongar / Western Australia & Pilbara (11)
  ['Boorloo', 115.86, -31.95, 'australia_coast_interior', 'noongar', true, false, true, 6, 28],
  ['Albany', 117.88, -35.03, 'australia_coast_interior', 'noongar', false, false, true, 4, 28],
  ['Bunbury', 115.64, -33.33, 'australia_coast_interior', 'noongar', false, false, true, 4, 28],
  ['Esperance', 121.89, -33.86, 'australia_coast_interior', 'noongar', false, false, true, 3, 28],
  ['Kalgoorlie', 121.47, -30.75, 'australia_coast_interior', 'noongar', false, false, false, 3, 28],
  ['Geraldton', 114.61, -28.77, 'australia_coast_interior', 'noongar', false, false, true, 4, 28],
  ['Carnarvon', 113.66, -24.88, 'australia_coast_interior', 'noongar', false, false, true, 3, 28],
  ['Exmouth', 114.13, -21.93, 'australia_coast_interior', 'noongar', false, false, true, 3, 28],
  ['Karratha', 116.85, -20.74, 'australia_coast_interior', 'noongar', false, false, true, 3, 28],
  ['Port Hedland', 118.6, -20.31, 'australia_coast_interior', 'noongar', false, false, true, 3, 28],
  ['Newman', 119.73, -23.36, 'australia_coast_interior', 'noongar', false, false, false, 2, 28],
  // Anangu / Red Centre & Great Deserts (11)
  ['Uluru', 131.04, -25.34, 'australia_coast_interior', 'anangu', true, true, false, 5, 28],
  ['Mparntwe', 133.88, -23.7, 'australia_coast_interior', 'anangu', false, true, false, 4, 28],
  ['Kata Tjuta', 130.74, -25.3, 'australia_coast_interior', 'anangu', false, true, false, 3, 28],
  ['Coober Pedy', 134.75, -29.01, 'australia_coast_interior', 'anangu', false, false, false, 2, 28],
  ['Oodnadatta', 135.45, -27.55, 'australia_coast_interior', 'anangu', false, false, false, 2, 28],
  ['Eucla', 128.88, -31.68, 'australia_coast_interior', 'anangu', false, false, true, 2, 28],
  ['Nullarbor', 126.5, -31.5, 'australia_coast_interior', 'anangu', false, false, false, 1, 28],
  ['Gibson', 125.0, -25.0, 'australia_coast_interior', 'anangu', false, false, false, 1, 28],
  ['Great Sandy', 123.5, -21.2, 'australia_coast_interior', 'anangu', false, false, false, 1, 28],
  ['Simpson', 137.5, -25.0, 'australia_coast_interior', 'anangu', false, false, false, 1, 28],
  ['Birdsville', 139.35, -25.9, 'australia_coast_interior', 'anangu', false, false, false, 2, 28],

  // ================= 7. PAPUA & TASMANIA — EXACT 30 =================
  // Papua / New Guinea (23, landId=29)
  ['Port Moresby', 147.18, -9.44, 'papua_tasmania', 'papua', true, false, true, 6, 29],
  ['Merauke', 140.4, -8.49, 'papua_tasmania', 'papua', false, false, true, 4, 29],
  ['Daru', 143.21, -9.08, 'papua_tasmania', 'papua', false, false, true, 4, 29],
  ['Fly River', 141.65, -7.25, 'papua_tasmania', 'papua', false, false, false, 3, 29],
  ['Kikori', 144.24, -7.42, 'papua_tasmania', 'papua', false, false, true, 3, 29],
  ['Alotau', 150.45, -10.31, 'papua_tasmania', 'papua', false, false, true, 4, 29],
  ['Popondetta', 148.24, -8.76, 'papua_tasmania', 'papua', false, false, true, 3, 29],
  ['Lae', 147.0, -6.73, 'papua_tasmania', 'papua', false, false, true, 5, 29],
  ['Madang', 145.8, -5.22, 'papua_tasmania', 'papua', false, false, true, 4, 29],
  ['Goroka', 145.39, -6.08, 'papua_tasmania', 'papua', false, false, false, 4, 29],
  ['Mount Hagen', 144.23, -5.86, 'papua_tasmania', 'papua', false, false, false, 4, 29],
  ['Wewak', 143.63, -3.55, 'papua_tasmania', 'papua', false, false, true, 4, 29],
  ['Sepik', 142.25, -4.18, 'papua_tasmania', 'papua', false, false, false, 3, 29],
  ['Vanimo', 141.3, -2.67, 'papua_tasmania', 'papua', false, false, true, 3, 29],
  ['Hollandia', 140.71, -2.53, 'papua_tasmania', 'papua', false, false, true, 4, 29],
  ['Sarmi', 138.75, -1.87, 'papua_tasmania', 'papua', false, false, true, 3, 29],
  ['Nabire', 135.5, -3.37, 'papua_tasmania', 'papua', false, false, true, 3, 29],
  ['Wamena', 138.94, -4.1, 'papua_tasmania', 'papua', false, false, false, 3, 29],
  ['Timika', 136.89, -4.55, 'papua_tasmania', 'papua', false, false, true, 3, 29],
  ['Asmat', 138.2, -5.55, 'papua_tasmania', 'papua', false, false, true, 3, 29],
  ['Kaimana', 133.77, -3.65, 'papua_tasmania', 'papua', false, false, true, 3, 29],
  ['Fakfak', 132.3, -2.93, 'papua_tasmania', 'papua', false, false, true, 4, 29],
  ['Sorong', 131.25, -0.88, 'papua_tasmania', 'papua', false, false, true, 5, 29],
  // Tasmania / Lutruwita (7, landId=30)
  ['Nipaluna', 147.33, -42.88, 'papua_tasmania', 'palawa', true, false, true, 5, 30],
  ['Launceston', 147.14, -41.43, 'papua_tasmania', 'palawa', false, false, true, 4, 30],
  ['Devonport', 146.36, -41.18, 'papua_tasmania', 'palawa', false, false, true, 3, 30],
  ['Burnie', 145.9, -41.05, 'papua_tasmania', 'palawa', false, false, true, 3, 30],
  ['St Helens', 148.24, -41.32, 'papua_tasmania', 'palawa', false, false, true, 2, 30],
  ['Strahan', 145.33, -42.15, 'papua_tasmania', 'palawa', false, false, true, 2, 30],
  ['Huon', 146.7, -43.25, 'papua_tasmania', 'palawa', false, false, true, 3, 30],
];

export const V18_EXTRA_NAMES = {
  korea_goryeo: [],
  japan_heian: [],
  dai_viet_khmer_champa: [],
  malay_sumatra_java: [],
  borneo_philippines_moluccas: [],
  australia_coast_interior: [],
  papua_tasmania: [],
};

export const V18_MAJOR_FORTS = new Set([
  'Kaesong', 'Pyongyang', 'Gyeongju', 'Busan', 'Uiju', 'Namgyeong', 'Jeonju',
  'Heian-kyo', 'Nara', 'Osaka', 'Kamakura', 'Hiraizumi', 'Hakata', 'Dazaifu', 'Shimonoseki', 'Kagoshima', 'Saru',
  'Thang Long', 'Hoa Lu', 'Lang Son', 'Angkor', 'Phimai', 'Lopburi', 'Vijaya', 'Indrapura',
  'Palembang', 'Jambi', 'Malacca', 'Kedah', 'Temasek', 'Pakuan', 'Banten', 'Kediri', 'Surabaya', 'Mataram',
  'Brunei', 'Muara Kaman', 'Tondo', 'Butuan', 'Ternate', 'Makassar', 'Taipei',
]);

export function classifyV18Terrain(s, lon, lat, nearRiver, nearCoast, rand) {
  if (s.regionId === 'korea_goryeo') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    if (lat > 40.0 || (lon > 128.0 && lat > 36.8)) return 'Mountains';
    return rand() < 0.45 ? 'Hills' : 'Forest';
  }
  if (s.regionId === 'japan_heian') {
    if (s.landId === 17) return nearCoast ? 'Coast' : (lon > 142.5 && lat > 43.2 ? 'Mountains' : 'Forest');
    if (nearCoast) return 'Coast';
    if (nearRiver && lat < 36.5) return 'Farmland';
    if (lon > 136.5 && lon < 140.5 && lat > 35.4 && lat < 37.6) return 'Mountains';
    return rand() < 0.45 ? 'Mountains' : (rand() < 0.5 ? 'Hills' : 'Forest');
  }
  if (s.regionId === 'dai_viet_khmer_champa') {
    if (nearRiver) return 'Farmland';
    if (nearCoast) return 'Coast';
    if (lon > 106.5 && lat > 12.0 && lat < 19.0) return 'Mountains';
    if (lat > 19.5) return 'Hills';
    return rand() < 0.5 ? 'Jungle' : 'Plains';
  }
  if (s.regionId === 'malay_sumatra_java') {
    if (nearCoast) return 'Coast';
    if (s.landId === 20 && lat > -8.1) return 'Farmland';
    if (s.landId === 19 && lon < 102.5) return 'Mountains';
    return 'Jungle';
  }
  if (s.regionId === 'borneo_philippines_moluccas') {
    if (nearCoast) return 'Coast';
    if (s.landId === 18) return 'Mountains';
    return 'Jungle';
  }
  if (s.regionId === 'australia_coast_interior') {
    if (nearRiver && lon > 138.5 && lat < -29.0) return 'Plains';
    if (nearCoast) {
      if (lat > -16.0) return 'Jungle';
      if (lat < -30.0 && (lon > 140.0 || lon < 118.0)) return 'Forest';
      return 'Coast';
    }
    if (lon > 147.0 && lat < -27.0) return 'Hills';
    if (lon > 118.0 && lon < 142.0 && lat < -19.0 && lat > -32.5) return 'Desert';
    return rand() < 0.4 ? 'Desert' : 'Plains';
  }
  if (s.regionId === 'papua_tasmania') {
    if (s.landId === 30) return nearCoast ? 'Coast' : (lon < 146.5 ? 'Mountains' : 'Forest');
    if (nearCoast) return 'Coast';
    if (lat < -3.8 && lat > -6.8) return 'Mountains';
    return 'Jungle';
  }
  return null;
}
