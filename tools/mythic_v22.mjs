// ---------------------------------------------------------------------------
// MANDALA 1100 v2.2 — Mythic Realms & Lost Continents Expansion
// Always-on Mythic World mode (+389 provinces, +13 polities -> 4,805 provs, 176 kingdoms):
//   1. Atlantis (Mid-Atlantic, 30°N-45°N, 25°W-45°W): 200 dense provinces across
//      Poseidonis (48), Orichalcum League (40), Atlas Hegemony (46),
//      Eumelos Isles (30), and Gadeiros (36).
//   2. Mu Empire (Central/South Pacific, 10°N-25°S, 140°W-170°W): 50 provinces.
//   3. Enclaves & Mythic Islands (139 provinces):
//      El Dorado (20), Shambhala (20), Agartha (20),
//      Latveria (20), Graustark (20), Luggnagg (24), Madripoor (15).
// ---------------------------------------------------------------------------

// New v2.2 Landmass Polygons (landId 57..61; 0..56 from v1.0-v2.1)
export const V22_ISLANDS_LL = [
  {
    id: 57, key: 'atlantis_main', name: 'Atlantis',
    // Sculpted Platonic continent in Mid-Atlantic (30.2°N-44.7°N, 44.8°W-29.4°W)
    // with dramatic concentric South Harbor Bay honoring Plato's Critias
    pts: [
      [-41.5, 44.4], [-38.2, 44.7], [-34.5, 44.5], [-31.4, 43.4], [-29.6, 41.2],
      [-29.4, 38.4], [-30.0, 35.6], [-31.0, 33.0], [-32.4, 31.1], [-34.6, 30.3],
      [-36.1, 30.6], [-36.0, 32.1], [-36.8, 32.4], [-37.6, 31.9], [-37.5, 30.5],
      [-39.8, 30.3], [-42.2, 31.4], [-43.9, 33.5], [-44.8, 36.2], [-44.6, 39.2],
      [-43.6, 41.9],
    ],
  },
  {
    id: 58, key: 'eumelos_isles', name: 'Eumelos Isles',
    // Eastern outer Atlantic archipelago facing Iberia & Maghreb (32.4°N-41.8°N, 28.6°W-25.1°W)
    pts: [
      [-27.4, 41.8], [-26.0, 41.3], [-25.1, 39.4], [-25.1, 36.8],
      [-25.4, 34.4], [-26.3, 32.5], [-27.7, 32.8], [-28.5, 35.0],
      [-28.6, 38.1], [-28.2, 40.5],
    ],
  },
  {
    id: 59, key: 'mu_continent', name: 'Continent of Mu',
    // Central/South Pacific lost continent (10°N-25°S, 140°W-170°W), clear of Samoa (-172.1) & Hawaii (+19)
    pts: [
      [-164.0, 9.6], [-156.5, 9.2], [-149.2, 7.2], [-143.0, 3.0], [-140.4, -3.2],
      [-140.6, -10.5], [-143.2, -17.5], [-148.5, -22.8], [-155.8, -24.7],
      [-162.8, -23.8], [-167.8, -19.8], [-169.6, -13.2], [-169.4, -5.0],
      [-168.0, 2.8], [-166.5, 7.5],
    ],
  },
  {
    id: 60, key: 'luggnagg_isl', name: 'Luggnagg',
    // Swift's island kingdom east of Heian Japan (30.8°N-39.4°N, 146.6°E-156.4°E)
    pts: [
      [150.2, 39.4], [153.6, 39.0], [156.0, 36.8], [156.4, 33.8],
      [154.5, 31.2], [151.0, 30.8], [147.8, 31.8], [146.6, 34.4],
      [147.2, 37.4],
    ],
  },
  {
    id: 61, key: 'madripoor_isl', name: 'Madripoor',
    // Wealthy trade island at the eastern exit of the Strait of Malacca (clear of Malay/Sumatra/Borneo)
    pts: [
      [105.7, 3.85], [107.4, 3.45], [108.25, 1.85], [107.85, 0.05],
      [106.55, -0.75], [105.15, -0.15], [104.65, 1.45], [104.9, 3.05],
    ],
  },
];

// Mythic Rivers (Atlantis concentric rivers + Mu sacred rivers + El Dorado Golden River)
export const V22_RIVERS_LL = {
  AtlantisRing: [[-39.8, 39.2], [-36.8, 40.6], [-33.6, 39.2], [-32.8, 36.4], [-34.6, 33.8], [-36.8, 32.8]],
  OrichalcumRiver: [[-43.2, 38.6], [-40.4, 36.8], [-37.6, 35.6], [-36.8, 32.8]],
  MuSolar: [[-163.0, 3.5], [-157.5, -2.5], [-153.0, -9.5], [-149.8, -17.5], [-151.0, -23.5]],
  MuPacific: [[-144.0, -2.0], [-149.5, -5.5], [-156.5, -9.0], [-164.0, -13.0], [-168.5, -14.5]],
  Parime: [[-63.8, 3.8], [-61.8, 3.1], [-59.6, 3.4], [-58.5, 5.2]],
};

