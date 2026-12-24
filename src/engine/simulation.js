// ---------------------------------------------------------------------------
// MANDALA 1100 — Turn Simulation, Diplomacy Actions, Sieges, Events & AI
// ---------------------------------------------------------------------------
import {
  BUILDINGS, EMPIRE_OVEREXT_THRESHOLD, GENERAL_NAMES, HISTORICAL_EVENTS, RANDOM_EVENTS, SEASONS, TECHS, TERRAIN_INFO,
  UNIT_ORDER, UNIT_TYPES,
} from './constants.js';
import {
  applyBattleResult, autoResolveBattle, createTacticalBattle,
} from './battle.js';
import {
  areEnemies, calcEconomy, checkVictory, clamp, computeTradeNodes,
  emptyUnits, getActiveWarBetween, getDateLabel, getEmpireOverextension, getKingdomBonuses,
  getKingdomProvinces, getNeighbors, makeGeneral, pick, totalSoldiers,
} from './state.js';

export function addLog(state, text, type = 'info') {
  state.chronicle.unshift({ turn: state.turn, date: getDateLabel(state), text, type });
  if (state.chronicle.length > 90) state.chronicle.length = 90;
}

// ---------------------------------------------------------------------------
// PLAYER / KINGDOM ACTIONS
// ---------------------------------------------------------------------------
export function developProvince(state, kid, provId, stat) {
  const k = state.kingdoms[kid];
  const p = state.provinces[provId];
  if (!k || !p || p.owner !== kid || p.controller !== kid) return { ok: false, msg: 'Must own & control province.' };
  const cur = p[stat];
  if (cur >= 12) return { ok: false, msg: 'Already maximally developed.' };
  const tInfo = TERRAIN_INFO[p.terrain] || TERRAIN_INFO.Plains;
  const cost = Math.round((32 + cur * 10) * tInfo.devCost);
  const mpKey = stat === 'tax' ? 'adm' : (stat === 'prod' ? 'dip' : 'mil');
  if (k[mpKey] < cost) return { ok: false, msg: `Need ${cost} ${mpKey.toUpperCase()}.` };
  k[mpKey] -= cost;
  p[stat] = cur + 1;
  k.prestige = clamp(k.prestige + 0.5, 0, 100);
  return { ok: true, msg: `Developed ${p.name} ${stat} to ${p[stat]} (-${cost} ${mpKey.toUpperCase()}).` };
}

export function coreProvince(state, kid, provId) {
  const k = state.kingdoms[kid];
  const p = state.provinces[provId];
  if (!k || !p || p.owner !== kid) return { ok: false, msg: 'Not your province.' };
  if (p.core[kid]) return { ok: false, msg: 'Already a core province.' };
  const b = getKingdomBonuses(k);
  const claimDisc = k.claims[provId] ? 0.65 : 1.0;
  const dev = p.tax + p.prod + p.man;
  const cost = Math.max(15, Math.round(dev * 6.5 * b.coreCostMult * claimDisc));
  if (k.adm < cost) return { ok: false, msg: `Need ${cost} ADM.` };
  k.adm -= cost;
  p.core[kid] = true;
  p.autonomy = Math.min(p.autonomy, 20);
  p.unrest = Math.max(0, p.unrest - 15);
  return { ok: true, msg: `${p.name} integrated as a core (-${cost} ADM).` };
}

export function buildStructure(state, kid, provId, bldId) {
  const k = state.kingdoms[kid];
  const p = state.provinces[provId];
  const def = BUILDINGS[bldId];
  if (!k || !p || !def || p.owner !== kid || p.controller !== kid) return { ok: false, msg: 'Must own & control province.' };
  const cur = p.buildings[bldId] || 0;
  if (cur >= def.max) return { ok: false, msg: `${def.short} already at max level.` };
  const b = getKingdomBonuses(k);
  const timberDisc = p.good === 'Timber' ? 0.90 : 1.0;
  const cost = Math.round((def.baseCost + cur * def.costStep) * b.buildCostMult * timberDisc);
  if (k.gold < cost) return { ok: false, msg: `Need ${cost} Gold.` };
  k.gold -= cost;
  p.buildings[bldId] = cur + 1;
  if (bldId === 'fort') p.fort = p.buildings.fort;
  return { ok: true, msg: `Built ${def.short} Lv.${cur + 1} in ${p.name} (-${cost}g).` };
}

export function recruitRegiment(state, kid, provId, unitType, existingArmyId = null) {
  const k = state.kingdoms[kid];
  const p = state.provinces[provId];
  const u = UNIT_TYPES[unitType];
  if (!k || !p || !u || p.owner !== kid || p.controller !== kid) return { ok: false, msg: 'Must recruit in owned province.' };
  const barrackDisc = 1 - p.buildings.barracks * 0.12;
  const eleLocal = unitType === 'elephant' && p.good === 'Elephants' ? 0.78 : 1;
  const horseLocal = (unitType === 'lcab' || unitType === 'hcab') && p.good === 'Horses' ? 0.85 : 1;
  const cost = Math.max(12, Math.round(u.cost * barrackDisc * eleLocal * horseLocal));
  if (k.gold < cost) return { ok: false, msg: `Need ${cost} Gold.` };
  if (k.manpower < u.manpower) return { ok: false, msg: `Need ${u.manpower} Manpower.` };
  k.gold -= cost;
  k.manpower -= u.manpower;

  let army = existingArmyId ? state.armies.find(a => a.id === existingArmyId && a.owner === kid) : null;
  if (!army) army = state.armies.find(a => a.owner === kid && a.provId === provId);
  if (!army) {
    army = {
      id: state.nextArmyId++,
      owner: kid,
      name: `${p.name} Levy`,
      provId,
      units: emptyUnits(),
      morale: 90,
      movesLeft: 1,
      maxMoves: 3,
      stance: 'march',
      general: makeGeneral(null, 1),
      acted: false,
    };
    state.armies.push(army);
  }
  army.units[unitType] = (army.units[unitType] || 0) + u.size;
  return { ok: true, msg: `Raised ${u.name} in ${p.name} (-${cost}g).`, army };
}

export function researchTech(state, kid, branch) {
  const k = state.kingdoms[kid];
  if (!k) return { ok: false, msg: 'Invalid kingdom.' };
  const nextTier = (k.tech[branch] || 0) + 1;
  const list = TECHS[branch];
  const node = list.find(t => t.tier === nextTier);
  if (!node) return { ok: false, msg: 'Max tier reached.' };
  const aheadYears = Math.max(0, node.year - state.year);
  const cost = Math.round(node.cost + aheadYears * 3.5);
  if (k[branch] < cost) return { ok: false, msg: `Need ${cost} ${branch.toUpperCase()}.` };
  k[branch] -= cost;
  k.tech[branch] = nextTier;
  k.prestige = clamp(k.prestige + 6, 0, 100);
  if (kid === state.playerId) addLog(state, `${k.name} unlocked ${node.name} (${branch.toUpperCase()} Lv.${nextTier}).`, 'royal');
  return { ok: true, msg: `Unlocked ${node.name}!` };
}

