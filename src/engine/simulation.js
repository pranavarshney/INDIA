// ---------------------------------------------------------------------------
// MANDALA 1100 — Turn Simulation, Diplomacy Actions, Sieges, Events & AI
// ---------------------------------------------------------------------------
import {
  BUILDINGS, EMPIRE_OVEREXT_THRESHOLD, GENERAL_NAMES, HISTORICAL_EVENTS, IMPERIAL_MISSIONS, RANDOM_EVENTS, REGIONAL_EVENTS, ROYAL_DECREES, RULER_TRAITS, SACRED_SEAT_BONUSES, SEASONS, TECHS, TERRAIN_INFO,
  UNIT_ORDER, UNIT_TYPES,
} from './constants.js';
import {
  applyBattleResult, autoResolveBattle, createTacticalBattle,
} from './battle.js';
import {
  areEnemies, calcEconomy, checkVictory, clamp, classifyRealmRegion, computeTradeNodes,
  emptyUnits, getActiveWarBetween, getDateLabel, getEmpireOverextension, getGoverningCap, getKingdomBonuses,
  getKingdomProvinces, getNeighbors, makeGeneral, pick, recomputeWarScore, refreshSacredBonuses, supplyLimitForProvince, totalSoldiers,
} from './state.js';

function ensurePeakUnits(army) {
  if (!army.peakUnits) army.peakUnits = { ...army.units };
  return army.peakUnits;
}

function getArmyMaxMoves(army) {
  return army.general?.trait === 'Swift Scout' ? 4 : 3;
}

export function getWarLeniency(state, war) {
  if (!war) return 0;
  return Math.round(Math.min(20, Math.max(0, state.turn - war.startTurn) * 1.8));
}

export function getProvincePeaceCost(state, proposer, p, war = null) {
  if (!p) return 0;
  const kp = state.kingdoms[proposer];
  const base = p.isCapital ? 26 : (6 + Math.round((p.tax + p.prod + p.man) * 0.9));
  const claimed = !!(kp && kp.claims && kp.claims[p.id]);
  return claimed ? Math.max(3, Math.round(base * (war?.cb === 'Claim' ? 0.75 : 0.82))) : base;
}

export function getClaimStats(state, from, targetId) {
  const ka = state.kingdoms[from];
  const kb = state.kingdoms[targetId];
  const net = (ka?.spyNetworks?.[targetId]) || 0;
  let cost = (ka?.tech?.dip || 0) >= 2 ? 25 : 30;
  if (net >= 30) cost -= 5;
  cost = Math.max(15, cost);
  const rawStealth = 0.78
    + (((ka?.dipRuler || 3) - 3) * 0.04)
    + ((ka?.tech?.dip || 0) >= 2 ? 0.08 : 0)
    + ((ka?.tech?.dip || 0) >= 5 ? 0.14 : 0)
    + Math.min(0.25, net * 0.004)
    - Math.max(0, ((kb?.dipRuler || 3) - 3) * 0.03);
  return {
    cost,
    network: net,
    undetectedChance: clamp(rawStealth, 0.55, 0.99),
  };
}

export function addLog(state, text, type = 'info') {
  state.chronicle.unshift({ turn: state.turn, date: getDateLabel(state), text, type });
  if (state.chronicle.length > 90) state.chronicle.length = 90;
}

function bumpMap(state) {
  state.mapVersion = (state.mapVersion || 0) + 1;
}

function cleanupDeadKingdomLinks(state, deadId) {
  const dk = state.kingdoms[deadId];
  if (dk) {
    dk.allies = {};
    dk.marriages = {};
    dk.vassalOf = null;
  }
  for (const other of Object.values(state.kingdoms)) {
    if (other.allies && other.allies[deadId]) delete other.allies[deadId];
    if (other.marriages && other.marriages[deadId]) delete other.marriages[deadId];
    if (other.vassalOf === deadId) other.vassalOf = null;
  }
}

function isArmyInPendingBattle(state, armyId) {
  if (state.pendingBattle && (state.pendingBattle.atkArmyId === armyId || state.pendingBattle.defArmyId === armyId)) return true;
  if (Array.isArray(state.pendingBattles)) {
    return state.pendingBattles.some(pb => pb.atkArmyId === armyId || pb.defArmyId === armyId);
  }
  return false;
}

function enqueuePendingBattle(state, battleInfo) {
  if (!state.pendingBattle) {
    state.pendingBattle = battleInfo;
  } else {
    state.pendingBattles ||= [];
    state.pendingBattles.push(battleInfo);
  }
}

function shiftNextPendingBattle(state) {
  state.pendingBattle = null;
  state.pendingBattles ||= [];
  while (state.pendingBattles.length > 0) {
    const next = state.pendingBattles.shift();
    const atk = state.armies.find(a => a.id === next.atkArmyId);
    const def = state.armies.find(a => a.id === next.defArmyId);
    const p = state.provinces[next.provId];
    if (atk && def && p && atk.provId === def.provId) {
      state.pendingBattle = next;
      return next;
    }
  }
  return null;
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
  bumpMap(state);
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
  const usedClaim = !!k.claims[provId];
  if (usedClaim) delete k.claims[provId];
  p.autonomy = Math.min(p.autonomy, 20);
  p.unrest = Math.max(0, p.unrest - 15);
  bumpMap(state);
  return { ok: true, msg: `${p.name} integrated as a core (-${cost} ADM${usedClaim ? ', -35% claim used' : ''}).` };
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
    const gen = makeGeneral(null, 1);
    const maxMv = gen.trait === 'Swift Scout' ? 4 : 3;
    army = {
      id: state.nextArmyId++,
      owner: kid,
      name: `${p.name} Levy`,
      provId,
      units: emptyUnits(),
      peakUnits: emptyUnits(),
      morale: 90,
      movesLeft: 1,
      maxMoves: maxMv,
      stance: 'march',
      general: gen,
      acted: false,
    };
    state.armies.push(army);
  }
  const peak = ensurePeakUnits(army);
  army.units[unitType] = (army.units[unitType] || 0) + u.size;
  peak[unitType] = Math.max((peak[unitType] || 0) + u.size, army.units[unitType]);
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
  a.maxMoves = getArmyMaxMoves(a);
  a.movesLeft = Math.min(a.movesLeft, a.maxMoves);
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
  if (army.movesLeft < moveCost && army.movesLeft < 0.6) {
    return { ok: false, msg: 'Not enough movement points this turn.' };
  }

  // Permission check: own, vassal, ally, at war, or military access against rebels
  const targetOwner = to.owner;
  const allowed = targetOwner === army.owner ||
    to.controller === army.owner ||
    state.kingdoms[targetOwner]?.vassalOf === army.owner ||
    state.kingdoms[army.owner]?.allies?.[targetOwner] ||
    areEnemies(state, army.owner, targetOwner) ||
    targetOwner === 'rebels' ||
    army.owner === 'rebels';

  if (!allowed) {
    return { ok: false, msg: `At peace with ${state.kingdoms[targetOwner]?.name || targetOwner}. Declare War or ally first.` };
  }

  army.provId = destProvId;
  army.movesLeft = Math.max(0, +(army.movesLeft - moveCost).toFixed(2));
  army.stance = 'march';

  // Merge friendly armies in same province automatically (keeps map clean!)
  const otherFriend = state.armies.find(a => a.id !== army.id && a.owner === army.owner && a.provId === destProvId);
  if (otherFriend && army.owner !== state.playerId) {
    const op = ensurePeakUnits(otherFriend);
    const ap = ensurePeakUnits(army);
    for (const id of UNIT_ORDER) {
      otherFriend.units[id] = (otherFriend.units[id] || 0) + (army.units[id] || 0);
      op[id] = Math.max((op[id] || 0) + (ap[id] || 0), otherFriend.units[id]);
    }
    otherFriend.movesLeft = Math.min(otherFriend.movesLeft, army.movesLeft);
    state.armies = state.armies.filter(a => a.id !== army.id);
    return { ok: true, msg: `Merged armies in ${to.name}.`, merged: true };
  }

  // Check enemy army clash!
  const enemyArmy = state.armies.find(a => a.provId === destProvId && a.owner !== army.owner && (areEnemies(state, army.owner, a.owner) || a.owner === 'rebels' || army.owner === 'rebels'));
  if (enemyArmy) {
    if (army.owner === state.playerId || enemyArmy.owner === state.playerId) {
      if (isArmyInPendingBattle(state, army.id) || isArmyInPendingBattle(state, enemyArmy.id)) {
        return { ok: false, msg: 'Army is already engaged in a pending battle.' };
      }
      enqueuePendingBattle(state, { atkArmyId: army.id, defArmyId: enemyArmy.id, provId: destProvId });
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
      const siegeTrait = army.general?.trait === 'Siege Master' ? 1.25 : 1;
      const needed = Math.max(1, Math.round((to.fort + 1) * defB.siegeDef / (b.siegeAtk * siegeTrait)));
      to.siege = { attacker: army.owner, progress: 0, needed };
      return { ok: true, siege: true, msg: `Laid siege to ${to.name} Citadel (Lv.${to.fort}, ${needed} turns).` };
    }
  }

  // Liberate occupied friendly province
  if (to.owner === army.owner && to.controller !== army.owner && !to.siege) {
    captureProvinceControl(state, to, army.owner);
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
    for (const w of state.wars) {
      if (w.attackers.includes(oldCtrl) || w.defenders.includes(oldCtrl) || w.attackers.includes(p.owner) || w.defenders.includes(p.owner)) {
        recomputeWarScore(state, w);
      }
    }
    bumpMap(state);
    addLog(state, `Rebels seized ${p.name}!`, 'warn');
    return;
  }
  if (oldCtrl === 'rebels') {
    p.controller = p.owner;
    p.unrest = 10;
    for (const w of state.wars) {
      if (w.attackers.includes(p.owner) || w.defenders.includes(p.owner)) {
        recomputeWarScore(state, w);
      }
    }
    bumpMap(state);
    return;
  }
  const liberated = captor === p.owner && oldCtrl !== p.owner;
  p.controller = captor;
  // Recompute live War Score across every affected war — including when liberating your own provinces!
  for (const w of state.wars) {
    const involved = w.attackers.includes(captor) || w.defenders.includes(captor)
      || w.attackers.includes(p.owner) || w.defenders.includes(p.owner)
      || w.attackers.includes(oldCtrl) || w.defenders.includes(oldCtrl);
    if (involved) recomputeWarScore(state, w);
  }
  bumpMap(state);
  if (captor === state.playerId || p.owner === state.playerId) {
    if (liberated) {
      addLog(state, `${state.kingdoms[captor]?.name || captor} liberated ${p.name}${p.isCapital ? ' (CAPITAL!)' : ''}!`, 'war');
    } else {
      addLog(state, `${state.kingdoms[captor]?.name || captor} occupied ${p.name}${p.isCapital ? ' (CAPITAL!)' : ''}.`, 'war');
    }
  }
}