// ---------------------------------------------------------------------------
// 13 New v2.2 Mythic Polities (163 + 13 = 176 Total!)
// ---------------------------------------------------------------------------
export const V22_KINGDOMS = [
  // Atlantis (5 kingdoms, 200 provs total)
  { id: 'poseidonis', name: 'Poseidonis', ruler: 'Archon Cleito', title: 'Archon', color: '#247ea8', gov: 'Imperial Thalassocracy', rel: 'Atlantean', cul: 'Atlantean', capitalHint: 'Poseidonis', bonus: 'Concentric Fleet & Trade', adm: 6, dip: 6, mil: 5, desc: 'Heartland citadel of Atlantis ringed in alternating canals of bronze and water, seat of the House of Poseidon.' },
  { id: 'orichalcum', name: 'Orichalcum League', ruler: 'Strategos Ampheres', title: 'Strategos', color: '#d48f2a', gov: 'Merchant Monarchy', rel: 'Atlantean', cul: 'Atlantean', capitalHint: 'Orichalcum', bonus: 'Orichalcum Forges & Army', adm: 5, dip: 5, mil: 6, desc: 'Western metallurgic league smelting luminous fiery-red orichalcum along Atlantis\'s volcanic ore basins.' },
  { id: 'atlas_heg', name: 'Atlas Hegemony', ruler: 'Basileus Atlas', title: 'Basileus', color: '#7c3468', gov: 'Imperial Sultanate', rel: 'Atlantean', cul: 'Atlantean', capitalHint: 'Mount Atlas', bonus: 'Pillars Citadels & Phalanx', adm: 5, dip: 4, mil: 6, desc: 'Imperial southern hegemony defending the great harbor bay and towering basalt heights of Mount Atlas.' },
  { id: 'eumelos', name: 'Eumelos Isles', ruler: 'Thalassarch Eumelos', title: 'Thalassarch', color: '#29968c', gov: 'Merchant Thalassocracy', rel: 'Atlantean', cul: 'Atlantean', capitalHint: 'Eumelos', bonus: 'Eastern Straits & Trade', adm: 5, dip: 6, mil: 4, desc: 'Twin outer archipelago facing Iberia and the Maghreb, tolling Atlantic galleys bound for the Pillars of Heracles.' },
  { id: 'gadeiros', name: 'Gadeiros', ruler: 'Lord Gadeiros', title: 'Archon', color: '#536bb5', gov: 'Feudal Mandala', rel: 'Atlantean', cul: 'Atlantean', capitalHint: 'Gadeiros', bonus: 'North Atlantic Navigation', adm: 5, dip: 5, mil: 5, desc: 'Northern highland march of Atlantis linking transatlantic sea lanes toward Ireland, Vinland, and the North Sea.' },

  // Mu Empire (1 kingdom, 50 provs)
  { id: 'mu_empire', name: 'Mu Empire', ruler: 'Ra-Mu IV', title: 'Sun Emperor', color: '#c9a630', gov: 'Imperial Bureaucracy', rel: 'Solar Mu', cul: 'Mu', capitalHint: 'Hiranaya Mu', bonus: 'Solar Temples & Pacific Trade', adm: 6, dip: 5, mil: 5, desc: 'Ancient Motherland spanning the equatorial Pacific, uniting terraced volcanic plains, golden sun temples, and blue-water navies.' },

  // Enclaves & Mythic Islands (7 kingdoms, 139 provs total)
  { id: 'el_dorado', name: 'El Dorado', ruler: 'Zipa Manoa', title: 'Gilded King', color: '#e8b923', gov: 'Temple Monarchy', rel: 'Animist', cul: 'ElDoradan', capitalHint: 'Manoa', bonus: 'Gold Mines & Royal Treasury', adm: 5, dip: 4, mil: 4, desc: 'Fabled gilded highland kingdom nestled on Guiana\'s sandstone tepuis beside Lake Parime, overflowing with alluvial gold.' },
  { id: 'shambhala', name: 'Shambhala', ruler: 'Rigden Kulika', title: 'Kalki', color: '#8764b8', gov: 'Monastic Federation', rel: 'Vajrayana', cul: 'Shambhalan', capitalHint: 'Kalapa', bonus: 'Monastic ADM, Peace & Walls', adm: 6, dip: 5, mil: 4, desc: 'Hidden lotus-ringed monastic valley north of Tibet, serene bastion of astronomy, Kalachakra lore, and alpine defense.' },
  { id: 'agartha', name: 'Agartha', ruler: 'King of the World', title: 'Hierophant', color: '#38a196', gov: 'Monastic Federation', rel: 'Vajrayana', cul: 'Agarthan', capitalHint: 'Agartha', bonus: 'Inner Sanctum Tech & Defense', adm: 6, dip: 5, mil: 5, desc: 'Subterranean-citadel steppe enclave concealed amidst the Tian Shan ranges, preserving ancient maps and scholarship.' },
  { id: 'latveria', name: 'Latveria', ruler: 'Victor of Doomstadt', title: 'Monarch', color: '#336e4d', gov: 'Imperial Bureaucracy', rel: 'Catholic', cul: 'Latverian', capitalHint: 'Doomstadt', bonus: 'High Forts, Tech & Discipline', adm: 6, dip: 4, mil: 6, desc: 'Disciplined Carpathian fortress kingdom wedged between Hungary and Kievan Rus\', famed for impregnable keeps and arcane engineering.' },
  { id: 'graustark', name: 'Graustark', ruler: 'Princess Yetive', title: 'Prince', color: '#b84a62', gov: 'Mountain Kingdom', rel: 'Orthodox', cul: 'Graustarkian', capitalHint: 'Edelweiss', bonus: 'Balkan Forts & Diplomacy', adm: 4, dip: 6, mil: 5, desc: 'Proud romantic mountain principality standing as a diplomatic buffer between Byzantium, Venice, and the Danube.' },
  { id: 'luggnagg', name: 'Luggnagg', ruler: 'Traldragdubb Court', title: 'Emperor', color: '#c96b4b', gov: 'Imperial Bureaucracy', rel: 'Buddhist', cul: 'Luggnaggian', capitalHint: 'Traldragdubb', bonus: 'Struldbrug Lore & Ports', adm: 6, dip: 5, mil: 4, desc: 'Storied island realm east of Heian Japan where immortal Struldbrugs advise the court and eastern fleets trade with Mu.' },
  { id: 'madripoor', name: 'Madripoor', ruler: 'Prince Patch', title: 'Tycoon', color: '#24476e', gov: 'Merchant Thalassocracy', rel: 'Buddhist', cul: 'Madripooran', capitalHint: 'Highport', bonus: 'Highport Trade Monopoly', adm: 5, dip: 6, mil: 4, desc: 'Freebooting gilded trade island guarding the eastern mouth of the Strait of Malacca between Srivijaya, China, and India.' },
];

