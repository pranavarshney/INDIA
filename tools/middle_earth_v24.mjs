// ---------------------------------------------------------------------------
// MANDALA 1100 v2.4 — Middle-earth Expansion (200 Provinces, 9 Realms)
// Positioned in the South Atlantic (~11°S-44.5°S, 10.5°W-36.5°W)
// clear of Brazil (-35..-57W), Africa (+12..+20E), and Atlantis (+30N).
//   - The Shire & Eriador (Hobbiton/Bree):           ~26 (high tax farmland)
//   - Rivendell & Misty Mountains (Rivendell/Moria): ~20 (mountain chokepoint)
//   - Lothlorien & Mirkwood (Caras Galadhon):        ~24 (forest defense, archer bonus)
//   - Erebor & Dale (Erebor/Dale):                   ~18 (high gold/prod citadel)
//   - Isengard & Dunland (Orthanc):                  ~16 (siege/fort)
//   - Rohan (Edoras/Helm's Deep):                    ~22 (cavalry bonus)
//   - Gondor (Minas Tirith):                         ~28 (high fort)
//   - Mordor (Barad-dur/Black Gate):                 ~22 (high manpower, volcanic attr, chokepoint)
//   - Harad & Umbar (Umbar/Harondor):                ~24 (desert cavalry + naval raiding)
// Total: 200 provinces across 9 kingdoms -> 5,105 + 200 = 5,305 provs, 195 kingdoms.
// ---------------------------------------------------------------------------

export const MIDDLE_EARTH_ISLANDS_LL = [
  {
    id: 64, key: 'middle_earth', name: 'Middle-earth',
    // Sculpted Tolkien map silhouette: Forochel/Iron Hills north, Lindon/Grey Havens west,
    // Bay of Belfalas SW, Mordor square massif east, Harad/Umbar south!
    pts: [
      // North (Forochel -> Northern Waste -> Erebor -> Iron Hills)
      [-32.8, -11.4], [-28.0, -10.6], [-23.2, -10.8], [-18.2, -11.4], [-13.4, -12.4],
      [-11.2, -14.8],
      // East (Rhun -> Mordor eastern rim -> Nurn)
      [-11.8, -18.8], [-10.8, -23.0], [-10.6, -27.5], [-11.5, -31.8], [-13.6, -35.8],
      // South (Harad -> Umbar -> Cape of Umbar)
      [-16.8, -40.2], [-21.4, -43.6], [-26.2, -44.2], [-30.0, -42.2], [-30.6, -38.4],
      // West (Bay of Belfalas indent -> Dol Amroth -> Enedwaith -> Grey Havens -> Lindon)
      [-28.8, -34.2], [-31.4, -31.6], [-34.6, -28.0], [-36.2, -23.5], [-36.4, -18.8],
      [-35.0, -14.5],
    ],
  },
];

// Iconic Middle-earth Rivers (Brandywine, Anduin, Running, Isen, Harnen)
export const MIDDLE_EARTH_RIVERS_LL = {
  Anduin: [[-22.6, -15.5], [-21.6, -21.2], [-21.0, -26.8], [-22.4, -32.2], [-26.4, -35.6]],
  Brandywine: [[-33.0, -14.2], [-31.6, -18.6], [-31.2, -23.2]],
  RiverRunning: [[-17.4, -13.6], [-15.8, -17.2], [-14.0, -21.4]],
  RiverIsen: [[-26.2, -23.6], [-28.8, -26.4], [-32.2, -28.4]],
  Harnen: [[-14.8, -32.8], [-20.4, -34.2], [-27.8, -35.4]],
};

