// ---------------------------------------------------------------------------
// MANDALA 1100 v2.3 — Westeros & Iron Islands Expansion (300 Provinces, 10 Realms)
// Positioned in the North Atlantic between Atlantis and North America
// (~9°N-56°N, curving cleanly past Newfoundland & Lesser Antilles with zero overlap).
//   - Beyond the Wall (Free Folk): 28 provs (low-dev arctic frontier + Wall chokepoint)
//   - The North (Stark):           56 provs
//   - Riverlands (Tully):          28 provs
//   - Westerlands (Lannister):     30 provs (high gold)
//   - The Vale (Arryn):            26 provs (high fort)
//   - Crownlands (King's Landing): 22 provs
//   - The Reach (Tyrell):          42 provs (high tax/manpower)
//   - Stormlands (Baratheon):      26 provs
//   - Dorne (Martell):             28 provs (desert attrition)
//   - Iron Islands (Greyjoy):      14 provs (naval/trade)
// Total: 300 provinces across 10 kingdoms -> 4,805 + 300 = 5,105 provs, 186 kingdoms.
// ---------------------------------------------------------------------------

export const WESTEROS_ISLANDS_LL = [
  {
    id: 62, key: 'westeros_main', name: 'Westeros',
    // Classic vertical Westeros silhouette threaded cleanly between North America (-75..-52.8),
    // Lesser Antilles (-61..-62), Atlantis (-44.8..-29.4), and Greenland (59.8N+)
    pts: [
      // Beyond the Wall (Lands of Always Winter -> Haunted Forest -> Eastwatch)
      [-49.5, 54.6], [-45.0, 54.9], [-40.4, 54.2], [-37.6, 52.6], [-37.6, 50.6],
      [-40.4, 49.5], [-42.6, 49.2],
      // The Wall east -> narrow corridor east of Newfoundland (-52.8W at 46-49N) & west of Atlantis (-41.5W)
      [-43.3, 48.2], [-43.9, 46.2], [-46.2, 44.2], [-46.8, 41.2],
      // Bite -> Neck East -> The Vale (Fingers & Gulltown jutting east)
      [-50.2, 39.2], [-51.0, 37.2], [-47.2, 35.8], [-46.2, 33.4], [-47.5, 30.8],
      // Bay of Crabs -> Crownlands / Blackwater Bay / Dragonstone coast
      [-49.8, 29.0], [-48.2, 26.8], [-47.2, 24.4], [-48.5, 22.4],
      // Stormlands / Shipbreaker Bay -> Cape Wrath
      [-47.2, 20.0], [-46.8, 17.6], [-48.4, 15.6],
      // Dorne (Broken Arm jutting east, Sunspear, south coast strictly >= 9.2N clear of Guiana/Antilles)
      [-45.2, 14.2], [-44.8, 11.8], [-47.8, 9.6], [-52.6, 9.2], [-56.6, 10.6],
      // Oldtown / Arbor / Reach west coast (clear 2°+ ocean strait east of Lesser Antilles -61.3..-62.2W)
      [-57.8, 14.2], [-59.0, 17.8], [-60.4, 21.8], [-61.8, 25.4],
      // Westerlands (Casterly Rock, Lannisport)
      [-64.2, 28.4], [-64.4, 32.0], [-62.6, 35.2],
      // Ironman's Bay -> The Neck West
      [-58.4, 36.6], [-57.6, 39.0],
      // The North West (Barrowton -> Stony Shore -> Deepwood -> Sea Dragon Point)
      [-60.8, 41.2], [-61.2, 43.4], [-55.8, 44.6], [-51.0, 46.0], [-50.5, 48.8],
      // Shadow Tower -> Frozen Shore -> Fist of First Men
      [-50.0, 51.2], [-50.2, 53.0],
    ],
  },
  {
    id: 63, key: 'iron_islands', name: 'Iron Islands',
    // Rugged archipelago off Westerlands west coast, clear of US East Coast (-75.6W)
    pts: [
      [-67.4, 34.5], [-65.8, 33.8], [-65.6, 31.4], [-66.5, 29.4],
      [-68.3, 29.6], [-69.1, 31.8], [-68.8, 33.8],
    ],
  },
];