// ---------------------------------------------------------------------------
// 9 New v2.2 Regions (Exact 389 New Provinces -> 4,416 + 389 = 4,805 Total!)
// ---------------------------------------------------------------------------
export const V22_REGIONS = [
  { id: 'atlantis_realm', name: 'Atlantis (Mid-Atlantic)', count: 170, box: [-44.8, 30.3, -29.4, 44.7], owner: 'poseidonis', rel: 'Atlantean', cul: 'Atlantean', trade: 'atlantis', goods: ['Orichalcum', 'Marble', 'Pearls', 'Silk', 'Glass'], landId: 57 },
  { id: 'eumelos_realm', name: 'Eumelos Isles (Atlantis)', count: 30, box: [-28.6, 32.5, -25.1, 41.8], owner: 'eumelos', rel: 'Atlantean', cul: 'Atlantean', trade: 'atlantis', goods: ['Pearls', 'Orichalcum', 'Olive Oil', 'Glass', 'Fish'], landId: 58 },
  { id: 'mu_realm', name: 'Mu Empire (Pacific)', count: 50, box: [-169.6, -24.7, -140.4, 9.6], owner: 'mu_empire', rel: 'Solar Mu', cul: 'Mu', trade: 'mu', goods: ['Gold', 'Pearls', 'Jade', 'Spices', 'Timber'], landId: 59 },
  { id: 'el_dorado_val', name: 'El Dorado (Guiana Shield)', count: 20, box: [-64.4, 0.9, -58.2, 5.7], owner: 'el_dorado', rel: 'Animist', cul: 'ElDoradan', trade: 'amazon', goods: ['Gold', 'Gems', 'Jade', 'Spices', 'Gold'], landId: 35 },
  { id: 'shambhala_val', name: 'Shambhala (North Tibet)', count: 20, box: [80.8, 36.2, 90.8, 40.2], owner: 'shambhala', rel: 'Vajrayana', cul: 'Shambhalan', trade: 'lhasa', goods: ['Gold', 'Lapis', 'Incense', 'Tea', 'Gems'], landId: 0 },
  { id: 'agartha_val', name: 'Agartha (Inner Asia)', count: 20, box: [74.4, 42.0, 84.8, 46.6], owner: 'agartha', rel: 'Vajrayana', cul: 'Agarthan', trade: 'samarkand', goods: ['Jade', 'Lapis', 'Gold', 'Paper', 'Glass'], landId: 0 },
  { id: 'latveria_val', name: 'Latveria (Carpathians)', count: 20, box: [22.1, 45.4, 26.8, 48.8], owner: 'latveria', rel: 'Catholic', cul: 'Latverian', trade: 'danube', goods: ['Iron', 'Copper', 'Timber', 'Glass', 'Gold'], landId: 0 },
  { id: 'graustark_val', name: 'Graustark (Balkans)', count: 20, box: [18.6, 41.3, 22.8, 44.3], owner: 'graustark', rel: 'Orthodox', cul: 'Graustarkian', trade: 'balkans', goods: ['Marble', 'Iron', 'Wool', 'Raisins', 'Copper'], landId: 0 },
  { id: 'luggnagg_realm', name: 'Luggnagg (East of Japan)', count: 24, box: [146.6, 30.8, 156.4, 39.4], owner: 'luggnagg', rel: 'Buddhist', cul: 'Luggnaggian', trade: 'japan', goods: ['Pearls', 'Porcelain', 'Silk', 'Paper', 'Tea'], landId: 60 },
  { id: 'madripoor_realm', name: 'Madripoor (Malacca)', count: 15, box: [104.65, -0.75, 108.25, 3.85], owner: 'madripoor', rel: 'Buddhist', cul: 'Madripooran', trade: 'malacca', goods: ['Spices', 'Pearls', 'Silk', 'Gems', 'Glass'], landId: 61 },
];