export function boostStability(state, kid) {
  const k = state.kingdoms[kid];
  if (!k || k.stab >= 3) return { ok: false, msg: 'Stability is already at +3.' };
  const b = getKingdomBonuses(k);
  const cost = Math.round((85 + Math.max(0, k.stab) * 35) * b.stabCostMult);
  if (k.adm < cost) return { ok: false, msg: `Need ${cost} ADM.` };
  k.adm -= cost;
  k.stab++;
  return { ok: true, msg: `Stability raised to ${k.stab >= 0 ? '+' : ''}${k.stab} (-${cost} ADM).` };
}

export function suppressUnrest(state, kid, provId) {
  const k = state.kingdoms[kid];
  const p = state.provinces[provId];
  if (!k || !p || p.owner !== kid) return { ok: false, msg: 'Not your province.' };
  if (p.unrest <= 0) return { ok: false, msg: 'Province is peaceful.' };
  if (k.mil < 30) return { ok: false, msg: 'Need 30 MIL.' };
  k.mil -= 30;
  p.unrest = Math.max(0, p.unrest - 35);
  return { ok: true, msg: `Harsh treatment lowered unrest in ${p.name} by 35%.` };
}

export function takeLoan(state, kid) {
  const k = state.kingdoms[kid];
  if (!k || k.loans >= 6) return { ok: false, msg: 'Max 6 loans reached.' };
  k.loans++;
  k.gold += 140;
  return { ok: true, msg: 'Borrowed 140 Gold from merchant bankers (3.5g interest/turn).' };
}

export function repayLoan(state, kid) {
  const k = state.kingdoms[kid];
  if (!k || k.loans <= 0) return { ok: false, msg: 'No active loans.' };
  if (k.gold < 140) return { ok: false, msg: 'Need 140 Gold to repay.' };
  k.gold -= 140;
  k.loans--;
  return { ok: true, msg: 'Repaid a royal loan.' };
}

export function hireGeneral(state, kid, armyId) {
  const k = state.kingdoms[kid];
  const a = state.armies.find(x => x.id === armyId && x.owner === kid);
  if (!k || !a) return { ok: false, msg: 'Army not found.' };
  if (k.mil < 40) return { ok: false, msg: 'Need 40 MIL.' };
  k.mil -= 40;
  a.general = makeGeneral(null, 2);
  return { ok: true, msg: `Appointed ${a.general.name} (${a.general.command}/${a.general.tactics}, ${a.general.trait}).` };
}

export function moveArmy(state, armyId, destProvId) {
  const army = state.armies.find(a => a.id === armyId);
  if (!army) return { ok: false, msg: 'Army not found.' };
  const from = state.provinces[army.provId];
  const to = state.provinces[destProvId];
  if (!from || !to) return { ok: false, msg: 'Invalid destination.' };
  if (!from.adj.includes(destProvId)) return { ok: false, msg: 'Must move to an adjacent province.' };
  const tInfo = TERRAIN_INFO[to.terrain] || TERRAIN_INFO.Plains;
  const seasonPen = state.turnsPerYear === 4 && state.seasonIdx === 1 ? 0.35 : 0; // Monsoon!
  const moveCost = Math.max(0.6, tInfo.moveCost + seasonPen);
  if (army.movesLeft < moveCost && army.movesLeft < 0.8) {
    return { ok: false, msg: 'Not enough movement points this turn.' };
  }

  // Permission check: own, vassal, ally, at war, or military access against rebels
  const targetOwner = to.owner;
  const allowed = targetOwner === army.owner ||
    to.controller === army.owner ||
    state.kingdoms[targetOwner]?.vassalOf === army.owner ||
    state.kingdoms[army.owner]?.allies?.[targetOwner] ||
    areEnemies(state, army.owner, targetOwner) ||
    targetOwner === 'rebels';

  if (!allowed) {
    return { ok: false, msg: `At peace with ${state.kingdoms[targetOwner]?.name || targetOwner}. Declare War or ally first.` };
  }

  army.provId = destProvId;
  army.movesLeft = Math.max(0, +(army.movesLeft - moveCost).toFixed(2));
  army.stance = 'march';

  // Merge friendly armies in same province automatically (keeps map clean!)
  const otherFriend = state.armies.find(a => a.id !== army.id && a.owner === army.owner && a.provId === destProvId);
  if (otherFriend && army.owner !== state.playerId) {
    for (const id of UNIT_ORDER) otherFriend.units[id] += army.units[id] || 0;
    otherFriend.movesLeft = Math.min(otherFriend.movesLeft, army.movesLeft);
    state.armies = state.armies.filter(a => a.id !== army.id);
    return { ok: true, msg: `Merged armies in ${to.name}.`, merged: true };
  }

  // Check enemy army clash!
  const enemyArmy = state.armies.find(a => a.provId === destProvId && a.owner !== army.owner && (areEnemies(state, army.owner, a.owner) || a.owner === 'rebels' || army.owner === 'rebels'));
  if (enemyArmy) {
    if (army.owner === state.playerId || enemyArmy.owner === state.playerId) {
      state.pendingBattle = { atkArmyId: army.id, defArmyId: enemyArmy.id, provId: destProvId };
      return { ok: true, battle: true, msg: `Enemy host encountered at ${to.name}!` };
    } else {
      const res = autoResolveBattle(state, army, enemyArmy, to);
      applyBattleResult(state, army, enemyArmy, to, res);
      return { ok: true, battleResolved: true };
    }
  }

  // Start occupation / siege if entering enemy-controlled province!
  if (areEnemies(state, army.owner, to.controller) || (to.controller === 'rebels' && army.owner !== 'rebels') || (army.owner === 'rebels' && to.controller !== 'rebels')) {
    if (to.fort <= 0) {
      captureProvinceControl(state, to, army.owner);
      return { ok: true, captured: true, msg: `${army.name} captured undefended ${to.name}!` };
    } else if (!to.siege || to.siege.attacker !== army.owner) {
      const b = getKingdomBonuses(state.kingdoms[army.owner]);
      const defB = getKingdomBonuses(state.kingdoms[to.controller]);
      const needed = Math.max(1, Math.round((to.fort + 1) * defB.siegeDef / b.siegeAtk));
      to.siege = { attacker: army.owner, progress: 0, needed };
      return { ok: true, siege: true, msg: `Laid siege to ${to.name} Citadel (Lv.${to.fort}, ${needed} turns).` };
    }
  }

  // Liberate occupied friendly province
  if (to.owner === army.owner && to.controller !== army.owner && !to.siege) {
    to.controller = army.owner;
    return { ok: true, msg: `Liberated ${to.name}!` };
  }

  return { ok: true, msg: `${army.name} marched to ${to.name}.` };
}

export function assaultSiege(state, armyId) {
  const army = state.armies.find(a => a.id === armyId);
  if (!army) return { ok: false, msg: 'Army missing.' };
  const p = state.provinces[army.provId];
  if (!p || !p.siege || p.siege.attacker !== army.owner) return { ok: false, msg: 'Not besieging this province.' };
  const men = totalSoldiers(army.units);
  const garrison = 320 + p.fort * 360;
  if (men < garrison * 1.15) return { ok: false, msg: `Need at least ${Math.ceil(garrison * 1.15)} troops to storm Fort Lv.${p.fort}.` };
  const lossRatio = clamp(garrison / (men * 2.1), 0.14, 0.42);
  let lost = 0;
  for (const id of UNIT_ORDER) {
    const l = Math.round((army.units[id] || 0) * lossRatio);
    army.units[id] = Math.max(0, (army.units[id] || 0) - l);
    lost += l;
  }
  army.morale = Math.max(30, army.morale - 15);
  captureProvinceControl(state, p, army.owner);
  return { ok: true, msg: `Stormed ${p.name}! Garrison fell (${lost} casualties).` };
}