// ---------------------------------------------------------------------------
// 9 New Middle-earth Polities (186 + 9 = 195 Total Kingdoms!)
// ---------------------------------------------------------------------------
export const MIDDLE_EARTH_KINGDOMS = [
  { id: 'gondor', name: 'Gondor', ruler: 'King Elessar', title: 'King', color: '#c4ccd4', gov: 'Imperial Bureaucracy', rel: 'Valar', cul: 'Gondorian', capitalHint: 'Minas Tirith', bonus: 'High Forts & White Tree Wall', adm: 5, dip: 5, mil: 6, desc: 'Sovereign realm of the Dunedain anchored at Minas Tirith, Osgiliath, and Dol Amroth facing the Shadow of Mordor.' },
  { id: 'rohan', name: 'Rohan', ruler: 'King Theoden', title: 'King', color: '#3e7d3b', gov: 'Feudal Mandala', rel: 'Valar', cul: 'Rohirrim', capitalHint: 'Edoras', bonus: 'Cavalry Charge & Helm Deep', adm: 4, dip: 4, mil: 6, desc: 'Horse-lords of the Riddermark riding the green plains from Edoras and fortified Helm\'s Deep.' },
  { id: 'mordor', name: 'Mordor', ruler: 'Sauron Dark Lord', title: 'Dark Lord', color: '#5c2222', gov: 'Imperial Sultanate', rel: 'Shadow', cul: 'Mordorim', capitalHint: 'Barad-dur', bonus: 'High Manpower & Black Gate', adm: 5, dip: 2, mil: 7, desc: 'Volcanic fortress land of Barad-dur, Mount Doom, and the Black Gate pouring endless legions out of Gorgoroth.' },
  { id: 'eriador_shire', name: 'The Shire & Eriador', ruler: 'Thain Paladin', title: 'Thain', color: '#6ca346', gov: 'Merchant Monarchy', rel: 'Valar', cul: 'Hobbit', capitalHint: 'Hobbiton', bonus: 'High Tax Farmland & Peace', adm: 6, dip: 5, mil: 3, desc: 'Prosperous rolling farmlands of Hobbiton, Bree, and the Grey Havens sustained by pipeweed, barley, and trade.' },
  { id: 'rivendell_misty', name: 'Rivendell & Misty', ruler: 'Elrond', title: 'Lord', color: '#5887a8', gov: 'Monastic Federation', rel: 'Valar', cul: 'Noldor', capitalHint: 'Rivendell', bonus: 'Mountain Chokepoints & Lore', adm: 6, dip: 6, mil: 5, desc: 'Hidden valley of Imladris and the towering Misty Mountain passes from Gundabad to the gates of Moria.' },
  { id: 'lothlorien_mirkwood', name: 'Lothlorien & Mirkwood', ruler: 'Galadriel', title: 'Lady', color: '#2e7d52', gov: 'Monastic Federation', rel: 'Valar', cul: 'Sindar', capitalHint: 'Caras Galadhon', bonus: 'Forest Defense & Archer Bonus', adm: 5, dip: 6, mil: 5, desc: 'Golden mallorn groves of Lorien and deep green canopies of Thranduil\'s Mirkwood, deadliest bowmen of Middle-earth.' },
  { id: 'erebor_dale', name: 'Erebor & Dale', ruler: 'Dain II Ironfoot', title: 'King Under', color: '#b8842a', gov: 'Merchant Monarchy', rel: 'Valar', cul: 'Dwarf', capitalHint: 'Erebor', bonus: 'Gold, Gems & Mountain Citadel', adm: 6, dip: 4, mil: 6, desc: 'Mighty Dwarven halls beneath the Lonely Mountain allied with trading Dale and Lake-town along the River Running.' },
  { id: 'isengard_dunland', name: 'Isengard & Dunland', ruler: 'Saruman', title: 'Lord', color: '#474a52', gov: 'Hill-Fort Kingdom', rel: 'Shadow', cul: 'Dunlending', capitalHint: 'Orthanc', bonus: 'Orthanc Siege & Iron Forts', adm: 5, dip: 4, mil: 6, desc: 'Obsidian spire of Orthanc commanding the Gap of Rohan, siege engines, and fierce Dunlending hillmen.' },
  { id: 'harad_umbar', name: 'Harad & Umbar', ruler: 'Corsair Lord', title: 'Emir', color: '#b86b28', gov: 'Desert Emirate', rel: 'Shadow', cul: 'Haradrim', capitalHint: 'Umbar', bonus: 'Desert Cavalry & Naval Raiding', adm: 4, dip: 5, mil: 5, desc: 'Sun-scorched southern steppes and corsair fleets of Umbar raiding the Bay of Belfalas and South Atlantic.' },
];