// Helper for deterministic ray-casting point-in-polygon during anchor generation
function _pip(lon, lat, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi + 1e-12) + xi)) inside = !inside;
  }
  return inside;
}

// Generate well-spaced hex/grid anchors strictly inside a polygon so 200 Atlantis /
// 50 Mu / 24 Luggnagg / 15 Madripoor provinces fill every coast & interior evenly.
function _gridInPoly(poly, count, stepLon, stepLat, skipCenters = []) {
  const lons = poly.map(p => p[0]), lats = poly.map(p => p[1]);
  const lo0 = Math.min(...lons) + 0.15, lo1 = Math.max(...lons) - 0.15;
  const la0 = Math.min(...lats) + 0.15, la1 = Math.max(...lats) - 0.15;
  const pts = [];
  let row = 0;
  for (let la = la0; la <= la1; la += stepLat) {
    const off = (row % 2) * (stepLon * 0.5);
    for (let lo = lo0 + off; lo <= lo1; lo += stepLon) {
      if (!_pip(lo, la, poly)) continue;
      if (skipCenters.some(([sx, sy, r]) => Math.hypot(lo - sx, la - sy) < r)) continue;
      pts.push([Number(lo.toFixed(2)), Number(la.toFixed(2))]);
    }
    row++;
  }
  // If more than needed, sample evenly; if fewer, tighten recursively
  if (pts.length < count) return _gridInPoly(poly, count, stepLon * 0.94, stepLat * 0.94, skipCenters);
  if (pts.length === count) return pts;
  const out = [];
  const stride = pts.length / count;
  for (let i = 0; i < count; i++) out.push(pts[Math.floor(i * stride)]);
  return out;
}

// Atlantis main (170 provs): Poseidonis (48), Orichalcum League (40), Atlas Hegemony (46), Gadeiros (36)
const _atlPoly = V22_ISLANDS_LL[0].pts;
const _atlCapitals = [
  ['Poseidonis', -36.8, 37.1, 'poseidonis', true, true, true, 7],
  ['Orichalcum', -42.2, 37.2, 'orichalcum', true, true, true, 6],
  ['Mount Atlas', -36.2, 32.8, 'atlas_heg', true, true, true, 6],
  ['Gadeiros', -34.2, 42.1, 'gadeiros', true, false, true, 6],
];
const _atlPts = _gridInPoly(_atlPoly, 166, 0.98, 0.92, _atlCapitals.map(c => [c[1], c[2], 0.65]));
// Classify cleanly into 4 contiguous sectors so zero stray enclaves appear:
//   1. Poseidonis (center ring: 47 closest to Poseidonis capital)
//   2. Orichalcum League (west sector: 39)
//   3. Atlas Hegemony (south/SE sector: 45)
//   4. Gadeiros (north/NE sector: 35)
const _cx = -36.8, _cy = 37.1;
const _atlScored = _atlPts.map(([lo, la], idx) => ({
  idx, lo, la,
  dCenter: Math.hypot((lo - _cx) * 0.85, la - _cy),
  ang: Math.atan2(la - _cy, (lo - _cx) * 0.85),
}));
const _angDiff = (a, b) => {
  let d = Math.abs(a - b) % (Math.PI * 2);
  return d > Math.PI ? Math.PI * 2 - d : d;
};
const _atlBuckets = { poseidonis: [], orichalcum: [], atlas_heg: [], gadeiros: [] };
const _taken = new Set();
for (const p of [..._atlScored].sort((a, b) => a.dCenter - b.dCenter)) {
  if (_atlBuckets.poseidonis.length >= 47) break;
  _atlBuckets.poseidonis.push(p); _taken.add(p.idx);
}
for (const p of _atlScored.filter(x => !_taken.has(x.idx)).sort((a, b) => _angDiff(a.ang, Math.PI) - _angDiff(b.ang, Math.PI))) {
  if (_atlBuckets.orichalcum.length >= 39) break;
  _atlBuckets.orichalcum.push(p); _taken.add(p.idx);
}
for (const p of _atlScored.filter(x => !_taken.has(x.idx)).sort((a, b) => _angDiff(a.ang, -Math.PI * 0.42) - _angDiff(b.ang, -Math.PI * 0.42))) {
  if (_atlBuckets.atlas_heg.length >= 45) break;
  _atlBuckets.atlas_heg.push(p); _taken.add(p.idx);
}
for (const p of _atlScored.filter(x => !_taken.has(x.idx))) {
  _atlBuckets.gadeiros.push(p);
}