export function captureProvinceControl(state, p, captor) {
  const oldCtrl = p.controller;
  p.siege = null;
  if (captor === 'rebels') {
    p.controller = 'rebels';
    p.unrest = 20;
    addLog(state, `Rebels seized ${p.name}!`, 'warn');
    return;
  }
  if (oldCtrl === 'rebels') {
    p.controller = p.owner;
    p.unrest = 10;
    return;
  }
  p.controller = captor;
  const war = getActiveWarBetween(state, captor, p.owner);
  if (war) {
    const swing = p.isCapital ? 14 : (3 + Math.min(5, Math.floor((p.tax + p.prod + p.man) / 3)));
    const isAtk = war.attackers.includes(captor);
    war.score = clamp(war.score + (isAtk ? swing : -swing), -100, 100);
  }
  if (captor === state.playerId || p.owner === state.playerId) {
    addLog(state, `${state.kingdoms[captor]?.name || captor} occupied ${p.name}${p.isCapital ? ' (CAPITAL!)' : ''}.`, 'war');
  }
}

export function mergeArmiesAtProvince(state, kid, provId) {
  const list = state.armies.filter(a => a.owner === kid && a.provId === provId);
  if (list.length < 2) return { ok: false, msg: 'Need 2+ armies here.' };
  const main = list[0];
  for (let i = 1; i < list.length; i++) {
    const sub = list[i];
    for (const id of UNIT_ORDER) main.units[id] = (main.units[id] || 0) + (sub.units[id] || 0);
    main.movesLeft = Math.min(main.movesLeft, sub.movesLeft);
    state.armies = state.armies.filter(a => a.id !== sub.id);
  }
  return { ok: true, msg: `Consolidated armies in ${state.provinces[provId].name}.` };
}

// ---------------------------------------------------------------------------
// DIPLOMACY ACTIONS (EU4 Style!)
// ---------------------------------------------------------------------------
export function sendGift(state, from, to) {
  const ka = state.kingdoms[from], kb = state.kingdoms[to];
  if (!ka || !kb || ka.gold < 60) return { ok: false, msg: 'Need 60 Gold.' };
  ka.gold -= 60;
  kb.gold += 60;
  ka.relations[to] = clamp((ka.relations[to] || 0) + 32, -200, 200);
  kb.relations[from] = clamp((kb.relations[from] || 0) + 32, -200, 200);
  return { ok: true, msg: `Sent 60g gift to ${kb.name} (+32 opinion).` };
}

export function improveRelations(state, from, to) {
  const ka = state.kingdoms[from], kb = state.kingdoms[to];
  if (!ka || !kb || ka.dip < 20) return { ok: false, msg: 'Need 20 DIP.' };
  ka.dip -= 20;
  ka.relations[to] = clamp((ka.relations[to] || 0) + 24, -200, 200);
  kb.relations[from] = clamp((kb.relations[from] || 0) + 24, -200, 200);
  return { ok: true, msg: `Envoys improved standing with ${kb.name} (+24 opinion).` };
}

export function forgeAlliance(state, from, to) {
  const ka = state.kingdoms[from], kb = state.kingdoms[to];
  if (!ka || !kb || areEnemies(state, from, to)) return { ok: false, msg: 'Cannot ally while at war.' };
  if (ka.allies[to]) return { ok: false, msg: 'Already allied.' };
  if (Object.keys(ka.allies).length >= 4) return { ok: false, msg: 'Max 4 alliances.' };
  const op = ka.relations[to] || 0;
  if (op < 35) return { ok: false, msg: `Need +35 opinion (currently ${op}). Send a gift or envoys.` };
  ka.allies[to] = true;
  kb.allies[from] = true;
  ka.relations[to] = clamp(op + 25, -200, 200);
  kb.relations[from] = clamp((kb.relations[from] || 0) + 25, -200, 200);
  addLog(state, `${ka.name} forged an alliance with ${kb.name}.`, 'diplomacy');
  return { ok: true, msg: `Allied with ${kb.name}!` };
}

export function breakAlliance(state, from, to) {
  const ka = state.kingdoms[from], kb = state.kingdoms[to];
  if (!ka || !kb || !ka.allies[to]) return { ok: false, msg: 'Not allied.' };
  delete ka.allies[to];
  delete kb.allies[from];
  ka.relations[to] = clamp((ka.relations[to] || 0) - 40, -200, 200);
  kb.relations[from] = clamp((kb.relations[from] || 0) - 40, -200, 200);
  return { ok: true, msg: `Ended alliance with ${kb.name}.` };
}

export function fabricateClaim(state, from, provId) {
  const ka = state.kingdoms[from];
  const p = state.provinces[provId];
  if (!ka || !p || p.owner === from) return { ok: false, msg: 'Invalid target.' };
  if (ka.claims[provId]) return { ok: false, msg: 'Claim already forged.' };
  const cost = ka.tech.dip >= 2 ? 25 : 30;
  if (ka.dip < cost) return { ok: false, msg: `Need ${cost} DIP.` };
  ka.dip -= cost;
  ka.claims[provId] = true;
  const kb = state.kingdoms[p.owner];
  if (kb) {
    kb.relations[from] = clamp((kb.relations[from] || 0) - 12, -200, 200);
  }
  return { ok: true, msg: `Claim fabricated on ${p.name} (-35% Coring cost, valid CB!).` };
}

export function demandVassalage(state, from, to) {
  const ka = state.kingdoms[from], kb = state.kingdoms[to];
  if (!ka || !kb || kb.vassalOf) return { ok: false, msg: 'Target already a vassal.' };
  if (areEnemies(state, from, to)) return { ok: false, msg: 'End war first.' };
  const op = ka.relations[to] || 0;
  const myCount = getKingdomProvinces(state, from).length;
  const thCount = getKingdomProvinces(state, to).length;
  if (thCount > 6 || myCount < thCount * 3) return { ok: false, msg: `${kb.name} is too large to peacefully vassalize.` };
  if (op < 95) return { ok: false, msg: `Need +95 opinion (currently ${op}).` };
  kb.vassalOf = from;
  ka.allies[to] = true;
  kb.allies[from] = true;
  addLog(state, `${kb.name} swore fealty as a tributary vassal of ${ka.name}.`, 'diplomacy');
  return { ok: true, msg: `${kb.name} accepted vassalage!` };
}

