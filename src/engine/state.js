// ---------------------------------------------------------------------------
// MANDALA 1100 — Campaign State, Economy, Diplomacy & Custom Kingdom Builder
// ---------------------------------------------------------------------------
import {
  BUILDINGS, EMPIRE_OVEREXT_THRESHOLD, GOVERNMENTS, SEASONS, TERRAIN_INFO, TRADE_GOODS, TRADE_NODES,
  UNIT_ORDER, UNIT_TYPES, GENERAL_NAMES, ARMY_NAMES, SACRED_SEATS,
} from './constants.js';

export function pick(arr, rnd = Math.random) {
  return arr[Math.floor(rnd() * arr.length)];
}

export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export function totalSoldiers(units) {
  let sum = 0;
  for (const id of UNIT_ORDER) sum += (units[id] || 0);
  return sum;
}

export function armyPower(units, bonuses = null) {
  let pow = 0;
  const atkMult = bonuses ? (1 + (bonuses.atk || 0)) : 1;
  for (const id of UNIT_ORDER) {
    const cnt = units[id] || 0;
    if (cnt <= 0) continue;
    const u = UNIT_TYPES[id];
    const reg = cnt / u.size;
    pow += reg * (u.atk * 1.15 + u.def * 0.9 + u.charge * 0.55) * atkMult;
  }
  return Math.round(pow * 10);
}

export function armyMaint(units, discMult = 1) {
  let cost = 0;
  for (const id of UNIT_ORDER) {
    const cnt = units[id] || 0;
    if (cnt <= 0) continue;
    cost += (cnt / UNIT_TYPES[id].size) * UNIT_TYPES[id].maint;
  }
  return cost * discMult;
}

export function emptyUnits() {
  return { spear: 0, sword: 0, archer: 0, lcab: 0, hcab: 0, elephant: 0 };
}

export function makeGeneral(nameSeed = null, tier = 1) {
  const name = nameSeed || pick(GENERAL_NAMES);
  return {
    name,
    command: clamp(Math.floor(2 + Math.random() * 4 + (tier > 1 ? 1 : 0)), 1, 6),
    tactics: clamp(Math.floor(1 + Math.random() * 4 + (tier > 1 ? 1 : 0)), 1, 6),
    trait: pick(['Bold Charger', 'Siege Master', 'Hill Fighter', 'Iron Wall', 'Elephant Lord', 'Swift Scout']),
  };
}