// ---------------------------------------------------------------------------
// 1 New Continent Region (Exact 200 Provinces -> 5,105 + 200 = 5,305 Total!)
// ---------------------------------------------------------------------------
export const MIDDLE_EARTH_REGIONS = [
  { id: 'middle_earth_reg', name: 'Middle-earth (South Atlantic)', count: 200, box: [-36.4, -44.2, -10.6, -10.6], owner: 'gondor', rel: 'Valar', cul: 'Gondorian', trade: 'middle_earth', goods: ['Wheat', 'Iron', 'Gold', 'Horses', 'Timber'], landId: 64 },
];

function _pip(lon, lat, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi + 1e-12) + xi)) inside = !inside;
  }
  return inside;
}

function _gridInPoly(poly, count, stepLon, stepLat, skipCenters = []) {
  const lons = poly.map(p => p[0]), lats = poly.map(p => p[1]);
  const lo0 = Math.min(...lons) + 0.15, lo1 = Math.max(...lons) - 0.15;
  const la0 = Math.min(...lats) + 0.15, la1 = Math.max(...lats) - 0.15;
  const pts = []; let row = 0;
  for (let la = la0; la <= la1; la += stepLat) {
    const off = (row % 2) * (stepLon * 0.5);
    for (let lo = lo0 + off; lo <= lo1; lo += stepLon) {
      if (!_pip(lo, la, poly)) continue;
      if (skipCenters.some(([sx, sy, r]) => Math.hypot(lo - sx, la - sy) < r)) continue;
      pts.push([Number(lo.toFixed(2)), Number(la.toFixed(2))]);
    }
    row++;
  }
  if (pts.length < count) return _gridInPoly(poly, count, stepLon * 0.94, stepLat * 0.94, skipCenters);
  if (pts.length === count) return pts;
  const out = []; const stride = pts.length / count;
  for (let i = 0; i < count; i++) out.push(pts[Math.floor(i * stride)]);
  return out;
}

const _mePoly = MIDDLE_EARTH_ISLANDS_LL[0].pts;
// 26 Iconic Tolkien key seats (capitals, ports, chokepoints)
const _meKeySeats = [
  ['Hobbiton', -31.2, -17.6, 'eriador_shire', true, true, false, 6],
  ['Bree', -28.8, -16.8, 'eriador_shire', false, false, false, 5],
  ['Grey Havens', -34.8, -17.8, 'eriador_shire', false, true, true, 5],
  ['Fornost', -29.6, -13.2, 'eriador_shire', false, false, true, 4],
  ['Rivendell', -24.4, -15.8, 'rivendell_misty', true, true, false, 6],
  ['Moria', -23.6, -19.8, 'rivendell_misty', false, true, false, 5],
  ['Gundabad', -23.8, -12.6, 'rivendell_misty', false, false, false, 3],
  ['Caras Galadhon', -20.8, -20.8, 'lothlorien_mirkwood', true, true, false, 6],
  ['Woodland Hall', -18.8, -16.2, 'lothlorien_mirkwood', false, false, false, 4],
  ['Dol Guldur', -18.6, -21.2, 'lothlorien_mirkwood', false, false, false, 4],
  ['Erebor', -16.2, -13.8, 'erebor_dale', true, true, false, 7],
  ['Dale', -15.4, -15.2, 'erebor_dale', false, false, false, 6],
  ['Iron Hills', -12.4, -15.2, 'erebor_dale', false, false, true, 5],
  ['Orthanc', -26.2, -23.8, 'isengard_dunland', true, true, false, 6],
  ['Dunland', -29.2, -24.8, 'isengard_dunland', false, false, false, 3],
  ['Edoras', -24.6, -27.2, 'rohan', true, false, false, 6],
  ['Helms Deep', -26.8, -26.2, 'rohan', false, false, false, 5],
  ['Minas Tirith', -21.4, -29.8, 'gondor', true, true, false, 8],
  ['Osgiliath', -19.8, -29.8, 'gondor', false, false, false, 5],
  ['Pelargir', -21.8, -32.4, 'gondor', false, false, true, 5],
  ['Dol Amroth', -27.8, -33.2, 'gondor', false, false, true, 6],
  ['Barad-dur', -14.8, -27.2, 'mordor', true, true, false, 7],
  ['Black Gate', -17.8, -25.4, 'mordor', false, false, false, 5],
  ['Minas Morgul', -18.0, -29.2, 'mordor', false, false, false, 4],
  ['Umbar', -26.2, -39.2, 'harad_umbar', true, true, true, 6],
  ['Harondor', -19.4, -36.8, 'harad_umbar', false, false, true, 4],
];

