// ---------------------------------------------------------------------------
// MANDALA 1100 — Campaign State, Economy, Diplomacy & Custom Kingdom Builder
// ---------------------------------------------------------------------------
import {
  BUILDINGS, EMPIRE_OVEREXT_THRESHOLD, GOVERNMENTS, RULER_TRAITS, SACRED_SEAT_BONUSES, SEASONS, TERRAIN_INFO, TRADE_GOODS, TRADE_NODES,
  UNIT_ORDER, UNIT_TYPES, GENERAL_NAMES, ARMY_NAMES, SACRED_SEATS,
} from './constants.js';

export function classifyRealmRegion(state, kid) {
  const id = String(kid || '');
  if (/^(poseidonis|orichalcum|atlas_heg|eumelos|gadeiros|mu_empire|el_dorado|shambhala|agartha|latveria|graustark|luggnagg|madripoor|westeros_north|beyond_wall|riverlands|westerlands|the_vale|crownlands|the_reach|stormlands|dorne|iron_islands|gondor|rohan|mordor|eriador_shire|rivendell_misty|lothlorien_mirkwood|erebor_dale|isengard_dunland|harad_umbar|the_empire|bretonnia|sylvania|kislev|dwarfs_wem|greenskins|estalia_tilea|norsca)$/.test(id)) return 'Mythic';
  if (/^(chola|wchalukya|eganga|pala|sena|gahadavala|solanki|paramara|chahamana|chandella|kalachuri|lohara|sumra|tomara|hoysala|kakatiya|yadava|pandya|chera|lanka|kamarupa|mewar|marwar|jaisalmer|shilahara|kadamba|kosala|kangra|nepal|ladakh|tripura|maldives|andaman)$/.test(id)) return 'India';
  const k = state.kingdoms?.[kid];
  const cap = k ? state.provinces?.[k.capital] : null;
  const r = String(cap?.region || '').toLowerCase();
  if (/north_america|woodland|plains_southwest|pacific_northwest|mesoamerica|caribbean|andes|amazon|patagonia|greenland/.test(r)) return 'Americas';
  if (/maghreb|west_africa|ethiopia|swahili|congo|southern_africa|madagascar/.test(r)) return 'Africa';
  if (/europe|iberia|italy|france|britain|scandinavia|germany|poland|hungary|balkans|rus|steppe|iceland/.test(r)) return 'Europe';
  if (/china|korea|japan|viet|khmer|malay|sumatra|java|borneo|philippines|moluccas|australia|papua|tasmania|zealand|polynesia|siberia|ryukyu|tibet|mongol|persia|khorasan|transoxiana|anatolia|levant|mesopotamia|arabia|burma|pagan|shan|lanka/.test(r)) return 'Asia';
  return 'India';
}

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
      spyNetworks: {}, // { kingdomId: 0..100 }
      truces: {}, // { kingdomId: turnEnd }
      decree: null,
      decreeUntil: 0,
      heldSeats: [],
      claimedMissions: {},
      startProvCount: k.count || 1,
      vassalSince: 0,
      rulerTrait: pick(RULER_TRAITS).id,
      relations: {}, // { kingdomId: number }
      allies: {},
      marriages: {},
      ae: 0, // aggressive expansion
      warExhaustion: 0,
      rulerAge: Math.floor(26 + Math.random() * 20),
      reignYears: Math.floor(2 + Math.random() * 8),
      govDisloyalty: 0,
      lastSuccessionYear: 1100,
      isPlayer: false,
      isCustom: false,
    };
  }

  let activePlayerId = playerKingdomId;

  // Apply Custom Kingdom carve-out! (Supports ANY count from 1 to N-1!)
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
      spyNetworks: {},
      truces: {},
      decree: null,
      decreeUntil: 0,
      heldSeats: [],
      claimedMissions: {},
      startProvCount: validIds.length,
      vassalSince: 0,
      rulerTrait: pick(RULER_TRAITS).id,
      relations: {},
      allies: {},
      marriages: {},
      ae: 0,
      warExhaustion: 0,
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

  // v2.2 Mythic Realms starting flavor (always-on Mythic World mode)
  if (kingdoms.el_dorado) kingdoms.el_dorado.gold += 450;
  if (kingdoms.madripoor) kingdoms.madripoor.gold += 300;
  if (kingdoms.latveria) { kingdoms.latveria.tech.adm = 1; kingdoms.latveria.tech.mil = 1; kingdoms.latveria.mil += 60; }
  if (kingdoms.shambhala) { kingdoms.shambhala.stab = 2; kingdoms.shambhala.adm += 80; }
  if (kingdoms.agartha) { kingdoms.agartha.tech.adm = 1; kingdoms.agartha.adm += 60; }
  if (kingdoms.poseidonis) { kingdoms.poseidonis.tech.dip = 1; kingdoms.poseidonis.gold += 220; }
  if (kingdoms.orichalcum) { kingdoms.orichalcum.tech.mil = 1; }
  if (kingdoms.mu_empire) { kingdoms.mu_empire.gold += 200; kingdoms.mu_empire.tech.adm = 1; }
  // v2.3 Westeros starting flavor
  if (kingdoms.westerlands) { kingdoms.westerlands.gold += 450; }
  if (kingdoms.the_reach) { kingdoms.the_reach.gold += 220; kingdoms.the_reach.manpower += 3000; }
  if (kingdoms.the_vale) { kingdoms.the_vale.tech.mil = 1; }
  if (kingdoms.crownlands) { kingdoms.crownlands.gold += 260; kingdoms.crownlands.prestige += 20; }
  if (kingdoms.iron_islands) { kingdoms.iron_islands.tech.dip = 1; }
  if (kingdoms.westeros_north) { kingdoms.westeros_north.manpower += 2200; }
  // v2.4 Middle-earth starting flavor
  if (kingdoms.erebor_dale) { kingdoms.erebor_dale.gold += 380; }
  if (kingdoms.mordor) { kingdoms.mordor.manpower += 5000; }
  if (kingdoms.eriador_shire) { kingdoms.eriador_shire.stab = 2; kingdoms.eriador_shire.gold += 220; }
  if (kingdoms.gondor) { kingdoms.gondor.prestige += 15; }
  if (kingdoms.rohan) { kingdoms.rohan.manpower += 1800; }
  if (kingdoms.isengard_dunland) { kingdoms.isengard_dunland.tech.mil = 1; }
  // v2.6 Warhammer Old World starting flavor
  if (kingdoms.the_empire) { kingdoms.the_empire.gold += 350; kingdoms.the_empire.tech.adm = 1; }
  if (kingdoms.dwarfs_wem) { kingdoms.dwarfs_wem.gold += 450; kingdoms.dwarfs_wem.tech.mil = 1; }
  if (kingdoms.greenskins) { kingdoms.greenskins.manpower += 6000; }
  if (kingdoms.estalia_tilea) { kingdoms.estalia_tilea.gold += 320; kingdoms.estalia_tilea.tech.dip = 1; }
  if (kingdoms.bretonnia) { kingdoms.bretonnia.manpower += 2500; }
  if (kingdoms.sylvania) { kingdoms.sylvania.stab = 2; }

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
      if ((a === 'goryeo' && b === 'liao') || (a === 'liao' && b === 'goryeo')) op -= 45;
      if ((a === 'goryeo' && b === 'heian') || (a === 'heian' && b === 'goryeo')) op -= 20;
      if ((a === 'heian' && b === 'ainu') || (a === 'ainu' && b === 'heian')) op -= 45;
      if ((a === 'daiviet' && b === 'champa') || (a === 'champa' && b === 'daiviet')) op -= 55;
      if ((a === 'daiviet' && b === 'song') || (a === 'song' && b === 'daiviet')) op -= 35;
      if ((a === 'khmer' && b === 'champa') || (a === 'champa' && b === 'khmer')) op -= 50;
      if ((a === 'khmer' && b === 'srivijaya') || (a === 'srivijaya' && b === 'khmer')) op -= 25;
      if ((a === 'chola' && b === 'srivijaya') || (a === 'srivijaya' && b === 'chola')) op -= 40;
      if ((a === 'srivijaya' && b === 'kediri') || (a === 'kediri' && b === 'srivijaya')) op -= 45;
      if ((a === 'sunda' && b === 'kediri') || (a === 'kediri' && b === 'sunda')) op -= 30;
      if ((a === 'brunei' && b === 'kutai') || (a === 'kutai' && b === 'brunei')) op -= 25;
      if ((a === 'tondo' && b === 'butuan') || (a === 'butuan' && b === 'tondo')) op -= 20;
      if ((a === 'yolngu' && b === 'yuggera') || (a === 'yuggera' && b === 'yolngu')) op -= 15;
      if ((a === 'almoravid' && b === 'ghana') || (a === 'ghana' && b === 'almoravid')) op -= 45;
      if ((a === 'ghana' && b === 'mali') || (a === 'mali' && b === 'ghana')) op -= 30;
      if ((a === 'ghana' && b === 'songhai') || (a === 'songhai' && b === 'ghana')) op -= 25;
      if ((a === 'kanem' && b === 'hausa') || (a === 'hausa' && b === 'kanem')) op -= 30;
      if ((a === 'ethiopia' && b === 'adal') || (a === 'adal' && b === 'ethiopia')) op -= 55;
      if ((a === 'ethiopia' && b === 'fatimid') || (a === 'fatimid' && b === 'ethiopia')) op -= 30;
      if ((a === 'nubia' && b === 'fatimid') || (a === 'fatimid' && b === 'nubia')) op -= 40;
      if ((a === 'kilwa' && b === 'mogadishu') || (a === 'mogadishu' && b === 'kilwa')) op -= 30;
      if ((a === 'kilwa' && b === 'zimbabwe') || (a === 'zimbabwe' && b === 'kilwa')) op += 15;
      if ((a === 'mapungubwe' && b === 'zimbabwe') || (a === 'zimbabwe' && b === 'mapungubwe')) op -= 25;
      if ((a === 'kongo' && b === 'luba') || (a === 'luba' && b === 'kongo')) op -= 25;
      if ((a === 'merina' && b === 'sakalava') || (a === 'sakalava' && b === 'merina')) op -= 35;
      if ((a === 'toltec' && b === 'maya') || (a === 'maya' && b === 'toltec')) op -= 45;
      if ((a === 'mixtec' && b === 'zapotec') || (a === 'zapotec' && b === 'mixtec')) op -= 55;
      if ((a === 'toltec' && b === 'mixtec') || (a === 'mixtec' && b === 'toltec')) op -= 30;
      if ((a === 'mississippi' && b === 'cherokee') || (a === 'cherokee' && b === 'mississippi')) op -= 30;
      if ((a === 'mississippi' && b === 'iroquois') || (a === 'iroquois' && b === 'mississippi')) op -= 25;
      if ((a === 'taino' && b === 'carib') || (a === 'carib' && b === 'taino')) op -= 55;
      if ((a === 'chimu' && b === 'cusco') || (a === 'cusco' && b === 'chimu')) op -= 40;
      if ((a === 'cusco' && b === 'tiwanaku') || (a === 'tiwanaku' && b === 'cusco')) op -= 45;
      if ((a === 'iceland' && b === 'norway') || (a === 'norway' && b === 'iceland')) op += 20;
      if ((a === 'amazon' && b === 'tupi') || (a === 'tupi' && b === 'amazon')) op -= 25;
      if ((a === 'mapuche' && b === 'tehuelche') || (a === 'tehuelche' && b === 'mapuche')) op -= 20;
      if ((a === 'poseidonis' && b === 'atlas_heg') || (a === 'atlas_heg' && b === 'poseidonis')) op -= 35;
      if ((a === 'orichalcum' && b === 'atlas_heg') || (a === 'atlas_heg' && b === 'orichalcum')) op -= 25;
      if ((a === 'poseidonis' && b === 'eumelos') || (a === 'eumelos' && b === 'poseidonis')) op += 20;
      if ((a === 'latveria' && b === 'hungary') || (a === 'hungary' && b === 'latveria')) op -= 30;
      if ((a === 'graustark' && b === 'byzantium') || (a === 'byzantium' && b === 'graustark')) op -= 20;
      if ((a === 'madripoor' && b === 'srivijaya') || (a === 'srivijaya' && b === 'madripoor')) op -= 30;
      if ((a === 'shambhala' && b === 'agartha') || (a === 'agartha' && b === 'shambhala')) op += 35;
      if ((a === 'luggnagg' && b === 'heian') || (a === 'heian' && b === 'luggnagg')) op += 15;
      if ((a === 'westeros_north' && b === 'beyond_wall') || (a === 'beyond_wall' && b === 'westeros_north')) op -= 75;
      if ((a === 'westeros_north' && b === 'westerlands') || (a === 'westerlands' && b === 'westeros_north')) op -= 45;
      if ((a === 'westerlands' && b === 'dorne') || (a === 'dorne' && b === 'westerlands')) op -= 50;
      if ((a === 'riverlands' && b === 'westerlands') || (a === 'westerlands' && b === 'riverlands')) op -= 35;
      if ((a === 'iron_islands' && b === 'westerlands') || (a === 'westerlands' && b === 'iron_islands')) op -= 35;
      if ((a === 'iron_islands' && b === 'westeros_north') || (a === 'westeros_north' && b === 'iron_islands')) op -= 45;
      if ((a === 'stormlands' && b === 'dorne') || (a === 'dorne' && b === 'stormlands')) op -= 35;
      if ((a === 'westeros_north' && b === 'riverlands') || (a === 'riverlands' && b === 'westeros_north')) op += 35;
      if ((a === 'westeros_north' && b === 'the_vale') || (a === 'the_vale' && b === 'westeros_north')) op += 30;
      if ((a === 'the_reach' && b === 'dorne') || (a === 'dorne' && b === 'the_reach')) op -= 30;
      if ((a === 'gondor' && b === 'mordor') || (a === 'mordor' && b === 'gondor')) op -= 90;
      if ((a === 'rohan' && b === 'isengard_dunland') || (a === 'isengard_dunland' && b === 'rohan')) op -= 70;
      if ((a === 'gondor' && b === 'rohan') || (a === 'rohan' && b === 'gondor')) op += 55;
      if ((a === 'gondor' && b === 'harad_umbar') || (a === 'harad_umbar' && b === 'gondor')) op -= 65;
      if ((a === 'lothlorien_mirkwood' && b === 'mordor') || (a === 'mordor' && b === 'lothlorien_mirkwood')) op -= 75;
      if ((a === 'rivendell_misty' && b === 'lothlorien_mirkwood') || (a === 'lothlorien_mirkwood' && b === 'rivendell_misty')) op += 50;
      if ((a === 'erebor_dale' && b === 'lothlorien_mirkwood') || (a === 'lothlorien_mirkwood' && b === 'erebor_dale')) op += 25;
      if ((a === 'mordor' && b === 'harad_umbar') || (a === 'harad_umbar' && b === 'mordor')) op += 45;
      if ((a === 'mordor' && b === 'isengard_dunland') || (a === 'isengard_dunland' && b === 'mordor')) op += 35;
      if ((a === 'the_empire' && b === 'sylvania') || (a === 'sylvania' && b === 'the_empire')) op -= 85;
      if ((a === 'the_empire' && b === 'norsca') || (a === 'norsca' && b === 'the_empire')) op -= 70;
      if ((a === 'kislev' && b === 'norsca') || (a === 'norsca' && b === 'kislev')) op -= 80;
      if ((a === 'the_empire' && b === 'kislev') || (a === 'kislev' && b === 'the_empire')) op += 45;
      if ((a === 'the_empire' && b === 'dwarfs_wem') || (a === 'dwarfs_wem' && b === 'the_empire')) op += 55;
      if ((a === 'dwarfs_wem' && b === 'greenskins') || (a === 'greenskins' && b === 'dwarfs_wem')) op -= 95;
      if ((a === 'bretonnia' && b === 'estalia_tilea') || (a === 'estalia_tilea' && b === 'bretonnia')) op += 20;
      if ((a === 'sylvania' && b === 'dwarfs_wem') || (a === 'dwarfs_wem' && b === 'sylvania')) op -= 65;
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
      peakUnits: { ...units },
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
          peakUnits: { ...u2 },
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
    version: '2.6',
    mythicWorld: true,
    mapVersion: 0,
    turn: 1,
    year: 1100,
    seasonIdx: 0,
    turnsPerYear,
    difficulty,
    playerId: activePlayerId,
    provinces,
    kingdoms,
    armies,
    wars: [], // { id, attackers: [id], defenders: [id], cb, startTurn, occScore, battleScore, score (-100..100 from attacker perspective), battles: 0 }
    nextArmyId,
    nextWarId: 1,
    firedEvents: {},
    pendingEvent: null,
    pendingBattle: null,
    pendingBattles: [],
    chronicle: [
      { turn: 1, date: 'Spring 1100', text: `${pK.ruler} raises the banner of ${pK.name} over ${provinces[pK.capital].name}. The Warhammer Old World joins Middle-earth, Westeros, Atlantis, Mu, and the complete 1100 CE globe—spanning a ${provinces.length.toLocaleString()}-province Mandala awaiting its Chakravartin!`, type: 'royal' },
    ],
    victory: null,
    endless: false,
    stats: { battlesWon: 0, battlesLost: 0, provsConquered: 0, warsWon: 0 },
  };

  refreshSacredBonuses(state);
  return state;
}