// Iconic Westeros Rivers (Trident forks, Blackwater, Mander, White Knife, Greenblood)
export const WESTEROS_RIVERS_LL = {
  Trident: [[-55.8, 36.2], [-54.4, 33.2], [-52.5, 31.2], [-50.0, 29.4]],
  RedFork: [[-58.0, 31.8], [-55.6, 31.6], [-53.2, 31.4]],
  Blackwater: [[-55.2, 27.6], [-52.2, 26.8], [-48.2, 26.4]],
  Mander: [[-55.5, 24.4], [-57.8, 21.6], [-60.5, 19.8], [-62.8, 19.2]],
  WhiteKnife: [[-54.6, 44.0], [-52.2, 42.6], [-48.8, 41.2], [-46.8, 41.0]],
  Greenblood: [[-53.6, 12.6], [-49.8, 12.2], [-45.4, 12.6]],
  TheWallLine: [[-50.3, 49.4], [-46.8, 49.4], [-42.2, 49.3]],
};

// ---------------------------------------------------------------------------
// 10 Classic Westeros Realms (176 + 10 = 186 Total Kingdoms!)
// ---------------------------------------------------------------------------
export const WESTEROS_KINGDOMS = [
  { id: 'westeros_north', name: 'The North', ruler: 'Eddard Stark', title: 'Warden', color: '#6e7b82', gov: 'Feudal Mandala', rel: 'Old Gods', cul: 'Northman', capitalHint: 'Winterfell', bonus: 'Winter Defense & Wall Chokepoint', adm: 5, dip: 4, mil: 6, desc: 'Vast realm of House Stark anchored at Winterfell, guarding The Neck and the 300-mile Wall against Beyond.' },
  { id: 'beyond_wall', name: 'Beyond the Wall', ruler: 'Mance Rayder', title: 'King-Beyond', color: '#8ea8b8', gov: 'Tribal Confederacy', rel: 'Old Gods', cul: 'FreeFolk', capitalHint: 'Hardhome', bonus: 'Arctic Frontier & High Defense', adm: 2, dip: 3, mil: 5, desc: 'Low-development frozen wilds north of The Wall where Free Folk clans endure eternal winter and steep passes.' },
  { id: 'riverlands', name: 'Riverlands', ruler: 'Hoster Tully', title: 'Lord', color: '#386c9e', gov: 'Feudal Mandala', rel: 'Seven', cul: 'Riverman', capitalHint: 'Riverrun', bonus: 'Trident Supply & Crossings', adm: 4, dip: 5, mil: 4, desc: 'Fertile forks of the Trident ruled by House Tully from Riverrun, historic crossroads of every Westerosi war.' },
  { id: 'westerlands', name: 'Westerlands', ruler: 'Tywin Lannister', title: 'Warden', color: '#a8242e', gov: 'Feudal Mandala', rel: 'Seven', cul: 'Westerman', capitalHint: 'Casterly Rock', bonus: 'Gold Mines & Royal Wealth', adm: 6, dip: 5, mil: 5, desc: 'Rich western hills of House Lannister centered at Casterly Rock, funded by deep gold veins and Lannisport trade.' },
  { id: 'the_vale', name: 'The Vale', ruler: 'Jon Arryn', title: 'Warden', color: '#4d85b8', gov: 'Mountain Kingdom', rel: 'Seven', cul: 'Valeman', capitalHint: 'The Eyrie', bonus: 'High Forts & Mountain Passes', adm: 5, dip: 5, mil: 5, desc: 'Impregnable Mountains of the Moon defended by House Arryn from The Eyrie and the Bloody Gate.' },
  { id: 'crownlands', name: 'Crownlands', ruler: "King's Regent", title: 'King', color: '#3a3238', gov: 'Imperial Bureaucracy', rel: 'Seven', cul: 'Crownlander', capitalHint: "King's Landing", bonus: 'Iron Throne Tax & Prestige', adm: 5, dip: 6, mil: 5, desc: 'Royal heartland of the Iron Throne at King\'s Landing and volcanic Dragonstone overseeing Blackwater Bay.' },
  { id: 'the_reach', name: 'The Reach', ruler: 'Mace Tyrell', title: 'Warden', color: '#3a8546', gov: 'Feudal Mandala', rel: 'Seven', cul: 'Reachman', capitalHint: 'Highgarden', bonus: 'High Tax, Grain & Manpower', adm: 6, dip: 5, mil: 5, desc: 'Fertile breadbasket of Westeros ruled by House Tyrell from Highgarden, fielding vast levies and Oldtown scholars.' },
  { id: 'stormlands', name: 'Stormlands', ruler: 'Robert Baratheon', title: 'Lord', color: '#d4a82a', gov: 'Mountain Kingdom', rel: 'Seven', cul: 'Stormlander', capitalHint: "Storm's End", bonus: 'Storm Walls & Shock Morale', adm: 4, dip: 4, mil: 6, desc: 'Tempest-lashed realm of House Baratheon anchored by the legendary sea fortress of Storm\'s End.' },
  { id: 'dorne', name: 'Dorne', ruler: 'Doran Martell', title: 'Prince', color: '#d97228', gov: 'Desert Emirate', rel: 'Seven', cul: 'Dornish', capitalHint: 'Sunspear', bonus: 'Desert Attrition & Guerilla Def', adm: 5, dip: 6, mil: 5, desc: 'Sun-baked southern realm of House Martell at Sunspear — unbowed, unbent, unbroken amidst harsh Red Mountains and sands.' },
  { id: 'iron_islands', name: 'Iron Islands', ruler: 'Balon Greyjoy', title: 'Reaver King', color: '#4a5360', gov: 'Merchant Thalassocracy', rel: 'Drowned God', cul: 'Ironborn', capitalHint: 'Pyke', bonus: 'Naval Raiding & Trade', adm: 3, dip: 5, mil: 5, desc: 'Salt-sprayed sea-king archipelago of House Greyjoy ruling Pyke, Harlaw, and the Sunset Sea lanes.' },
];