// Generate remaining 174 evenly spaced provinces (26 + 174 = 200!)
const _meFill = _gridInPoly(_mePoly, 174, 1.85, 1.62, _meKeySeats.map(c => [c[1], c[2], 0.92]));

// Clean geographic Voronoi-sector assignment matching Tolkien's true regions!
const _buckets = {
  eriador_shire: [], rivendell_misty: [], lothlorien_mirkwood: [], erebor_dale: [],
  isengard_dunland: [], rohan: [], gondor: [], mordor: [], harad_umbar: [],
};
for (let i = 0; i < _meFill.length; i++) {
  const [lo, la] = _meFill[i];
  const pt = { i, lo, la };
  if (la <= -35.0) _buckets.harad_umbar.push(pt);
  else if (la >= -21.6) {
    // Northern half: Shire/Eriador (W), Rivendell/Misty (spine), Lothlorien/Mirkwood (mid-E), Erebor/Dale (far NE)
    if (lo <= -26.5) _buckets.eriador_shire.push(pt);
    else if (lo <= -22.2) _buckets.rivendell_misty.push(pt);
    else if (lo >= -18.5 && la >= -19.2) _buckets.erebor_dale.push(pt);
    else _buckets.lothlorien_mirkwood.push(pt);
  } else if (la >= -26.5) {
    // Middle belt: Isengard/Dunland (W), Rohan (center), Mordor (E)
    if (lo <= -25.4) _buckets.isengard_dunland.push(pt);
    else if (lo >= -18.6) _buckets.mordor.push(pt);
    else _buckets.rohan.push(pt);
  } else {
    // Southern Gondor & Mordor belt (-26.5..-36.2)
    if (lo >= -18.4 && la >= -33.2) _buckets.mordor.push(pt);
    else if (la >= -28.4 && lo >= -26.6 && lo < -18.4) _buckets.rohan.push(pt);
    else _buckets.gondor.push(pt);
  }
}