const _ATL_ROOTS = {
  poseidonis: ['Cleitos', 'Pelagos', 'Nereion', 'Thalassos', 'Tridenta', 'Kyanos', 'Aegaios', 'Delphion', 'Haliad', 'Koralis', 'Peloria', 'Mneios', 'Azaes', 'Amphion', 'Euaemon', 'Autochthon', 'Basileia', 'Ringport', 'Solarium', 'Nymphaea', 'Borealis', 'Aquaria', 'Tethys', 'Cymopol', 'Glaukos', 'Proteion', 'Doris', 'Galatea', 'Psamathe', 'Oceanis', 'Melite', 'Pontia', 'Sirenium', 'Nautilus', 'Pelagis', 'Calyx', 'Aurelia', 'Siderion', 'Marinis', 'Abyssia', 'Krateron', 'Canalus', 'Domesia', 'Triskel', 'Veridia', 'Zephira', 'Thaloria'],
  orichalcum: ['Pyros', 'Aetnas', 'Chalcos', 'Ignis', 'Vulcanos', 'Kaminos', 'Orichalia', 'Bronzeport', 'Aureos', 'Hephais', 'Smyrneos', 'Ferron', 'Electros', 'Magmos', 'Kyprios', 'Chalybos', 'Solforge', 'Metallos', 'Obsidia', 'Skoros', 'Basaltis', 'Tecton', 'Cinders', 'Pyrites', 'Kratos', 'Aresis', 'Drakonis', 'Brazier', 'Kalydon', 'Theron', 'Lampos', 'Aigis', 'Talos', 'Anvilia', 'Rhodon', 'Koryph', 'Chrysos', 'Smelter', 'Fumaris'],
  atlas_heg: ['Pillaria', 'Heraklia', 'Gorgon', 'Hesperis', 'Klymene', 'Iapetos', 'Pleiad', 'Maia', 'Electra', 'Taygete', 'Alcyone', 'Celaeno', 'Sterope', 'Merope', 'Antaios', 'Phoebe', 'Hyperion', 'Theia', 'Crius', 'Coeus', 'Rhea', 'Titaan', 'Kronos', 'Kallisto', 'Lykaia', 'Nyxion', 'Oread', 'Atlas Gate', 'Basalt Peak', 'Southhaven', 'Redcliff', 'Ochre Bay', 'Pillarhold', 'Gorgona', 'Tarshis', 'Calpe', 'Abyla', 'Lixus', 'Tingis', 'Erytheia', 'Geryon', 'Orthros', 'Hespera', 'Kernos', 'Prometh'],
  gadeiros: ['Gadesia', 'Eumelia North', 'Iberia Gate', 'Hyperborea', 'Arktos', 'Borea', 'Skylos', 'Etesian', 'Notos', 'Zephros', 'Caelum', 'Aetheris', 'Valkyrion', 'Thule Gate', 'Nortia', 'Celtis', 'Erinhold', 'Lirion', 'Fomor', 'Tír', 'Avalon Gate', 'Oakhaven', 'Mistcliff', 'Stormport', 'Amber Reach', 'Coldbay', 'Starwatch', 'Runestone', 'Seaward', 'Firthhold', 'Galehorn', 'Brinewall', 'Sablehaven', 'Beacon', 'Cairnport'],
};

const _atlAnchors = [];
for (const [name, lo, la, owner, isCap, isSac, isPort, dev] of _atlCapitals) {
  _atlAnchors.push([name, lo, la, 'atlantis_realm', owner, isCap, isSac, isPort, dev, 57]);
}
for (const [owner, list] of Object.entries(_atlBuckets)) {
  list.forEach((pt, idx) => {
    const nm = _ATL_ROOTS[owner][idx] || `${owner}_${idx + 1}`;
    const isEdge = pt.lo < -42.6 || pt.lo > -31.2 || pt.la < 32.0 || pt.la > 43.0;
    _atlAnchors.push([nm, pt.lo, pt.la, 'atlantis_realm', owner, false, idx % 15 === 0, isEdge, isEdge ? 3 : 2, 57]);
  });
}