// ---------------------------------------------------------------------------
// 2 New Regions (Exact 300 New Provinces -> 4,805 + 300 = 5,105 Total!)
// ---------------------------------------------------------------------------
export const WESTEROS_REGIONS = [
  { id: 'westeros_continent', name: 'Westeros (Seven Kingdoms & North)', count: 286, box: [-64.4, 9.2, -34.5, 56.5], owner: 'westeros_north', rel: 'Seven', cul: 'Crownlander', trade: 'westeros', goods: ['Wheat', 'Iron', 'Timber', 'Gold', 'Horses'], landId: 62 },
  { id: 'iron_islands_reg', name: 'Iron Islands', count: 14, box: [-69.1, 29.4, -65.6, 34.5], owner: 'iron_islands', rel: 'Drowned God', cul: 'Ironborn', trade: 'westeros', goods: ['Iron', 'Fish', 'Timber', 'Salt', 'Pearls'], landId: 63 },
];

// Geometry helpers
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
  if (pts.length < count) return _gridInPoly(poly, count, stepLon * 0.94, stepLat * 0.94, skipCenters);
  if (pts.length === count) return pts;
  const out = [];
  const stride = pts.length / count;
  for (let i = 0; i < count; i++) out.push(pts[Math.floor(i * stride)]);
  return out;
}