const _NAMES = {
  eriador_shire: [
    'Michel Delving', 'Bucklebury', 'Tuckborough', 'Bywater', 'Stock', 'Overhill', 'Woodhall',
    'Longbottom', 'Scary', 'Whitfurrows', 'Staddle', 'Combe', 'Archet', 'Weathertop', 'Annuminas',
    'Forlond', 'Harlond', 'Tower Hills', 'Sarn Ford', 'Tharbad', 'Cardolan', 'Arthedain',
    'Rhudaur', 'Barrow Downs', 'Old Forest', 'Brandymoor', 'Greenholm', 'Frogmorton', 'Oatbarton',
    'Needlehole', 'Waymeet', 'Little Delving', 'Shirebound', 'Midgewater', 'Lonely Lands',
  ],
  rivendell_misty: [
    'Caradhras', 'High Pass', 'Goblin Town', 'Trollshaws', 'Ettendales', 'Mount Gram',
    'Redhorn Pass', 'Azanulbizar', 'Silverlode', 'Bruinen', 'Ford of Bruinen', 'Last Bridge',
    'Misty Spine', 'Celebdil', 'Fanuidhol', 'Eregion', 'Hollin Gate', 'Methedras', 'Coldfells',
    'Hoarwell', 'Loudwater', 'Angmar', 'Carn Dum', 'Eagle Eyrie', 'Gladden',
  ],
  lothlorien_mirkwood: [
    'Cerin Amroth', 'Thranduil', 'East Bight', 'Rhosgobel', 'Emyn Duir', 'Celduin West',
    'Forest Gate', 'Old Forest Rd', 'Anduin Vale', 'Nimrodel', 'Parth Celebrant', 'Carrock',
    'Beorn Hall', 'Spiders Glade', 'Elvenking', 'Enchanted River', 'Narrows', 'Brown Lands',
    'Dorwinion W', 'Mirkwood Edge', 'Mallorn Reach', 'Lorien Ford', 'Naith', 'Dagorlad N',
    'Wold North', 'Greenwood', 'Taur e-Ndaed', 'Field Celebrant', 'Golden Wood', 'East Lorien',
  ],
  erebor_dale: [
    'Esgaroth', 'Lake-town', 'Lonely Peak', 'Ravenhill', 'Long Lake', 'Celduin', 'Withered Heath',
    'Grey Mtns', 'Rhun East', 'Dorwinion', 'Redwater', 'Carnen', 'Iron Hall', 'Forodwaith E',
    'Smaug Reach', 'North Dale', 'Erebor Gate', 'Mithril Vein', 'Dwarfhold', 'Eastmarch ME',
  ],
  isengard_dunland: [
    'Nan Curunir', 'Fords of Isen', 'Adorn', 'Enedwaith', 'Swanfleet', 'Dunfearn', 'Freca Hold',
    'West Dun', 'White Ridge', 'Isen Gate', 'Wizard Vale', 'Saruman Wall', 'Gap of Rohan',
    'Druwaith', 'Westmarch ME', 'Starkhorn W', 'Harrowdale W', 'Cloven Vale',
  ],
  rohan: [
    'Aldburg', 'Westfold', 'Eastfold', 'Grimslade', 'Dunharrow', 'Snowbourn', 'Entwash',
    'Fangorn', 'Eastemnet', 'Westemnet', 'Wold', 'Calenardhon', 'Deeping Coomb', 'Folde',
    'Harrowdale', 'Fenmarch', 'King Stead', 'Wellinghall', 'Derndingle', 'Stoningland',
  ],
  gondor: [
    'Cair Andros', 'Anorien', 'Lebennin', 'Ithilien', 'Linhir', 'Tarnost', 'Calembel', 'Ethring',
    'Lossarnach', 'Belfalas', 'Tolfalas', 'Anfalas', 'Pinnath Gelin', 'Andrast', 'Emyn Arnen',
    'Henneth Annun', 'Crossroads ME', 'Pelennor', 'Rammas Echor', 'Druadan', 'Calenhad',
    'Amon Din', 'Eilenach', 'Nardol', 'Erelas', 'Min Rimmon', 'Halifirien', 'Morthond',
    'Ringlo', 'Gilrain', 'Serni', 'Ethir Anduin', 'Mornost', 'Erech', 'Lamedon', 'Anfalas W', 'Dol Baran', 'Amon Hen',
  ],
  mordor: [
    'Mount Doom', 'Cirith Ungol', 'Nurn', 'Gorgoroth', 'Udun', 'Lithlad', 'Nurnen', 'Dagorlad',
    'Dead Marshes', 'Emyn Muil', 'Ephel Duath', 'Ered Lithui', 'Durthang', 'Isenmouthe',
    'Morgai', 'Orodruin', 'Plateau Ash', 'Morannon E', 'Khand Gate', 'Ash Plains', 'Towers Teeth',
    'Sauron Reach', 'Sheol', 'Dark Vault',
  ],
  harad_umbar: [
    'Corsair Haven', 'Far Harad', 'Near Harad', 'Khand', 'Variag', 'Poros', 'Haradwaith',
    'Harnen Port', 'Umbar Bay', 'South Haven', 'Sun Dunes', 'Mumakil Step', 'Amber Desert',
    'Crossings Poros', 'Red Mirage', 'Ochre Coast', 'South Cape', 'Scorpion Bay', 'Palm Oasis',
    'Dune Watch', 'Saffron Dune', 'Black Sail', 'Spice Quay', 'Golden Sand', 'Harad Rim',
    'Salt Flat', 'Oasis Wells', 'Southern Sea', 'Ivory Coast ME', 'Khand Steppe', 'Cape Umbar',
    'Bay Corsair', 'Desert Gate', 'Harad Road', 'Ebony Port', 'Sun Coast', 'Zahar Bay',
    'Mirage Wells', 'Dune Cape', 'Bronze Port', 'Khand Dune',
  ],
};

