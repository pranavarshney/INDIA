// ---------------------------------------------------------------------------
// MANDALA 1100 v1.9 — Sub-Saharan Africa & Madagascar (1100 CE)
// ---------------------------------------------------------------------------

// Spliced into MAINLAND_LL after MAGHREB_COAST_LL.slice(0, 21) (ending [-9.6, 30.8])
// and rejoining Egypt's Red Sea shore at [36.5, 22.8].
export const AFRICA_COAST_LL = [
  // Western Sahara -> Mauritania -> Senegal (Cape Verde / Dakar ~ -17.5°W)
  [-10.2, 29.1], [-12.2, 27.6], [-14.4, 26.1], [-15.95, 23.7], [-17.05, 20.8],
  [-16.25, 19.2], [-16.05, 17.5], [-16.45, 16.0], [-17.48, 14.72], [-16.75, 13.4],
  // Guinea-Bissau -> Guinea -> Sierra Leone -> Liberia -> Ivory Coast -> Gold Coast -> Bight of Benin
  [-16.5, 12.1], [-15.1, 10.9], [-13.7, 9.5], [-13.2, 8.4], [-11.5, 7.0],
  [-10.8, 6.3], [-9.2, 5.1], [-7.55, 4.38], [-5.5, 5.0], [-4.02, 5.25],
  [-2.5, 4.85], [-1.25, 5.1], [0.05, 5.55], [1.22, 6.12], [2.45, 6.35],
  [3.42, 6.42], [4.95, 5.85], [5.85, 4.35], [7.25, 4.45], [8.35, 4.7],
  // Cameroon -> Equatorial Guinea -> Gabon -> Congo -> Angola -> Namibia
  [9.25, 4.02], [9.65, 3.0], [9.38, 1.85], [9.45, 0.35], [8.75, -0.8],
  [9.65, -2.5], [11.35, -3.9], [11.85, -4.8], [12.35, -6.08], [13.22, -8.85],
  [13.75, -10.75], [13.4, -12.6], [12.15, -15.2], [11.75, -17.3], [12.95, -19.8],
  [14.48, -22.95], [15.15, -26.65], [16.45, -28.6], [17.85, -31.2], [18.1, -33.0],
  // Cape of Good Hope -> Cape Agulhas (-34.83°S) -> Garden Route -> Natal -> Mozambique
  [18.38, -34.36], [19.45, -34.62], [20.02, -34.83], [22.15, -34.18], [25.62, -33.96],
  [27.9, -33.02], [29.6, -31.65], [31.05, -29.85], [32.65, -27.5], [32.6, -25.95],
  [35.38, -24.5], [35.42, -23.85], [34.85, -19.82], [36.85, -17.85], [39.65, -16.5],
  [40.75, -15.0], [40.55, -12.95], [40.48, -10.85],
  // Tanzania -> Kenya -> Somalia (Benadir Coast -> Horn of Africa / Cape Guardafui)
  [39.52, -8.95], [39.28, -6.8], [39.08, -5.08], [39.66, -4.05], [40.12, -3.22],
  [40.92, -2.28], [41.88, -1.0], [42.55, -0.35], [44.03, 1.05], [45.34, 2.04],
  [47.95, 4.7], [48.85, 6.2], [49.8, 7.9], [50.82, 9.5], [51.28, 11.82],
  // Gulf of Aden (Bosaso -> Berbera -> Zeila -> Djibouti -> Bab-el-Mandeb West)
  [49.18, 11.28], [47.25, 11.05], [45.02, 10.45], [43.47, 11.35], [43.15, 11.6],
  [43.35, 12.68],
  // Eritrea & Sudan West Red Sea Coast back to Egypt border [36.5, 22.8]
  [41.85, 13.75], [39.48, 15.62], [38.95, 16.95], [37.35, 19.12], [37.22, 19.62],
  [37.2, 20.8],
];

// ---------------------------------------------------------------------------
// New v1.9 Island Polygons (landId 31..34; 0..30 from v1.0–v1.8)
// ---------------------------------------------------------------------------
export const AFRICA_ISLANDS_LL = [
  {
    id: 31, key: 'madagascar', name: 'Madagascar',
    pts: [
      [49.28, -11.98], [50.12, -13.38], [50.48, -15.32], [49.82, -16.85],
      [49.42, -18.15], [48.95, -20.25], [47.82, -22.85], [47.0, -25.02],
      [45.18, -25.62], [43.95, -24.55], [43.65, -23.35], [44.28, -20.28],
      [44.48, -18.15], [45.28, -16.25], [46.32, -15.72], [47.65, -14.22],
      [48.35, -13.25],
    ],
  },
  {
    id: 32, key: 'comoros', name: 'Comoros',
    pts: [
      [43.18, -11.32], [43.68, -11.38], [44.52, -12.18], [44.42, -12.48],
      [43.82, -12.28], [43.2, -11.95],
    ],
  },
  {
    id: 33, key: 'zanzibar', name: 'Zanzibar',
    pts: [
      [39.18, -5.72], [39.48, -5.78], [39.65, -6.38], [39.25, -6.52],
      [39.12, -6.12],
    ],
  },
  {
    id: 34, key: 'pemba', name: 'Pemba',
    pts: [
      [39.68, -4.85], [39.96, -4.92], [39.92, -5.48], [39.65, -5.42],
    ],
  },
];

// ---------------------------------------------------------------------------
// Major African Inland Lakes (carved out of provinces & pick buffer!)
// ---------------------------------------------------------------------------
export const AFRICA_LAKES_LL = {
  victoria: [
    [31.85, -0.35], [32.95, 0.25], [34.12, -0.2], [34.35, -1.35],
    [33.85, -2.45], [32.85, -2.55], [31.95, -2.15], [31.65, -1.2],
  ],
  tanganyika: [
    [29.15, -3.45], [29.62, -3.55], [29.88, -5.15], [30.48, -6.85],
    [31.12, -8.55], [30.62, -8.75], [29.88, -7.25], [29.25, -5.4],
  ],
  malawi: [
    [33.95, -9.65], [34.45, -9.85], [34.82, -11.85], [35.25, -13.95],
    [34.72, -14.25], [34.28, -12.45], [33.85, -10.85],
  ],
  chad: [
    [13.35, 13.85], [14.55, 13.95], [15.15, 12.95], [14.55, 12.15],
    [13.55, 12.45], [13.15, 13.15],
  ],
};

// ---------------------------------------------------------------------------
// Major African Rivers (Niger, Congo, Zambezi, Orange, Limpopo, Blue/White Nile + bonus)
// ---------------------------------------------------------------------------
export const AFRICA_RIVERS_LL = {
  Niger: [
    [-10.4, 9.2], [-8.0, 12.65], [-5.2, 13.5], [-4.55, 13.9], [-3.0, 16.77],
    [-0.02, 16.27], [2.11, 13.51], [4.2, 10.6], [6.74, 7.8], [6.4, 5.6], [6.05, 4.35],
  ],
  Senegal: [[-10.6, 13.8], [-12.2, 15.2], [-14.2, 16.5], [-15.8, 16.5], [-16.5, 16.0]],
  Benue: [[13.5, 9.3], [11.2, 8.6], [9.0, 7.9], [6.74, 7.8]],
  Volta: [[-1.5, 11.2], [-0.9, 9.2], [-0.15, 7.5], [0.65, 5.8]],
  Congo: [
    [27.2, -10.5], [25.8, -7.2], [25.9, -2.5], [25.2, 0.51], [21.5, 2.0],
    [18.26, 0.04], [16.5, -2.5], [15.3, -4.32], [13.45, -5.82], [12.4, -6.05],
  ],
  Ubangi: [[22.5, 4.2], [18.55, 4.36], [17.7, 1.5], [17.6, -0.5]],
  Kasai: [[22.2, -7.8], [20.5, -5.5], [18.2, -3.5], [16.2, -3.1]],
  Zambezi: [
    [23.2, -12.5], [23.1, -15.2], [25.85, -17.92], [28.9, -16.5],
    [31.5, -15.65], [33.6, -16.15], [35.3, -17.85], [36.4, -18.85],
  ],
  Limpopo: [
    [26.2, -25.1], [27.3, -23.5], [29.4, -22.2], [31.2, -22.4],
    [32.9, -24.0], [33.55, -25.2],
  ],
  Orange: [
    [28.5, -29.2], [26.8, -30.5], [24.75, -29.1], [21.25, -28.45],
    [18.5, -28.8], [16.5, -28.62],
  ],
  BlueNile: [[37.38, 11.6], [36.2, 10.2], [34.8, 11.1], [33.6, 13.5], [32.53, 15.6]],
  WhiteNile: [[33.2, 0.45], [32.2, 2.2], [31.58, 4.85], [31.65, 9.5], [32.6, 12.0], [32.53, 15.6]],
  Shabelle: [[40.5, 7.2], [42.5, 6.2], [44.2, 4.8], [45.2, 2.3], [44.1, 1.3]],
  Rufiji: [[35.5, -8.9], [37.1, -8.1], [38.3, -7.8], [39.32, -7.85]],
  Okavango: [[18.5, -15.8], [20.2, -17.9], [22.4, -19.2], [23.4, -19.9]],
};