export function refreshSacredBonuses(state) {
  for (const k of Object.values(state.kingdoms || {})) k.heldSeats = [];
  for (const p of state.provinces || []) {
    if (SACRED_SEATS.includes(p.name) && p.owner === p.controller && state.kingdoms[p.owner]) {
      const k = state.kingdoms[p.owner];
      if (!k.heldSeats.includes(p.name)) k.heldSeats.push(p.name);
    }
  }
}

export function supplyLimitForProvince(state, p, ownerId) {
  const k = state.kingdoms[ownerId];
  const b = getKingdomBonuses(k);
  const tInfo = TERRAIN_INFO[p.terrain] || TERRAIN_INFO.Plains;
  const isFriendly = p.controller === ownerId || p.owner === ownerId
    || state.kingdoms[p.controller]?.vassalOf === ownerId
    || !!k?.allies?.[p.controller];
  const supplyMultLocal = isFriendly ? 2.0 : 1.0;
  return {
    isFriendly,
    limit: Math.round((tInfo.supply + (p.buildings?.stepwell || 0) * 4 + (p.river ? 3 : 0) + (p.good === 'Rice' ? 4 : 0) + (p.isCapital ? 8 : 0)) * b.supplyMult * 1000 * 0.45 * supplyMultLocal),
  };
}