export function createBaseCampaign(mapData, opts = {}) {
  const {
    playerKingdomId = 'chola',
    customKingdom = null, // { name, ruler, title, color, emblem, gov, rel, provIds: [] }
    difficulty = 'normal', // 'easy' | 'normal' | 'hard'
    turnsPerYear = 4,      // 4 = seasonal (400 turns), 1 = yearly (100 turns)
  } = opts;

  const provinces = mapData.provinces.map(p => ({
    id: p.i,
    name: p.n,
    x: p.x,
    y: p.y,
    region: p.r,
    owner: p.o,
    originalOwner: p.o,
    controller: p.o, // changes during occupation in war
    terrain: p.t,
    river: !!p.rv,
    coast: !!p.c,
    sacred: !!p.sc,
    isCapital: false,
    isLanka: p.lk === 1,
    landId: p.lk || 0,
    rel: p.rl,
    cul: p.cu,
    trade: p.tr,
    good: p.g,
    tax: p.tx,
    prod: p.pr,
    man: p.mn,
    fort: p.f,
    adj: [...p.a],
    poly: p.p,
    core: { [p.o]: true },
    autonomy: p.o ? 10 : 50,
    unrest: 0,
    buildings: { fort: p.f, market: 0, stepwell: 0, temple: 0, barracks: 0 },
    siege: null, // { attacker, armyId, progress, needed }
  }));

  const kingdoms = {};
  for (const k of mapData.kingdoms) {
    kingdoms[k.id] = {
      id: k.id,
      name: k.name,
      ruler: k.ruler,
      title: k.title || 'Raja',
      color: k.color,
      emblem: defaultEmblem(k.id),
      gov: mapGov(k.gov),
      govLabel: k.gov,
      rel: k.rel,
      cul: k.cul,
      desc: k.desc || '',
      bonusLabel: k.bonus || '',
      capital: k.capital,
      admRuler: k.adm || 4,
      dipRuler: k.dip || 4,
      milRuler: k.mil || 4,
      gold: 160 + k.count * 12,
      manpower: 1800 + k.count * 420,
      adm: 120,
      dip: 120,
      mil: 120,
      stab: 1,
      prestige: 20 + Math.min(40, k.count),
      taxRate: 'normal', // low | normal | high
      tech: { adm: 0, dip: 0, mil: 0 },
      loans: 0,
      vassalOf: null,
      alive: true,
      claims: {}, // { provId: true }
      truces: {}, // { kingdomId: turnEnd }
      relations: {}, // { kingdomId: number }
      allies: {},
      marriages: {},
      ae: 0, // aggressive expansion
      rulerAge: Math.floor(26 + Math.random() * 20),
      reignYears: Math.floor(2 + Math.random() * 8),
      govDisloyalty: 0,
      lastSuccessionYear: 1100,
      isPlayer: false,
      isCustom: false,
    };
  }

  let activePlayerId = playerKingdomId;

  // Apply Custom Kingdom carve-out! (Supports ANY count from 1 to 2419!)
  if (customKingdom && customKingdom.provIds && customKingdom.provIds.length > 0) {
    const cid = 'custom_player';
    activePlayerId = cid;
    const validIds = customKingdom.provIds.filter(id => provinces[id]);
    const capId = validIds[0];
    const rel = customKingdom.rel || 'Shaiva';
    const cul = provinces[capId].cul;
    const govObj = GOVERNMENTS.find(g => g.id === customKingdom.gov) || GOVERNMENTS[0];

    kingdoms[cid] = {
      id: cid,
      name: (customKingdom.name || 'New Mandala').trim().slice(0, 28),
      ruler: (customKingdom.ruler || 'Chhatrapati Vikram').trim().slice(0, 28),
      title: customKingdom.title || 'Maharaja',
      color: customKingdom.color || '#b83227',
      emblem: customKingdom.emblem || 'chakra',
      gov: govObj.id,
      govLabel: govObj.name,
      rel,
      cul,
      desc: 'A freshly forged realm seeking supremacy across medieval Eurasia and Bharatavarsha.',
      bonusLabel: govObj.desc,
      capital: capId,
      admRuler: 5,
      dipRuler: 5,
      milRuler: 5,
      gold: 200 + validIds.length * 16,
      manpower: 2200 + validIds.length * 460,
      adm: 150,
      dip: 150,
      mil: 150,
      stab: 1,
      prestige: 25 + Math.min(40, validIds.length),
      taxRate: 'normal',
      tech: { adm: 0, dip: 0, mil: 0 },
      loans: 0,
      vassalOf: null,
      alive: true,
      claims: {},
      truces: {},
      relations: {},
      allies: {},
      marriages: {},
      ae: 0,
      rulerAge: 30,
      reignYears: 1,
      govDisloyalty: 0,
      lastSuccessionYear: 1100,
      isPlayer: true,
      isCustom: true,
    };

    for (const pid of validIds) {
      const p = provinces[pid];
      p.owner = cid;
      p.controller = cid;
      p.originalOwner = cid;
      p.core = { [cid]: true };
      p.autonomy = 8;
      p.unrest = 0;
      p.isCapital = false;
    }
    provinces[capId].isCapital = true;
    provinces[capId].fort = Math.max(provinces[capId].fort, 2);
    provinces[capId].buildings.fort = provinces[capId].fort;

    // Reconcile historical kingdoms affected by carve-out
    for (const k of Object.values(kingdoms)) {
      if (k.id === cid) continue;
      const owned = provinces.filter(p => p.owner === k.id);
      if (owned.length === 0) {
        k.alive = false;
        k.capital = -1;
      } else if (!owned.some(p => p.id === k.capital)) {
        const best = owned.sort((a, b) => (b.tax + b.prod + b.man) - (a.tax + a.prod + a.man))[0];
        k.capital = best.id;
        best.isCapital = true;
        best.fort = Math.max(best.fort, 1);
        best.buildings.fort = best.fort;
      }
    }
  } else {
    if (!kingdoms[activePlayerId] || !kingdoms[activePlayerId].alive) {
      activePlayerId = Object.keys(kingdoms)[0];
    }
    kingdoms[activePlayerId].isPlayer = true;
  }

  // Mark capitals cleanly
  for (const k of Object.values(kingdoms)) {
    if (k.alive && k.capital >= 0 && provinces[k.capital]) {
      provinces[k.capital].isCapital = true;
    }
  }

  // Difficulty modifiers for AI/Player start
  const pK = kingdoms[activePlayerId];
  if (difficulty === 'easy') { pK.gold += 220; pK.manpower += 2500; pK.adm += 80; pK.dip += 80; pK.mil += 80; }
  if (difficulty === 'hard') { pK.gold = Math.max(90, pK.gold - 40); }

  // Initialize Relations (Religion, Neighboring borders, Historical rivalries)
  const kIds = Object.keys(kingdoms);
  for (const a of kIds) {
    for (const b of kIds) {
      if (a === b) continue;
      let op = 10;
      if (kingdoms[a].rel === kingdoms[b].rel) op += 25;
      else if (kingdoms[a].rel === 'Sunni' || kingdoms[b].rel === 'Sunni') op -= 28;
      else op -= 4;
      if (kingdoms[a].cul === kingdoms[b].cul) op += 15;
      if ((a === 'chola' && b === 'wchalukya') || (a === 'wchalukya' && b === 'chola')) op -= 55;
      if ((a === 'pala' && b === 'sena') || (a === 'sena' && b === 'pala')) op -= 45;
      if ((a === 'chola' && b === 'pandya') || (a === 'pandya' && b === 'chola')) op -= 35;
      if ((a === 'ghaznavid' && b === 'chahamana') || (a === 'chahamana' && b === 'ghaznavid')) op -= 50;
      if ((a === 'ghaznavid' && b === 'tomara') || (a === 'tomara' && b === 'ghaznavid')) op -= 40;
      if ((a === 'ghurid' && b === 'ghaznavid') || (a === 'ghaznavid' && b === 'ghurid')) op -= 55;
      if ((a === 'ghurid' && b === 'seljuk') || (a === 'seljuk' && b === 'ghurid')) op -= 30;
      if ((a === 'kalat' && b === 'makran') || (a === 'makran' && b === 'kalat')) op -= 20;
      if ((a === 'pagan' && b === 'mon') || (a === 'mon' && b === 'pagan')) op -= 45;
      if ((a === 'pagan' && b === 'arakan') || (a === 'arakan' && b === 'pagan')) op -= 35;
      if ((a === 'shan' && b === 'pagan') || (a === 'pagan' && b === 'shan')) op -= 30;
      if ((a === 'guge' && b === 'utsang') || (a === 'utsang' && b === 'guge')) op -= 35;
      if ((a === 'mon' && b === 'haripunjaya') || (a === 'haripunjaya' && b === 'mon')) op -= 30;
      if ((a === 'seljuk' && b === 'alamut') || (a === 'alamut' && b === 'seljuk')) op -= 65;
      if ((a === 'seljuk' && b === 'khwarazm') || (a === 'khwarazm' && b === 'seljuk')) op -= 35;
      if ((a === 'seljuk' && b === 'fars') || (a === 'fars' && b === 'seljuk')) op -= 30;
      if ((a === 'seljuk' && b === 'karakhanid') || (a === 'karakhanid' && b === 'seljuk')) op -= 35;
      if ((a === 'karakhanid' && b === 'khwarazm') || (a === 'khwarazm' && b === 'karakhanid')) op -= 30;
      if ((a === 'hormuz' && b === 'kerman') || (a === 'kerman' && b === 'hormuz')) op -= 25;
      if ((a === 'azerbaijan' && b === 'alamut') || (a === 'alamut' && b === 'azerbaijan')) op -= 35;
      if ((a === 'song' && b === 'liao') || (a === 'liao' && b === 'song')) op -= 55;
      if ((a === 'song' && b === 'xia') || (a === 'xia' && b === 'song')) op -= 45;
      if ((a === 'liao' && b === 'tatar') || (a === 'tatar' && b === 'liao')) op -= 35;
      if ((a === 'liao' && b === 'kerait') || (a === 'kerait' && b === 'liao')) op -= 30;
      if ((a === 'kerait' && b === 'tatar') || (a === 'tatar' && b === 'kerait')) op -= 40;
      if ((a === 'dali' && b === 'pagan') || (a === 'pagan' && b === 'dali')) op -= 25;
      if ((a === 'xia' && b === 'utsang') || (a === 'utsang' && b === 'xia')) op -= 25;
      if ((a === 'rus' && b === 'cuman') || (a === 'cuman' && b === 'rus')) op -= 55;
      if ((a === 'rus' && b === 'volga_bulgar') || (a === 'volga_bulgar' && b === 'rus')) op -= 30;
      if ((a === 'cuman' && b === 'volga_bulgar') || (a === 'volga_bulgar' && b === 'cuman')) op -= 35;
      if ((a === 'cuman' && b === 'khwarazm') || (a === 'khwarazm' && b === 'cuman')) op -= 40;
      if ((a === 'cuman' && b === 'karakhanid') || (a === 'karakhanid' && b === 'cuman')) op -= 35;
      if ((a === 'khamag' && b === 'tatar') || (a === 'tatar' && b === 'khamag')) op -= 55;
      if ((a === 'khamag' && b === 'naiman') || (a === 'naiman' && b === 'khamag')) op -= 40;
      if ((a === 'naiman' && b === 'kerait') || (a === 'kerait' && b === 'naiman')) op -= 35;
      if ((a === 'khamag' && b === 'liao') || (a === 'liao' && b === 'khamag')) op -= 35;
      if ((a === 'byzantium' && b === 'rum') || (a === 'rum' && b === 'byzantium')) op -= 60;
      if ((a === 'byzantium' && b === 'danishmend') || (a === 'danishmend' && b === 'byzantium')) op -= 50;
      if ((a === 'jerusalem' && b === 'fatimid') || (a === 'fatimid' && b === 'jerusalem')) op -= 65;
      if ((a === 'jerusalem' && b === 'seljuk') || (a === 'seljuk' && b === 'jerusalem')) op -= 55;
      if ((a === 'edessa' && b === 'seljuk') || (a === 'seljuk' && b === 'edessa')) op -= 55;
      if ((a === 'edessa' && b === 'danishmend') || (a === 'danishmend' && b === 'edessa')) op -= 45;
      if ((a === 'abbasid' && b === 'fatimid') || (a === 'fatimid' && b === 'abbasid')) op -= 60;
      if ((a === 'georgia' && b === 'seljuk') || (a === 'seljuk' && b === 'georgia')) op -= 45;
      if ((a === 'armenia' && b === 'rum') || (a === 'rum' && b === 'armenia')) op -= 35;
      if ((a === 'hre' && b === 'papacy') || (a === 'papacy' && b === 'hre')) op -= 65;
      if ((a === 'france' && b === 'england') || (a === 'england' && b === 'france')) op -= 50;
      if ((a === 'england' && b === 'scotland') || (a === 'scotland' && b === 'england')) op -= 45;
      if ((a === 'castile' && b === 'almoravid') || (a === 'almoravid' && b === 'castile')) op -= 70;
      if ((a === 'sicily' && b === 'byzantium') || (a === 'byzantium' && b === 'sicily')) op -= 50;
      if ((a === 'sicily' && b === 'almoravid') || (a === 'almoravid' && b === 'sicily')) op -= 45;
      if ((a === 'venice' && b === 'hungary') || (a === 'hungary' && b === 'venice')) op -= 35;
      if ((a === 'hre' && b === 'poland') || (a === 'poland' && b === 'hre')) op -= 35;
      if ((a === 'denmark' && b === 'norway') || (a === 'norway' && b === 'denmark')) op -= 30;
      if ((a === 'denmark' && b === 'sweden') || (a === 'sweden' && b === 'denmark')) op -= 30;
      kingdoms[a].relations[b] = clamp(Math.round(op + (Math.random() * 20 - 10)), -120, 120);
    }
  }

  // Spawn Starting Armies for every living kingdom (scaled realistically by province count!)
  const armies = [];
  let nextArmyId = 1;
  for (const k of Object.values(kingdoms)) {
    if (!k.alive) continue;
    const owned = provinces.filter(p => p.owner === k.id);
    const n = owned.length;
    const units = emptyUnits();
    units.spear = Math.round((2 + Math.min(6, n * 0.22)) * UNIT_TYPES.spear.size);
    units.sword = Math.round((1 + Math.min(4, n * 0.14)) * UNIT_TYPES.sword.size);
    units.archer = Math.round((1 + Math.min(3, n * 0.11)) * UNIT_TYPES.archer.size);
    units.lcab = Math.round((1 + Math.min(3, n * 0.09)) * UNIT_TYPES.lcab.size);
    if (n >= 10 || k.rel === 'Sunni' || k.gov === 'rajput') {
      units.hcab = Math.round((1 + Math.min(2, n * 0.05)) * UNIT_TYPES.hcab.size);
    }
    if (n >= 14 || k.id === 'eganga' || k.id === 'chola' || k.id === 'wchalukya' || k.id === 'pala') {
      units.elephant = Math.round((k.id === 'eganga' ? 2 : 1) * UNIT_TYPES.elephant.size);
    }
    if (k.isPlayer && difficulty === 'easy') {
      units.sword += UNIT_TYPES.sword.size;
      units.hcab += UNIT_TYPES.hcab.size;
    }
    armies.push({
      id: nextArmyId++,
      owner: k.id,
      name: `${k.name.split(' ')[0]} Royal Host`,
      provId: k.capital,
      units,
      morale: 100,
      movesLeft: 3,
      maxMoves: 3,
      stance: 'march', // march | fortify | raid
      general: makeGeneral(null, n >= 15 ? 2 : 1),
      acted: false,
    });

    // Large realms also start with a secondary frontier army
    if (n >= 22) {
      const capP = provinces[k.capital];
      const frontier = owned.filter(p => p.id !== k.capital).sort((a, b) => Math.hypot(b.x - capP.x, b.y - capP.y) - Math.hypot(a.x - capP.x, a.y - capP.y))[0];
      if (frontier) {
        const u2 = emptyUnits();
        u2.spear = 2 * UNIT_TYPES.spear.size;
        u2.sword = 1 * UNIT_TYPES.sword.size;
        u2.archer = 1 * UNIT_TYPES.archer.size;
        u2.lcab = 1 * UNIT_TYPES.lcab.size;
        armies.push({
          id: nextArmyId++,
          owner: k.id,
          name: `${pick(ARMY_NAMES)}`,
          provId: frontier.id,
          units: u2,
          morale: 100,
          movesLeft: 3,
          maxMoves: 3,
          stance: 'march',
          general: makeGeneral(null, 1),
          acted: false,
        });
      }
    }
  }

  // Seed one historical rivalry war? Keep turn 1 peaceful so player has agency (with instant War option!)
  const state = {
    version: '1.7',
    turn: 1,
    year: 1100,
    seasonIdx: 0,
    turnsPerYear,
    difficulty,
    playerId: activePlayerId,
    provinces,
    kingdoms,
    armies,
    wars: [], // { id, attackers: [id], defenders: [id], cb, startTurn, score (from attacker perspective -100..100), battles: 0 }
    nextArmyId,
    nextWarId: 1,
    firedEvents: {},
    pendingEvent: null,
    pendingBattle: null,
    chronicle: [
      { turn: 1, date: 'Spring 1100', text: `${pK.ruler} raises the banner of ${pK.name} over ${provinces[pK.capital].name}. The 3,090-province Mandala awaits its Chakravartin.`, type: 'royal' },
    ],
    victory: null,
    endless: false,
    stats: { battlesWon: 0, battlesLost: 0, provsConquered: 0, warsWon: 0 },
  };

  return state;
}