// ---------------------------------------------------------------------------
// 20 New 1100 CE African Polities (112 + 20 = 132 Total!)
// ---------------------------------------------------------------------------
export const AFRICA_KINGDOMS = [
  { id: 'ghana', name: 'Ghana Empire', ruler: 'Tunka Manin', title: 'Ghana', color: '#c49a2b', gov: 'Imperial Sultanate', rel: 'Sunni', cul: 'Soninke', capitalHint: 'Koumbi Saleh', bonus: 'Gold Trade & Camels', adm: 5, dip: 5, mil: 5, desc: 'Ancient Soninke gold-trading realm of Wagadu between the Sahara and Senegal-Niger goldfields, recovering after Almoravid pressure.' },
  { id: 'takrur', name: 'Kingdom of Takrur', ruler: 'War Jabi Line', title: 'Emir', color: '#4a7d5e', gov: 'Merchant Monarchy', rel: 'Sunni', cul: 'Wolof', capitalHint: 'Tekrur', bonus: 'Trans-Saharan & River Trade', adm: 4, dip: 5, mil: 4, desc: 'Early Islamic kingdom on the lower Senegal River linking Atlantic salt pans and gold routes with the Almoravid Maghreb.' },
  { id: 'mali', name: 'Mandinka (Niani)', ruler: 'Baramendana', title: 'Mansa', color: '#b8682c', gov: 'Feudal Mandala', rel: 'Animist', cul: 'Mandinka', capitalHint: 'Niani', bonus: 'Gold Mines & Supply', adm: 4, dip: 4, mil: 5, desc: 'Upper Niger heartland of the Keita and Mandinka chiefdoms around Niani and Bure goldfields — precursor to the mighty Mali Empire.' },
  { id: 'songhai', name: 'Gao (Songhai)', ruler: 'Za Kosoi Line', title: 'Za', color: '#8c4c7a', gov: 'Merchant Monarchy', rel: 'Sunni', cul: 'Songhai', capitalHint: 'Gao', bonus: 'Niger Bend Trade & Cav', adm: 4, dip: 5, mil: 5, desc: 'Prosperous trading kingdom at Gao on the great Niger Bend connecting Sahara salt caravans with West African gold.' },
  { id: 'kanem', name: 'Kanem-Bornu', ruler: 'Mai Dunama I', title: 'Mai', color: '#2e6e8f', gov: 'Imperial Sultanate', rel: 'Sunni', cul: 'Kanuri', capitalHint: 'Njimi', bonus: 'Desert Cavalry & Oasis Trade', adm: 5, dip: 5, mil: 6, desc: 'Powerful Sayfawa empire centered at Njimi beside Lake Chad, controlling the central Saharan caravan road north to Fezzan and Tripoli.' },
  { id: 'hausa', name: 'Hausa Bakwai', ruler: 'Gijimasu', title: 'Sarki', color: '#9e5a38', gov: 'Merchant Monarchy', rel: 'Animist', cul: 'Hausa', capitalHint: 'Kano', bonus: 'Walls, Crafts & Trade', adm: 5, dip: 4, mil: 4, desc: 'Fortified trading city-states of Kano, Katsina, Daura, and Zaria prospering on ironworking, cloth dyeing, and savanna crossroads.' },
  { id: 'ife', name: 'Ife & Benin', ruler: 'Ooni Oduduwa', title: 'Oba', color: '#c4533b', gov: 'Temple Monarchy', rel: 'Animist', cul: 'Yoruba', capitalHint: 'Ife', bonus: 'Bronze Art & Forest Defense', adm: 5, dip: 4, mil: 4, desc: 'Sacred Yoruba and Edo forest kingdoms famed for lost-wax bronze casting, glass beads, and fortified earthen ramparts.' },
  { id: 'nubia', name: 'Kingdom of Makuria', ruler: 'Basil', title: 'King', color: '#6e528c', gov: 'Temple Monarchy', rel: 'Coptic', cul: 'Nubian', capitalHint: 'Dongola', bonus: 'Nile Forts & Archers', adm: 4, dip: 5, mil: 5, desc: 'Christian Nubian powerhouse along the Nile from Aswan to Soba, renowned for deadly composite archers and monastic frescoes.' },
  { id: 'ethiopia', name: 'Zagwe Ethiopia', ruler: 'Mara Takla Haymanot', title: 'Negus', color: '#b83b46', gov: 'Mountain Kingdom', rel: 'Coptic', cul: 'Ethiopian', capitalHint: 'Lalibela', bonus: 'Highland Citadels & Zeal', adm: 5, dip: 4, mil: 6, desc: 'Christian highland empire rising from Aksum and Roha (Lalibela), guarding the sacred Ethiopian plateau and Red Sea passes.' },
  { id: 'adal', name: 'Zeila & Horn', ruler: 'Walashma Emir', title: 'Emir', color: '#3b8c6b', gov: 'Coastal Emirate', rel: 'Sunni', cul: 'Somali', capitalHint: 'Zeila', bonus: 'Incense & Red Sea Trade', adm: 4, dip: 5, mil: 4, desc: 'Maritime Somali and Ifat trading towns at Zeila, Berbera, and Harar linking highland Ethiopia with Aden and Yemen.' },
  { id: 'mogadishu', name: 'Sultanate of Mogadishu', ruler: 'Fakr ad-Din Line', title: 'Sultan', color: '#2b8599', gov: 'Merchant Thalassocracy', rel: 'Sunni', cul: 'Somali', capitalHint: 'Mogadishu', bonus: 'Monsoon Trade & Dhows', adm: 4, dip: 6, mil: 4, desc: 'Wealthy stone-built Benadir port sultanate trading textiles, ivory, and ambergris with Arabia, Persia, and Gujarat.' },
  { id: 'kilwa', name: 'Sultanate of Kilwa', ruler: 'Ali ibn al-Husayn', title: 'Sultan', color: '#d4a22c', gov: 'Merchant Thalassocracy', rel: 'Sunni', cul: 'Swahili', capitalHint: 'Kilwa', bonus: 'Gold, Pearls & Indian Ocean', adm: 5, dip: 6, mil: 4, desc: 'Foremost Swahili coral-stone sultanate controlling Zanzibar, Mombasa, and the southern gold trade from Sofala and Zimbabwe.' },
  { id: 'buganda', name: 'Great Lakes (Kitara)', ruler: 'Ndahura', title: 'Kabaka', color: '#4d8c4a', gov: 'Feudal Mandala', rel: 'Animist', cul: 'Ganda', capitalHint: 'Mengo', bonus: 'Lake Supply & Iron', adm: 4, dip: 4, mil: 4, desc: 'Lush highland and lakeside kingdoms bordering Lake Victoria and the Great Rift Valley, rich in iron ore and banana estates.' },
  { id: 'kongo', name: 'Kongo Precursors', ruler: 'Ntinu Wene Line', title: 'Manikongo', color: '#7a3e66', gov: 'Forest Kingdom', rel: 'Animist', cul: 'Kongo', capitalHint: 'Mbanza Kongo', bonus: 'Raffia Cloth & Jungle War', adm: 4, dip: 4, mil: 5, desc: 'Central African chiefdoms of the lower Congo basin weaving fine raffia cloth and forging iron across dense river corridors.' },
  { id: 'luba', name: 'Luba & Upemba', ruler: 'Kongolo Precursor', title: 'Mulopwe', color: '#6b4f3a', gov: 'Riverine Kingdom', rel: 'Animist', cul: 'Luba', capitalHint: 'Upemba', bonus: 'Copper Mines & River Fish', adm: 4, dip: 4, mil: 4, desc: 'Resource-rich savanna-forest polities around Upemba and Katanga trading copper crosses, salt, and dried fish.' },
  { id: 'mapungubwe', name: 'Mapungubwe', ruler: 'Shiriyadenga', title: 'Mambo', color: '#a85c2b', gov: 'Hill-Fort Kingdom', rel: 'Animist', cul: 'Shona', capitalHint: 'Mapungubwe', bonus: 'Gold, Ivory & Forts', adm: 5, dip: 5, mil: 4, desc: 'Southern Africa\'s premier golden stone-hill kingdom at the Limpopo confluence trading ivory and gold with Kilwa and Sofala.' },
  { id: 'zimbabwe', name: 'Great Zimbabwe', ruler: 'Leopard Kopje Chief', title: 'Mwene', color: '#c4783b', gov: 'Hill-Fort Kingdom', rel: 'Animist', cul: 'Shona', capitalHint: 'Great Zimbabwe', bonus: 'Stone Citadels & Gold', adm: 5, dip: 4, mil: 5, desc: 'Monumental dry-stone plateau polities rising across the Zambezi-Limpopo watershed, sending gold to Indian Ocean dhows.' },
  { id: 'khoikhoi', name: 'Khoikhoi & Cape', ruler: 'Goringhaiqua Elder', title: 'Elder', color: '#8f7a48', gov: 'Tribal Confederacy', rel: 'Animist', cul: 'Khoisan', capitalHint: 'Hui Gaeb', bonus: 'Pastoral Supply & Attrition', adm: 3, dip: 4, mil: 4, desc: 'Pastoralist and foraging clans spanning the Orange River, Karoo, Namib coast, and dramatic Cape of Good Hope.' },
  { id: 'merina', name: 'Merina Highlands', ruler: 'Vazimba Sovereign', title: 'Andriana', color: '#9c3c4c', gov: 'Mountain Kingdom', rel: 'Animist', cul: 'Malagasy', capitalHint: 'Analamanga', bonus: 'Terrace Rice & Hills', adm: 4, dip: 4, mil: 4, desc: 'Austronesian-African highland chiefdoms cultivating irrigated rice terraces across the central plateau of Madagascar.' },
  { id: 'sakalava', name: 'Malagasy & Comoros', ruler: 'Antankarana Chief', title: 'Sultan', color: '#3c7c7a', gov: 'Island Confederacy', rel: 'Animist', cul: 'Malagasy', capitalHint: 'Vohemar', bonus: 'Indian Ocean Ports & Spice', adm: 4, dip: 5, mil: 3, desc: 'Seafaring coastal Madagascar ports and Comoros islands trading carved chlorite schist, timber, and cattle across the channel.' },
];