const _meAnchors = [];
for (const [name, lo, la, owner, isCap, isSac, isPort, dev] of _meKeySeats) {
  _meAnchors.push([name, lo, la, 'middle_earth_reg', owner, isCap, isSac, isPort, dev, 64]);
}
for (const [owner, list] of Object.entries(_buckets)) {
  list.forEach((pt, idx) => {
    const nm = _NAMES[owner][idx] || `${owner}_${idx + 1}`;
    const isEdge = pt.lo < -34.2 || pt.lo > -12.6 || pt.la > -12.6 || pt.la < -41.5;
    _meAnchors.push([nm, pt.lo, pt.la, 'middle_earth_reg', owner, false, false, isEdge, 2, 64]);
  });
}

export const MIDDLE_EARTH_ANCHORS = _meAnchors;

export const MIDDLE_EARTH_EXTRA_NAMES = { middle_earth_reg: [] };

export const MIDDLE_EARTH_MAJOR_FORTS = new Set([
  'Minas Tirith', 'Osgiliath', 'Dol Amroth', 'Cair Andros', 'Pelargir',
  'Helms Deep', 'Edoras', 'Barad-dur', 'Black Gate', 'Minas Morgul', 'Cirith Ungol',
  'Rivendell', 'Moria', 'Gundabad', 'Erebor', 'Dale', 'Orthanc', 'Umbar', 'Dol Guldur',
  'Caras Galadhon', 'Fornost', 'Annuminas', 'Weathertop', 'Durthang',
]);

export function classifyMiddleEarthTerrain(s, lon, lat, nearRiver, nearCoast, rand) {
  if (s.regionId !== 'middle_earth_reg') return null;
  if (s.owner === 'eriador_shire') return nearCoast ? 'Coast' : (rand() < 0.72 ? 'Farmland' : 'Hills');
  if (s.owner === 'rivendell_misty') return 'Mountains';
  if (s.owner === 'lothlorien_mirkwood') return rand() < 0.8 ? 'Forest' : 'Hills';
  if (s.owner === 'erebor_dale') return (s.name === 'Dale' || s.name === 'Esgaroth' || nearRiver) ? 'Hills' : 'Mountains';
  if (s.owner === 'isengard_dunland') return rand() < 0.6 ? 'Hills' : 'Mountains';
  if (s.owner === 'rohan') return nearRiver ? 'Farmland' : 'Plains';
  if (s.owner === 'gondor') return nearCoast ? 'Coast' : (rand() < 0.45 ? 'Mountains' : (nearRiver ? 'Farmland' : 'Hills'));
  if (s.owner === 'mordor') return (s.name === 'Nurn' || s.name === 'Nurnen') ? 'Plains' : (rand() < 0.55 ? 'Mountains' : 'Desert');
  if (s.owner === 'harad_umbar') return nearCoast ? 'Coast' : (rand() < 0.75 ? 'Desert' : 'Hills');
  return 'Plains';
}