function defaultEmblem(id) {
  const map = {
    chola: 'tiger', wchalukya: 'lion', eganga: 'elephant', pala: 'chakra',
    sena: 'lotus', gahadavala: 'sun', solanki: 'conch', paramara: 'sword',
    chahamana: 'sun', chandella: 'trident', kalachuri: 'lion', ghaznavid: 'crescent',
    ghurid: 'sword', seljuk: 'crescent', saffarid: 'sun', bamiyan: 'crown',
    badakhshan: 'lotus', makran: 'conch', kalat: 'sword', chitral: 'peacock',
    lohara: 'lotus', sumra: 'crescent', tomara: 'sword', hoysala: 'lion',
    kakatiya: 'crown', yadava: 'conch', pandya: 'peacock', chera: 'elephant',
    lanka: 'lion', kamarupa: 'elephant', mewar: 'sun', marwar: 'sword',
    jaisalmer: 'crown', shilahara: 'conch', kadamba: 'lion', kosala: 'elephant',
    kangra: 'trident', nepal: 'trident', ladakh: 'chakra', tripura: 'lotus',
    pagan: 'peacock', guge: 'lotus', utsang: 'chakra', arakan: 'conch',
    mon: 'lotus', haripunjaya: 'elephant', shan: 'tiger',
    khwarazm: 'crescent', karakhanid: 'sword', kerman: 'lion', fars: 'sun',
    azerbaijan: 'crown', alamut: 'trident', hormuz: 'conch',
    song: 'crown', liao: 'tiger', xia: 'crescent', dali: 'lotus',
    kerait: 'trident', tatar: 'sword', ongud: 'chakra',
    rus: 'trident', cuman: 'sun', volga_bulgar: 'crescent',
    khamag: 'lion', naiman: 'chakra',
    byzantium: 'crown', rum: 'crescent', danishmend: 'sword',
    jerusalem: 'sun', edessa: 'lion', abbasid: 'crescent',
    fatimid: 'crescent', georgia: 'sword', armenia: 'lion',
    hre: 'crown', france: 'lotus', england: 'lion', scotland: 'lion',
    castile: 'crown', almoravid: 'crescent', papacy: 'sun', venice: 'lion',
    sicily: 'sword', hungary: 'crown', poland: 'sword',
    denmark: 'crown', norway: 'lion', sweden: 'sun',
  };
  return map[id] || 'chakra';
}