// ---------------------------------------------------------------------------
// 7 New v1.9 African Regions (Exact 320 New Provinces!)
// ---------------------------------------------------------------------------
export const AFRICA_REGIONS = [
  { id: 'maghreb_sahel', name: 'Maghreb Interior & Sahara', count: 50, box: [-17.0, 18.0, 24.5, 33.5], owner: 'almoravid', rel: 'Sunni', cul: 'Berber', trade: 'maghreb', goods: ['Salt', 'Dates', 'Gold', 'Horses', 'Wool'] },
  { id: 'west_africa_ghana_mali', name: 'West Africa (Ghana, Mali & Kanem)', count: 55, box: [-17.4, 4.3, 19.5, 19.0], owner: 'ghana', rel: 'Sunni', cul: 'Soninke', trade: 'timbuktu', goods: ['Gold', 'Salt', 'Ivory', 'Cotton', 'Copper'] },
  { id: 'ethiopia_horn', name: 'Ethiopia, Nubia & Horn', count: 45, box: [29.0, 7.0, 51.2, 22.0], owner: 'ethiopia', rel: 'Coptic', cul: 'Ethiopian', trade: 'ethiopia', goods: ['Incense', 'Gold', 'Coffee', 'Horses', 'Ivory'] },
  { id: 'swahili_coast_east', name: 'Swahili Coast & Great Lakes', count: 45, box: [30.0, -18.0, 49.5, 7.0], owner: 'kilwa', rel: 'Sunni', cul: 'Swahili', trade: 'swahili', goods: ['Gold', 'Ivory', 'Spices', 'Pearls', 'Timber'] },
  { id: 'congo_central_forest', name: 'Congo Basin & Central Africa', count: 45, box: [8.8, -14.0, 30.0, 7.5], owner: 'kongo', rel: 'Animist', cul: 'Kongo', trade: 'kongo', goods: ['Ivory', 'Copper', 'Timber', 'Iron', 'Salt'] },
  { id: 'southern_africa_zimbabwe', name: 'Southern Africa & Zimbabwe', count: 50, box: [11.8, -34.8, 36.5, -13.0], owner: 'mapungubwe', rel: 'Animist', cul: 'Shona', trade: 'zimbabwe', goods: ['Gold', 'Ivory', 'Copper', 'Iron', 'Horses'] },
  { id: 'madagascar_islands', name: 'Madagascar & Comoros', count: 30, box: [39.1, -25.6, 50.5, -4.8], owner: 'merina', rel: 'Animist', cul: 'Malagasy', trade: 'swahili', goods: ['Spices', 'Timber', 'Rice', 'Pearls', 'Iron'], landId: 31 },
];