export function declareWar(state, from, to, cb = 'Conquest') {
  const ka = state.kingdoms[from], kb = state.kingdoms[to];
  if (!ka || !kb || !kb.alive || from === to) return { ok: false, msg: 'Invalid target.' };
  if (areEnemies(state, from, to)) return { ok: false, msg: 'Already at war.' };
  const truceEnd = ka.truces[to] || 0;
  if (state.turn < truceEnd) return { ok: false, msg: `Truce active until turn ${truceEnd}.` };

  delete ka.allies[to];
  delete kb.allies[from];
  ka.relations[to] = clamp((ka.relations[to] || 0) - 85, -200, 200);
  kb.relations[from] = clamp((kb.relations[from] || 0) - 85, -200, 200);

  // Pull defender's defensive allies (skip player if AI declares on player's ally only when reasonable)
  const defenders = [to];
  for (const allyId of Object.keys(kb.allies)) {
    const al = state.kingdoms[allyId];
    if (al && al.alive && allyId !== from && !areEnemies(state, from, allyId) && (al.relations[to] || 0) >= 20) {
      defenders.push(allyId);
    }
  }
  const attackers = [from];
  // Call vassals to war
  for (const other of Object.values(state.kingdoms)) {
    if (other.alive && other.vassalOf === from && !defenders.includes(other.id)) attackers.push(other.id);
    if (other.alive && other.vassalOf === to && !attackers.includes(other.id) && !defenders.includes(other.id)) defenders.push(other.id);
  }

  state.wars.push({
    id: state.nextWarId++,
    attackers, defenders, cb,
    startTurn: state.turn,
    score: 0,
    battles: 0,
  });

  if (from === state.playerId || to === state.playerId || defenders.includes(state.playerId)) {
    addLog(state, `WAR! ${ka.name} declared ${cb} War on ${kb.name}${defenders.length > 1 ? ` (+${defenders.length - 1} allies)` : ''}!`, 'war');
  }
  return { ok: true, msg: `War declared on ${kb.name}!` };
}

export function negotiatePeace(state, proposer, target, terms = {}) {
  const war = getActiveWarBetween(state, proposer, target);
  if (!war) return { ok: false, msg: 'No active war.' };
  const isAtk = war.attackers.includes(proposer);
  const myScore = isAtk ? war.score : -war.score;
  const demandedProvs = terms.provinces || [];
  const gold = Math.max(0, terms.gold || 0);
  const vassalize = !!terms.vassalize;

  let cost = 0;
  for (const pid of demandedProvs) {
    const p = state.provinces[pid];
    if (!p || p.owner !== target) continue;
    cost += p.isCapital ? 26 : (6 + Math.round((p.tax + p.prod + p.man) * 0.9));
  }
  cost += Math.round(gold / 18);
  if (vassalize) cost += 55;

  // Check AI willingness if proposer is player
  if (proposer === state.playerId) {
    const warTurns = state.turn - war.startTurn;
    const leniency = Math.min(20, warTurns * 1.8);
    if (cost > myScore + leniency && !(cost === 0 && myScore >= -18)) {
      return { ok: false, msg: `${state.kingdoms[target].name} refuses! Demand costs ${cost} WS (you have ${myScore} WS + ${Math.round(leniency)} exhaustion).` };
    }
  }

  // Apply peace terms
  const kp = state.kingdoms[proposer];
  const kt = state.kingdoms[target];
  for (const pid of demandedProvs) {
    const p = state.provinces[pid];
    if (!p || p.owner !== target) continue;
    p.owner = proposer;
    p.controller = proposer;
    p.siege = null;
    p.unrest = Math.min(55, 22 + (kp.claims[pid] ? -10 : 8));
    p.autonomy = kp.claims[pid] ? 35 : 65;
    if (kp.claims[pid]) p.core[proposer] = false;
    delete kp.claims[pid];
    if (proposer === state.playerId) state.stats.provsConquered++;
  }
  if (gold > 0) {
    const pay = Math.min(gold, Math.max(0, kt.gold + 100));
    kt.gold = Math.max(0, kt.gold - pay);
    kp.gold += pay;
  }
  if (vassalize && kt.alive) {
    kt.vassalOf = proposer;
    kp.allies[target] = true;
    kt.allies[proposer] = true;
  }

  // Restore any non-ceded occupied provinces
  for (const p of state.provinces) {
    if ((war.attackers.includes(p.owner) && war.defenders.includes(p.controller)) ||
        (war.defenders.includes(p.owner) && war.attackers.includes(p.controller))) {
      p.controller = p.owner;
      p.siege = null;
    }
  }

  // Reassign capitals if lost / mark defeated if 0 provs
  for (const kid of [...war.attackers, ...war.defenders]) {
    const k = state.kingdoms[kid];
    if (!k) continue;
    const owned = getKingdomProvinces(state, kid);
    if (owned.length === 0) {
      k.alive = false;
      k.capital = -1;
      state.armies = state.armies.filter(a => a.owner !== kid);
      addLog(state, `${k.name} has been completely annexed!`, 'royal');
    } else if (!owned.some(p => p.id === k.capital)) {
      const nc = owned.sort((a, b) => (b.tax + b.prod + b.man) - (a.tax + a.prod + a.man))[0];
      k.capital = nc.id;
      nc.isCapital = true;
    }
  }

  // Set Truces
  const truceEnd = state.turn + (state.turnsPerYear === 4 ? 12 : 4);
  for (const a of war.attackers) {
    for (const d of war.defenders) {
      if (state.kingdoms[a]) state.kingdoms[a].truces[d] = truceEnd;
      if (state.kingdoms[d]) state.kingdoms[d].truces[a] = truceEnd;
    }
  }

  // Remove war
  state.wars = state.wars.filter(w => w.id !== war.id);
  if (proposer === state.playerId && cost > 0) {
    kp.prestige = clamp(kp.prestige + 10, 0, 100);
    state.stats.warsWon++;
  }
  addLog(state, `PEACE: ${kp.name} signed treaty with ${kt.name}${demandedProvs.length ? ` taking ${demandedProvs.length} province(s)` : ''}${vassalize ? ', vassalizing them' : ''}${gold ? `, +${gold}g` : ''}.`, 'diplomacy');
  return { ok: true, msg: 'Peace treaty signed!' };
}