function mapGov(label = '') {
  const l = label.toLowerCase();
  if (l.includes('thalass') || l.includes('merchant') || l.includes('coastal')) return 'thalassocracy';
  if (l.includes('rajput') || l.includes('desert')) return 'rajput';
  if (l.includes('sultan') || l.includes('emirate')) return 'sultanate';
  if (l.includes('monastic')) return 'monastic';
  return 'mandala';
}

export function getDateLabel(state) {
  if (state.turnsPerYear === 1) return `${state.year} CE`;
  return `${SEASONS[state.seasonIdx]} ${state.year}`;
}

export function getKingdomProvinces(state, kid) {
  return state.provinces.filter(p => p.owner === kid);
}

export function getKingdomBonuses(k) {
  const b = {
    taxMult: 1, tradeMult: 1, tradePowMult: 1, supplyMult: 1, buildCostMult: 1,
    coreCostMult: 1, unrestMod: 0, admBonus: 0, dipBonus: 0, milBonus: 0,
    stabCostMult: 1, vassalMult: 1, warScoreMult: 1, prestigeMult: 1,
    archerAtk: 1, eleHp: 1, siegeDef: 1, siegeAtk: 1, moraleBonus: 0,
    cavAtk: 1, atk: 0, maintMult: 1,
  };
  if (!k) return b;
  // Government bonuses
  if (k.gov === 'mandala') { b.vassalMult += 0.15; b.supplyMult += 0.10; }
  if (k.gov === 'thalassocracy') { b.tradeMult += 0.22; b.buildCostMult -= 0.08; }
  if (k.gov === 'rajput') { b.cavAtk += 0.12; b.moraleBonus += 10; }
  if (k.gov === 'sultanate') { b.atk += 0.08; b.coreCostMult -= 0.15; }
  if (k.gov === 'monastic') { b.admBonus += 1; b.unrestMod -= 2; }

  // Tech bonuses
  const a = k.tech.adm, d = k.tech.dip, m = k.tech.mil;
  if (a >= 1) b.taxMult += 0.10;
  if (a >= 2) { b.supplyMult += 0.15; b.buildCostMult -= 0.10; }
  if (a >= 3) { b.taxMult += 0.15; b.coreCostMult -= 0.15; }
  if (a >= 4) b.unrestMod -= 1.2;
  if (a >= 5) { b.admBonus += 1; b.stabCostMult -= 0.20; }
  if (a >= 6) b.taxMult += 0.20;

  if (d >= 1) b.tradeMult += 0.15;
  if (d >= 3) b.tradePowMult += 0.20;
  if (d >= 4) b.vassalMult += 0.35;
  if (d >= 5) { b.dipBonus += 1; b.warScoreMult += 0.15; }
  if (d >= 6) { b.tradeMult += 0.25; b.prestigeMult += 0.20; }

  if (m >= 1) b.archerAtk += 0.12;
  if (m >= 2) b.eleHp += 0.18;
  if (m >= 3) { b.siegeDef += 0.15; b.moraleBonus += 10; }
  if (m >= 4) b.cavAtk += 0.15;
  if (m >= 5) { b.siegeAtk += 0.35; b.milBonus += 1; }
  if (m >= 6) { b.atk += 0.15; b.maintMult -= 0.15; }

  // Stability
  b.taxMult += k.stab * 0.04;
  b.unrestMod -= k.stab * 1.1;

  // Tax rate
  if (k.taxRate === 'low') { b.taxMult *= 0.80; b.unrestMod -= 2.0; }
  if (k.taxRate === 'high') { b.taxMult *= 1.25; b.unrestMod += 3.5; }
  return b;
}