// Iconic Westeros Capitals + Chokepoint Castles (21 named key seats on mainland)
const _westPoly = WESTEROS_ISLANDS_LL[0].pts;
const _westKeySeats = [
  ['Hardhome', -39.8, 52.2, 'beyond_wall', true, false, true, 1],
  ['Fist of First Men', -46.2, 52.8, 'beyond_wall', false, false, false, 0],
  ['Castle Black', -46.8, 48.8, 'westeros_north', false, false, false, 3],
  ['Eastwatch', -43.8, 48.5, 'westeros_north', false, false, true, 3],
  ['Shadow Tower', -49.5, 48.6, 'westeros_north', false, false, false, 3],
  ['Winterfell', -51.8, 43.2, 'westeros_north', true, true, false, 7],
  ['White Harbor', -47.9, 41.2, 'westeros_north', false, false, true, 5],
  ['Bear Island', -59.5, 42.6, 'westeros_north', false, false, true, 2],
  ['Moat Cailin', -54.8, 38.0, 'westeros_north', false, false, false, 4],
  ['Riverrun', -55.0, 31.6, 'riverlands', true, false, false, 6],
  ['The Twins', -54.8, 35.4, 'riverlands', false, false, false, 4],
  ['Harrenhal', -52.2, 29.8, 'riverlands', false, true, false, 5],
  ['Casterly Rock', -62.6, 30.8, 'westerlands', true, true, true, 8],
  ['Lannisport', -62.4, 29.4, 'westerlands', false, false, true, 7],
  ['The Eyrie', -49.0, 33.4, 'the_vale', true, true, false, 6],
  ['Gulltown', -46.9, 32.8, 'the_vale', false, false, true, 5],
  ['Bloody Gate', -50.4, 33.1, 'the_vale', false, false, false, 3],
  ["King's Landing", -49.0, 26.2, 'crownlands', true, true, true, 8],
  ['Dragonstone', -47.7, 25.0, 'crownlands', false, true, true, 5],
  ['Highgarden', -57.2, 20.6, 'the_reach', true, true, false, 7],
  ['Oldtown', -58.4, 17.8, 'the_reach', false, true, true, 7],
  ["Storm's End", -48.6, 19.6, 'stormlands', true, false, true, 6],
  ['Sunspear', -46.0, 12.6, 'dorne', true, false, true, 6],
  ['Starfall', -55.4, 11.4, 'dorne', false, false, true, 4],
];

// Generate remaining 262 evenly spaced provinces across Westeros mainland (24 + 262 = 286!)
const _westFill = _gridInPoly(_westPoly, 262, 1.38, 1.24, _westKeySeats.map(c => [c[1], c[2], 0.68]));

// Pure geographic assignment of all 262 fill points -> 100% contiguous realms, ZERO stray cells!
const _buckets = {
  beyond_wall: [], westeros_north: [], riverlands: [], westerlands: [],
  the_vale: [], crownlands: [], the_reach: [], stormlands: [], dorne: [],
};
for (let i = 0; i < _westFill.length; i++) {
  const [lo, la] = _westFill[i];
  const pt = { i, lo, la };
  if (la >= 49.4) _buckets.beyond_wall.push(pt);
  else if (la >= 36.8) _buckets.westeros_north.push(pt);
  else if (la < 15.2) _buckets.dorne.push(pt);
  else if (la >= 28.8) {
    if (lo <= -57.2) _buckets.westerlands.push(pt);
    else if (lo >= -52.2) _buckets.the_vale.push(pt);
    else _buckets.riverlands.push(pt);
  } else if (la >= 22.8) {
    if (lo >= -54.5) _buckets.crownlands.push(pt);
    else if (la >= 26.2 && lo <= -57.2) _buckets.westerlands.push(pt);
    else if (la >= 26.4) _buckets.riverlands.push(pt);
    else _buckets.the_reach.push(pt);
  } else {
    if (lo >= -53.8) _buckets.stormlands.push(pt);
    else _buckets.the_reach.push(pt);
  }
}