export function estimateProvinceIncome(state, p) {
  const k = state.kingdoms[p.owner];
  if (!k || p.controller !== p.owner) return { tax: 0, goldMine: 0, total: 0 };
  const b = getKingdomBonuses(k);
  const eff = clamp(1 - p.autonomy / 100, 0.25, 1.0);
  const bldTax = 1 + (p.buildings?.market || 0) * 0.25 + (p.buildings?.temple || 0) * 0.15;
  const tax = p.tax * 1.15 * eff * bldTax * b.taxMult;
  const goldMine = p.good === 'Gold' ? 3.0 * eff : 0;
  return { tax, goldMine, total: tax + goldMine };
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
    goryeo: 'peacock', heian: 'sun', ainu: 'tiger', daiviet: 'lotus',
    khmer: 'chakra', champa: 'conch', srivijaya: 'conch', sunda: 'trident',
    kediri: 'chakra', brunei: 'conch', kutai: 'elephant', tondo: 'sun',
    butuan: 'tiger', ternate: 'conch', formosa: 'sun',
    yolngu: 'sun', yuggera: 'chakra', wiradjuri: 'trident', kulin: 'peacock',
    noongar: 'sun', anangu: 'chakra', papua: 'peacock', palawa: 'lotus',
    ghana: 'crown', takrur: 'crescent', mali: 'sun', songhai: 'sword',
    kanem: 'crescent', hausa: 'lion', ife: 'chakra', nubia: 'trident',
    ethiopia: 'crown', adal: 'crescent', mogadishu: 'conch', kilwa: 'conch',
    buganda: 'peacock', kongo: 'sword', luba: 'trident', mapungubwe: 'lion',
    zimbabwe: 'crown', khoikhoi: 'sun', merina: 'lotus', sakalava: 'conch',
    iceland: 'crown', mississippi: 'sun', iroquois: 'trident', cherokee: 'peacock',
    pueblo: 'chakra', plains: 'sun', haida: 'tiger', cree: 'lotus',
    toltec: 'sword', maya: 'chakra', zapotec: 'crown', mixtec: 'tiger',
    taino: 'conch', carib: 'trident', muisca: 'sun', chimu: 'conch',
    cusco: 'sun', tiwanaku: 'chakra', amazon: 'lotus', tupi: 'peacock',
    guarani: 'conch', mapuche: 'sword', tehuelche: 'sun',
    ryukyu: 'lotus', maldives: 'conch', andaman: 'peacock', socotra: 'trident',
    aotearoa: 'lotus', tonga: 'sun', hawaii: 'sun', siberia: 'chakra',
    poseidonis: 'trident', orichalcum: 'sun', atlas_heg: 'crown', eumelos: 'conch', gadeiros: 'chakra',
    mu_empire: 'sun', el_dorado: 'sun', shambhala: 'lotus', agartha: 'chakra',
    latveria: 'sword', graustark: 'crown', luggnagg: 'peacock', madripoor: 'conch',
    westeros_north: 'wolf', beyond_wall: 'sword', riverlands: 'fish', westerlands: 'lion',
    the_vale: 'falcon', crownlands: 'crown', the_reach: 'rose', stormlands: 'stag',
    dorne: 'sun', iron_islands: 'kraken',
    gondor: 'tree', rohan: 'horse', mordor: 'eye', eriador_shire: 'lotus',
    rivendell_misty: 'crown', lothlorien_mirkwood: 'leaf', erebor_dale: 'sword',
    isengard_dunland: 'tower', harad_umbar: 'crescent',
    the_empire: 'hammer', bretonnia: 'fleur', sylvania: 'bat', kislev: 'crown',
    dwarfs_wem: 'anvil', greenskins: 'skull', estalia_tilea: 'conch', norsca: 'wolf',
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
  // War exhaustion strain
  if ((k.warExhaustion || 0) > 0) b.unrestMod += k.warExhaustion * 0.45;

  // v2.2 Mythic Polity Traits (real mechanical bonuses)
  if (k.id === 'el_dorado') { b.taxMult += 0.28; b.tradeMult += 0.15; }
  else if (k.id === 'latveria') { b.siegeDef += 0.35; b.atk += 0.08; b.admBonus += 1; b.milBonus += 1; }
  else if (k.id === 'madripoor') { b.tradeMult += 0.40; b.tradePowMult += 0.35; b.taxMult += 0.12; }
  else if (k.id === 'shambhala') { b.admBonus += 2; b.unrestMod -= 4.0; b.siegeDef += 0.25; b.stabCostMult -= 0.25; }
  else if (k.id === 'agartha') { b.admBonus += 1; b.dipBonus += 1; b.unrestMod -= 2.5; b.siegeDef += 0.25; }
  else if (k.id === 'graustark') { b.siegeDef += 0.25; b.dipBonus += 1; b.moraleBonus += 8; }
  else if (k.id === 'luggnagg') { b.admBonus += 1; b.dipBonus += 1; b.tradeMult += 0.18; b.prestigeMult += 0.20; }
  else if (k.id === 'poseidonis') { b.tradeMult += 0.25; b.admBonus += 1; b.dipBonus += 1; }
  else if (k.id === 'orichalcum') { b.atk += 0.10; b.buildCostMult -= 0.15; b.milBonus += 1; }
  else if (k.id === 'atlas_heg') { b.atk += 0.08; b.siegeDef += 0.20; b.moraleBonus += 10; }
  else if (k.id === 'eumelos') { b.tradeMult += 0.25; b.tradePowMult += 0.25; }
  else if (k.id === 'gadeiros') { b.tradeMult += 0.15; b.siegeDef += 0.15; b.dipBonus += 1; }
  else if (k.id === 'mu_empire') { b.taxMult += 0.15; b.tradeMult += 0.20; b.prestigeMult += 0.25; b.unrestMod -= 1.5; }
  // v2.3 Westeros Realm Traits
  else if (k.id === 'westeros_north') { b.siegeDef += 0.20; b.moraleBonus += 10; b.supplyMult += 0.15; }
  else if (k.id === 'beyond_wall') { b.siegeDef += 0.35; b.moraleBonus += 12; }
  else if (k.id === 'westerlands') { b.taxMult += 0.28; b.tradeMult += 0.15; }
  else if (k.id === 'the_reach') { b.taxMult += 0.25; b.supplyMult += 0.25; b.vassalMult += 0.15; }
  else if (k.id === 'the_vale') { b.siegeDef += 0.40; b.atk += 0.05; }
  else if (k.id === 'riverlands') { b.supplyMult += 0.20; b.tradeMult += 0.15; }
  else if (k.id === 'crownlands') { b.taxMult += 0.18; b.admBonus += 1; b.dipBonus += 1; b.prestigeMult += 0.20; }
  else if (k.id === 'stormlands') { b.moraleBonus += 12; b.siegeDef += 0.25; b.atk += 0.06; }
  else if (k.id === 'dorne') { b.siegeDef += 0.30; b.moraleBonus += 10; b.cavAtk += 0.10; }
  else if (k.id === 'iron_islands') { b.tradeMult += 0.32; b.tradePowMult += 0.35; b.dipBonus += 1; }
  // v2.4 Middle-earth Realm Traits
  else if (k.id === 'gondor') { b.siegeDef += 0.35; b.moraleBonus += 10; }
  else if (k.id === 'rohan') { b.cavAtk += 0.22; b.moraleBonus += 10; }
  else if (k.id === 'mordor') { b.supplyMult += 0.20; b.siegeDef += 0.25; b.atk += 0.08; b.moraleBonus += 8; }
  else if (k.id === 'eriador_shire') { b.taxMult += 0.30; b.unrestMod -= 3.0; }
  else if (k.id === 'rivendell_misty') { b.siegeDef += 0.40; b.admBonus += 1; b.dipBonus += 1; }
  else if (k.id === 'lothlorien_mirkwood') { b.archerAtk += 0.20; b.siegeDef += 0.25; b.unrestMod -= 1.5; }
  else if (k.id === 'erebor_dale') { b.taxMult += 0.24; b.tradeMult += 0.18; b.siegeDef += 0.25; }
  else if (k.id === 'isengard_dunland') { b.siegeAtk += 0.35; b.siegeDef += 0.30; }
  else if (k.id === 'harad_umbar') { b.cavAtk += 0.18; b.tradeMult += 0.28; b.tradePowMult += 0.30; }
  // v2.6 Warhammer Old World Traits
  else if (k.id === 'the_empire') { b.taxMult += 0.16; b.tradeMult += 0.18; b.atk += 0.06; b.admBonus += 1; }
  else if (k.id === 'bretonnia') { b.cavAtk += 0.24; b.moraleBonus += 10; }
  else if (k.id === 'sylvania') { b.siegeDef += 0.35; b.unrestMod -= 2.5; b.supplyMult += 0.15; }
  else if (k.id === 'kislev') { b.siegeDef += 0.38; b.moraleBonus += 12; }
  else if (k.id === 'dwarfs_wem') { b.siegeDef += 0.40; b.taxMult += 0.22; b.atk += 0.06; }
  else if (k.id === 'greenskins') { b.supplyMult += 0.25; b.atk += 0.10; b.moraleBonus += 10; }
  else if (k.id === 'estalia_tilea') { b.tradeMult += 0.32; b.tradePowMult += 0.35; b.dipBonus += 1; }
  else if (k.id === 'norsca') { b.siegeDef += 0.35; b.atk += 0.08; b.tradeMult += 0.18; }

  // Active Royal Decree bonus
  if (k.decree === 'digvijaya') { b.atk += 0.10; b.siegeAtk += 0.12; b.warScoreMult += 0.08; }
  else if (k.decree === 'maritime') { b.tradeMult += 0.22; b.tradePowMult += 0.18; b.buildCostMult -= 0.12; }
  else if (k.decree === 'vidya') { b.admBonus += 1; b.dipBonus += 1; b.unrestMod -= 2.0; b.stabCostMult -= 0.15; }
  else if (k.decree === 'durgapala') { b.siegeDef += 0.25; b.supplyMult += 0.15; b.moraleBonus += 8; b.maintMult -= 0.10; }
  else if (k.decree === 'mudra') { b.warScoreMult += 0.15; b.vassalMult += 0.15; b.coreCostMult -= 0.15; }

  // Monarch Dynasty Trait bonus
  if (k.rulerTrait === 'arts') { b.admBonus += 1; b.unrestMod -= 1.0; }
  else if (k.rulerTrait === 'lion') { b.atk += 0.08; b.moraleBonus += 8; }
  else if (k.rulerTrait === 'merchant') { b.tradeMult += 0.18; b.buildCostMult -= 0.10; }
  else if (k.rulerTrait === 'shadow') { b.dipBonus += 1; b.warScoreMult += 0.12; }
  else if (k.rulerTrait === 'architect') { b.buildCostMult -= 0.15; b.siegeDef += 0.15; }
  else if (k.rulerTrait === 'pious') { b.unrestMod -= 2.5; b.stabCostMult -= 0.18; }
  else if (k.rulerTrait === 'admin') { b.taxMult += 0.14; b.coreCostMult -= 0.12; }
  else if (k.rulerTrait === 'gaja') { b.eleHp += 0.20; b.siegeAtk += 0.10; }

  // Sacred Seat control bonuses (cached via refreshSacredBonuses)
  if (Array.isArray(k.heldSeats)) {
    for (const seat of k.heldSeats) {
      const sb = SACRED_SEAT_BONUSES[seat];
      if (!sb) continue;
      if (sb.taxMult) b.taxMult += sb.taxMult;
      if (sb.tradeMult) b.tradeMult += sb.tradeMult;
      if (sb.tradePowMult) b.tradePowMult += sb.tradePowMult;
      if (sb.supplyMult) b.supplyMult += sb.supplyMult;
      if (sb.siegeDef) b.siegeDef += sb.siegeDef;
      if (sb.moraleBonus) b.moraleBonus += sb.moraleBonus;
      if (sb.unrestMod) b.unrestMod += sb.unrestMod;
    }
  }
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

export function calcEconomy(state, kid, cachedNodes = null, cachedOwned = null) {
  const k = state.kingdoms[kid];
  if (!k || !k.alive) return { tax: 0, trade: 0, goldMine: 0, tribute: 0, armyMaint: 0, fortMaint: 0, loanInt: 0, net: 0, manpowerGain: 0, admGain: 0, dipGain: 0, milGain: 0, provCount: 0, totalDev: 0, forceLimit: 0, totalRegiments: 0 };
  const b = getKingdomBonuses(k);
  const nodes = cachedNodes || computeTradeNodes(state);

  let tax = 0, goldMine = 0, fortMaint = 0, manpowerGain = 0, totalDev = 0, provCount = 0;
  const provList = cachedOwned || state.provinces;
  for (let i = 0; i < provList.length; i++) {
    const p = provList[i];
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
  const weMpMult = clamp(1 - (k.warExhaustion || 0) * 0.025, 0.5, 1.0);
  manpowerGain *= weMpMult;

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

export function recomputeWarScore(state, war) {
  if (!war) return 0;
  let occAtk = 0;
  let occDef = 0;
  for (const p of state.provinces) {
    if (!p.owner || !p.controller || p.owner === p.controller) continue;
    const ownerIsAtk = war.attackers.includes(p.owner);
    const ownerIsDef = war.defenders.includes(p.owner);
    const ctrlIsAtk = war.attackers.includes(p.controller);
    const ctrlIsDef = war.defenders.includes(p.controller);
    if (ownerIsDef && ctrlIsAtk) {
      const base = p.isCapital ? 16 : (3 + Math.min(5, Math.floor((p.tax + p.prod + p.man) / 3)));
      const mult = getKingdomBonuses(state.kingdoms[p.controller]).warScoreMult;
      occAtk += base * mult;
    } else if (ownerIsAtk && ctrlIsDef) {
      const base = p.isCapital ? 16 : (3 + Math.min(5, Math.floor((p.tax + p.prod + p.man) / 3)));
      const mult = getKingdomBonuses(state.kingdoms[p.controller]).warScoreMult;
      occDef += base * mult;
    }
  }
  war.occScore = Math.round(clamp(occAtk - occDef, -100, 100));
  war.battleScore = Math.round(clamp(Number.isFinite(war.battleScore) ? war.battleScore : 0, -40, 40));
  war.score = Math.round(clamp(war.occScore + war.battleScore, -100, 100));
  return war.score;
}

export function computeWarScoreFor(state, war, kid) {
  recomputeWarScore(state, war);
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
  // Chakravartin Hegemony: 30% of total provinces (1,864 of 6,213 in v2.6 Warhammer Old World Globe)
  const targetHegemony = Math.round(state.provinces.length * 0.3);
  if (pProvs.length >= targetHegemony) {
    return { type: 'victory', title: 'Chakravartin of the Globe', reason: `You hold ${pProvs.length} provinces spanning the 1100 CE globe — the Warhammer Old World, Middle-earth, Westeros, Atlantis, Mu, El Dorado, Shambhala, Europe, Africa, Asia, Oceania, and the Americas — supreme sovereign of the world!` };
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

export function getGoverningCap(k = null) {
  const adm = k?.tech?.adm || 0;
  const base = EMPIRE_OVEREXT_THRESHOLD + adm * 250;
  return adm >= 6 ? Math.round(base * 1.25) : base;
}

export function getEmpireOverextension(provCount, k = null) {
  const cap = getGoverningCap(k);
  if (provCount <= cap) return 0;
  return provCount - cap;
}

export function calcKingdomScore(state, kid) {
  const k = state.kingdoms[kid];
  if (!k || !k.alive) return 0;
  const provs = getKingdomProvinces(state, kid);
  const dev = provs.reduce((s, p) => s + p.tax + p.prod + p.man, 0);
  const mil = state.armies.filter(a => a.owner === kid).reduce((s, a) => s + totalSoldiers(a.units), 0);
  return Math.round(dev * 4 + k.prestige * 5 + (k.tech.adm + k.tech.dip + k.tech.mil) * 35 + mil * 0.04);
}