// Eumelos Isles (30 provs on landId 58)
const _eumPoly = V22_ISLANDS_LL[1].pts;
const _eumPts = _gridInPoly(_eumPoly, 29, 0.72, 0.78, [[-26.9, 37.2, 0.45]]);
const _EUM_NAMES = [
  'Eumelia', 'Diaprepes', 'Mestor', 'Elasippos', 'Mneseos', 'Pelagos East', 'Calypso', 'Nereis',
  'Azores Reach', 'Koral Bay', 'Oread Isle', 'Albatross', 'Amber Cay', 'Solstice', 'Tidewatch',
  'Beacon Isle', 'Pelagica', 'Pharos East', 'Saffron Cay', 'Zephyr Bay', 'Aurelia East',
  'Hesper Cay', 'Marmora', 'Thalassa', 'Breezeport', 'Seafoam', 'Nautilus Cay', 'Kyanos East', 'Pillar View',
];
const _eumAnchors = [
  ['Eumelos', -26.9, 37.2, 'eumelos_realm', 'eumelos', true, true, true, 6, 58],
  ..._eumPts.map((p, i) => [_EUM_NAMES[i], p[0], p[1], 'eumelos_realm', 'eumelos', false, false, true, i % 4 === 0 ? 3 : 2, 58]),
];

// Mu Empire (50 provs on landId 59)
const _muPoly = V22_ISLANDS_LL[2].pts;
const _muPts = _gridInPoly(_muPoly, 49, 3.6, 3.8, [[-155.5, -9.5, 2.2]]);
const _MU_NAMES = [
  'Ualana', 'Pahoa Mu', 'Lemura', 'Kalaheo', 'Naacal', 'Uighur Mu', 'Mayax', 'Naga Mu',
  'Tamu', 'Hiva Oa', 'Raivavae', 'Moorea Mu', 'Rapa', 'Kilauea Mu', 'Sun Gate', 'Puna',
  'Lani Mu', 'Kahiki', 'Maha Mu', 'Surya Reach', 'Oahu Reach', 'Kona Mu', 'Manu', 'Tiki Bay',
  'Koro Mu', 'Vava Mu', 'Avarua Mu', 'Puka', 'Atoll Mu', 'Makatea', 'Fakarava', 'Nukuhiva',
  'Tubuai', 'Mangareva', 'Tuamotu', 'Viti Mu', 'Tana Mu', 'Savai Mu', 'Nadroga', 'Lau Mu',
  'Kadav', 'Yasawa', 'Taupo Mu', 'Hawaiiki', 'Raro', 'Aitu', 'Muri', 'Marquesa', 'Solara Mu',
];
const _muAnchors = [
  ['Hiranaya Mu', -155.5, -9.5, 'mu_realm', 'mu_empire', true, true, true, 7, 59],
  ..._muPts.map((p, i) => [_MU_NAMES[i], p[0], p[1], 'mu_realm', 'mu_empire', false, i % 10 === 0, true, i % 5 === 0 ? 4 : 2, 59]),
];

// Luggnagg (24 provs on landId 60)
const _lugPoly = V22_ISLANDS_LL[3].pts;
const _lugPts = _gridInPoly(_lugPoly, 23, 1.55, 1.45, [[151.4, 35.1, 0.9]]);
const _LUG_NAMES = [
  'Glanguat', 'Clumegnig', 'Struldbrug', 'Balnibarbi', 'Laputa Bay', 'Lagado East',
  'Maldonada', 'Traldra', 'Glubbdub', 'Munodi', 'Flamnock', 'Lillip Reach', 'Kumo Bay',
  'Mizuki', 'Hori Port', 'Okinos', 'Yamato East', 'Kiri', 'Tsuki', 'Shinju', 'Nami', 'Sora Isle', 'Kaze',
];
const _lugAnchors = [
  ['Traldragdubb', 151.4, 35.1, 'luggnagg_realm', 'luggnagg', true, true, true, 6, 60],
  ..._lugPts.map((p, i) => [_LUG_NAMES[i], p[0], p[1], 'luggnagg_realm', 'luggnagg', false, i % 8 === 0, true, 3, 60]),
];

// Madripoor (15 provs on landId 61)
const _madPoly = V22_ISLANDS_LL[4].pts;
const _madPts = _gridInPoly(_madPoly, 14, 0.72, 0.85, [[106.45, 1.55, 0.45]]);
const _MAD_NAMES = [
  'Lowtown', 'Princess Bar', 'Buccaneer', 'Jade Wharf', 'Cinder Cove', 'Saffron Pier',
  'Red Lantern', 'Brass Quay', 'Riau Gate', 'Spice Vault', 'Pearl Reach', 'Lotus Dock',
  'Krait Bay', 'Tiger Quay',
];
const _madAnchors = [
  ['Highport', 106.45, 1.55, 'madripoor_realm', 'madripoor', true, true, true, 7, 61],
  ..._madPts.map((p, i) => [_MAD_NAMES[i], p[0], p[1], 'madripoor_realm', 'madripoor', false, i % 5 === 0, true, 5, 61]),
];