// ---------------------------------------------------------------------------
// END TURN / SEASON TICK + AI TURN
// ---------------------------------------------------------------------------
export function endTurn(state) {
  if (state.pendingBattle || state.pendingEvent) {
    return { ok: false, msg: 'Resolve active battle or royal event first.' };
  }

  // 1. Advance date
  state.turn++;
  let isNewYear = false;
  if (state.turnsPerYear === 4) {
    state.seasonIdx = (state.seasonIdx + 1) % 4;
    if (state.seasonIdx === 0) { state.year++; isNewYear = true; }
  } else {
    state.year++;
    isNewYear = true;
    state.seasonIdx = (state.year % 2 === 0) ? 0 : 2;
  }

  const isMonsoon = state.turnsPerYear === 4 && state.seasonIdx === 1;
  const nodes = computeTradeNodes(state);

  // 2. Economy & Monarch Points for every living kingdom
  for (const k of Object.values(state.kingdoms)) {
    if (!k.alive) continue;
    const eco = calcEconomy(state, k.id, nodes);
    k.gold += eco.net;
    k.manpower = clamp(k.manpower + eco.manpowerGain, 0, Math.max(5000, eco.totalDev * 680));
    k.adm = Math.min(999, k.adm + eco.admGain);
    k.dip = Math.min(999, k.dip + eco.dipGain);
    k.mil = Math.min(999, k.mil + eco.milGain);
    k.prestige = clamp(k.prestige - 0.15, 0, 100);
    if (k.gold < -60 && k.loans < 6) {
      k.loans++; k.gold += 140;
      if (k.id === state.playerId) addLog(state, 'Royal treasury insolvent — forced merchant loan (+140g).', 'warn');
    }
    // Natural opinion drift toward 0
    for (const otherId of Object.keys(k.relations)) {
      if (k.relations[otherId] > 15) k.relations[otherId] -= 0.4;
      else if (k.relations[otherId] < -15) k.relations[otherId] += 0.4;
    }
  }

  // 3. Province Updates: Autonomy decay, Unrest & Rebel Uprisings, Sieges
  for (const p of state.provinces) {
    if (p.owner === 'rebels' || p.controller === 'rebels') continue;
    const k = state.kingdoms[p.owner];
    if (!k || !k.alive) continue;
    const b = getKingdomBonuses(k);

    if (p.core[p.owner]) {
      p.autonomy = Math.max(0, p.autonomy - (p.owner === p.controller ? 1.6 : 0));
    }
    let unrestDelta = -1.6 + b.unrestMod - p.buildings.temple * 2.5;
    if (!p.core[p.owner]) unrestDelta += 3.8;
    if (p.rel !== k.rel) unrestDelta += 2.0;
    if (p.cul !== k.cul) unrestDelta += 1.0;
    if (p.controller !== p.owner) unrestDelta += 1.0;
    p.unrest = clamp(p.unrest + unrestDelta, 0, 100);

    // Rebel uprising at 100% unrest!
    if (p.unrest >= 100 && !state.armies.some(a => a.provId === p.id && a.owner === 'rebels')) {
      p.unrest = 25;
      const rUnits = emptyUnits();
      rUnits.spear = 2 * UNIT_TYPES.spear.size;
      rUnits.sword = 1 * UNIT_TYPES.sword.size;
      rUnits.archer = 1 * UNIT_TYPES.archer.size;
      state.armies.push({
        id: state.nextArmyId++,
        owner: 'rebels',
        name: `${p.name} Rebels`,
        provId: p.id,
        units: rUnits,
        morale: 75,
        movesLeft: 1,
        maxMoves: 2,
        stance: 'march',
        general: { name: 'Rebel Leader', command: 2, tactics: 2, trait: 'Iron Wall' },
        acted: false,
      });
      addLog(state, `REBELLION! Peasants & nobles rose up in ${p.name}!`, 'warn');
    }

    // Active Sieges
    if (p.siege) {
      const besieger = state.armies.find(a => a.provId === p.id && a.owner === p.siege.attacker);
      if (!besieger) {
        p.siege = null;
      } else {
        const sizeBonus = totalSoldiers(besieger.units) >= 1800 ? 1 : 0.6;
        const monsoonSlow = isMonsoon ? 0.7 : 1;
        p.siege.progress += sizeBonus * monsoonSlow;
        if (p.siege.progress >= p.siege.needed) {
          captureProvinceControl(state, p, p.siege.attacker);
        }
      }
    }
  }

  // 4. Armies: Refresh moves, Reinforce in friendly territory, Attrition in harsh terrain/monsoon
  for (const a of [...state.armies]) {
    if (a.owner === 'rebels') { a.movesLeft = 1; continue; }
    const k = state.kingdoms[a.owner];
    const p = state.provinces[a.provId];
    if (!k || !k.alive || !p) { state.armies = state.armies.filter(x => x.id !== a.id); continue; }
    const b = getKingdomBonuses(k);
    a.movesLeft = a.maxMoves;
    a.acted = false;

    const men = totalSoldiers(a.units);
    const tInfo = TERRAIN_INFO[p.terrain] || TERRAIN_INFO.Plains;
    const supplyLimit = (tInfo.supply + p.buildings.stepwell * 4 + (p.river ? 3 : 0) + (p.good === 'Rice' ? 4 : 0)) * b.supplyMult * 1000 * 0.45;
    let attr = 0;
    if (p.controller !== a.owner) {
      attr += tInfo.attr * (isMonsoon ? 1.8 : 1.0) * (p.buildings.stepwell > 0 ? 0.55 : 1.0);
    }
    if (men > supplyLimit) attr += 0.04;
    if (attr > 0.005) {
      for (const id of UNIT_ORDER) {
        a.units[id] = Math.max(0, Math.round((a.units[id] || 0) * (1 - attr)));
      }
    } else if (p.controller === a.owner) {
      // Friendly reinforcement & morale recovery
      a.morale = Math.min(100, a.morale + 14);
      if (k.manpower > 200) {
        for (const id of UNIT_ORDER) {
          const cur = a.units[id] || 0;
          const cap = UNIT_TYPES[id].size;
          const rem = cur % cap;
          if (cur > 0 && rem > 0 && rem < cap) {
            const need = Math.min(cap - rem, Math.round(cap * 0.25), k.manpower);
            a.units[id] += need;
            k.manpower -= need;
          }
        }
      }
    }
    if (totalSoldiers(a.units) < 80) state.armies = state.armies.filter(x => x.id !== a.id);
  }

  // 4b. Dynamic Succession & Disloyal Governor Check (yearly; crises strike empires > 250 provs!)
  if (isNewYear) {
    tickSuccessionAndGovernors(state);
  }

  // 5. Run Smart AI Kingdoms
  runAITurns(state);

  // 6. Check Historical & Random Events for Player
  if (!state.pendingEvent) maybeTriggerEvent(state);

  // 7. Check Victory / 1200 CE End
  state.victory = checkVictory(state);

  return { ok: true, pendingBattle: !!state.pendingBattle, pendingEvent: !!state.pendingEvent, victory: state.victory };
}