// ---------------------------------------------------------------------------
// EXACT 320 Historical/Geographic African Anchors (Zero filler -> crisp map!)
// Format: [name, lon, lat, regionId, owner, isCapital, isSacred, isPort, devBoost, landId]
// ---------------------------------------------------------------------------
export const AFRICA_ANCHORS = [
  // ================= 1. MAGHREB INTERIOR & SAHARA — EXACT 50 =================
  // Almoravid interior Morocco/Algeria/Sahara oases (36) + Kanem Fezzan/Tibesti/Air (9) + Songhai/Ghana northern oasis edge (5)
  ['Sijilmasa', -4.28, 31.28, 'maghreb_sahel', 'almoravid', false, true, false, 8],
  ['Draa', -5.85, 30.35, 'maghreb_sahel', 'almoravid', false, false, false, 5],
  ['Tafilalt', -4.18, 31.55, 'maghreb_sahel', 'almoravid', false, false, false, 5],
  ['Taroudant', -8.88, 30.47, 'maghreb_sahel', 'almoravid', false, false, false, 5],
  ['Tiznit', -9.73, 29.7, 'maghreb_sahel', 'almoravid', false, false, true, 4],
  ['Tarfaya', -12.92, 27.94, 'maghreb_sahel', 'almoravid', false, false, true, 3],
  ['Dakhla', -15.94, 23.72, 'maghreb_sahel', 'almoravid', false, false, true, 3],
  ['Nouadhibou', -17.03, 20.93, 'maghreb_sahel', 'almoravid', false, false, true, 3],
  ['Chinguetti', -12.36, 20.46, 'maghreb_sahel', 'almoravid', false, true, false, 5],
  ['Atar', -13.05, 20.52, 'maghreb_sahel', 'almoravid', false, false, false, 4],
  ['Ouadane', -11.62, 20.93, 'maghreb_sahel', 'almoravid', false, false, false, 4],
  ['Tindouf', -8.13, 27.67, 'maghreb_sahel', 'almoravid', false, false, false, 3],
  ['Tata', -7.97, 29.75, 'maghreb_sahel', 'almoravid', false, false, false, 3],
  ['Ouarzazate', -6.91, 30.92, 'maghreb_sahel', 'almoravid', false, false, false, 4],
  ['Figuig', -1.23, 32.11, 'maghreb_sahel', 'almoravid', false, false, false, 4],
  ['Bechar', -2.22, 31.62, 'maghreb_sahel', 'almoravid', false, false, false, 4],
  ['Adrar', -0.29, 27.87, 'maghreb_sahel', 'almoravid', false, false, false, 4],
  ['Touat', -0.18, 27.15, 'maghreb_sahel', 'almoravid', false, false, false, 5],
  ['Tidikelt', 2.47, 27.19, 'maghreb_sahel', 'almoravid', false, false, false, 4],
  ['Gourara', 0.23, 29.26, 'maghreb_sahel', 'almoravid', false, false, false, 4],
  ['Taghaza', -4.08, 23.62, 'maghreb_sahel', 'almoravid', false, false, false, 6],
  ['Taoudenni', -3.98, 22.68, 'maghreb_sahel', 'almoravid', false, false, false, 4],
  ['Tichitt', -9.49, 18.43, 'maghreb_sahel', 'almoravid', false, false, false, 4],
  ['El Golea', 2.88, 30.58, 'maghreb_sahel', 'almoravid', false, false, false, 3],
  ['Ghardaia', 3.67, 32.49, 'maghreb_sahel', 'almoravid', false, false, false, 5],
  ['Ouargla', 5.33, 31.95, 'maghreb_sahel', 'almoravid', false, false, false, 5],
  ['Touggourt', 6.06, 33.1, 'maghreb_sahel', 'almoravid', false, false, false, 4],
  ['Laghouat', 2.87, 33.8, 'maghreb_sahel', 'almoravid', false, false, false, 4],
  ['Biskra', 5.73, 34.85, 'maghreb_sahel', 'almoravid', false, false, false, 5],
  ['Tebessa', 8.12, 35.4, 'maghreb_sahel', 'almoravid', false, false, false, 4],
  ['Hassi', 6.07, 31.68, 'maghreb_sahel', 'almoravid', false, false, false, 2],
  ['Ghadames', 9.5, 30.13, 'maghreb_sahel', 'almoravid', false, false, false, 5],
  ['Ahaggar', 5.53, 22.79, 'maghreb_sahel', 'almoravid', false, false, false, 3],
  ['Djanet', 9.48, 24.55, 'maghreb_sahel', 'almoravid', false, false, false, 3],
  ['Tassili', 8.5, 25.5, 'maghreb_sahel', 'almoravid', false, false, false, 2],
  ['Illizi', 8.47, 26.5, 'maghreb_sahel', 'almoravid', false, false, false, 2],
  ['Murzuq', 13.92, 25.92, 'maghreb_sahel', 'kanem', false, false, false, 6],
  ['Sebha', 14.43, 27.04, 'maghreb_sahel', 'kanem', false, false, false, 4],
  ['Ghat', 10.18, 24.96, 'maghreb_sahel', 'kanem', false, false, false, 4],
  ['Zawila', 15.13, 26.17, 'maghreb_sahel', 'kanem', false, true, false, 5],
  ['Kufra', 23.3, 24.2, 'maghreb_sahel', 'kanem', false, false, false, 4],
  ['Waddan', 16.14, 29.16, 'maghreb_sahel', 'kanem', false, false, false, 4],
  ['Bilma', 12.92, 18.69, 'maghreb_sahel', 'kanem', false, false, false, 5],
  ['Agadez', 7.99, 16.97, 'maghreb_sahel', 'kanem', false, false, false, 5],
  ['Tibesti', 17.5, 21.0, 'maghreb_sahel', 'kanem', false, false, false, 3],
  ['Awdaghost', -10.42, 17.42, 'maghreb_sahel', 'ghana', false, false, false, 7],
  ['Walata', -7.02, 17.3, 'maghreb_sahel', 'ghana', false, false, false, 5],
  ['Araouane', -3.53, 18.9, 'maghreb_sahel', 'songhai', false, false, false, 3],
  ['Tadmekka', 0.88, 18.6, 'maghreb_sahel', 'songhai', false, false, false, 5],
  ['Zouerat', -12.47, 22.73, 'maghreb_sahel', 'almoravid', false, false, false, 3],

  // ================= 2. WEST AFRICA (GHANA, MALI, SONGHAI, KANEM, HAUSA, IFE) — EXACT 55 =================
  // Ghana Empire (8)
  ['Koumbi Saleh', -7.98, 15.77, 'west_africa_ghana_mali', 'ghana', true, true, false, 9],
  ['Dia', -5.02, 14.27, 'west_africa_ghana_mali', 'ghana', false, false, false, 5],
  ['Mema', -5.85, 15.1, 'west_africa_ghana_mali', 'ghana', false, false, false, 5],
  ['Kaniaga', -8.85, 14.9, 'west_africa_ghana_mali', 'ghana', false, false, false, 4],
  ['Nema', -7.25, 16.62, 'west_africa_ghana_mali', 'ghana', false, false, false, 4],
  ['Kayes', -11.44, 14.45, 'west_africa_ghana_mali', 'ghana', false, false, false, 5],
  ['Diara', -9.6, 15.3, 'west_africa_ghana_mali', 'ghana', false, false, false, 4],
  ['Bambuk', -11.15, 13.0, 'west_africa_ghana_mali', 'ghana', false, false, false, 6],
  // Takrur & Senegambia (8)
  ['Tekrur', -14.95, 16.65, 'west_africa_ghana_mali', 'takrur', true, true, false, 7],
  ['Silla', -13.65, 15.5, 'west_africa_ghana_mali', 'takrur', false, false, false, 5],
  ['Jolof', -15.3, 15.4, 'west_africa_ghana_mali', 'takrur', false, false, false, 5],
  ['Dakar', -17.44, 14.72, 'west_africa_ghana_mali', 'takrur', false, false, true, 5],
  ['Saint Louis', -16.5, 16.02, 'west_africa_ghana_mali', 'takrur', false, false, true, 4],
  ['Banjul', -16.58, 13.45, 'west_africa_ghana_mali', 'takrur', false, false, true, 4],
  ['Kaabu', -14.5, 12.6, 'west_africa_ghana_mali', 'takrur', false, false, false, 4],
  ['Bissau', -15.59, 11.86, 'west_africa_ghana_mali', 'takrur', false, false, true, 4],
  // Mali / Mandinka & Guinea Coast (9)
  ['Niani', -8.35, 11.38, 'west_africa_ghana_mali', 'mali', true, true, false, 8],
  ['Kangaba', -8.42, 11.95, 'west_africa_ghana_mali', 'mali', false, true, false, 5],
  ['Bamako', -8.0, 12.65, 'west_africa_ghana_mali', 'mali', false, false, false, 6],
  ['Sosso', -7.2, 13.35, 'west_africa_ghana_mali', 'mali', false, false, false, 5],
  ['Segu', -6.26, 13.44, 'west_africa_ghana_mali', 'mali', false, false, false, 5],
  ['Djenne', -4.55, 13.91, 'west_africa_ghana_mali', 'mali', false, true, false, 7],
  ['Bure', -9.4, 10.65, 'west_africa_ghana_mali', 'mali', false, false, false, 6],
  ['Conakry', -13.7, 9.51, 'west_africa_ghana_mali', 'mali', false, false, true, 4],
  ['Freetown', -13.23, 8.48, 'west_africa_ghana_mali', 'mali', false, false, true, 3],
  // Songhai / Gao (7)
  ['Gao', -0.02, 16.27, 'west_africa_ghana_mali', 'songhai', true, true, false, 8],
  ['Timbuktu', -3.0, 16.77, 'west_africa_ghana_mali', 'songhai', false, true, false, 8],
  ['Kukiya', 0.92, 15.15, 'west_africa_ghana_mali', 'songhai', false, false, false, 5],
  ['Tillaberi', 1.45, 14.21, 'west_africa_ghana_mali', 'songhai', false, false, false, 4],
  ['Niamey', 2.11, 13.51, 'west_africa_ghana_mali', 'songhai', false, false, false, 5],
  ['Bandiagara', -3.61, 14.35, 'west_africa_ghana_mali', 'songhai', false, false, false, 4],
  ['Ouagadougou', -1.52, 12.37, 'west_africa_ghana_mali', 'songhai', false, false, false, 5],
  // Kanem-Bornu (8)
  ['Njimi', 15.85, 13.85, 'west_africa_ghana_mali', 'kanem', true, true, false, 8],
  ['Mao', 15.31, 14.12, 'west_africa_ghana_mali', 'kanem', false, false, false, 5],
  ['Ngazargamu', 12.32, 13.0, 'west_africa_ghana_mali', 'kanem', false, false, false, 6],
  ['Kukawa', 13.56, 12.92, 'west_africa_ghana_mali', 'kanem', false, false, false, 5],
  ['Zinder', 8.99, 13.8, 'west_africa_ghana_mali', 'kanem', false, false, false, 5],
  ['Maiduguri', 13.15, 11.83, 'west_africa_ghana_mali', 'kanem', false, false, false, 5],
  ['Abeche', 20.83, 13.83, 'west_africa_ghana_mali', 'kanem', false, false, false, 4],
  ['N Djamena', 15.05, 12.11, 'west_africa_ghana_mali', 'kanem', false, false, false, 5],
  // Hausa Bakwai (6)
  ['Kano', 8.52, 12.0, 'west_africa_ghana_mali', 'hausa', true, false, false, 8],
  ['Katsina', 7.6, 12.99, 'west_africa_ghana_mali', 'hausa', false, false, false, 6],
  ['Daura', 8.32, 13.03, 'west_africa_ghana_mali', 'hausa', false, true, false, 5],
  ['Zaria', 7.72, 11.08, 'west_africa_ghana_mali', 'hausa', false, false, false, 6],
  ['Gobir', 6.5, 13.8, 'west_africa_ghana_mali', 'hausa', false, false, false, 4],
  ['Sokoto', 5.24, 13.06, 'west_africa_ghana_mali', 'hausa', false, false, false, 5],
  // Ife, Benin, Yoruba & Gold/Ivory Coast (9)
  ['Ife', 4.56, 7.49, 'west_africa_ghana_mali', 'ife', true, true, false, 8],
  ['Benin City', 5.62, 6.34, 'west_africa_ghana_mali', 'ife', false, true, false, 7],
  ['Oyo', 3.93, 7.85, 'west_africa_ghana_mali', 'ife', false, false, false, 6],
  ['Lagos', 3.39, 6.45, 'west_africa_ghana_mali', 'ife', false, false, true, 5],
  ['Calabar', 8.32, 4.95, 'west_africa_ghana_mali', 'ife', false, false, true, 4],
  ['Lokoja', 6.74, 7.8, 'west_africa_ghana_mali', 'ife', false, false, false, 5],
  ['Kumasi', -1.62, 6.69, 'west_africa_ghana_mali', 'ife', false, false, false, 6],
  ['Elmina', -1.35, 5.08, 'west_africa_ghana_mali', 'ife', false, false, true, 4],
  ['Abidjan', -4.02, 5.32, 'west_africa_ghana_mali', 'ife', false, false, true, 4],

  // ================= 3. ETHIOPIA, NUBIA & HORN — EXACT 45 =================
  // Nubia / Makuria & Alodia (12)
  ['Dongola', 30.72, 18.22, 'ethiopia_horn', 'nubia', true, true, false, 7],
  ['Soba', 32.68, 15.5, 'ethiopia_horn', 'nubia', false, true, false, 6],
  ['Khartoum', 32.53, 15.6, 'ethiopia_horn', 'nubia', false, false, false, 6],
  ['Qasr Ibrim', 32.0, 22.65, 'ethiopia_horn', 'nubia', false, false, false, 5],
  ['Meroe', 33.75, 16.94, 'ethiopia_horn', 'nubia', false, true, false, 5],
  ['Atbara', 33.99, 17.7, 'ethiopia_horn', 'nubia', false, false, false, 4],
  ['Kassala', 36.4, 15.45, 'ethiopia_horn', 'nubia', false, false, false, 4],
  ['Suakin', 37.33, 19.1, 'ethiopia_horn', 'nubia', false, false, true, 6],
  ['Sennar', 33.6, 13.55, 'ethiopia_horn', 'nubia', false, false, false, 5],
  ['El Obeid', 30.22, 13.18, 'ethiopia_horn', 'nubia', false, false, false, 4],
  ['El Fasher', 25.35, 13.63, 'ethiopia_horn', 'nubia', false, false, false, 4],
  ['Malakal', 31.65, 9.53, 'ethiopia_horn', 'nubia', false, false, false, 3],
  // Zagwe / Aksumite Ethiopia (21)
  ['Lalibela', 39.04, 12.03, 'ethiopia_horn', 'ethiopia', true, true, false, 9],
  ['Aksum', 38.72, 14.12, 'ethiopia_horn', 'ethiopia', false, true, false, 8],
  ['Gondar', 37.47, 12.6, 'ethiopia_horn', 'ethiopia', false, true, false, 7],
  ['Bahir Dar', 37.38, 11.6, 'ethiopia_horn', 'ethiopia', false, false, false, 5],
  ['Adwa', 38.9, 14.16, 'ethiopia_horn', 'ethiopia', false, false, false, 5],
  ['Tigray', 39.47, 13.5, 'ethiopia_horn', 'ethiopia', false, false, false, 5],
  ['Debre Damo', 39.29, 14.37, 'ethiopia_horn', 'ethiopia', false, true, false, 4],
  ['Adulis', 39.66, 15.26, 'ethiopia_horn', 'ethiopia', false, false, true, 6],
  ['Massawa', 39.47, 15.61, 'ethiopia_horn', 'ethiopia', false, false, true, 6],
  ['Asmara', 38.93, 15.34, 'ethiopia_horn', 'ethiopia', false, false, false, 5],
  ['Keren', 38.45, 15.78, 'ethiopia_horn', 'ethiopia', false, false, false, 4],
  ['Woldia', 39.6, 11.83, 'ethiopia_horn', 'ethiopia', false, false, false, 4],
  ['Dessie', 39.63, 11.13, 'ethiopia_horn', 'ethiopia', false, false, false, 4],
  ['Shewa', 38.75, 9.03, 'ethiopia_horn', 'ethiopia', false, false, false, 6],
  ['Ankober', 39.73, 9.59, 'ethiopia_horn', 'ethiopia', false, false, false, 4],
  ['Debre Markos', 37.73, 10.33, 'ethiopia_horn', 'ethiopia', false, false, false, 4],
  ['Kaffa', 36.23, 7.27, 'ethiopia_horn', 'ethiopia', false, false, false, 5],
  ['Jimma', 36.83, 7.67, 'ethiopia_horn', 'ethiopia', false, false, false, 4],
  ['Nekemte', 36.55, 9.09, 'ethiopia_horn', 'ethiopia', false, false, false, 4],
  ['Gambela', 34.58, 8.25, 'ethiopia_horn', 'ethiopia', false, false, false, 3],
  ['Hawassa', 38.48, 7.05, 'ethiopia_horn', 'ethiopia', false, false, false, 4],
  // Adal / Zeila / Horn of Africa (12)
  ['Zeila', 43.47, 11.35, 'ethiopia_horn', 'adal', true, false, true, 7],
  ['Harar', 42.13, 9.31, 'ethiopia_horn', 'adal', false, true, false, 7],
  ['Berbera', 45.01, 10.44, 'ethiopia_horn', 'adal', false, false, true, 6],
  ['Djibouti', 43.15, 11.59, 'ethiopia_horn', 'adal', false, false, true, 5],
  ['Assab', 42.74, 13.01, 'ethiopia_horn', 'adal', false, false, true, 4],
  ['Ifat', 40.3, 9.7, 'ethiopia_horn', 'adal', false, false, false, 5],
  ['Dire Dawa', 41.87, 9.59, 'ethiopia_horn', 'adal', false, false, false, 4],
  ['Jijiga', 42.8, 9.35, 'ethiopia_horn', 'adal', false, false, false, 4],
  ['Bosaso', 49.18, 11.28, 'ethiopia_horn', 'adal', false, false, true, 5],
  ['Guardafui', 51.1, 11.75, 'ethiopia_horn', 'adal', false, false, true, 4],
  ['Hargeisa', 44.06, 9.56, 'ethiopia_horn', 'adal', false, false, false, 4],
  ['Gode', 43.55, 5.95, 'ethiopia_horn', 'adal', false, false, false, 3],

  // ================= 4. SWAHILI COAST & GREAT LAKES — EXACT 45 =================
  // Mogadishu & Benadir (11)
  ['Mogadishu', 45.34, 2.04, 'swahili_coast_east', 'mogadishu', true, true, true, 8],
  ['Marka', 44.77, 1.72, 'swahili_coast_east', 'mogadishu', false, false, true, 6],
  ['Brava', 44.03, 1.11, 'swahili_coast_east', 'mogadishu', false, false, true, 6],
  ['Kismayo', 42.55, -0.36, 'swahili_coast_east', 'mogadishu', false, false, true, 5],
  ['Hobyo', 48.53, 5.35, 'swahili_coast_east', 'mogadishu', false, false, true, 5],
  ['Eyl', 49.82, 7.98, 'swahili_coast_east', 'mogadishu', false, false, true, 3],
  ['Beledweyne', 45.2, 4.74, 'swahili_coast_east', 'mogadishu', false, false, false, 4],
  ['Baidoa', 43.65, 3.11, 'swahili_coast_east', 'mogadishu', false, false, false, 4],
  ['Garissa', 39.64, -0.45, 'swahili_coast_east', 'mogadishu', false, false, false, 3],
  ['Mandera', 41.86, 3.94, 'swahili_coast_east', 'mogadishu', false, false, false, 3],
  ['Lugh', 42.55, 3.8, 'swahili_coast_east', 'mogadishu', false, false, false, 3],
  // Kilwa & Swahili Coast (19)
  ['Kilwa', 39.5, -8.96, 'swahili_coast_east', 'kilwa', true, true, true, 9],
  ['Lamu', 40.9, -2.27, 'swahili_coast_east', 'kilwa', false, false, true, 6],
  ['Pate', 41.05, -2.14, 'swahili_coast_east', 'kilwa', false, false, true, 5],
  ['Malindi', 40.12, -3.22, 'swahili_coast_east', 'kilwa', false, false, true, 7],
  ['Mombasa', 39.66, -4.05, 'swahili_coast_east', 'kilwa', false, false, true, 8],
  ['Tanga', 39.1, -5.07, 'swahili_coast_east', 'kilwa', false, false, true, 5],
  ['Bagamoyo', 38.91, -6.44, 'swahili_coast_east', 'kilwa', false, false, true, 6],
  ['Dar es Salaam', 39.28, -6.8, 'swahili_coast_east', 'kilwa', false, false, true, 5],
  ['Mafia', 39.35, -7.85, 'swahili_coast_east', 'kilwa', false, false, true, 5],
  ['Lindi', 39.71, -9.99, 'swahili_coast_east', 'kilwa', false, false, true, 5],
  ['Mtwara', 40.18, -10.27, 'swahili_coast_east', 'kilwa', false, false, true, 4],
  ['Pemba Moz', 40.52, -12.97, 'swahili_coast_east', 'kilwa', false, false, true, 5],
  ['Mozambique Isl', 40.73, -15.04, 'swahili_coast_east', 'kilwa', false, false, true, 6],
  ['Angoche', 39.91, -16.23, 'swahili_coast_east', 'kilwa', false, false, true, 5],
  ['Quelimane', 36.89, -17.88, 'swahili_coast_east', 'kilwa', false, false, true, 6],
  ['Rovuma', 37.9, -11.3, 'swahili_coast_east', 'kilwa', false, false, false, 3],
  ['Morogoro', 37.66, -6.82, 'swahili_coast_east', 'kilwa', false, false, false, 4],
  ['Dodoma', 35.75, -6.17, 'swahili_coast_east', 'kilwa', false, false, false, 4],
  ['Tabora', 32.83, -5.02, 'swahili_coast_east', 'kilwa', false, false, false, 5],
  // Great Lakes & Rift Valley (15)
  ['Mengo', 32.58, 0.32, 'swahili_coast_east', 'buganda', true, true, false, 7],
  ['Bunyoro', 31.35, 1.43, 'swahili_coast_east', 'buganda', false, false, false, 5],
  ['Ankole', 30.65, -0.61, 'swahili_coast_east', 'buganda', false, false, false, 4],
  ['Juba', 31.58, 4.85, 'swahili_coast_east', 'buganda', false, false, false, 4],
  ['Kisumu', 34.76, -0.1, 'swahili_coast_east', 'buganda', false, false, false, 5],
  ['Nairobi', 36.82, -1.29, 'swahili_coast_east', 'buganda', false, false, false, 5],
  ['Arusha', 36.68, -3.39, 'swahili_coast_east', 'buganda', false, false, false, 4],
  ['Mwanza', 32.9, -2.52, 'swahili_coast_east', 'buganda', false, false, false, 5],
  ['Kigali', 30.06, -1.94, 'swahili_coast_east', 'buganda', false, false, false, 5],
  ['Gitega', 29.92, -3.43, 'swahili_coast_east', 'buganda', false, false, false, 4],
  ['Bukoba', 31.81, -1.33, 'swahili_coast_east', 'buganda', false, false, false, 4],
  ['Turkana', 35.6, 3.12, 'swahili_coast_east', 'buganda', false, false, false, 3],
  ['Meru Kenya', 37.65, 0.05, 'swahili_coast_east', 'buganda', false, false, false, 4],
  ['Kigoma', 29.66, -4.88, 'swahili_coast_east', 'buganda', false, false, false, 4],
  ['Mbeya', 33.46, -8.91, 'swahili_coast_east', 'buganda', false, false, false, 4],

  // ================= 5. CONGO BASIN & CENTRAL AFRICA — EXACT 45 =================
  // Kongo Precursors (24)
  ['Mbanza Kongo', 14.25, -6.27, 'congo_central_forest', 'kongo', true, true, false, 8],
  ['Soyo', 12.37, -6.13, 'congo_central_forest', 'kongo', false, false, true, 6],
  ['Loango', 11.81, -4.64, 'congo_central_forest', 'kongo', false, false, true, 5],
  ['Luanda', 13.23, -8.84, 'congo_central_forest', 'kongo', false, false, true, 6],
  ['Ndongo', 15.1, -9.2, 'congo_central_forest', 'kongo', false, false, false, 5],
  ['Benguela', 13.41, -12.58, 'congo_central_forest', 'kongo', false, false, true, 5],
  ['Mpumbu', 15.3, -4.32, 'congo_central_forest', 'kongo', false, false, false, 6],
  ['Brazzaville', 15.28, -4.2, 'congo_central_forest', 'kongo', false, false, false, 5],
  ['Mbandaka', 18.26, 0.04, 'congo_central_forest', 'kongo', false, false, false, 5],
  ['Libreville', 9.45, 0.39, 'congo_central_forest', 'kongo', false, false, true, 4],
  ['Port Gentil', 8.78, -0.72, 'congo_central_forest', 'kongo', false, false, true, 3],
  ['Bata', 9.77, 1.86, 'congo_central_forest', 'kongo', false, false, true, 3],
  ['Douala', 9.7, 4.05, 'congo_central_forest', 'kongo', false, false, true, 5],
  ['Yaounde', 11.52, 3.87, 'congo_central_forest', 'kongo', false, false, false, 4],
  ['Garoua', 13.4, 9.3, 'congo_central_forest', 'kongo', false, false, false, 4],
  ['Bangui', 18.55, 4.36, 'congo_central_forest', 'kongo', false, false, false, 4],
  ['Berberati', 15.79, 4.26, 'congo_central_forest', 'kongo', false, false, false, 3],
  ['Franceville', 13.59, -1.63, 'congo_central_forest', 'kongo', false, false, false, 3],
  ['Impfondo', 18.06, 1.62, 'congo_central_forest', 'kongo', false, false, false, 3],
  ['Gemena', 19.77, 3.25, 'congo_central_forest', 'kongo', false, false, false, 3],
  ['Kikwit', 18.82, -5.04, 'congo_central_forest', 'kongo', false, false, false, 4],
  ['Malanje', 16.34, -9.54, 'congo_central_forest', 'kongo', false, false, false, 4],
  ['Huambo', 15.74, -12.78, 'congo_central_forest', 'kongo', false, false, false, 4],
  ['Kwilu', 17.3, -3.3, 'congo_central_forest', 'kongo', false, false, false, 3],
  // Luba & Upemba / Katanga / Upper Congo (21)
  ['Upemba', 26.4, -8.8, 'congo_central_forest', 'luba', true, true, false, 7],
  ['Katanga', 27.47, -11.67, 'congo_central_forest', 'luba', false, false, false, 7],
  ['Lunda', 22.8, -8.8, 'congo_central_forest', 'luba', false, false, false, 6],
  ['Kisangani', 25.2, 0.52, 'congo_central_forest', 'luba', false, false, false, 5],
  ['Kindu', 25.92, -2.95, 'congo_central_forest', 'luba', false, false, false, 4],
  ['Bukavu', 28.86, -2.51, 'congo_central_forest', 'luba', false, false, false, 4],
  ['Goma', 29.22, -1.68, 'congo_central_forest', 'luba', false, false, false, 4],
  ['Kananga', 22.42, -5.9, 'congo_central_forest', 'luba', false, false, false, 5],
  ['Mbuji Mayi', 23.6, -6.15, 'congo_central_forest', 'luba', false, false, false, 4],
  ['Tshikapa', 20.8, -6.42, 'congo_central_forest', 'luba', false, false, false, 4],
  ['Kolwezi', 25.47, -10.72, 'congo_central_forest', 'luba', false, false, false, 5],
  ['Kalemie', 29.19, -5.95, 'congo_central_forest', 'luba', false, false, false, 4],
  ['Kabinda', 24.48, -6.14, 'congo_central_forest', 'luba', false, false, false, 4],
  ['Isiro', 27.62, 2.77, 'congo_central_forest', 'luba', false, false, false, 3],
  ['Buta', 24.73, 2.79, 'congo_central_forest', 'luba', false, false, false, 3],
  ['Bumba', 22.47, 2.19, 'congo_central_forest', 'luba', false, false, false, 3],
  ['Bangassou', 22.82, 4.74, 'congo_central_forest', 'luba', false, false, false, 3],
  ['Wau', 28.0, 7.7, 'congo_central_forest', 'luba', false, false, false, 3],
  ['Luena', 19.92, -11.78, 'congo_central_forest', 'luba', false, false, false, 3],
  ['Saurimo', 20.39, -9.66, 'congo_central_forest', 'luba', false, false, false, 3],
  ['Kasongo', 26.67, -4.43, 'congo_central_forest', 'luba', false, false, false, 3],

  // ================= 6. SOUTHERN AFRICA, MAPUNGUBWE & ZIMBABWE — EXACT 50 =================
  // Mapungubwe (17)
  ['Mapungubwe', 29.38, -22.21, 'southern_africa_zimbabwe', 'mapungubwe', true, true, false, 8],
  ['Toutswe', 27.15, -22.3, 'southern_africa_zimbabwe', 'mapungubwe', false, false, false, 5],
  ['Polokwane', 29.45, -23.9, 'southern_africa_zimbabwe', 'mapungubwe', false, false, false, 4],
  ['Pretoria', 28.19, -25.75, 'southern_africa_zimbabwe', 'mapungubwe', false, false, false, 5],
  ['Witwatersrand', 28.05, -26.2, 'southern_africa_zimbabwe', 'mapungubwe', false, false, false, 6],
  ['Maputo', 32.57, -25.97, 'southern_africa_zimbabwe', 'mapungubwe', false, false, true, 6],
  ['Inhambane', 35.38, -23.87, 'southern_africa_zimbabwe', 'mapungubwe', false, false, true, 5],
  ['Xai Xai', 33.64, -25.05, 'southern_africa_zimbabwe', 'mapungubwe', false, false, true, 4],
  ['Durban', 31.02, -29.86, 'southern_africa_zimbabwe', 'mapungubwe', false, false, true, 5],
  ['Drakensberg', 29.2, -29.4, 'southern_africa_zimbabwe', 'mapungubwe', false, false, false, 4],
  ['Maseru', 27.48, -29.32, 'southern_africa_zimbabwe', 'mapungubwe', false, false, false, 4],
  ['Mbabane', 31.14, -26.31, 'southern_africa_zimbabwe', 'mapungubwe', false, false, false, 3],
  ['Bloemfontein', 26.21, -29.12, 'southern_africa_zimbabwe', 'mapungubwe', false, false, false, 4],
  ['Gaborone', 25.92, -24.63, 'southern_africa_zimbabwe', 'mapungubwe', false, false, false, 4],
  ['Francistown', 27.51, -21.17, 'southern_africa_zimbabwe', 'mapungubwe', false, false, false, 4],
  ['Maun', 23.42, -19.99, 'southern_africa_zimbabwe', 'mapungubwe', false, false, false, 4],
  ['Mahikeng', 25.64, -25.86, 'southern_africa_zimbabwe', 'mapungubwe', false, false, false, 3],
  // Great Zimbabwe Precursors / Mutapa / Zambezi (18)
  ['Great Zimbabwe', 30.93, -20.27, 'southern_africa_zimbabwe', 'zimbabwe', true, true, false, 9],
  ['Sofala', 34.73, -20.15, 'southern_africa_zimbabwe', 'zimbabwe', false, false, true, 7],
  ['Khami', 28.38, -20.16, 'southern_africa_zimbabwe', 'zimbabwe', false, false, false, 6],
  ['Bulawayo', 28.58, -20.15, 'southern_africa_zimbabwe', 'zimbabwe', false, false, false, 5],
  ['Harare', 31.05, -17.83, 'southern_africa_zimbabwe', 'zimbabwe', false, false, false, 5],
  ['Tete', 33.59, -16.16, 'southern_africa_zimbabwe', 'zimbabwe', false, false, false, 5],
  ['Sena Afr', 35.03, -17.45, 'southern_africa_zimbabwe', 'zimbabwe', false, false, false, 5],
  ['Mutare', 32.67, -18.97, 'southern_africa_zimbabwe', 'zimbabwe', false, false, false, 4],
  ['Vilankulo', 35.32, -22.0, 'southern_africa_zimbabwe', 'zimbabwe', false, false, true, 4],
  ['Beira', 34.84, -19.84, 'southern_africa_zimbabwe', 'zimbabwe', false, false, true, 5],
  ['Lusaka', 28.28, -15.42, 'southern_africa_zimbabwe', 'zimbabwe', false, false, false, 5],
  ['Livingstone', 25.85, -17.84, 'southern_africa_zimbabwe', 'zimbabwe', false, true, false, 5],
  ['Barotseland', 23.14, -15.28, 'southern_africa_zimbabwe', 'zimbabwe', false, false, false, 4],
  ['Ndola', 28.64, -12.97, 'southern_africa_zimbabwe', 'zimbabwe', false, false, false, 4],
  ['Lilongwe', 33.79, -13.96, 'southern_africa_zimbabwe', 'zimbabwe', false, false, false, 4],
  ['Blantyre', 35.0, -15.79, 'southern_africa_zimbabwe', 'zimbabwe', false, false, false, 4],
  ['Chinhoyi', 30.2, -17.37, 'southern_africa_zimbabwe', 'zimbabwe', false, false, false, 3],
  ['Ingombe', 28.9, -16.2, 'southern_africa_zimbabwe', 'zimbabwe', false, false, false, 4],
  // Khoikhoi, Cape & Namibia (15)
  ['Hui Gaeb', 18.42, -33.92, 'southern_africa_zimbabwe', 'khoikhoi', true, true, true, 7],
  ['Agulhas', 20.0, -34.65, 'southern_africa_zimbabwe', 'khoikhoi', false, false, true, 4],
  ['Mossel Bay', 22.15, -34.18, 'southern_africa_zimbabwe', 'khoikhoi', false, false, true, 4],
  ['Algoa', 25.6, -33.96, 'southern_africa_zimbabwe', 'khoikhoi', false, false, true, 4],
  ['East London', 27.91, -33.01, 'southern_africa_zimbabwe', 'khoikhoi', false, false, true, 4],
  ['Mthatha', 28.78, -31.59, 'southern_africa_zimbabwe', 'khoikhoi', false, false, false, 3],
  ['Karoo', 22.58, -32.35, 'southern_africa_zimbabwe', 'khoikhoi', false, false, false, 3],
  ['Upington', 21.25, -28.45, 'southern_africa_zimbabwe', 'khoikhoi', false, false, false, 3],
  ['Springbok', 17.88, -29.66, 'southern_africa_zimbabwe', 'khoikhoi', false, false, false, 3],
  ['Luderitz', 15.16, -26.65, 'southern_africa_zimbabwe', 'khoikhoi', false, false, true, 3],
  ['Walvis', 14.51, -22.96, 'southern_africa_zimbabwe', 'khoikhoi', false, false, true, 4],
  ['Windhoek', 17.08, -22.56, 'southern_africa_zimbabwe', 'khoikhoi', false, false, false, 4],
  ['Etosha', 15.9, -18.85, 'southern_africa_zimbabwe', 'khoikhoi', false, false, false, 3],
  ['Namibe', 12.15, -15.2, 'southern_africa_zimbabwe', 'khoikhoi', false, false, true, 3],
  ['Kalahari', 21.5, -23.8, 'southern_africa_zimbabwe', 'khoikhoi', false, false, false, 2],

  // ================= 7. MADAGASCAR & COMOROS / ZANZIBAR — EXACT 30 =================
  // Madagascar (26, landId=31) -> 13 Merina Highlands/South + 13 Sakalava/Coast
  ['Analamanga', 47.52, -18.88, 'madagascar_islands', 'merina', true, true, false, 7, 31],
  ['Imerina', 47.35, -19.2, 'madagascar_islands', 'merina', false, false, false, 5, 31],
  ['Ambohimanga', 47.56, -18.76, 'madagascar_islands', 'merina', false, true, false, 5, 31],
  ['Antsirabe', 47.03, -19.87, 'madagascar_islands', 'merina', false, false, false, 4, 31],
  ['Ambositra', 47.24, -20.53, 'madagascar_islands', 'merina', false, false, false, 4, 31],
  ['Fianarantsoa', 47.08, -21.45, 'madagascar_islands', 'merina', false, false, false, 5, 31],
  ['Ihosy', 46.13, -22.4, 'madagascar_islands', 'merina', false, false, false, 3, 31],
  ['Betroka', 46.1, -23.27, 'madagascar_islands', 'merina', false, false, false, 3, 31],
  ['Fort Dauphin', 47.0, -25.03, 'madagascar_islands', 'merina', false, false, true, 4, 31],
  ['Ampanihy', 44.75, -24.69, 'madagascar_islands', 'merina', false, false, false, 3, 31],
  ['Toliara', 43.67, -23.35, 'madagascar_islands', 'merina', false, false, true, 5, 31],
  ['Manakara', 48.0, -22.15, 'madagascar_islands', 'merina', false, false, true, 4, 31],
  ['Ambatondrazaka', 48.42, -17.83, 'madagascar_islands', 'merina', false, false, false, 4, 31],
  ['Vohemar', 50.0, -13.35, 'madagascar_islands', 'sakalava', true, false, true, 6, 31],
  ['Antsiranana', 49.29, -12.28, 'madagascar_islands', 'sakalava', false, false, true, 5, 31],
  ['Sambava', 50.17, -14.27, 'madagascar_islands', 'sakalava', false, false, true, 4, 31],
  ['Maroantsetra', 49.74, -15.44, 'madagascar_islands', 'sakalava', false, false, true, 4, 31],
  ['Toamasina', 49.4, -18.15, 'madagascar_islands', 'sakalava', false, false, true, 5, 31],
  ['Mahanoro', 48.8, -19.9, 'madagascar_islands', 'sakalava', false, false, true, 3, 31],
  ['Nosy Be', 48.27, -13.33, 'madagascar_islands', 'sakalava', false, false, true, 5, 31],
  ['Mahajanga', 46.32, -15.72, 'madagascar_islands', 'sakalava', false, false, true, 6, 31],
  ['Antsohihy', 47.99, -14.88, 'madagascar_islands', 'sakalava', false, false, false, 3, 31],
  ['Maintirano', 44.03, -18.06, 'madagascar_islands', 'sakalava', false, false, true, 4, 31],
  ['Morondava', 44.28, -20.28, 'madagascar_islands', 'sakalava', false, false, true, 4, 31],
  ['Maevatanana', 46.83, -16.95, 'madagascar_islands', 'sakalava', false, false, false, 3, 31],
  ['Miandrivazo', 45.45, -19.53, 'madagascar_islands', 'sakalava', false, false, false, 3, 31],
  // Comoros (2, landId=32)
  ['Ngazidja', 43.25, -11.7, 'madagascar_islands', 'sakalava', false, false, true, 5, 32],
  ['Anjouan', 44.4, -12.22, 'madagascar_islands', 'sakalava', false, false, true, 4, 32],
  // Zanzibar & Pemba (2, landId=33,34)
  ['Unguja', 39.2, -6.16, 'madagascar_islands', 'kilwa', false, false, true, 7, 33],
  ['Pemba Isl', 39.78, -5.05, 'madagascar_islands', 'kilwa', false, false, true, 5, 34],
];