export function mergeArmiesAtProvince(state, kid, provId) {
  const list = state.armies.filter(a => a.owner === kid && a.provId === provId);
  if (list.length < 2) return { ok: false, msg: 'Need 2+ armies here.' };
  const main = list[0];
  const mp = ensurePeakUnits(main);
  for (let i = 1; i < list.length; i++) {
    const sub = list[i];
    const sp = ensurePeakUnits(sub);
    for (const id of UNIT_ORDER) {
      main.units[id] = (main.units[id] || 0) + (sub.units[id] || 0);
      mp[id] = Math.max((mp[id] || 0) + (sp[id] || 0), main.units[id]);
    }
    if ((sub.general?.command || 0) + (sub.general?.tactics || 0) > (main.general?.command || 0) + (main.general?.tactics || 0)) {
      main.general = sub.general;
    }
    main.maxMoves = getArmyMaxMoves(main);
    main.movesLeft = Math.min(main.movesLeft, sub.movesLeft, main.maxMoves);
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
  bumpMap(state);
  return { ok: true, msg: `Sent 60g gift to ${kb.name} (+32 opinion).` };
}

export function improveRelations(state, from, to) {
  const ka = state.kingdoms[from], kb = state.kingdoms[to];
  if (!ka || !kb || ka.dip < 20) return { ok: false, msg: 'Need 20 DIP.' };
  ka.dip -= 20;
  ka.relations[to] = clamp((ka.relations[to] || 0) + 24, -200, 200);
  kb.relations[from] = clamp((kb.relations[from] || 0) + 24, -200, 200);
  bumpMap(state);
  return { ok: true, msg: `Envoys improved standing with ${kb.name} (+24 opinion).` };
}

export function forgeAlliance(state, from, to) {
  const ka = state.kingdoms[from], kb = state.kingdoms[to];
  if (!ka || !kb || !kb.alive || areEnemies(state, from, to)) return { ok: false, msg: 'Cannot ally while at war.' };
  if (ka.allies[to]) return { ok: false, msg: 'Already allied.' };
  const liveAllies = Object.keys(ka.allies).filter(id => state.kingdoms[id]?.alive);
  if (liveAllies.length >= 4) return { ok: false, msg: 'Max 4 alliances.' };
  const op = ka.relations[to] || 0;
  if (op < 35) return { ok: false, msg: `Need +35 opinion (currently ${op}). Send a gift or envoys.` };
  ka.allies[to] = true;
  kb.allies[from] = true;
  ka.relations[to] = clamp(op + 25, -200, 200);
  kb.relations[from] = clamp((kb.relations[from] || 0) + 25, -200, 200);
  bumpMap(state);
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
  bumpMap(state);
  return { ok: true, msg: `Ended alliance with ${kb.name}.` };
}

export function buildSpyNetwork(state, from, to) {
  const ka = state.kingdoms[from];
  const kb = state.kingdoms[to];
  if (!ka || !kb || !kb.alive || from === to || to === 'rebels') return { ok: false, msg: 'Invalid target.' };
  ka.spyNetworks ||= {};
  const cur = ka.spyNetworks[to] || 0;
  if (cur >= 100) return { ok: false, msg: `Spy network in ${kb.name} is already at 100%.` };
  const cost = 20;
  if (ka.dip < cost) return { ok: false, msg: `Need ${cost} DIP.` };
  ka.dip -= cost;
  const gain = ((ka.tech.dip || 0) >= 5 ? 40 : 30) + (ka.decree === 'mudra' ? 10 : 0) + (ka.rulerTrait === 'shadow' ? 10 : 0);
  ka.spyNetworks[to] = Math.min(100, cur + gain);
  return { ok: true, msg: `Expanded spy network in ${kb.name} to ${ka.spyNetworks[to]}% (+${gain}%, -${cost} DIP).` };
}

export function sabotageGarrison(state, from, provId) {
  const ka = state.kingdoms[from];
  const p = state.provinces[provId];
  if (!ka || !p || !p.siege || p.siege.attacker !== from) return { ok: false, msg: 'No active siege here.' };
  const targetId = p.controller;
  ka.spyNetworks ||= {};
  const net = ka.spyNetworks[targetId] || 0;
  if (net < 30) return { ok: false, msg: 'Need at least 30% Spy Network in defender realm.' };
  const cost = 25;
  if (ka.dip < cost) return { ok: false, msg: `Need ${cost} DIP.` };
  ka.dip -= cost;
  ka.spyNetworks[targetId] = Math.max(0, net - 30);
  p.siege.progress += Math.max(1.2, p.siege.needed * 0.45);
  if (p.siege.progress >= p.siege.needed) {
    captureProvinceControl(state, p, from);
    return { ok: true, msg: `Spies opened the gates of ${p.name}! Citadel surrendered.` };
  }
  return { ok: true, msg: `Spies sabotaged ${p.name}'s stores (+${(Math.max(1.2, p.siege.needed * 0.45)).toFixed(1)} siege progress).` };
}

export function fabricateClaim(state, from, provId) {
  const ka = state.kingdoms[from];
  const p = state.provinces[provId];
  if (!ka || !p || p.owner === from || p.owner === 'rebels') return { ok: false, msg: 'Invalid target.' };
  if (p.core[from]) return { ok: false, msg: 'Already a core province — no claim needed.' };
  if (ka.claims[provId]) return { ok: false, msg: 'Claim already forged.' };
  const kb = state.kingdoms[p.owner];
  if (!kb || !kb.alive) return { ok: false, msg: 'Invalid realm.' };
  ka.spyNetworks ||= {};
  const stats = getClaimStats(state, from, p.owner);
  if (ka.dip < stats.cost) return { ok: false, msg: `Need ${stats.cost} DIP.` };
  ka.dip -= stats.cost;
  ka.claims[provId] = true;
  bumpMap(state);
  const detected = Math.random() >= stats.undetectedChance;
  if (detected) {
    kb.relations[from] = clamp((kb.relations[from] || 0) - 8, -200, 200);
    return { ok: true, detected: true, msg: `Claim fabricated on ${p.name} (agents spotted, -8 opinion; -35% Core cost & Claim CB!).` };
  }
  ka.spyNetworks[p.owner] = Math.min(100, (ka.spyNetworks[p.owner] || 0) + 5);
  return { ok: true, detected: false, msg: `Claim fabricated covertly on ${p.name}! (Undetected, +5% spy net, -35% Core cost!)` };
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
  kb.vassalSince = state.turn;
  ka.allies[to] = true;
  kb.allies[from] = true;
  bumpMap(state);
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
    occScore: 0,
    battleScore: 0,
    score: 0,
    battles: 0,
  });
  bumpMap(state);

  if (from === state.playerId || to === state.playerId || defenders.includes(state.playerId)) {
    addLog(state, `WAR! ${ka.name} declared ${cb} War on ${kb.name}${defenders.length > 1 ? ` (+${defenders.length - 1} allies)` : ''}!`, 'war');
  }
  return { ok: true, msg: `War declared on ${kb.name}!` };
}