function runAITurns(state) {
  const aiList = Object.values(state.kingdoms).filter(k => k.alive && k.id !== state.playerId);
  for (const k of aiList) {
    // 1. Tech up if affordable
    for (const br of ['mil', 'adm', 'dip']) {
      const next = TECHS[br].find(t => t.tier === (k.tech[br] || 0) + 1);
      if (next && k[br] >= next.cost + Math.max(0, next.year - state.year) * 3.5) {
        researchTech(state, k.id, br);
      }
    }

    const owned = getKingdomProvinces(state, k.id);
    if (owned.length === 0) { k.alive = false; continue; }

    // 2. Core newly conquered provinces
    const uncore = owned.find(p => !p.core[k.id]);
    if (uncore && k.adm >= 55) coreProvince(state, k.id, uncore.id);

    // 3. Build economy/forts when treasury healthy
    if (k.gold >= 115) {
      const target = pick(owned);
      if (target && target.buildings.market < 1) buildStructure(state, k.id, target.id, 'market');
      else if (target && target.buildings.stepwell < 1) buildStructure(state, k.id, target.id, 'stepwell');
      else if (target && target.isCapital && target.buildings.fort < 3) buildStructure(state, k.id, target.id, 'fort');
    }

    // 4. Recruit balanced armies up to force limit
    const eco = calcEconomy(state, k.id);
    if (k.gold >= 60 && k.manpower >= 600 && eco.totalRegiments < Math.min(eco.forceLimit, 20)) {
      const spawn = state.provinces[k.capital] || owned[0];
      const uType = eco.totalRegiments % 4 === 0 ? 'spear' : (eco.totalRegiments % 4 === 1 ? 'sword' : (eco.totalRegiments % 4 === 2 ? 'archer' : (k.gold > 110 && owned.length >= 10 ? 'elephant' : 'lcab')));
      recruitRegiment(state, k.id, spawn.id, uType);
    }

    // 5. Diplomatic opportunism: rarely declare war on weaker neighbor when strong & peaceful
    const myWars = state.wars.filter(w => w.attackers.includes(k.id) || w.defenders.includes(k.id));
    if (myWars.length === 0 && k.gold > 40 && Math.random() < (state.difficulty === 'hard' ? 0.055 : 0.032)) {
      const myPow = state.armies.filter(a => a.owner === k.id).reduce((s, a) => s + totalSoldiers(a.units), 0);
      const nbs = getNeighbors(state, k.id).filter(nid => {
        const nk = state.kingdoms[nid];
        if (!nk || !nk.alive || k.allies[nid] || nk.vassalOf === k.id || state.turn < (k.truces[nid] || 0)) return false;
        const rel = k.relations[nid] || 0;
        const nPow = state.armies.filter(a => a.owner === nid).reduce((s, a) => s + totalSoldiers(a.units), 0);
        return rel < -10 && myPow > nPow * 1.15;
      });
      if (nbs.length > 0) {
        declareWar(state, k.id, pick(nbs), 'Conquest');
      }
    }

    // 6. AI Peace offers if winning or exhausted
    for (const w of [...myWars]) {
      const isAtk = w.attackers.includes(k.id);
      const score = isAtk ? w.score : -w.score;
      const foes = isAtk ? w.defenders : w.attackers;
      const foeId = foes[0];
      if (!foeId || foeId === state.playerId) continue; // player chooses when to accept peace
      if (score >= 42 || (state.turn - w.startTurn > 16 && score >= 12)) {
        const occ = state.provinces.filter(p => p.owner === foeId && p.controller === k.id).slice(0, 3).map(p => p.id);
        negotiatePeace(state, k.id, foeId, { provinces: occ, gold: score >= 30 ? 45 : 0 });
      }
    }

    // 7. Move AI Armies!
    const myArmies = state.armies.filter(a => a.owner === k.id);
    for (const a of myArmies) {
      if (state.pendingBattle) break; // wait for player tactical battle
      const curP = state.provinces[a.provId];
      if (!curP || curP.siege?.attacker === k.id) continue; // stay to finish siege

      // Enemy target or rebel target
      const foeIds = new Set(['rebels']);
      for (const w of state.wars) {
        if (w.attackers.includes(k.id)) w.defenders.forEach(d => foeIds.add(d));
        if (w.defenders.includes(k.id)) w.attackers.forEach(d => foeIds.add(d));
      }
      const enemyTargets = state.provinces.filter(p => foeIds.has(p.controller) && (p.owner === k.id || foeIds.has(p.owner)));
      if (enemyTargets.length > 0) {
        // Move 1 step closer to nearest enemy province
        enemyTargets.sort((u, v) => Math.hypot(u.x - curP.x, u.y - curP.y) - Math.hypot(v.x - curP.x, v.y - curP.y));
        const goal = enemyTargets[0];
        const step = curP.adj.map(id => state.provinces[id])
          .filter(np => np.owner === k.id || np.controller === k.id || foeIds.has(np.owner) || foeIds.has(np.controller))
          .sort((u, v) => Math.hypot(u.x - goal.x, u.y - goal.y) - Math.hypot(v.x - goal.x, v.y - goal.y))[0];
        if (step) moveArmy(state, a.id, step.id);
      } else if (curP.id !== k.capital && Math.random() < 0.25) {
        // Patrol near capital
        const cap = state.provinces[k.capital];
        if (cap) {
          const step = curP.adj.map(id => state.provinces[id]).filter(np => np.owner === k.id)
            .sort((u, v) => Math.hypot(u.x - cap.x, u.y - cap.y) - Math.hypot(v.x - cap.x, v.y - cap.y))[0];
          if (step) moveArmy(state, a.id, step.id);
        }
      }
    }
  }
}

function maybeTriggerEvent(state) {
  // Check scripted 1100-1200 historical events first
  for (const he of HISTORICAL_EVENTS) {
    if (!state.firedEvents[he.id] && state.year >= he.year) {
      state.firedEvents[he.id] = true;
      if (he.ghuridSpawn) {
        // Surge the actual Ghurid Principality from Firozkoh/Ghor in Afghanistan!
        const g = (state.kingdoms.ghurid && state.kingdoms.ghurid.alive) ? state.kingdoms.ghurid : state.kingdoms.ghaznavid;
        if (g && g.alive && g.id !== state.playerId) {
          const cap = state.provinces[g.capital];
          if (cap) {
            const u = emptyUnits();
            u.hcab = 3 * UNIT_TYPES.hcab.size;
            u.lcab = 3 * UNIT_TYPES.lcab.size;
            u.archer = 2 * UNIT_TYPES.archer.size;
            u.sword = 2 * UNIT_TYPES.sword.size;
            state.armies.push({
              id: state.nextArmyId++,
              owner: g.id,
              name: 'Ghurid Vanguard Host',
              provId: cap.id,
              units: u, morale: 100, movesLeft: 3, maxMoves: 3, stance: 'march',
              general: makeGeneral('Muhammad of Ghor', 3), acted: false,
            });
          }
          g.name = 'Ghurid Sultanate';
          g.ruler = 'Muhammad Ghori';
          g.gold += 300;
          g.manpower += 4000;
        }
      }
      state.pendingEvent = { ...he, isHistorical: true };
      addLog(state, `EVENT: ${he.title}`, 'royal');
      return;
    }
  }
  // Occasional dynamic medieval event (~10% per season, ~30% per year)
  const prob = state.turnsPerYear === 4 ? 0.08 : 0.28;
  if (Math.random() < prob) {
    const ev = pick(RANDOM_EVENTS);
    state.pendingEvent = { ...ev, isHistorical: false };
  }
}

const SATRAP_COLORS = ['#9c3f59', '#4a7a96', '#b87630', '#5a824f', '#7e4c8f', '#b04e3c', '#3d8a82', '#9e8438'];