export const AFRICA_EXTRA_NAMES = {
  maghreb_sahel: [],
  west_africa_ghana_mali: [],
  ethiopia_horn: [],
  swahili_coast_east: [],
  congo_central_forest: [],
  southern_africa_zimbabwe: [],
  madagascar_islands: [],
};

export const AFRICA_MAJOR_FORTS = new Set([
  'Sijilmasa', 'Taghaza', 'Chinguetti', 'Awdaghost', 'Ghadames', 'Murzuq', 'Bilma', 'Agadez',
  'Koumbi Saleh', 'Tekrur', 'Niani', 'Djenne', 'Timbuktu', 'Gao', 'Njimi', 'Kano', 'Ife', 'Benin City',
  'Dongola', 'Soba', 'Suakin', 'Lalibela', 'Aksum', 'Gondar', 'Massawa', 'Zeila', 'Harar', 'Berbera',
  'Mogadishu', 'Marka', 'Brava', 'Malindi', 'Mombasa', 'Kilwa', 'Sofala', 'Unguja', 'Mengo',
  'Mbanza Kongo', 'Soyo', 'Luanda', 'Upemba', 'Mapungubwe', 'Great Zimbabwe', 'Khami', 'Hui Gaeb',
  'Analamanga', 'Vohemar', 'Mahajanga',
]);