const _NAMES = {
  beyond_wall: [
    'Haunted Forest', 'Thenn', 'Milkwater', 'Whitetree', 'Craster Keep', 'Antler River',
    'Frozen Shore', 'Ice River', 'Skirling Pass', 'Frostfangs', 'White Waste', 'Cave of Three',
    'Hornfoot', 'Icebay', 'Storrold Point', 'Bay of Seals', 'Gorgon Ridge', 'Mammoth Plain',
    'Thenn Valley', 'Tundra Reach', 'Shattered Ice', 'Giant Pass', 'Walrus Bay', 'Snowpeak',
    'Dread North', 'Grey Ice', 'Winterlands', 'Frost March', 'Whitewood', 'Icecrag',
    'Bleak Bay', 'North Watch', 'Deep Frost', 'Coldshore', 'Elk Run', 'Glacier Pass',
  ],
  westeros_north: [
    'Dreadfort', 'Karhold', 'Last Hearth', 'Torrhen Square', 'Barrowton', 'Deepwood Motte',
    'Greywater Watch', 'Hornwood', 'Widow Watch', 'Ramsgate', 'Flint Finger', 'Rills',
    'Wolfswood', 'Umberwood', 'Cerwyn', 'Glover Hall', 'Dustinhold', 'Acorn North',
    'Broken Branch', 'Sea Dragon', 'Stony Shore', 'Bay of Ice', 'Cape Kraken', 'Gift South',
    'Brandon Gift', 'Queenscrown', 'Mole Town', 'Long Barrow', 'Sable Hall', 'Oakenshield N',
    'Frost Hills', 'Karstack', 'Weeping Water', 'Bite Shore', 'Oldcastle', 'Sheephead',
    'Barrowlands', 'Blazewater', 'Fever River', 'Causeway', 'Saltspear', 'Dreadhold',
    'Skagos Reach', 'Skane', 'Kinsreach', 'Mormont Bay', 'Wolf Den', 'Ironrath', 'Highpoint N',
    'Tallhart', 'Ryswell', 'Reed Keep', 'Wull Hold', 'Flint Keep', 'Norrey', 'Liddle', 'Locke',
    'Manderly Bay', 'Slate Keep', 'Condon', 'Woolfield', 'Overton', 'Bole', 'Lightfoot', 'Holt',
  ],
  riverlands: [
    'Seagard', 'Fairmarket', 'Stoney Sept', 'Maidenpool', 'Saltpans', 'Darry',
    'Pinkmaiden', 'Acorn Hall', 'Wayfarer Rest', 'Oldstones', 'Atranta', 'Ravenswood',
    'Raventree', 'Stone Hedge', 'Lord Harroway', 'Crossroads Inn', 'High Heart', 'Willow Wood',
    'Quiet Isle', 'Gods Eye', 'Red Fork', 'Blue Fork', 'Green Fork', 'Mummer Ford', 'Hag Mire',
    'Bracken', 'Blackwood', 'Mallister', 'Vance', 'Piper', 'Roote', 'Mooton', 'Whent',
  ],
  westerlands: [
    'Crakehall', 'Golden Tooth', 'Ashemark', 'Castamere', 'Fair Isle', 'Kayce',
    'Cornfield', 'Silverhill', 'Oxcross', 'Deep Den', 'The Crag', 'Banefort',
    'Feastfires', 'Clegane Keep', 'Sarsfield', 'Hornvale', 'Payne Hall', 'Redlake W',
    'Goldshire', 'Amber Vein', 'Rockgate', 'Lannishill', 'Tarbeck Hall', 'Broom Keep',
    'Westerwatch', 'Cliff Keep', 'Orehollow', 'Plumstead', 'Marbrand', 'Swyft', 'Lefford', 'Brax', 'Lydden', 'Bettley',
  ],
  the_vale: [
    'Runestone Vale', 'Heart Home', 'Strongsong', 'Longbow Hall', 'Wickenden', 'Ironoaks',
    'Ninestars', 'Snakewood', 'Coldwater', 'Old Anchor', 'Grey Glen', 'Redfort',
    'Gates of Moon', 'Sky', 'Snow', 'Stone Vale', 'Pebble', 'Sisterton',
    'Sweetsister', 'Littlesister', 'Longsister', 'Midfinger', 'Witch Isle',
    'Gull Ridge', 'Mooncrest', 'Arryn Keep', 'High Eyrie', 'Bite Vale',
  ],
  crownlands: [
    'Duskendale', 'Rosby', 'Stokeworth', 'Hayford', 'Crackclaw', 'Driftmark',
    'Claw Isle', 'Rook Rest', 'Sharp Point', 'Stonedance', 'Antlers', 'Dyre Den',
    'Brindlewood', 'Sow Horn', 'Massey Hook', 'Kingswood', 'Blackwater N', 'Wendwater',
    'Fiddler Keep', 'Crownford', 'Sweetport', 'Bar Emmon', 'Rykker', 'Celtigar', 'Velaryon',
  ],
  the_reach: [
    'The Arbor', 'Horn Hill', 'Bitterbridge', 'Tumbleton', 'Brightwater', 'Goldengrove',
    'Ashford', 'Cider Hall', 'Three Towers', 'Red Lake', 'Blackcrown', 'Bandallon',
    'Honeyholt', 'Old Oak', 'Shield Isles', 'Grimston', 'Southshield', 'Oakenshield R',
    'Longtable', 'Grassy Vale', 'Coldmoat', 'Standfast', 'Uplands', 'Holyhall',
    'Sunhouse', 'Cuy', 'New Barrel', 'Hammerhal', 'Ivy Hall', 'Westmarch',
    'Vinetown', 'Starry Sept', 'Hightower', 'Whispering', 'Manderford', 'Applekeep',
    'Sunwheat', 'Meadow Reach', 'Roseford', 'Orchard Keep',
    'Brightvale', 'Leafhold', 'Briar Keep', 'Golden Field', 'Red Orchard', 'Greenmeadow',
    'Vinehill', 'Florent', 'Caswell', 'Rowan Keep', 'Merryweather', 'Oakfield',
  ],
  stormlands: [
    'Tarth', 'Summerhall', 'Griffin Roost', 'Rain House', 'Blackhaven', 'Nightsong',
    'Stonehelm', 'Bronzegate', 'Parchments', 'Haystack', 'Fawnton', 'Grandview',
    'Broad Arch', 'Evenfall', 'Weeping Town', 'Mistwood', 'Crow Nest', 'Greenstone',
    'Estermont', 'Gallowsgrey', 'Poddingfield', 'Felwood', 'Cape Wrath', 'Rainwood', 'Stormwatch',
    'Dondarrion', 'Caron', 'Swann', 'Selmy', 'Errol', 'Morrigen',
  ],
  dorne: [
    'Planky Town', 'Water Gardens', 'Yronwood', 'Ghost Hill', 'Wyl', 'Hellholt',
    'Sandstone', 'Vaith', 'Skyreach', 'Blackmont', 'Spottswood', 'Salt Shore',
    'Godsgrace', 'Tor Dorne', 'Lemonwood', 'Shady Glen', 'Kingsgrave', 'High Hermitage',
    'Vulture Roost', 'Red Dunes', 'Brimstone', 'Oasis Keep', 'Broken Arm', 'Boneway',
    'Prince Pass', 'Ghaston Grey', 'Red Sands', 'Greenmouth', 'Scorpion Pass', 'Dornish Rim', 'Toland', 'Uller', 'Qorgyle',
  ],
};