export function spawnBreakawayEmirate(state, parentK, clusterSize = 4, reason = 'Disloyal Governor') {
  if (!parentK || !parentK.alive) return null;
  const owned = getKingdomProvinces(state, parentK.id);
  const cap = state.provinces[parentK.capital];
  if (owned.length <= clusterSize + 3 || !cap) return null;

  // Choose farthest non-capital province owned & controlled by parentK as breakaway seat
  const candidates = owned.filter(p => p.id !== parentK.capital && p.controller === parentK.id)
    .sort((a, b) => Math.hypot(b.x - cap.x, b.y - cap.y) - Math.hypot(a.x - cap.x, a.y - cap.y));
  if (candidates.length === 0) return null;
  const seed = candidates[0];

  // Collect contiguous frontier cluster via BFS (never touching capital)
  const cluster = [seed];
  const seen = new Set([seed.id]);
  const q = [seed];
  while (q.length && cluster.length < clusterSize) {
    const cur = q.shift();
    for (const adjId of cur.adj) {
      if (seen.has(adjId) || adjId === parentK.capital) continue;
      const np = state.provinces[adjId];
      if (!np || np.owner !== parentK.id) continue;
      seen.add(adjId);
      cluster.push(np);
      q.push(np);
      if (cluster.length >= clusterSize) break;
    }
  }
  if (cluster.length < 2) return null;

  state.nextSatrapId = (state.nextSatrapId || 1) + 1;
  const sid = `satrap_${state.nextSatrapId}`;
  const isIslamic = seed.rel === 'Sunni' || seed.rel === 'Ismaili';
  const title = isIslamic ? 'Atabeg' : (seed.rel === 'Vajrayana' ? 'Gyalpo' : 'Raja');
  const label = isIslamic ? `Emirate of ${seed.name}` : `${seed.name} Satrapy`;
  const ruler = pick(GENERAL_NAMES);
  const color = SATRAP_COLORS[state.nextSatrapId % SATRAP_COLORS.length];

  state.kingdoms[sid] = {
    id: sid,
    name: label.slice(0, 28),
    ruler,
    title,
    color,
    emblem: isIslamic ? 'crescent' : (seed.rel === 'Buddhist' || seed.rel === 'Vajrayana' ? 'lotus' : 'sword'),
    gov: isIslamic ? 'sultanate' : 'mandala',
    govLabel: 'Breakaway Satrapy',
    rel: seed.rel,
    cul: seed.cul,
    desc: `Forged during a ${reason.toLowerCase()} in ${parentK.name}, seizing the frontier around ${seed.name}.`,
    bonusLabel: 'Frontier Revolt',
    capital: seed.id,
    admRuler: 4, dipRuler: 4, milRuler: 5,
    gold: 160 + cluster.length * 14,
    manpower: 1800 + cluster.length * 360,
    adm: 90, dip: 90, mil: 110,
    stab: 1, prestige: 18, taxRate: 'normal',
    tech: { adm: parentK.tech.adm, dip: parentK.tech.dip, mil: parentK.tech.mil },
    loans: 0, vassalOf: null, alive: true,
    claims: {}, truces: {}, relations: {}, allies: {}, marriages: {}, ae: 0,
    rulerAge: 32, reignYears: 1, govDisloyalty: 0, lastSuccessionYear: state.year,
    isPlayer: false, isCustom: false,
  };

  for (const p of cluster) {
    p.owner = sid;
    p.controller = sid;
    p.core[sid] = true;
    p.autonomy = 12;
    p.unrest = 0;
    p.isCapital = (p.id === seed.id);
    p.siege = null;
    parentK.claims[p.id] = true;
  }
  seed.fort = Math.max(seed.fort, 1);
  seed.buildings.fort = seed.fort;

  // Initialize mutual relations and place them at war
  for (const other of Object.values(state.kingdoms)) {
    if (other.id === sid) continue;
    state.kingdoms[sid].relations[other.id] = other.id === parentK.id ? -85 : (other.rel === seed.rel ? 15 : -10);
    other.relations[sid] = other.id === parentK.id ? -85 : (other.rel === seed.rel ? 15 : -10);
  }

  const u = emptyUnits();
  u.spear = 2 * UNIT_TYPES.spear.size;
  u.sword = 1 * UNIT_TYPES.sword.size;
  u.archer = 1 * UNIT_TYPES.archer.size;
  u.lcab = 1 * UNIT_TYPES.lcab.size;
  state.armies.push({
    id: state.nextArmyId++,
    owner: sid,
    name: `${seed.name} Guard`,
    provId: seed.id,
    units: u, morale: 95, movesLeft: 2, maxMoves: 3, stance: 'march',
    general: makeGeneral(ruler, 2), acted: false,
  });

  state.wars.push({
    id: state.nextWarId++,
    attackers: [sid],
    defenders: [parentK.id],
    cb: 'Rebellion',
    startTurn: state.turn,
    score: 0,
    battles: 0,
  });

  addLog(state, `SECESSION! ${reason}: ${title} ${ruler} breaks away from ${parentK.name}, founding ${label} (${cluster.length} provs)!`, 'warn');
  return state.kingdoms[sid];
}

export function pacifyGovernors(state, kid, method = 'gold') {
  const k = state.kingdoms[kid];
  if (!k || !k.alive) return { ok: false, msg: 'Invalid realm.' };
  const provCount = getKingdomProvinces(state, kid).length;
  const overext = getEmpireOverextension(provCount);
  if (overext <= 0 && (k.govDisloyalty || 0) <= 0) {
    return { ok: false, msg: `Governors are fully loyal (crisis applies above ${EMPIRE_OVEREXT_THRESHOLD} provs).` };
  }
  if (method === 'gold') {
    const cost = 90 + Math.round(overext * 0.6);
    if (k.gold < cost) return { ok: false, msg: `Need ${cost}g to dispatch robes & stipends.` };
    k.gold -= cost;
    k.govDisloyalty = Math.max(0, (k.govDisloyalty || 0) - 28);
    for (const p of state.provinces) {
      if (p.owner === kid) p.unrest = Math.max(0, p.unrest - 5);
    }
    addLog(state, `${k.name} granted imperial stipends to regional governors (-28% Disloyalty).`, 'royal');
    return { ok: true, msg: `Dispatched stipends (-${cost}g, -28% Disloyalty).` };
  }
  if (k.adm < 65) return { ok: false, msg: 'Need 65 ADM to rotate satraps & audit the divan.' };
  k.adm -= 65;
  k.govDisloyalty = Math.max(0, (k.govDisloyalty || 0) - 24);
  for (const p of state.provinces) {
    if (p.owner === kid) p.autonomy = Math.max(0, p.autonomy - 4);
  }
  addLog(state, `${k.name} rotated provincial governors & audited the divan (-24% Disloyalty).`, 'royal');
  return { ok: true, msg: 'Rotated governors (-65 ADM, -24% Disloyalty).' };
}