// Helper for 20-province inland enclave grids
function _enclaveAnchors(list, regionId, owner, landId, devBase, sacredEvery = 6) {
  return list.map(([nm, lo, la, isCap], i) => [
    nm, lo, la, regionId, owner, !!isCap, !!isCap || (i % sacredEvery === 0), false, isCap ? devBase + 3 : devBase, landId,
  ]);
}

// El Dorado (20 provs in Guiana/Amazon highlands, landId = 35)
const _elDoradoAnchors = _enclaveAnchors([
  ['Manoa', -61.3, 3.2, true],
  ['Parime', -62.5, 3.6], ['Ophir Guiana', -60.2, 3.4], ['Aureola', -61.9, 2.2], ['Solfall', -60.6, 2.1],
  ['Tepui Gold', -63.1, 4.4], ['Kukenan', -61.5, 4.6], ['Canaima', -62.8, 5.1], ['Orinoco Aur', -63.9, 4.1],
  ['Pacaraima', -60.0, 4.7], ['Essequibo Gold', -58.9, 4.2], ['Rupununi', -59.3, 2.7], ['Takutu', -60.2, 1.4],
  ['Sierra Gold', -62.8, 1.9], ['Caroni', -63.5, 2.9], ['Caura Aur', -64.1, 3.3], ['Auyan', -62.1, 5.4],
  ['Pemon', -60.7, 5.2], ['Macuxi', -59.4, 3.5], ['Kaimbe', -61.4, 1.3],
], 'el_dorado_val', 'el_dorado', 35, 4, 5);

// Shambhala (20 provs in hidden monastic valley north of Tibet, landId = 0)
const _shambhalaAnchors = _enclaveAnchors([
  ['Kalapa', 85.8, 38.2, true],
  ['Lotus Gate', 84.5, 37.9], ['Kalachakra', 87.2, 38.0], ['Manjushri', 85.1, 39.0], ['Sandalwood', 86.6, 39.1],
  ['Kunlun Pass', 83.2, 37.1], ['Altun Valley', 88.6, 38.4], ['Cherchen', 85.5, 37.0], ['Niya Valley', 82.7, 37.6],
  ['Miran Oasis', 89.1, 39.3], ['Lop Valley', 90.2, 39.7], ['Takla Inner', 84.0, 39.5], ['Keriya', 81.7, 36.9],
  ['Hotan North', 81.2, 37.8], ['Endere', 83.9, 36.7], ['Ruoqiang', 88.2, 39.1], ['Suchandra', 86.4, 37.2],
  ['Kulika Peak', 87.7, 37.4], ['Pundarika', 89.6, 37.7], ['Shambha Rim', 82.3, 38.6],
], 'shambhala_val', 'shambhala', 0, 3, 4);

// Agartha (20 provs in mystic Central Asian / Tian Shan enclave, landId = 0)
const _agarthaAnchors = _enclaveAnchors([
  ['Agartha', 79.6, 44.3, true],
  ['Issyk Sanctum', 77.3, 42.6], ['Naryn Mystic', 75.8, 42.1], ['Khan Tengri', 80.3, 42.4], ['Khorgos', 80.9, 44.6],
  ['Balkhash Rim', 77.0, 45.7], ['Kapchagay', 77.1, 43.9], ['Altyn Emel', 78.6, 44.0], ['Sairam', 81.3, 44.3],
  ['Yining', 82.5, 43.9], ['Dzungaria', 83.6, 45.1], ['Ebi Nur', 82.9, 45.4], ['Karamay Inner', 84.5, 45.8],
  ['Tacheng', 83.1, 46.4], ['Taldykorgan', 78.4, 45.2], ['Sarkand', 79.8, 45.5], ['Usharal', 81.1, 46.0],
  ['Karkara', 79.2, 42.9], ['Tekes', 81.9, 43.2], ['Chu Hollow', 74.8, 42.8],
], 'agartha_val', 'agartha', 0, 3, 4);