export function computeTradeNodes(state) {
  const nodes = {};
  for (const [nid, info] of Object.entries(TRADE_NODES)) {
    nodes[nid] = { id: nid, ...info, totalPower: 0, totalValue: info.baseValue, shares: {} };
  }
  for (const p of state.provinces) {
    const node = nodes[p.trade];
    if (!node) continue;
    const good = TRADE_GOODS[p.good] || { price: 3 };
    const val = (p.prod * 0.65 * (good.price / 3.2)) + (p.coast ? 1.4 : 0) + (p.sacred ? 1.2 : 0);
    node.totalValue += val;
    const k = state.kingdoms[p.controller];
    if (!k || !k.alive) continue;
    const b = getKingdomBonuses(k);
    const pow = (p.prod + (p.coast ? 3 : 0) + (p.river ? 1.2 : 0) + (p.buildings.market * 2.5) + (p.sacred ? 2 : 0)) * b.tradePowMult;
    node.shares[p.controller] = (node.shares[p.controller] || 0) + pow;
    node.totalPower += pow;
  }
  return nodes;
}

export function calcEconomy(state, kid, cachedNodes = null) {
  const k = state.kingdoms[kid];
  if (!k || !k.alive) return { tax: 0, trade: 0, goldMine: 0, tribute: 0, armyMaint: 0, fortMaint: 0, loanInt: 0, net: 0, manpowerGain: 0, admGain: 0, dipGain: 0, milGain: 0, provCount: 0, totalDev: 0, forceLimit: 0, totalRegiments: 0 };
  const b = getKingdomBonuses(k);
  const nodes = cachedNodes || computeTradeNodes(state);

  let tax = 0, goldMine = 0, fortMaint = 0, manpowerGain = 0, totalDev = 0, provCount = 0;
  for (const p of state.provinces) {
    if (p.owner !== kid) continue;
    provCount++;
    totalDev += p.tax + p.prod + p.man;
    if (p.controller !== kid) continue; // occupied earns nothing!
    const eff = clamp(1 - p.autonomy / 100, 0.25, 1.0);
    const bldTax = 1 + p.buildings.market * 0.25 + p.buildings.temple * 0.15;
    tax += p.tax * 1.15 * eff * bldTax;
    if (p.good === 'Gold') goldMine += 3.0 * eff;
    fortMaint += p.buildings.fort * BUILDINGS.fort.maint;
    const bldMan = 1 + p.buildings.stepwell * 0.25;
    manpowerGain += p.man * 42 * eff * bldMan;
  }
  tax *= b.taxMult;

  let trade = 0;
  for (const node of Object.values(nodes)) {
    const share = node.shares[kid] || 0;
    if (share > 0 && node.totalPower > 0) {
      trade += (share / node.totalPower) * node.totalValue * 0.34;
    }
  }
  trade *= b.tradeMult;

  // Vassal tribute
  let tribute = 0;
  for (const other of Object.values(state.kingdoms)) {
    if (other.alive && other.vassalOf === kid) {
      const op = getKingdomProvinces(state, other.id).reduce((s, p) => s + p.tax, 0);
      tribute += Math.max(2, op * 0.45 * b.vassalMult);
    }
  }
  // If we are a vassal, pay 25% of tax
  const overlordTribute = k.vassalOf && state.kingdoms[k.vassalOf]?.alive ? tax * 0.22 : 0;

  let armyCost = 0, totalRegiments = 0;
  for (const a of state.armies) {
    if (a.owner !== kid) continue;
    armyCost += armyMaint(a.units, b.maintMult);
    for (const id of UNIT_ORDER) totalRegiments += (a.units[id] || 0) / UNIT_TYPES[id].size;
  }
  const forceLimit = Math.max(6, Math.floor(4 + totalDev * 0.18));
  if (totalRegiments > forceLimit) {
    armyCost *= 1 + (totalRegiments - forceLimit) * 0.08;
  }
  const loanInt = k.loans * 3.5;

  const income = tax + trade + goldMine + tribute;
  const expenses = armyCost + fortMaint + loanInt + overlordTribute;

  const admGain = k.admRuler + 3 + b.admBonus + (k.prestige >= 60 ? 1 : 0);
  const dipGain = k.dipRuler + 3 + b.dipBonus + (k.prestige >= 60 ? 1 : 0);
  const milGain = k.milRuler + 3 + b.milBonus + (k.prestige >= 60 ? 1 : 0);

  return {
    tax, trade, goldMine, tribute, overlordTribute,
    armyMaint: armyCost, fortMaint, loanInt,
    income, expenses,
    net: income - expenses,
    manpowerGain: Math.round(manpowerGain),
    admGain, dipGain, milGain,
    provCount, totalDev, forceLimit,
    totalRegiments: Math.round(totalRegiments),
  };
}