function tickSuccessionAndGovernors(state) {
  for (const k of Object.values(state.kingdoms)) {
    if (!k.alive) continue;
    k.rulerAge = (k.rulerAge || 32) + 1;
    k.reignYears = (k.reignYears || 1) + 1;
    const owned = getKingdomProvinces(state, k.id);
    const overext = getEmpireOverextension(owned.length);

    // 1. Disloyal Governor Accumulation (empires > 250 provinces)
    if (overext > 0) {
      let drift = 2.0 + Math.min(8, overext * 0.045);
      drift += k.stab < 0 ? Math.abs(k.stab) * 2.5 : -k.stab * 0.6;
      if (k.taxRate === 'high') drift += 3.5;
      else if (k.taxRate === 'low') drift -= 1.5;
      if ((k.tech.adm || 0) >= 4) drift -= 1.4;
      if ((k.tech.adm || 0) >= 6) drift -= 1.4;
      k.govDisloyalty = clamp((k.govDisloyalty || 0) + Math.max(0.5, drift), 0, 100);

      // Mild unrest creep in distant frontier when disloyalty rises
      if (k.govDisloyalty >= 45 && state.provinces[k.capital]) {
        const cap = state.provinces[k.capital];
        for (const p of owned) {
          if (Math.hypot(p.x - cap.x, p.y - cap.y) > 220) {
            p.unrest = clamp(p.unrest + 0.9, 0, 100);
          }
        }
      }

      // Auto-revolt when disloyalty hits critical level
      if (k.govDisloyalty >= 88) {
        const size = clamp(3 + Math.floor(overext / 55), 3, 7);
        spawnBreakawayEmirate(state, k, size, 'Governor Revolt');
        k.govDisloyalty = Math.max(15, k.govDisloyalty - 45);
      }
    } else {
      k.govDisloyalty = Math.max(0, (k.govDisloyalty || 0) - 5);
    }

    // 2. Dynamic Succession Check
    const deathChance = k.rulerAge < 52 ? 0 : (k.rulerAge >= 72 ? 1 : (k.rulerAge - 50) * 0.045);
    if (deathChance > 0 && Math.random() < deathChance) {
      const heir = pick(GENERAL_NAMES);
      const oldRuler = k.ruler;
      k.lastSuccessionYear = state.year;
      k.rulerAge = Math.floor(20 + Math.random() * 14);
      k.reignYears = 1;
      k.admRuler = clamp(Math.floor(2 + Math.random() * 5), 2, 6);
      k.dipRuler = clamp(Math.floor(2 + Math.random() * 5), 2, 6);
      k.milRuler = clamp(Math.floor(2 + Math.random() * 5), 2, 6);

      if (k.id === state.playerId && !state.pendingEvent) {
        k.ruler = heir;
        if (overext > 0) {
          const bribe = 120 + Math.round(overext * 0.9);
          const secede = clamp(3 + Math.floor(overext / 65), 3, 6);
          state.pendingEvent = {
            id: `succ_crisis_${state.year}`,
            isHistorical: true,
            title: 'Imperial Succession Crisis',
            text: `${k.title} ${oldRuler} has passed! With ${owned.length} provinces straining the realm beyond ${EMPIRE_OVEREXT_THRESHOLD}, distant amirs and satraps challenge the accession of ${heir}.`,
            options: [
              { label: `Crown ${heir} & accept frontier loss (-1 Stab, +12% Disloyalty, ${secede} provs secede)`, effect: { stab: -1, govDisloyalty: 12, secedeCount: secede } },
              { label: `Pay accession donatives to the amirs (-${bribe}g, -12% Disloyalty, +6 Prestige)`, effect: { gold: -bribe, govDisloyalty: -12, prestige: 6 } },
              { label: `Empower imperial regents (-60 ADM, -40 DIP, -18% Disloyalty, capital revolt)`, effect: { adm: -60, dip: -40, govDisloyalty: -18, spawnRebels: true } },
            ],
          };
        } else {
          state.pendingEvent = {
            id: `succ_${state.year}`,
            isHistorical: true,
            title: 'Royal Succession',
            text: `${k.title} ${oldRuler} has passed after a storied reign. ${heir} ascends the throne of ${k.name}.`,
            options: [
              { label: 'Hold a grand coronation durbar (-40g, +10 Prestige, +15 ADM)', effect: { gold: -40, prestige: 10, adm: 15 } },
              { label: 'Confirm old court grants (+25 DIP, -2 Unrest)', effect: { dip: 25, unrest: -2 } },
            ],
          };
        }
        addLog(state, `SUCCESSION: ${k.title} ${oldRuler} died; ${heir} claims the throne of ${k.name}.`, 'royal');
      } else {
        k.ruler = heir;
        if (overext > 0) {
          k.stab = clamp(k.stab - 1, -3, 3);
          k.govDisloyalty = clamp((k.govDisloyalty || 0) + 18, 0, 100);
          if (Math.random() < 0.5) {
            spawnBreakawayEmirate(state, k, clamp(3 + Math.floor(overext / 60), 3, 6), 'Succession Crisis');
          }
        }
      }
    }
  }
}

export function resolveEventChoice(state, optionIdx) {
  const ev = state.pendingEvent;
  if (!ev) return;
  const opt = ev.options[optionIdx] || ev.options[0];
  const k = state.kingdoms[state.playerId];
  const ef = opt.effect || {};
  if (ef.gold) k.gold = Math.max(0, k.gold + ef.gold);
  if (ef.manpower) k.manpower = Math.max(0, k.manpower + ef.manpower);
  if (ef.adm) k.adm = clamp(k.adm + ef.adm, 0, 999);
  if (ef.dip) k.dip = clamp(k.dip + ef.dip, 0, 999);
  if (ef.mil) k.mil = clamp(k.mil + ef.mil, 0, 999);
  if (ef.prestige) k.prestige = clamp(k.prestige + ef.prestige, 0, 100);
  if (ef.stab) k.stab = clamp(k.stab + ef.stab, -3, 3);
  if (ef.govDisloyalty) k.govDisloyalty = clamp((k.govDisloyalty || 0) + ef.govDisloyalty, 0, 100);
  if (ef.unrest) {
    for (const p of state.provinces) {
      if (p.owner === k.id) p.unrest = clamp(p.unrest + ef.unrest, 0, 100);
    }
  }
  if (ef.secedeCount) {
    spawnBreakawayEmirate(state, k, ef.secedeCount, 'Succession Crisis');
  }
  if (ef.spawnRebels) {
    const owned = getKingdomProvinces(state, k.id).filter(p => p.id !== k.capital);
    const rp = owned[Math.floor(owned.length / 2)] || state.provinces[k.capital];
    if (rp) {
      const rUnits = emptyUnits();
      rUnits.spear = 2 * UNIT_TYPES.spear.size;
      rUnits.sword = 2 * UNIT_TYPES.sword.size;
      rUnits.lcab = 1 * UNIT_TYPES.lcab.size;
      state.armies.push({
        id: state.nextArmyId++,
        owner: 'rebels',
        name: 'Pretender Host',
        provId: rp.id,
        units: rUnits, morale: 85, movesLeft: 1, maxMoves: 2, stance: 'march',
        general: makeGeneral('Pretender', 2), acted: false,
      });
      addLog(state, `PRETENDER REVOLT! Rebel host gathers at ${rp.name}!`, 'warn');
    }
  }
  addLog(state, `${ev.title}: ${opt.label}`, 'royal');
  state.pendingEvent = null;
}

export function openTacticalFromPending(state) {
  if (!state.pendingBattle) return null;
  const { atkArmyId, defArmyId, provId } = state.pendingBattle;
  const atk = state.armies.find(a => a.id === atkArmyId);
  const def = state.armies.find(a => a.id === defArmyId);
  const p = state.provinces[provId];
  if (!atk || !def || !p) { state.pendingBattle = null; return null; }
  return createTacticalBattle(state, atk, def, p);
}

export function resolvePendingAuto(state) {
  if (!state.pendingBattle) return null;
  const { atkArmyId, defArmyId, provId } = state.pendingBattle;
  const atk = state.armies.find(a => a.id === atkArmyId);
  const def = state.armies.find(a => a.id === defArmyId);
  const p = state.provinces[provId];
  state.pendingBattle = null;
  if (!atk || !def || !p) return null;
  const res = autoResolveBattle(state, atk, def, p);
  applyBattleResult(state, atk, def, p, res);
  return { result: res, provName: p.name, atkName: state.kingdoms[atk.owner]?.name || atk.owner, defName: state.kingdoms[def.owner]?.name || def.owner };
}

export function finishPendingTactical(state, battle) {
  if (!state.pendingBattle || !battle || !battle.result) return null;
  const { atkArmyId, defArmyId, provId } = state.pendingBattle;
  const atk = state.armies.find(a => a.id === atkArmyId);
  const def = state.armies.find(a => a.id === defArmyId);
  const p = state.provinces[provId];
  state.pendingBattle = null;
  if (!atk || !def || !p) return null;
  applyBattleResult(state, atk, def, p, battle.result);
  return battle.result;
}