export function classifyAfricaTerrain(s, lon, lat, nearRiver, nearCoast, rand) {
  if (s.regionId === 'maghreb_sahel') {
    if (nearCoast) return 'Coast';
    if (lat > 30.8 && lon < -2.0) return 'Mountains';
    if (lat < 29.0 && lat > 19.0 && lon > 4.0 && lon < 10.5) return 'Hills';
    return 'Desert';
  }
  if (s.regionId === 'west_africa_ghana_mali') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    if (lat > 14.5) return 'Desert';
    if (lat < 8.5) return 'Jungle';
    return rand() < 0.35 ? 'Hills' : 'Plains';
  }
  if (s.regionId === 'ethiopia_horn') {
    if (nearCoast) return 'Coast';
    if (nearRiver && lon < 34.5) return 'Farmland';
    if (lon > 36.0 && lon < 40.5 && lat > 7.5 && lat < 15.2) return 'Mountains';
    if (lat > 15.5 || lon > 41.5) return 'Desert';
    return 'Plains';
  }
  if (s.regionId === 'swahili_coast_east') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    if (lon < 36.5 && lat > -4.0 && lat < 2.5) return 'Hills';
    return rand() < 0.4 ? 'Forest' : 'Plains';
  }
  if (s.regionId === 'congo_central_forest') {
    if (nearCoast) return 'Coast';
    if (lon > 27.5 && lat > -3.5) return 'Mountains';
    if (lat < -8.0) return rand() < 0.5 ? 'Hills' : 'Plains';
    return 'Jungle';
  }
  if (s.regionId === 'southern_africa_zimbabwe') {
    if (nearCoast) return 'Coast';
    if (nearRiver && lon > 26.0) return 'Plains';
    if (lon < 23.0 && lat < -18.5 && lat > -32.8) return 'Desert';
    if (lon > 27.5 && lat < -18.0 && lat > -30.5) return 'Hills';
    return 'Plains';
  }
  if (s.regionId === 'madagascar_islands') {
    if (nearCoast) return 'Coast';
    if (lon > 46.2 && lat > -22.5 && lat < -18.0) return 'Mountains';
    return rand() < 0.5 ? 'Jungle' : 'Hills';
  }
  return null;
}