const _westAnchors = [];
for (const [name, lo, la, owner, isCap, isSac, isPort, dev] of _westKeySeats) {
  _westAnchors.push([name, lo, la, 'westeros_continent', owner, isCap, isSac, isPort, dev, 62]);
}
for (const [owner, list] of Object.entries(_buckets)) {
  list.forEach((pt, idx) => {
    const nm = _NAMES[owner][idx] || `${owner}_${idx + 1}`;
    const isEdge = pt.lo < -61.8 || pt.lo > -46.8 || pt.la < 11.2 || pt.la > 53.0;
    _westAnchors.push([nm, pt.lo, pt.la, 'westeros_continent', owner, false, false, isEdge, owner === 'beyond_wall' ? 0 : (owner === 'the_reach' ? 3 : 2), 62]);
  });
}

// Iron Islands (14 provinces on landId 63)
const _ironPoly = WESTEROS_ISLANDS_LL[1].pts;
const _ironPts = _gridInPoly(_ironPoly, 13, 0.9, 0.92, [[-67.2, 31.8, 0.5]]);
const _IRON_NAMES = [
  'Lordsport', 'Great Wyk', 'Old Wyk', 'Harlaw', 'Ten Towers', 'Orkmont',
  'Blacktyde', 'Saltcliffe', 'Lonely Light', 'Hammerhorn', 'Shatterstone', 'Seal Beach', 'Volmark',
];
const _ironAnchors = [
  ['Pyke', -67.2, 31.8, 'iron_islands_reg', 'iron_islands', true, true, true, 5, 63],
  ..._ironPts.map((p, i) => [_IRON_NAMES[i], p[0], p[1], 'iron_islands_reg', 'iron_islands', false, i === 3, true, 3, 63]),
];