export function getActiveWarBetween(state, a, b) {
  return state.wars.find(w =>
    (w.attackers.includes(a) && w.defenders.includes(b)) ||
    (w.attackers.includes(b) && w.defenders.includes(a))
  ) || null;
}

export function isAtWar(state, kid) {
  return state.wars.some(w => w.attackers.includes(kid) || w.defenders.includes(kid));
}

export function areEnemies(state, a, b) {
  return !!getActiveWarBetween(state, a, b);
}

export function computeWarScoreFor(state, war, kid) {
  const isAtk = war.attackers.includes(kid);
  return isAtk ? war.score : -war.score;
}

export function getNeighbors(state, kid) {
  const set = new Set();
  for (const p of state.provinces) {
    if (p.owner !== kid) continue;
    for (const adjId of p.adj) {
      const o = state.provinces[adjId].owner;
      if (o && o !== kid && state.kingdoms[o]?.alive) set.add(o);
    }
  }
  return Array.from(set);
}

export function checkVictory(state) {
  if (state.victory) return state.victory;
  const pK = state.kingdoms[state.playerId];
  const pProvs = getKingdomProvinces(state, state.playerId);
  if (!pK || !pK.alive || pProvs.length === 0) {
    return { type: 'defeat', title: 'Fall of the Dynasty', reason: `Your realm ${pK?.name || ''} has lost all its lands and passed into chronicle.` };
  }
  // Chakravartin Hegemony: 927+ provinces (30% of 3,090-province realm!)
  if (pProvs.length >= 927) {
    return { type: 'victory', title: 'Chakravartin of the Mandala', reason: `You hold ${pProvs.length} provinces spanning Europe, the Maghreb, Anatolia, the Levant, Arabia, Egypt, Rus', Persia, India, Tibet, Burma, and China — unrivaled sovereign of the medieval world!` };
  }
  // 7 Sacred Imperial Seats
  const heldSeats = SACRED_SEATS.filter(name => pProvs.some(p => p.name === name));
  if (heldSeats.length === SACRED_SEATS.length) {
    return { type: 'victory', title: 'Lord of the Seven Seats', reason: `All seven sacred imperial capitals bow to ${pK.name}!` };
  }
  // Era End (1200 CE)
  if (state.year >= 1200 && !state.endless) {
    const ranks = Object.values(state.kingdoms).filter(k => k.alive)
      .map(k => ({ id: k.id, name: k.name, score: calcKingdomScore(state, k.id) }))
      .sort((a, b) => b.score - a.score);
    const myRank = ranks.findIndex(r => r.id === state.playerId) + 1;
    if (myRank === 1) {
      return { type: 'victory', title: 'Supreme Sovereign of 1200 CE', reason: `As the twelfth century closes, ${pK.name} stands #1 across the Mandala!` };
    }
    return { type: 'era_end', title: `Chronicle of 1200 CE — Rank #${myRank}`, reason: `You guided ${pK.name} to Rank #${myRank} with ${pProvs.length} provinces. Continue playing in Endless Mode?` };
  }
  return null;
}

export function getEmpireOverextension(provCount) {
  if (provCount <= EMPIRE_OVEREXT_THRESHOLD) return 0;
  return provCount - EMPIRE_OVEREXT_THRESHOLD;
}

export function calcKingdomScore(state, kid) {
  const k = state.kingdoms[kid];
  if (!k || !k.alive) return 0;
  const provs = getKingdomProvinces(state, kid);
  const dev = provs.reduce((s, p) => s + p.tax + p.prod + p.man, 0);
  const mil = state.armies.filter(a => a.owner === kid).reduce((s, a) => s + totalSoldiers(a.units), 0);
  return Math.round(dev * 4 + k.prestige * 5 + (k.tech.adm + k.tech.dip + k.tech.mil) * 35 + mil * 0.04);
}