// Latveria (20 provs in Carpathians near Hungary/Rus', landId = 0)
const _latveriaAnchors = _enclaveAnchors([
  ['Doomstadt', 24.4, 47.0, true],
  ['Castle Doom', 24.8, 47.4], ['Hassenstad', 23.6, 46.9], ['Wundagore', 25.4, 46.7], ['Bela Keep', 22.9, 47.6],
  ['Sarkoz', 23.3, 48.3], ['Tiszahold', 22.4, 48.0], ['Mures Bastion', 24.3, 46.4], ['Rodna', 24.8, 47.8],
  ['Maramures', 23.9, 47.9], ['Sighet', 23.9, 48.0], ['Suceava Hold', 26.2, 47.6], ['Bistrita', 24.5, 47.1],
  ['Bicaz', 25.9, 46.9], ['Vatra Dornei', 25.3, 47.4], ['Sibiu Ridge', 24.1, 45.8], ['Brasov Gate', 25.6, 45.6],
  ['Fagaras', 24.9, 45.8], ['Miskolc Rim', 22.3, 46.7], ['Cernauti', 25.9, 48.3],
], 'latveria_val', 'latveria', 0, 4, 5);

// Graustark (20 provs in Balkans buffer principality, landId = 0)
const _graustarkAnchors = _enclaveAnchors([
  ['Edelweiss', 20.6, 42.8, true],
  ['Axphain', 21.8, 42.9], ['Dawsbergen', 19.6, 42.6], ['Balko Keep', 20.1, 43.3], ['Lorry Pass', 21.2, 43.5],
  ['Zenda Gate', 22.3, 43.5], ['Ruritania', 22.1, 42.3], ['Strelsau', 21.5, 42.2], ['Drina Watch', 19.2, 43.8],
  ['Lim Valley', 19.8, 43.1], ['Ibar', 20.8, 43.8], ['Kraljevo', 20.7, 43.7], ['Cacak', 20.3, 43.9],
  ['Peja', 20.3, 42.6], ['Prizren', 20.7, 42.2], ['Kukes', 20.4, 42.0], ['Shkoder Pass', 19.5, 42.1],
  ['Berane', 19.9, 42.9], ['Kumanovo', 21.7, 42.1], ['Leskovac', 21.9, 43.0],
], 'graustark_val', 'graustark', 0, 3, 5);

export const V22_ANCHORS = [
  ..._atlAnchors,
  ..._eumAnchors,
  ..._muAnchors,
  ..._elDoradoAnchors,
  ..._shambhalaAnchors,
  ..._agarthaAnchors,
  ..._latveriaAnchors,
  ..._graustarkAnchors,
  ..._lugAnchors,
  ..._madAnchors,
];

export const V22_EXTRA_NAMES = Object.fromEntries(V22_REGIONS.map(r => [r.id, []]));

export const V22_MAJOR_FORTS = new Set([
  'Poseidonis', 'Orichalcum', 'Mount Atlas', 'Eumelos', 'Gadeiros',
  'Hiranaya Mu', 'Manoa', 'Kalapa', 'Agartha',
  'Doomstadt', 'Castle Doom', 'Wundagore', 'Brasov Gate', 'Rodna',
  'Edelweiss', 'Axphain', 'Zenda Gate', 'Traldragdubb', 'Highport',
]);

export function classifyV22Terrain(s, lon, lat, nearRiver, nearCoast, rand) {
  if (s.regionId === 'atlantis_realm' || s.regionId === 'eumelos_realm') {
    if (nearCoast) return 'Coast';
    if (s.owner === 'atlas_heg') return (lat < 33.4 || rand() < 0.45) ? 'Mountains' : 'Hills';
    if (s.owner === 'orichalcum') return rand() < 0.5 ? 'Hills' : 'Mountains';
    if (nearRiver) return 'Farmland';
    return rand() < 0.4 ? 'Farmland' : 'Plains';
  }
  if (s.regionId === 'mu_realm') {
    if (nearCoast) return 'Coast';
    if (nearRiver) return 'Farmland';
    return rand() < 0.35 ? 'Jungle' : (rand() < 0.5 ? 'Hills' : 'Plains');
  }
  if (s.regionId === 'el_dorado_val') {
    if (nearRiver) return 'Farmland';
    return rand() < 0.55 ? 'Mountains' : 'Jungle';
  }
  if (s.regionId === 'shambhala_val') {
    if (lat < 37.8 || lat > 39.2) return 'Mountains';
    return rand() < 0.65 ? 'Farmland' : 'Hills';
  }
  if (s.regionId === 'agartha_val') {
    if (lat < 43.2 || lon > 82.0) return 'Mountains';
    return rand() < 0.45 ? 'Hills' : 'Plains';
  }
  if (s.regionId === 'latveria_val') {
    return rand() < 0.55 ? 'Mountains' : 'Forest';
  }
  if (s.regionId === 'graustark_val') {
    return rand() < 0.5 ? 'Mountains' : 'Hills';
  }
  if (s.regionId === 'luggnagg_realm') {
    if (nearCoast) return 'Coast';
    return rand() < 0.5 ? 'Hills' : 'Forest';
  }
  if (s.regionId === 'madripoor_realm') {
    return nearCoast ? 'Coast' : 'Jungle';
  }
  return null;
}