export function negotiatePeace(state, proposer, target, terms = {}) {
  const war = getActiveWarBetween(state, proposer, target);
  if (!war) return { ok: false, msg: 'No active war.' };
  recomputeWarScore(state, war);
  const isAtk = war.attackers.includes(proposer);
  const myScore = isAtk ? war.score : -war.score;
  const demandedProvs = terms.provinces || [];
  const gold = Math.max(0, terms.gold || 0);
  const vassalize = !!terms.vassalize;

  let cost = 0;
  for (const pid of demandedProvs) {
    const p = state.provinces[pid];
    if (!p || p.owner !== target) continue;
    cost += getProvincePeaceCost(state, proposer, p, war);
  }
  cost += Math.round(gold / 18);
  if (vassalize) cost += 55;

  // Check AI willingness if proposer is player
  if (proposer === state.playerId) {
    const leniency = getWarLeniency(state, war);
    if (cost > myScore + leniency && !(cost === 0 && myScore >= -18)) {
      return { ok: false, msg: `${state.kingdoms[target].name} refuses! Demand costs ${cost} WS (you have ${myScore} WS + ${leniency} exhaustion).` };
    }
  }

  // Apply peace terms
  const kp = state.kingdoms[proposer];
  const kt = state.kingdoms[target];
  for (const pid of demandedProvs) {
    const p = state.provinces[pid];
    if (!p || p.owner !== target) continue;
    const hadClaim = !!kp.claims[pid];
    const alreadyCore = !!p.core[proposer];
    p.owner = proposer;
    p.controller = proposer;
    p.siege = null;
    p.unrest = alreadyCore ? Math.min(p.unrest, 10) : Math.min(55, 22 + (hadClaim ? -10 : 8));
    p.autonomy = alreadyCore ? Math.min(p.autonomy, 20) : (hadClaim ? 35 : 65);
    // Keep claims intact until coreProvince() actually consumes them for the -35% ADM discount,
    // and never wipe an existing core!
    if (proposer === state.playerId) state.stats.provsConquered++;
  }
  if (gold > 0) {
    const pay = Math.min(gold, Math.max(0, kt.gold + 100));
    kt.gold = Math.max(0, kt.gold - pay);
    kp.gold += pay;
  }
  if (vassalize && kt.alive && getKingdomProvinces(state, target).length > 0) {
    kt.vassalOf = proposer;
    kt.vassalSince = state.turn;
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
      cleanupDeadKingdomLinks(state, kid);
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

  // Remove war and refresh live WS & sacred seat bonuses
  state.wars = state.wars.filter(w => w.id !== war.id);
  for (const w of state.wars) recomputeWarScore(state, w);
  refreshSacredBonuses(state);
  bumpMap(state);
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

  // 2. Economy & Monarch Points for every living kingdom (single-pass province index!)
  refreshSacredBonuses(state);
  const ecoOwned = new Map();
  for (const p of state.provinces) {
    let ol = ecoOwned.get(p.owner);
    if (!ol) { ol = []; ecoOwned.set(p.owner, ol); }
    ol.push(p);
  }
  for (const k of Object.values(state.kingdoms)) {
    if (!k.alive) continue;
    const eco = calcEconomy(state, k.id, nodes, ecoOwned.get(k.id) || []);
    k.gold += eco.net;
    k.manpower = clamp(k.manpower + eco.manpowerGain, 0, Math.max(5000, eco.totalDev * 680));
    k.adm = Math.min(999, k.adm + eco.admGain);
    k.dip = Math.min(999, k.dip + eco.dipGain);
    k.mil = Math.min(999, k.mil + eco.milGain);
    let seatPrestige = k.rulerTrait === 'arts' ? 0.25 : 0;
    for (const sName of (k.heldSeats || [])) {
      seatPrestige += SACRED_SEAT_BONUSES[sName]?.prestige || 0;
    }
    seatPrestige += Object.keys(k.marriages || {}).length * 0.12;
    k.prestige = clamp(k.prestige - 0.15 + seatPrestige, 0, 100);
    const inWar = state.wars.some(w => w.attackers.includes(k.id) || w.defenders.includes(k.id));
    if (inWar) {
      k.warExhaustion = clamp((k.warExhaustion || 0) + 0.18, 0, 20);
    } else {
      k.warExhaustion = Math.max(0, (k.warExhaustion || 0) - 0.8);
    }
    if (k.gold < -60 && k.loans < 6) {
      k.loans++; k.gold += 140;
      if (k.id === state.playerId) addLog(state, 'Royal treasury insolvent — forced merchant loan (+140g).', 'warn');
    }
    // Natural opinion drift toward 0
    for (const otherId of Object.keys(k.relations)) {
      if (k.relations[otherId] > 15) k.relations[otherId] -= 0.4;
      else if (k.relations[otherId] < -15) k.relations[otherId] += 0.4;
    }
    // Gentle spy network decay only without Royal Intelligence Web (keeps spies reliable!)
    if (k.spyNetworks && (k.tech.dip || 0) < 5) {
      for (const tid of Object.keys(k.spyNetworks)) {
        if (k.spyNetworks[tid] > 50 && !areEnemies(state, k.id, tid)) {
          k.spyNetworks[tid] = Math.max(50, k.spyNetworks[tid] - 0.5);
        }
      }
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
        peakUnits: { ...rUnits },
        morale: 75,
        movesLeft: 1,
        maxMoves: 2,
        stance: 'march',
        general: { name: 'Rebel Leader', command: 2, tactics: 2, trait: 'Iron Wall' },
        acted: false,
      });
      if (!state.armies.some(a => a.provId === p.id && a.owner !== 'rebels')) {
        captureProvinceControl(state, p, 'rebels');
      }
      addLog(state, `REBELLION! Peasants & nobles rose up in ${p.name}!`, 'warn');
    }

    // Active Sieges
    if (p.siege) {
      const besieger = state.armies.find(a => a.provId === p.id && a.owner === p.siege.attacker);
      if (!besieger) {
        p.siege = null;
      } else {
        const atkK = state.kingdoms[p.siege.attacker];
        const spyNet = atkK?.spyNetworks?.[p.controller] || 0;
        const spyBonus = spyNet >= 75 ? 1.30 : (spyNet >= 40 ? 1.15 : 1.0);
        const traitBonus = besieger.general?.trait === 'Siege Master' ? 1.25 : 1.0;
        const sizeBonus = totalSoldiers(besieger.units) >= 1800 ? 1 : 0.6;
        const monsoonSlow = isMonsoon ? 0.7 : 1;
        p.siege.progress += sizeBonus * monsoonSlow * spyBonus * traitBonus;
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
    a.maxMoves = getArmyMaxMoves(a);
    a.movesLeft = a.maxMoves;
    a.acted = false;

    const men = totalSoldiers(a.units);
    const tInfo = TERRAIN_INFO[p.terrain] || TERRAIN_INFO.Plains;
    const { isFriendly, limit: supplyLimit } = supplyLimitForProvince(state, p, a.owner);
    // Raiding stance in hostile territory yields gold & raises unrest
    if (a.stance === 'raid' && !isFriendly && p.owner !== 'rebels') {
      const loot = Math.max(4, Math.round(p.tax * 2.4 + p.prod * 0.9));
      k.gold += loot;
      p.unrest = clamp(p.unrest + 6, 0, 100);
      if (a.owner === state.playerId) addLog(state, `${a.name} raided ${p.name} for +${loot}g.`, 'war');
    }
    let attr = 0;
    if (!isFriendly) {
      attr += tInfo.attr * (isMonsoon ? 1.8 : 1.0) * (p.buildings.stepwell > 0 ? 0.55 : 1.0);
    }
    if (men > supplyLimit) {
      const excess = (men - supplyLimit) / Math.max(1000, supplyLimit);
      attr += isFriendly ? Math.min(0.02, excess * 0.015) : Math.min(0.05, 0.015 + excess * 0.03);
    }
    if (attr > 0.005) {
      for (const id of UNIT_ORDER) {
        a.units[id] = Math.max(0, Math.round((a.units[id] || 0) * (1 - attr)));
      }
    } else if (isFriendly) {
      // Friendly reinforcement & morale recovery (fortify stance boosts morale recovery!)
      a.morale = Math.min(100, a.morale + (a.stance === 'fortify' ? 24 : 14));
      const peak = ensurePeakUnits(a);
      if (k.manpower > 0 && p.controller === a.owner) {
        for (const id of UNIT_ORDER) {
          const cur = a.units[id] || 0;
          const cap = UNIT_TYPES[id].size;
          const target = cur > 0 ? Math.max(peak[id] || 0, Math.ceil(cur / cap) * cap) : 0;
          if (target > cur && k.manpower > 0) {
            const step = Math.max(Math.round(cap * 0.25), Math.round((target - cur) * 0.35));
            const need = Math.min(target - cur, step, k.manpower);
            a.units[id] = cur + need;
            k.manpower -= need;
          }
        }
      }
    }
    if (totalSoldiers(a.units) < 80) state.armies = state.armies.filter(x => x.id !== a.id);
  }

  // 4b. Dynamic Succession & Disloyal Governor Check (yearly; crises strike empires > 250 provs!)
  if (isNewYear) {
    tickSuccessionAndGovernors(state, ecoOwned);
  }

  // 5. Run Smart AI Kingdoms (single-pass spatial & economy cache for sub-30ms turns!)
  runAITurns(state, nodes);

  // 6. Check Historical & Random Events for Player
  if (!state.pendingEvent) maybeTriggerEvent(state);

  // 7. Check Victory / 1200 CE End
  state.victory = checkVictory(state);
  bumpMap(state);

  return { ok: true, pendingBattle: !!state.pendingBattle, pendingEvent: !!state.pendingEvent, victory: state.victory };
}

function runAITurns(state, cachedNodes = null) {
  const nodes = cachedNodes || computeTradeNodes(state);
  // Pre-index provinces by owner and controller once per turn (eliminates 203x full 6,213-prov scans!)
  const ownedMap = new Map();
  const ctrlMap = new Map();
  for (const p of state.provinces) {
    let ol = ownedMap.get(p.owner);
    if (!ol) { ol = []; ownedMap.set(p.owner, ol); }
    ol.push(p);
    let cl = ctrlMap.get(p.controller);
    if (!cl) { cl = []; ctrlMap.set(p.controller, cl); }
    cl.push(p);
  }
  const armyByOwner = new Map();
  for (const a of state.armies) {
    let al = armyByOwner.get(a.owner);
    if (!al) { al = []; armyByOwner.set(a.owner, al); }
    al.push(a);
  }

  const aiList = Object.values(state.kingdoms).filter(k => k.alive && k.id !== state.playerId);
  for (const k of aiList) {
    // 1. Tech up if affordable
    for (const br of ['mil', 'adm', 'dip']) {
      const next = TECHS[br].find(t => t.tier === (k.tech[br] || 0) + 1);
      if (next && k[br] >= next.cost + Math.max(0, next.year - state.year) * 3.5) {
        researchTech(state, k.id, br);
      }
    }

    const owned = ownedMap.get(k.id) || [];
    if (owned.length === 0) {
      k.alive = false;
      cleanupDeadKingdomLinks(state, k.id);
      continue;
    }

    // 2. Core newly conquered provinces
    const uncore = owned.find(p => !p.core[k.id]);
    if (uncore && k.adm >= 55) coreProvince(state, k.id, uncore.id);

    // 3. Build economy/temples/forts when treasury healthy
    if (k.gold >= 115) {
      const hotP = owned.find(p => p.unrest >= 25 && p.buildings.temple < 2);
      if (hotP) buildStructure(state, k.id, hotP.id, 'temple');
      else {
        const target = pick(owned);
        if (target && target.buildings.market < 1) buildStructure(state, k.id, target.id, 'market');
        else if (target && target.buildings.stepwell < 1) buildStructure(state, k.id, target.id, 'stepwell');
        else if (target && target.isCapital && target.buildings.fort < 3) buildStructure(state, k.id, target.id, 'fort');
      }
    }
    if (k.adm >= 220) {
      const wrongRel = owned.find(p => p.core[k.id] && p.rel !== k.rel);
      if (wrongRel) convertProvinceFaith(state, k.id, wrongRel.id);
    }

    // 4. Recruit balanced armies up to force limit (using cached trade nodes & owned list!)
    const eco = calcEconomy(state, k.id, nodes, owned);
    const myWarsEarly = state.wars.filter(w => w.attackers.includes(k.id) || w.defenders.includes(k.id));
    if (myWarsEarly.length && k.manpower < 500 && k.gold >= 280) {
      const spawn = state.provinces[k.capital] || owned[0];
      if (spawn && spawn.controller === k.id) hireMercenaries(state, k.id, spawn.id);
    } else if (k.gold >= 60 && k.manpower >= 600 && eco.totalRegiments < Math.min(eco.forceLimit, 20)) {
      const spawn = state.provinces[k.capital] || owned[0];
      const uType = eco.totalRegiments % 4 === 0 ? 'spear' : (eco.totalRegiments % 4 === 1 ? 'sword' : (eco.totalRegiments % 4 === 2 ? 'archer' : (k.gold > 110 && owned.length >= 10 ? 'elephant' : 'lcab')));
      recruitRegiment(state, k.id, spawn.id, uType);
    }

    // 5. Diplomatic opportunism & occasional Royal Decree
    const myWars = state.wars.filter(w => w.attackers.includes(k.id) || w.defenders.includes(k.id));
    if (!k.decree && k.gold >= 220 && Math.random() < 0.08) {
      const pickDec = myWars.length ? 'digvijaya' : (k.gov === 'thalassocracy' ? 'maritime' : 'vidya');
      if (k[pickDec === 'digvijaya' ? 'mil' : (pickDec === 'maritime' ? 'dip' : 'adm')] >= 30) {
        enactDecree(state, k.id, pickDec);
      }
    }
    if (myWars.length === 0 && k.gold > 40 && Math.random() < (state.difficulty === 'hard' ? 0.055 : 0.032)) {
      const myPow = (armyByOwner.get(k.id) || []).reduce((s, a) => s + totalSoldiers(a.units), 0);
      const nbSet = new Set();
      for (const p of owned) {
        for (const aid of p.adj) {
          const o = state.provinces[aid].owner;
          if (o && o !== k.id && state.kingdoms[o]?.alive) nbSet.add(o);
        }
      }
      const nbs = Array.from(nbSet).filter(nid => {
        const nk = state.kingdoms[nid];
        if (!nk || !nk.alive || k.allies[nid] || nk.vassalOf === k.id || state.turn < (k.truces[nid] || 0)) return false;
        const rel = k.relations[nid] || 0;
        const nPow = (armyByOwner.get(nid) || []).reduce((s, a) => s + totalSoldiers(a.units), 0);
        return rel < -10 && myPow > nPow * 1.15;
      });
      if (nbs.length > 0) {
        declareWar(state, k.id, pick(nbs), 'Conquest');
      }
    }

    // 6. AI Peace offers if winning, exhausted, or losing badly (AI vs AI)
    for (const w of [...myWars]) {
      const isAtk = w.attackers.includes(k.id);
      const score = isAtk ? w.score : -w.score;
      const foes = isAtk ? w.defenders : w.attackers;
      const foeId = foes[0];
      if (!foeId || foeId === state.playerId) continue; // player chooses when to accept peace
      if (score >= 42 || (state.turn - w.startTurn > 16 && score >= 12)) {
        const occ = (ctrlMap.get(k.id) || []).filter(p => p.owner === foeId).slice(0, 3).map(p => p.id);
        negotiatePeace(state, k.id, foeId, { provinces: occ, gold: score >= 30 ? 45 : 0 });
      }
    }

    // 7. Move AI Armies!
    if (!k.alive) continue;
    const myArmies = armyByOwner.get(k.id) || [];
    if (!myArmies.length) continue;
    const foeIds = new Set(['rebels']);
    for (const w of state.wars) {
      if (w.attackers.includes(k.id)) w.defenders.forEach(d => foeIds.add(d));
      if (w.defenders.includes(k.id)) w.attackers.forEach(d => foeIds.add(d));
    }
    const enemyTargets = [];
    for (const fid of foeIds) {
      const list = ctrlMap.get(fid);
      if (!list) continue;
      for (const p of list) {
        if (p.owner === k.id || foeIds.has(p.owner)) enemyTargets.push(p);
      }
    }

    for (const a of myArmies) {
      if (isArmyInPendingBattle(state, a.id)) continue;
      const curP = state.provinces[a.provId];
      if (!curP || curP.siege?.attacker === k.id) continue;

      if (enemyTargets.length > 0) {
        let bestG = enemyTargets[0], bestD = Infinity;
        for (let i = 0; i < enemyTargets.length; i++) {
          const u = enemyTargets[i];
          const d = (u.x - curP.x) ** 2 + (u.y - curP.y) ** 2;
          if (d < bestD) { bestD = d; bestG = u; }
        }
        const opts = curP.adj.map(id => state.provinces[id])
          .filter(np => np.owner === k.id || np.controller === k.id || foeIds.has(np.owner) || foeIds.has(np.controller));
        let step = null, stepD = Infinity;
        for (const np of opts) {
          const d = (np.x - bestG.x) ** 2 + (np.y - bestG.y) ** 2;
          if (d < stepD) { stepD = d; step = np; }
        }
        if (step) moveArmy(state, a.id, step.id);
      } else if (curP.id !== k.capital && Math.random() < 0.25) {
        const cap = state.provinces[k.capital];
        if (cap) {
          const opts = curP.adj.map(id => state.provinces[id]).filter(np => np.owner === k.id);
          let step = null, stepD = Infinity;
          for (const np of opts) {
            const d = (np.x - cap.x) ** 2 + (np.y - cap.y) ** 2;
            if (d < stepD) { stepD = d; step = np; }
          }
          if (step) moveArmy(state, a.id, step.id);
        }
      }
    }
  }

  // 8. Rebel armies march into adjacent non-rebel provinces
  const rebelArmies = armyByOwner.get('rebels') || [];
  for (const ra of rebelArmies) {
    if (isArmyInPendingBattle(state, ra.id)) continue;
    const curP = state.provinces[ra.provId];
    if (!curP || curP.siege?.attacker === 'rebels') continue;
    const opts = curP.adj.map(id => state.provinces[id]).filter(np => np && np.controller !== 'rebels');
    if (opts.length > 0 && Math.random() < 0.65) {
      moveArmy(state, ra.id, pick(opts).id);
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
              units: u, peakUnits: { ...u }, morale: 100, movesLeft: 3, maxMoves: 3, stance: 'march',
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
  // Occasional dynamic regional or medieval event (~10% per season, ~30% per year)
  const prob = state.turnsPerYear === 4 ? 0.09 : 0.30;
  if (Math.random() < prob) {
    const pReg = classifyRealmRegion(state, state.playerId);
    const regPool = REGIONAL_EVENTS.filter(e => e.region === pReg);
    const pool = (regPool.length && Math.random() < 0.55) ? regPool : RANDOM_EVENTS;
    const ev = pick(pool);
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
    loans: 0, vassalOf: null, vassalSince: 0, alive: true,
    claims: {}, spyNetworks: {}, truces: {}, relations: {}, allies: {}, marriages: {}, ae: 0,
    warExhaustion: 0, heldSeats: [], claimedMissions: {}, decree: null, decreeUntil: 0,
    startProvCount: cluster.length, rulerTrait: pick(RULER_TRAITS).id,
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
    units: u, peakUnits: { ...u }, morale: 95, movesLeft: 2, maxMoves: 3, stance: 'march',
    general: makeGeneral(ruler, 2), acted: false,
  });

  state.wars.push({
    id: state.nextWarId++,
    attackers: [sid],
    defenders: [parentK.id],
    cb: 'Rebellion',
    startTurn: state.turn,
    occScore: 0,
    battleScore: 0,
    score: 0,
    battles: 0,
  });

  bumpMap(state);
  addLog(state, `SECESSION! ${reason}: ${title} ${ruler} breaks away from ${parentK.name}, founding ${label} (${cluster.length} provs)!`, 'warn');
  return state.kingdoms[sid];
}

export function pacifyGovernors(state, kid, method = 'gold') {
  const k = state.kingdoms[kid];
  if (!k || !k.alive) return { ok: false, msg: 'Invalid realm.' };
  const provCount = getKingdomProvinces(state, kid).length;
  const cap = getGoverningCap(k);
  const overext = getEmpireOverextension(provCount, k);
  if (overext <= 0 && (k.govDisloyalty || 0) <= 0) {
    return { ok: false, msg: `Governors are fully loyal (crisis applies above ${cap.toLocaleString()} provs).` };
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

function tickSuccessionAndGovernors(state, ownedMap = null) {
  for (const k of Object.values(state.kingdoms)) {
    if (!k.alive) continue;
    k.rulerAge = (k.rulerAge || 32) + 1;
    k.reignYears = (k.reignYears || 1) + 1;
    const owned = ownedMap ? (ownedMap.get(k.id) || []) : getKingdomProvinces(state, k.id);
    const govCap = getGoverningCap(k);
    const overext = getEmpireOverextension(owned.length, k);

    // 1. Disloyal Governor Accumulation (empires above ADM-scaled governing cap)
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
      k.rulerTrait = pick(RULER_TRAITS).id;

      if (k.id === state.playerId && !state.pendingEvent) {
        k.ruler = heir;
        if (overext > 0) {
          const bribe = 120 + Math.round(overext * 0.9);
          const secede = clamp(3 + Math.floor(overext / 65), 3, 6);
          state.pendingEvent = {
            id: `succ_crisis_${state.year}`,
            isHistorical: true,
            title: 'Imperial Succession Crisis',
            text: `${k.title} ${oldRuler} has passed! With ${owned.length} provinces straining the realm beyond ${govCap.toLocaleString()} governing cap, distant amirs and satraps challenge the accession of ${heir}.`,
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
        units: rUnits, peakUnits: { ...rUnits }, morale: 85, movesLeft: 1, maxMoves: 2, stance: 'march',
        general: makeGeneral('Pretender', 2), acted: false,
      });
      if (!state.armies.some(a => a.provId === rp.id && a.owner !== 'rebels')) {
        captureProvinceControl(state, rp, 'rebels');
      }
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
  if (!atk || !def || !p) { shiftNextPendingBattle(state); return null; }
  return createTacticalBattle(state, atk, def, p);
}

export function resolvePendingAuto(state) {
  if (!state.pendingBattle) return null;
  const { atkArmyId, defArmyId, provId } = state.pendingBattle;
  const atk = state.armies.find(a => a.id === atkArmyId);
  const def = state.armies.find(a => a.id === defArmyId);
  const p = state.provinces[provId];
  if (!atk || !def || !p) { shiftNextPendingBattle(state); return null; }
  const res = autoResolveBattle(state, atk, def, p);
  applyBattleResult(state, atk, def, p, res);
  shiftNextPendingBattle(state);
  return { result: res, provName: p.name, atkName: state.kingdoms[atk.owner]?.name || atk.owner, defName: state.kingdoms[def.owner]?.name || def.owner };
}

export function finishPendingTactical(state, battle) {
  if (!state.pendingBattle || !battle || !battle.result) return null;
  const { atkArmyId, defArmyId, provId } = state.pendingBattle;
  const atk = state.armies.find(a => a.id === atkArmyId);
  const def = state.armies.find(a => a.id === defArmyId);
  const p = state.provinces[provId];
  if (!atk || !def || !p) { shiftNextPendingBattle(state); return null; }
  applyBattleResult(state, atk, def, p, battle.result);
  shiftNextPendingBattle(state);
  return battle.result;
}

// ---------------------------------------------------------------------------
// ROYAL DECREES, ARMY MANAGEMENT & ALERTS (AAA Quality-of-Life Suite)
// ---------------------------------------------------------------------------
export function enactDecree(state, kid, decreeId) {
  const k = state.kingdoms[kid];
  const d = ROYAL_DECREES.find(x => x.id === decreeId);
  if (!k || !d) return { ok: false, msg: 'Invalid decree.' };
  if (k.decree === decreeId) return { ok: false, msg: `${d.name} is already active.` };
  if (k.decree && state.turn < (k.decreeUntil || 0)) {
    return { ok: false, msg: `Current decree locked until turn ${k.decreeUntil}.` };
  }
  if (k.gold < d.goldCost) return { ok: false, msg: `Need ${d.goldCost} Gold.` };
  if (k[d.mpKey] < d.mpCost) return { ok: false, msg: `Need ${d.mpCost} ${d.mpKey.toUpperCase()}.` };
  k.gold -= d.goldCost;
  k[d.mpKey] -= d.mpCost;
  k.decree = d.id;
  k.decreeUntil = state.turn + (state.turnsPerYear === 4 ? 12 : 3);
  if (d.id === 'digvijaya') {
    for (const o of Object.values(state.kingdoms)) {
      if (o.id !== kid && o.alive) o.relations[kid] = clamp((o.relations[kid] || 0) - 8, -200, 200);
    }
  }
  addLog(state, `${k.name} proclaimed the ${d.name} (${d.sanskrit}).`, 'royal');
  return { ok: true, msg: `Proclaimed ${d.name}!` };
}

export function setArmyStance(state, kid, armyId, stance) {
  const a = state.armies.find(x => x.id === armyId && x.owner === kid);
  if (!a) return { ok: false, msg: 'Army not found.' };
  if (!['march', 'fortify', 'raid'].includes(stance)) return { ok: false, msg: 'Invalid stance.' };
  a.stance = stance;
  if (stance === 'fortify') a.movesLeft = 0;
  const label = stance === 'fortify' ? 'Fortify (+18% Def & +24 Morale/t)' : (stance === 'raid' ? 'Raid (loot hostile lands)' : 'March');
  return { ok: true, msg: `${a.name} adopted ${label}.` };
}

export function splitArmyHalf(state, kid, armyId) {
  const a = state.armies.find(x => x.id === armyId && x.owner === kid);
  if (!a) return { ok: false, msg: 'Army not found.' };
  const total = totalSoldiers(a.units);
  if (total < 600) return { ok: false, msg: 'Army is too small to split (<600 men).' };
  const u1 = emptyUnits(), u2 = emptyUnits();
  const p1 = emptyUnits(), p2 = emptyUnits();
  const origPeak = ensurePeakUnits(a);
  for (const id of UNIT_ORDER) {
    const cnt = a.units[id] || 0;
    const half = Math.floor(cnt / 2);
    u2[id] = half;
    u1[id] = cnt - half;
    const pk = Math.max(cnt, origPeak[id] || cnt);
    const pkHalf = Math.floor(pk / 2);
    p2[id] = Math.max(u2[id], pkHalf);
    p1[id] = Math.max(u1[id], pk - pkHalf);
  }
  if (totalSoldiers(u2) < 120 || totalSoldiers(u1) < 120) {
    return { ok: false, msg: 'Could not split into two viable armies.' };
  }
  a.units = u1;
  a.peakUnits = p1;
  const gen = makeGeneral(null, 1);
  const sub = {
    id: state.nextArmyId++,
    owner: kid,
    name: `${state.provinces[a.provId]?.name || 'Field'} Wing`,
    provId: a.provId,
    units: u2,
    peakUnits: p2,
    morale: a.morale,
    movesLeft: a.movesLeft,
    maxMoves: getArmyMaxMoves({ general: gen }),
    stance: 'march',
    general: gen,
    acted: false,
  };
  state.armies.push(sub);
  return { ok: true, msg: `Split ${a.name} into two hosts (${totalSoldiers(u1)} / ${totalSoldiers(u2)} men).`, army: sub };
}

export function detachSiegeForce(state, kid, armyId) {
  const a = state.armies.find(x => x.id === armyId && x.owner === kid);
  if (!a) return { ok: false, msg: 'Army not found.' };
  const p = state.provinces[a.provId];
  if (!p || !p.siege || p.siege.attacker !== kid) return { ok: false, msg: 'Not besieging a fort here.' };
  const total = totalSoldiers(a.units);
  const target = Math.max(1800, 1200 + p.fort * 400);
  if (total <= target + 400) return { ok: false, msg: 'Need a larger host to leave a siege detachment.' };
  const uStay = emptyUnits(), uGo = emptyUnits();
  const pStay = emptyUnits(), pGo = emptyUnits();
  const origPeak = ensurePeakUnits(a);
  const frac = clamp(target / total, 0.2, 0.5);
  for (const id of UNIT_ORDER) {
    const cnt = a.units[id] || 0;
    uStay[id] = Math.round(cnt * frac);
    uGo[id] = cnt - uStay[id];
    const pk = Math.max(cnt, origPeak[id] || cnt);
    pStay[id] = Math.max(uStay[id], Math.round(pk * frac));
    pGo[id] = Math.max(uGo[id], pk - pStay[id]);
  }
  a.units = uGo;
  a.peakUnits = pGo;
  const det = {
    id: state.nextArmyId++,
    owner: kid,
    name: `${p.name} Siege Corps`,
    provId: p.id,
    units: uStay,
    peakUnits: pStay,
    morale: a.morale,
    movesLeft: 0,
    maxMoves: 3,
    stance: 'fortify',
    general: makeGeneral(null, 1),
    acted: false,
  };
  state.armies.push(det);
  return { ok: true, msg: `Detached ${totalSoldiers(uStay)} men to maintain siege of ${p.name}!`, army: a };
}

export function disbandRegiment(state, kid, armyId, unitType) {
  const a = state.armies.find(x => x.id === armyId && x.owner === kid);
  const k = state.kingdoms[kid];
  const u = UNIT_TYPES[unitType];
  if (!a || !k || !u) return { ok: false, msg: 'Invalid unit.' };
  const cur = a.units[unitType] || 0;
  if (cur <= 0) return { ok: false, msg: `No ${u.short} in this army.` };
  const rm = Math.min(cur, u.size);
  a.units[unitType] = cur - rm;
  const pk = ensurePeakUnits(a);
  pk[unitType] = Math.max(a.units[unitType], (pk[unitType] || cur) - rm);
  const mpRefund = Math.round(rm * 0.4);
  k.manpower += mpRefund;
  if (totalSoldiers(a.units) <= 0) {
    state.armies = state.armies.filter(x => x.id !== a.id);
    return { ok: true, disbandedArmy: true, msg: `Disbanded last ${u.short} regiment (+${mpRefund} manpower).` };
  }
  return { ok: true, msg: `Disbanded ${rm} ${u.short} (+${mpRefund} manpower).` };
}

export function renameArmy(state, kid, armyId, newName) {
  const a = state.armies.find(x => x.id === armyId && x.owner === kid);
  if (!a) return { ok: false, msg: 'Army not found.' };
  const clean = String(newName || '').trim().slice(0, 28);
  if (!clean) return { ok: false, msg: 'Name cannot be empty.' };
  a.name = clean;
  return { ok: true, msg: `Renamed army to ${clean}.` };
}

export function getPlayerAlerts(state) {
  const pid = state.playerId;
  const k = state.kingdoms[pid];
  if (!k || !k.alive) return [];
  const alerts = [];
  const idleArmies = state.armies.filter(a => a.owner === pid && a.movesLeft >= 0.6 && a.stance !== 'fortify' && !state.provinces[a.provId]?.siege);
  if (idleArmies.length) {
    alerts.push({ id: 'idle', kind: 'gold', icon: '⚑', label: `${idleArmies.length} Idle`, tip: 'Click to cycle armies with movement left', provId: idleArmies[0].provId, armyId: idleArmies[0].id });
  }
  const wars = state.wars.filter(w => w.attackers.includes(pid) || w.defenders.includes(pid));
  if (wars.length) {
    const w = wars[0];
    const isAtk = w.attackers.includes(pid);
    const foe = (isAtk ? w.defenders : w.attackers)[0];
    const ws = isAtk ? w.score : -w.score;
    alerts.push({ id: 'war', kind: 'red', icon: '⚔', label: `${wars.length} War (${ws >= 0 ? '+' : ''}${ws}%)`, tip: 'Open peace negotiation', targetId: foe });
  }
  const uncored = state.provinces.filter(p => p.owner === pid && !p.core[pid]);
  if (uncored.length) {
    alerts.push({ id: 'uncored', kind: 'amber', icon: '📜', label: `${uncored.length} Uncored`, tip: 'Jump to uncored province', provId: uncored[0].id });
  }
  const hot = state.provinces.filter(p => p.owner === pid && p.unrest >= 60);
  if (hot.length) {
    alerts.push({ id: 'unrest', kind: 'red', icon: '🔥', label: `${hot.length} Unrest`, tip: 'High revolt risk — click to inspect', provId: hot[0].id });
  }
  for (const br of ['adm', 'dip', 'mil']) {
    const next = TECHS[br].find(t => t.tier === (k.tech[br] || 0) + 1);
    if (next && k[br] >= Math.round(next.cost + Math.max(0, next.year - state.year) * 3.5)) {
      alerts.push({ id: 'tech', kind: 'jade', icon: '✦', label: `Tech Ready`, tip: `${br.toUpperCase()} Lv.${next.tier} affordable!` });
      break;
    }
  }
  if (k.gold < 15 || k.loans > 0) {
    alerts.push({ id: 'gold', kind: k.gold < 0 ? 'red' : 'amber', icon: '🪙', label: k.loans > 0 ? `${k.loans} Loan${k.loans > 1 ? 's' : ''}` : 'Low Gold', tip: 'Open Royal Court & Treasury' });
  }
  if ((k.govDisloyalty || 0) >= 45) {
    alerts.push({ id: 'satrap', kind: 'red', icon: '♛', label: `Satraps ${Math.round(100 - k.govDisloyalty)}%`, tip: 'Open Court to pacify governors' });
  }
  const missions = getMissionStatus(state, pid);
  const readyCount = missions.filter(m => m.done && !m.claimed).length;
  if (readyCount > 0) {
    alerts.push({ id: 'mission', kind: 'jade', icon: '🏆', label: `${readyCount} Mission${readyCount > 1 ? 's' : ''}`, tip: 'Claim completed Imperial Mission rewards!' });
  }
  return alerts;
}

// ---------------------------------------------------------------------------
// MISSIONS, EXPANDED DIPLOMACY, CAPITAL RELOCATION & MACRO BUILDER
// ---------------------------------------------------------------------------
export function getMissionStatus(state, kid) {
  const k = state.kingdoms[kid];
  if (!k || !k.alive) return [];
  k.claimedMissions ||= {};
  const owned = getKingdomProvinces(state, kid);
  const eco = calcEconomy(state, kid, null, owned);
  const soldiers = state.armies.filter(a => a.owner === kid).reduce((s, a) => s + totalSoldiers(a.units), 0);
  const maxSpy = Object.values(k.spyNetworks || {}).reduce((m, v) => Math.max(m, v || 0), 0);
  const allies = Object.keys(k.allies || {}).filter(id => state.kingdoms[id]?.alive).length;
  const startCnt = k.startProvCount || owned.length;

  return IMPERIAL_MISSIONS.map(m => {
    let cur = 0, goal = 1;
    if (m.id === 'm_expand5') { cur = owned.length; goal = Math.max(25, startCnt + 5); }
    else if (m.id === 'm_treasury') { cur = Math.floor(k.gold); goal = 1000; }
    else if (m.id === 'm_host15') { cur = soldiers; goal = 15000; }
    else if (m.id === 'm_decree') { cur = k.decree ? 1 : 0; goal = 1; }
    else if (m.id === 'm_spy') { cur = maxSpy; goal = 60; }
    else if (m.id === 'm_ally') { cur = allies; goal = 2; }
    else if (m.id === 'm_tech3') { cur = Math.min(k.tech.adm || 0, k.tech.dip || 0, k.tech.mil || 0); goal = 2; }
    else if (m.id === 'm_win3') { cur = state.stats?.battlesWon || 0; goal = 3; }
    else if (m.id === 'm_seat') { cur = (k.heldSeats || []).length; goal = 2; }
    else if (m.id === 'm_empire50') { cur = owned.length; goal = 50; }
    else if (m.id === 'm_trade') { cur = Math.floor(eco.trade); goal = 65; }
    else if (m.id === 'm_conquer') { cur = state.stats?.provsConquered || 0; goal = 15; }
    const claimed = !!k.claimedMissions[m.id];
    const done = cur >= goal;
    return { ...m, cur, goal, done, claimed, pct: Math.min(100, Math.round((cur / Math.max(1, goal)) * 100)) };
  });
}

export function claimMissionReward(state, kid, missionId) {
  const k = state.kingdoms[kid];
  if (!k) return { ok: false, msg: 'Invalid realm.' };
  const list = getMissionStatus(state, kid);
  const m = list.find(x => x.id === missionId);
  if (!m) return { ok: false, msg: 'Mission not found.' };
  if (m.claimed) return { ok: false, msg: 'Already claimed.' };
  if (!m.done) return { ok: false, msg: `Progress: ${m.cur} / ${m.goal}.` };
  k.claimedMissions ||= {};
  k.claimedMissions[m.id] = true;
  const r = m.reward || {};
  if (r.gold) k.gold += r.gold;
  if (r.manpower) k.manpower += r.manpower;
  if (r.adm) k.adm = Math.min(999, k.adm + r.adm);
  if (r.dip) k.dip = Math.min(999, k.dip + r.dip);
  if (r.mil) k.mil = Math.min(999, k.mil + r.mil);
  if (r.prestige) k.prestige = clamp(k.prestige + r.prestige, 0, 100);
  if (r.stab) k.stab = clamp(k.stab + r.stab, -3, 3);
  addLog(state, `MISSION COMPLETE: ${k.name} fulfilled "${m.name}" (${m.sanskrit})!`, 'royal');
  return { ok: true, msg: `Claimed "${m.name}" reward!` };
}

export function getDiploAcceptance(state, action, from, to, warId = null) {
  const ka = state.kingdoms[from], kb = state.kingdoms[to];
  if (!ka || !kb) return { score: -999, accept: false, factors: [] };
  const factors = [];
  const op = Math.round(ka.relations[to] || 0);
  factors.push({ label: `Opinion (${op >= 0 ? '+' : ''}${op})`, val: Math.round(op * 0.7) });
  if (ka.rel === kb.rel) factors.push({ label: 'Same Faith', val: 12 });
  else factors.push({ label: 'Different Faith', val: -10 });
  if (ka.cul === kb.cul) factors.push({ label: 'Same Culture', val: 10 });
  if (ka.marriages?.[to]) factors.push({ label: 'Royal Marriage', val: 14 });
  if (ka.prestige >= 50) factors.push({ label: 'High Prestige', val: 8 });
  const myPow = getKingdomProvinces(state, from).length;
  const thPow = getKingdomProvinces(state, to).length;
  if (action === 'alliance') {
    factors.push({ label: 'Base Reluctance', val: -30 });
    if (areEnemies(state, from, to)) factors.push({ label: 'At War', val: -100 });
    if (Object.keys(ka.allies || {}).length >= 4) factors.push({ label: 'Max 4 Allies', val: -100 });
  } else if (action === 'marriage') {
    factors.push({ label: 'Base Reluctance', val: -18 });
    if (areEnemies(state, from, to)) factors.push({ label: 'At War', val: -100 });
  } else if (action === 'vassal') {
    factors.push({ label: 'Base Reluctance', val: -65 });
    const sizeRatio = myPow / Math.max(1, thPow);
    factors.push({ label: 'Relative Power', val: sizeRatio >= 3 ? Math.min(35, Math.round(sizeRatio * 4)) : -45 });
    if (thPow > 6) factors.push({ label: 'Too Large (>6 provs)', val: -100 });
  } else if (action === 'call_ally') {
    factors.push({ label: 'Base Reluctance', val: -25 });
    const war = state.wars.find(w => w.id === warId);
    if (war && war.defenders.includes(from)) factors.push({ label: 'Defensive War', val: 25 });
    if (areEnemies(state, to, from)) factors.push({ label: 'Enemy', val: -100 });
  } else if (action === 'annex') {
    factors.push({ label: 'Base Reluctance', val: -80 });
    if (kb.vassalOf === from) factors.push({ label: 'Subject Loyalty', val: 25 });
    const heldTurns = state.turn - (kb.vassalSince || 0);
    if (heldTurns >= 12) factors.push({ label: `Vassal ${heldTurns}t`, val: 15 });
    else factors.push({ label: `Too Recent (${heldTurns}/12t)`, val: -100 });
  }
  const score = factors.reduce((s, f) => s + f.val, 0);
  return { score, accept: score >= 0, factors };
}

export function royalMarriage(state, from, to) {
  const ka = state.kingdoms[from], kb = state.kingdoms[to];
  if (!ka || !kb || !kb.alive || from === to) return { ok: false, msg: 'Invalid realm.' };
  ka.marriages ||= {}; kb.marriages ||= {};
  if (ka.marriages[to]) return { ok: false, msg: `Already tied by marriage to ${kb.name}.` };
  if (areEnemies(state, from, to)) return { ok: false, msg: 'Cannot marry while at war.' };
  if (ka.dip < 15) return { ok: false, msg: 'Need 15 DIP.' };
  const acc = getDiploAcceptance(state, 'marriage', from, to);
  if (from === state.playerId && !acc.accept) return { ok: false, msg: `${kb.name} declines marriage (${acc.score} acceptance). Improve relations first.` };
  ka.dip -= 15;
  ka.marriages[to] = true;
  kb.marriages[from] = true;
  ka.relations[to] = clamp((ka.relations[to] || 0) + 22, -200, 200);
  kb.relations[from] = clamp((kb.relations[from] || 0) + 22, -200, 200);
  bumpMap(state);
  addLog(state, `${ka.name} celebrated a Royal Marriage with ${kb.name} (+22 opinion, +0.12 Prestige/t).`, 'diplomacy');
  return { ok: true, msg: `Royal Marriage sealed with ${kb.name}!` };
}

export function insultRival(state, from, to) {
  const ka = state.kingdoms[from], kb = state.kingdoms[to];
  if (!ka || !kb || !kb.alive || from === to) return { ok: false, msg: 'Invalid realm.' };
  ka.lastInsultTurn ||= {};
  if (state.turn < (ka.lastInsultTurn[to] ?? -999) + 8) return { ok: false, msg: 'Wait before insulting this court again.' };
  ka.lastInsultTurn[to] = state.turn;
  ka.relations[to] = clamp((ka.relations[to] || 0) - 35, -200, 200);
  kb.relations[from] = clamp((kb.relations[from] || 0) - 35, -200, 200);
  ka.prestige = clamp(ka.prestige + 6, 0, 100);
  bumpMap(state);
  addLog(state, `${ka.name} dispatched a scornful envoy to ${kb.name} (+6 Prestige, −35 opinion).`, 'diplomacy');
  return { ok: true, msg: `Insulted ${kb.name} (+6 Prestige, −35 opinion).` };
}

export function callAllyToWar(state, caller, allyId, warId) {
  const ka = state.kingdoms[caller], al = state.kingdoms[allyId];
  const war = state.wars.find(w => w.id === warId);
  if (!ka || !al || !al.alive || !war) return { ok: false, msg: 'Invalid war or ally.' };
  if (!ka.allies?.[allyId]) return { ok: false, msg: 'Not allied.' };
  if (war.attackers.includes(allyId) || war.defenders.includes(allyId)) return { ok: false, msg: 'Already in this war.' };
  const acc = getDiploAcceptance(state, 'call_ally', caller, allyId, warId);
  if (caller === state.playerId && !acc.accept) return { ok: false, msg: `${al.name} refuses Call to Arms (${acc.score}).` };
  if (war.attackers.includes(caller)) war.attackers.push(allyId);
  else if (war.defenders.includes(caller)) war.defenders.push(allyId);
  else return { ok: false, msg: 'You are not in this war.' };
  recomputeWarScore(state, war);
  bumpMap(state);
  addLog(state, `${al.name} answered ${ka.name}'s Call to Arms!`, 'war');
  return { ok: true, msg: `${al.name} joined your war!` };
}

export function annexVassal(state, overlord, vassalId) {
  const ka = state.kingdoms[overlord], kb = state.kingdoms[vassalId];
  if (!ka || !kb || !kb.alive || kb.vassalOf !== overlord) return { ok: false, msg: 'Not your tributary vassal.' };
  const op = ka.relations[vassalId] || 0;
  const held = state.turn - (kb.vassalSince || 0);
  if (held < 12) return { ok: false, msg: `Must remain vassal for 12 turns (currently ${held}).` };
  if (op < 110) return { ok: false, msg: `Need +110 opinion to integrate (currently ${Math.round(op)}).` };
  const vProvs = getKingdomProvinces(state, vassalId);
  const dev = vProvs.reduce((s, p) => s + p.tax + p.prod + p.man, 0);
  const cost = Math.max(40, Math.round(dev * 3.5));
  if (ka.dip < cost) return { ok: false, msg: `Need ${cost} DIP to peacefully integrate ${kb.name}.` };
  ka.dip -= cost;
  for (const p of vProvs) {
    p.owner = overlord;
    p.controller = overlord;
    p.core[overlord] = true;
    p.isCapital = false;
    p.autonomy = Math.min(p.autonomy, 30);
    p.unrest = Math.max(0, p.unrest - 10);
  }
  for (const a of state.armies) {
    if (a.owner === vassalId) a.owner = overlord;
  }
  delete ka.allies[vassalId];
  delete ka.marriages?.[vassalId];
  kb.alive = false;
  kb.capital = -1;
  kb.vassalOf = null;
  refreshSacredBonuses(state);
  bumpMap(state);
  addLog(state, `INTEGRATION: ${kb.name} peacefully merged into ${ka.name} (${vProvs.length} core provinces, −${cost} DIP)!`, 'royal');
  return { ok: true, msg: `Integrated ${kb.name} (+${vProvs.length} cores)!` };
}

export function moveCapital(state, kid, provId) {
  const k = state.kingdoms[kid];
  const p = state.provinces[provId];
  if (!k || !p || p.owner !== kid || p.controller !== kid) return { ok: false, msg: 'Must own & control province.' };
  if (!p.core[kid]) return { ok: false, msg: 'Capital must be a core province.' };
  if (k.capital === provId) return { ok: false, msg: 'Already your capital.' };
  if (k.adm < 100) return { ok: false, msg: 'Need 100 ADM to relocate the royal court.' };
  const old = state.provinces[k.capital];
  if (old) old.isCapital = false;
  k.adm -= 100;
  k.capital = provId;
  p.isCapital = true;
  if (p.fort < 1) { p.fort = 1; p.buildings.fort = 1; }
  bumpMap(state);
  addLog(state, `${k.name} relocated its imperial seat to ${p.name}!`, 'royal');
  return { ok: true, msg: `Court relocated to ${p.name} (−100 ADM).` };
}

export function coreAllAffordable(state, kid) {
  const k = state.kingdoms[kid];
  if (!k) return { ok: false, count: 0, msg: 'Invalid realm.' };
  const b = getKingdomBonuses(k);
  const uncored = getKingdomProvinces(state, kid)
    .filter(p => !p.core[kid])
    .sort((a, bb) => (k.claims[bb.id] ? 1 : 0) - (k.claims[a.id] ? 1 : 0) || (a.tax + a.prod + a.man) - (bb.tax + bb.prod + bb.man));
  let count = 0, spent = 0;
  for (const p of uncored) {
    const dev = p.tax + p.prod + p.man;
    const cost = Math.max(15, Math.round(dev * 6.5 * b.coreCostMult * (k.claims[p.id] ? 0.65 : 1.0)));
    if (k.adm < cost) continue;
    const r = coreProvince(state, kid, p.id);
    if (r.ok) { count++; spent += cost; }
  }
  if (count === 0) return { ok: false, count: 0, msg: 'Not enough ADM to core any provinces.' };
  return { ok: true, count, msg: `Cored ${count} province${count > 1 ? 's' : ''} (−${spent} ADM)!` };
}

export function getMacroCandidates(state, kid, kind) {
  const k = state.kingdoms[kid];
  if (!k) return [];
  const b = getKingdomBonuses(k);
  const owned = getKingdomProvinces(state, kid).filter(p => p.controller === kid);
  if (kind === 'core') {
    return owned.filter(p => !p.core[kid]).map(p => {
      const dev = p.tax + p.prod + p.man;
      const disc = k.claims[p.id] ? 0.65 : 1.0;
      const cost = Math.max(15, Math.round(dev * 6.5 * b.coreCostMult * disc));
      return { p, cost, value: `${k.claims[p.id] ? 'Claim −35%' : 'Uncored'} · Unrest ${Math.round(p.unrest)}%`, score: (k.claims[p.id] ? 100 : 0) + p.unrest };
    }).sort((a, bb) => bb.score - a.score).slice(0, 30);
  }
  if (kind === 'dev') {
    return owned.map(p => {
      const tInfo = TERRAIN_INFO[p.terrain] || TERRAIN_INFO.Plains;
      const cost = Math.round((32 + p.tax * 10) * tInfo.devCost);
      return { p, cost, value: `Dev ${p.tax}/${p.prod}/${p.man} · ${p.terrain}`, score: (1 / tInfo.devCost) * 100 - p.tax * 3 };
    }).sort((a, bb) => bb.score - a.score).slice(0, 25);
  }
  const def = BUILDINGS[kind];
  if (!def) return [];
  return owned.filter(p => (p.buildings[kind] || 0) < def.max).map(p => {
    const lv = p.buildings[kind] || 0;
    const timberDisc = p.good === 'Timber' ? 0.9 : 1.0;
    const cost = Math.round((def.baseCost + lv * def.costStep) * b.buildCostMult * timberDisc);
    const eff = clamp(1 - p.autonomy / 100, 0.25, 1.0);
    let value = '', score = 0;
    if (kind === 'market') {
      const est = p.tax * 1.15 * 0.25 * eff * b.taxMult;
      value = `+${est.toFixed(1)}g tax & +2.5 trade pow`; score = est * 10 + 2.5;
    } else if (kind === 'stepwell') {
      const est = Math.round(p.man * 42 * 0.25 * eff);
      value = `+${est} mp/t & +4 supply`; score = est;
    } else if (kind === 'temple') {
      value = `−2.5 unrest (now ${Math.round(p.unrest)}%)`; score = p.unrest * 4 + p.tax;
    } else if (kind === 'fort') {
      value = `Lv.${lv}→${lv + 1} · ${p.terrain}`; score = (p.isCapital ? 50 : 0) + (TERRAIN_INFO[p.terrain]?.def || 0) * 10 + p.tax;
    } else if (kind === 'barracks') {
      value = `−12% recruit cost · ${p.good}`; score = (p.good === 'Elephants' || p.good === 'Horses' ? 30 : 0) + p.man * 3;
    }
    return { p, lv, cost, value, score };
  }).sort((a, bb) => bb.score - a.score).slice(0, 25);
}

// ---------------------------------------------------------------------------
// MERCENARIES, FAITH CONVERSION & WAR EXHAUSTION
// ---------------------------------------------------------------------------
export function hireMercenaries(state, kid, provId) {
  const k = state.kingdoms[kid];
  const p = state.provinces[provId];
  if (!k || !p || p.owner !== kid || p.controller !== kid) return { ok: false, msg: 'Must hire in an owned, controlled province.' };
  const cost = 180;
  if (k.gold < cost) return { ok: false, msg: `Need ${cost} Gold to hire a Free Company.` };
  k.gold -= cost;
  const units = emptyUnits();
  units.sword = 600;
  units.archer = 300;
  units.lcab = 300;
  const general = makeGeneral(null, 2);
  const maxMoves = getArmyMaxMoves({ general });
  const army = {
    id: state.nextArmyId++,
    owner: kid,
    name: `${p.name} Free Co.`,
    provId,
    units,
    peakUnits: { ...units },
    morale: 95,
    movesLeft: maxMoves,
    maxMoves,
    stance: 'march',
    general,
    acted: false,
  };
  state.armies.push(army);
  if (kid === state.playerId) addLog(state, `${k.name} hired a veteran Mercenary Free Company in ${p.name} (−${cost}g, 0 manpower).`, 'war');
  return { ok: true, msg: `Hired 1,200 veterans in ${p.name} (−${cost}g, 0 mp)!`, army };
}

export function convertProvinceFaith(state, kid, provId) {
  const k = state.kingdoms[kid];
  const p = state.provinces[provId];
  if (!k || !p || p.owner !== kid || p.controller !== kid) return { ok: false, msg: 'Must own & control province.' };
  if (!p.core[kid]) return { ok: false, msg: 'Core province before converting faith.' };
  if (p.rel === k.rel) return { ok: false, msg: `Already follows ${k.rel}.` };
  const cost = 45;
  if (k.adm < cost) return { ok: false, msg: `Need ${cost} ADM.` };
  k.adm -= cost;
  const old = p.rel;
  p.rel = k.rel;
  p.unrest = Math.max(0, p.unrest - 12);
  bumpMap(state);
  return { ok: true, msg: `Converted ${p.name} from ${old} to ${k.rel} (−${cost} ADM, −12 unrest).` };
}

export function reduceWarExhaustion(state, kid) {
  const k = state.kingdoms[kid];
  if (!k) return { ok: false, msg: 'Invalid realm.' };
  if ((k.warExhaustion || 0) <= 0.1) return { ok: false, msg: 'War exhaustion is already zero.' };
  const cost = 35;
  if (k.dip < cost) return { ok: false, msg: `Need ${cost} DIP.` };
  k.dip -= cost;
  k.warExhaustion = Math.max(0, (k.warExhaustion || 0) - 4.0);
  return { ok: true, msg: `Lowered War Exhaustion to ${k.warExhaustion.toFixed(1)} (−${cost} DIP).` };
}