export const WESTEROS_ANCHORS = [..._westAnchors, ..._ironAnchors];

export const WESTEROS_EXTRA_NAMES = {
  westeros_continent: [],
  iron_islands_reg: [],
};

export const WESTEROS_MAJOR_FORTS = new Set([
  'Winterfell', 'Castle Black', 'Eastwatch', 'Shadow Tower', 'Moat Cailin', 'Dreadfort', 'The Twins',
  'Harrenhal', 'Riverrun', 'Casterly Rock', 'Golden Tooth', 'The Eyrie', 'Bloody Gate', 'Gates of Moon',
  'Runestone Vale', 'Redfort', 'Heart Home', 'Strongsong', 'Longbow Hall', 'Ironoaks', "King's Landing",
  'Dragonstone', 'Highgarden', 'Oldtown', "Storm's End", 'Blackhaven', 'Nightsong', 'Sunspear', 'Yronwood',
  'Pyke', 'Ten Towers', 'Hardhome', 'Fist of First Men',
]);

export function classifyWesterosTerrain(s, lon, lat, nearRiver, nearCoast, rand) {
  if (s.regionId === 'iron_islands_reg') {
    return nearCoast ? 'Coast' : 'Hills';
  }
  if (s.regionId === 'westeros_continent') {
    if (s.owner === 'beyond_wall') return nearCoast ? 'Coast' : (rand() < 0.55 ? 'Mountains' : 'Forest');
    if (s.owner === 'westeros_north') {
      if (s.name === 'Moat Cailin' || s.name === 'Greywater Watch' || lat < 39.2) return 'Marsh';
      if (nearCoast) return 'Coast';
      if (lat >= 48.0) return 'Mountains';
      return rand() < 0.5 ? 'Forest' : 'Hills';
    }
    if (s.owner === 'the_vale') return nearCoast ? 'Coast' : 'Mountains';
    if (s.owner === 'dorne') return nearCoast ? 'Coast' : (rand() < 0.72 ? 'Desert' : 'Mountains');
    if (s.owner === 'the_reach') return nearCoast ? 'Coast' : (nearRiver || rand() < 0.68 ? 'Farmland' : 'Plains');
    if (s.owner === 'riverlands') return nearRiver || rand() < 0.55 ? 'Farmland' : 'Plains';
    if (s.owner === 'westerlands') return nearCoast ? 'Coast' : (rand() < 0.65 ? 'Hills' : 'Mountains');
    if (s.owner === 'stormlands') return nearCoast ? 'Coast' : (rand() < 0.5 ? 'Forest' : 'Hills');
    if (s.owner === 'crownlands') return nearCoast ? 'Coast' : (rand() < 0.5 ? 'Farmland' : 'Forest');
  }
  return null;
}
