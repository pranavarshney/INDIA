// ---------------------------------------------------------------------------
// MANDALA 1100 — Total War-Style Turn-Based Tactical Battle & Auto-Resolve
// ---------------------------------------------------------------------------
import { TERRAIN_INFO, UNIT_ORDER, UNIT_TYPES } from './constants.js';
import { clamp, getDateLabel, getKingdomBonuses, recomputeWarScore, totalSoldiers } from './state.js';

export const GRID_W = 9;
export const GRID_H = 6;

// Build up to 8 crisp tactical regiments from an army's unit pool
export function buildRegimentsFromUnits(units, side, ownerId, bonuses, general) {
  const regs = [];
  const entries = UNIT_ORDER.map(type => ({ type, count: units[type] || 0 })).filter(e => e.count > 0);
  const raw = [];
  for (const e of entries) {
    const u = UNIT_TYPES[e.type];
    const fullCount = Math.max(1, Math.round(e.count / u.size));
    const perReg = Math.ceil(e.count / fullCount);
    let rem = e.count;
    for (let i = 0; i < fullCount; i++) {
      const amt = Math.min(rem, perReg);
      rem -= amt;
      if (amt <= 0) continue;
      raw.push({ type: e.type, soldiers: amt, maxSoldiers: u.size });
    }
  }
  // Merge excess regiments past 8 ONLY within the same unit type so elite Elephants/Lancers are never overwritten!
  while (raw.length > 8) {
    const byType = {};
    for (let i = 0; i < raw.length; i++) {
      (byType[raw[i].type] ||= []).push(i);
    }
    let bestPair = null;
    let bestSum = Infinity;
    for (const idxs of Object.values(byType)) {
      if (idxs.length < 2) continue;
      idxs.sort((a, b) => raw[a].soldiers - raw[b].soldiers);
      const sum = raw[idxs[0]].soldiers + raw[idxs[1]].soldiers;
      if (sum < bestSum) { bestSum = sum; bestPair = [idxs[0], idxs[1]]; }
    }
    if (!bestPair) break;
    const [iSmall, iNext] = bestPair;
    raw[iNext].soldiers += raw[iSmall].soldiers;
    raw[iNext].maxSoldiers = Math.max(raw[iNext].maxSoldiers, raw[iNext].soldiers);
    raw.splice(iSmall, 1);
  }

  let nextId = side === 'atk' ? 1 : 101;
  // Sort: front line melee center, archers behind, cavalry/elephants on flanks
  const orderRank = { spear: 1, sword: 2, elephant: 3, hcab: 4, lcab: 5, archer: 6 };
  raw.sort((a, b) => orderRank[a.type] - orderRank[b.type]);

  const genMorale = general ? general.command * 3 : 0;
  const tacticsMult = 1 + ((general?.tactics || 0) * 0.035);
  const trait = general?.trait || '';

  for (const r of raw) {
    const u = UNIT_TYPES[r.type];
    const ratio = clamp(r.soldiers / Math.max(1, u.size), 0.25, 12.0);
    const powerScale = clamp(Math.pow(ratio, 0.45), 0.55, 2.8);
    const eleTraitHp = (trait === 'Elephant Lord' && r.type === 'elephant') ? 1.15 : 1;
    const eleTraitAtk = (trait === 'Elephant Lord' && r.type === 'elephant') ? 1.22 : 1;
    const maxHp = Math.round(u.hp * ratio * (r.type === 'elephant' ? bonuses.eleHp : 1) * eleTraitHp);
    const ironWallDef = trait === 'Iron Wall' ? 3 : 0;
    const ironWallMor = trait === 'Iron Wall' ? 6 : 0;
    const chargeTrait = trait === 'Bold Charger' ? 1.25 : 1;
    const cavMult = (r.type === 'lcab' || r.type === 'hcab') ? bonuses.cavAtk : 1;
    const archerMult = r.type === 'archer' ? bonuses.archerAtk : 1;
    const regMorale = clamp(u.morale + bonuses.moraleBonus + genMorale + ironWallMor, 35, 120);
    regs.push({
      id: nextId++,
      side,
      owner: ownerId,
      type: r.type,
      name: u.short,
      trait,
      soldiers: r.soldiers,
      origSoldiers: r.soldiers,
      hp: maxHp,
      maxHp,
      morale: regMorale,
      maxMorale: regMorale,
      atk: Math.round(u.atk * powerScale * tacticsMult * (1 + bonuses.atk) * archerMult * cavMult * eleTraitAtk),
      def: u.def + ironWallDef,
      charge: Math.round(u.charge * powerScale * cavMult * chargeTrait),
      range: u.range,
      move: u.move,
      x: 0,
      y: 0,
      acted: false,
      moved: false,
      braced: false,
      routing: false,
      charged: false,
      dead: false,
      ammo: r.type === 'archer' ? 6 : 0,
      facing: side === 'atk' ? 1 : -1,
    });
  }

  // Auto-place cleanly on deployment columns (atk left cols 0-1, def right cols 7-8)
  const frontX = side === 'atk' ? 1 : GRID_W - 2;
  const backX = side === 'atk' ? 0 : GRID_W - 1;
  const frontSlots = [2, 3, 1, 4, 0, 5];
  const backSlots = [2, 3, 1, 4, 0, 5];
  let fi = 0, bi = 0;
  for (const reg of regs) {
    if (reg.type === 'archer' && bi < backSlots.length) {
      reg.x = backX; reg.y = backSlots[bi++];
    } else if (fi < frontSlots.length) {
      reg.x = frontX; reg.y = frontSlots[fi++];
    } else {
      reg.x = backX; reg.y = backSlots[bi % backSlots.length]; bi++;
    }
  }
  return regs;
}

export function generateBattlefield(province) {
  const tiles = [];
  const riverCol = province.river ? 4 : -1;
  const t = province.terrain;
  for (let y = 0; y < GRID_H; y++) {
    const row = [];
    for (let x = 0; x < GRID_W; x++) {
      let kind = 'grass';
      if (t === 'Desert') kind = 'sand';
      else if (t === 'Marsh') kind = ((x + y) % 3 === 0) ? 'mud' : 'grass';
      if (riverCol === x) {
        kind = (y === 1 || y === 4) ? 'ford' : 'river';
      } else if (x >= 2 && x <= 6) {
        const seed = ((province.id * 31 + x * 17 + y * 13) % 100);
        if ((t === 'Forest' || t === 'Jungle') && seed < 34) kind = 'forest';
        else if ((t === 'Hills' || t === 'Mountains') && seed < 30) kind = 'hill';
        else if (t === 'Plains' && seed < 11) kind = 'forest';
        else if (t === 'Farmland' && seed < 14) kind = 'hill';
      }
      row.push(kind);
    }
    tiles.push(row);
  }
  return { terrain: t, hasRiver: province.river, tiles };
}

export function tileMod(kind) {
  if (kind === 'hill') return { def: 3, atk: 2, label: 'Hill (+Def/+Atk)' };
  if (kind === 'forest') return { def: 2, rangedDef: 0.65, cavPen: 0.72, label: 'Forest (+Def, blocks Cav/Arrows)' };
  if (kind === 'ford') return { def: -2, label: 'River Ford (-Def)' };
  if (kind === 'river') return { def: -3, impassable: false, label: 'Shallow River (-3 Def)' };
  if (kind === 'mud') return { def: -1, cavPen: 0.75, label: 'Marsh Mud (-Cav)' };
  return { def: 0, label: 'Open Field' };
}

export function createTacticalBattle(state, atkArmy, defArmy, province) {
  const atkK = state.kingdoms[atkArmy.owner];
  const defK = state.kingdoms[defArmy.owner];
  const atkB = getKingdomBonuses(atkK);
  const defB = getKingdomBonuses(defK);
  const field = generateBattlefield(province);
  const atkRegs = buildRegimentsFromUnits(atkArmy.units, 'atk', atkArmy.owner, atkB, atkArmy.general);
  const defRegs = buildRegimentsFromUnits(defArmy.units, 'def', defArmy.owner, defB, defArmy.general);

    // Give defender slight terrain boost if defending home forts or fortified stance
  if (province.fort > 0 && province.controller === defArmy.owner) {
    for (const r of defRegs) r.def += province.fort;
  }
  if (defArmy.stance === 'fortify') {
    for (const r of defRegs) { r.def += 3; r.morale = Math.min(r.maxMorale, r.morale + 6); }
  }

  return {
    atkArmyId: atkArmy.id,
    defArmyId: defArmy.id,
    atkOwner: atkArmy.owner,
    defOwner: defArmy.owner,
    atkName: atkK?.name || 'Rebels',
    defName: defK?.name || 'Rebels',
    atkColor: atkK?.color || '#7a2e2e',
    defColor: defK?.color || '#7a2e2e',
    atkGeneral: atkArmy.general,
    defGeneral: defArmy.general,
    playerSide: atkArmy.owner === state.playerId ? 'atk' : 'def',
    provId: province.id,
    provName: province.name,
    fort: province.fort || 0,
    field,
    regs: [...atkRegs, ...defRegs],
    turn: 1,
    phase: 'player', // 'player' | 'enemy' | 'done'
    selectedId: null,
    lastMove: null, // undo snapshot before attacking
    shake: 0,
    log: [`Battle joined at ${province.name} (${province.terrain}${province.river ? ', River Crossing' : ''}${defArmy.stance === 'fortify' ? ', Entrenched!' : ''})!`],
    effects: [], // animated arrows, clashes, floating numbers, dust
    result: null, // { winner: 'atk'|'def', atkLoss, defLoss, atkRemaining, defRemaining, wsSwing }
  };
}

export function getRegAt(battle, x, y) {
  return battle.regs.find(r => !r.dead && r.x === x && r.y === y) || null;
}

export function getReachableTiles(battle, reg) {
  if (!reg || reg.moved || reg.dead || reg.routing) return [];
  const res = [];
  const startKey = `${reg.x},${reg.y}`;
  const bestCost = new Map([[startKey, 0]]);
  const inRes = new Set();
  const q = [{ x: reg.x, y: reg.y, d: 0 }];
  while (q.length) {
    const cur = q.shift();
    if (cur.d > (bestCost.get(`${cur.x},${cur.y}`) ?? Infinity)) continue;
    if (cur.d >= reg.move) continue;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (nx < 0 || nx >= GRID_W || ny < 0 || ny >= GRID_H) continue;
      const key = `${nx},${ny}`;
      const occ = getRegAt(battle, nx, ny);
      if (occ) continue;
      const kind = battle.field.tiles[ny][nx];
      const cost = (kind === 'river' || kind === 'mud') ? 2 : (kind === 'forest' && (reg.type === 'lcab' || reg.type === 'hcab') ? 2 : 1);
      const nd = cur.d + cost;
      if (nd <= reg.move && nd < (bestCost.get(key) ?? Infinity)) {
        bestCost.set(key, nd);
        if (!inRes.has(key)) {
          inRes.add(key);
          res.push({ x: nx, y: ny });
        }
        q.push({ x: nx, y: ny, d: nd });
      }
    }
  }
  return res;
}

export function getAttackTargets(battle, reg) {
  if (!reg || reg.acted || reg.dead || reg.routing) return [];
  const targets = [];
  for (const other of battle.regs) {
    if (other.dead || other.side === reg.side) continue;
    const dist = Math.abs(other.x - reg.x) + Math.abs(other.y - reg.y);
    if (reg.type === 'archer' && reg.ammo > 0 && dist <= reg.range && dist >= 2) {
      targets.push({ reg: other, ranged: true, dist });
    } else if (dist === 1) {
      targets.push({ reg: other, ranged: false, dist });
    }
  }
  return targets;
}

export function computeStrikeForecast(battle, att, def, isRanged = false) {
  if (!att || !def || att.dead || def.dead) return null;
  const uA = UNIT_TYPES[att.type];
  const aTileKind = battle.field.tiles[att.y][att.x];
  const dTileKind = battle.field.tiles[def.y][def.x];
  const aTile = tileMod(aTileKind);
  const dTile = tileMod(dTileKind);
  const aHillBonus = (att.trait === 'Hill Fighter' && (aTileKind === 'hill' || aTileKind === 'forest')) ? 3 : 0;
  const dHillBonus = (def.trait === 'Hill Fighter' && (dTileKind === 'hill' || dTileKind === 'forest')) ? 3 : 0;
  let counter = (uA.vs && uA.vs[def.type]) ? uA.vs[def.type] : 1.0;
  let flank = false;
  const adjFriends = battle.regs.filter(r => !r.dead && !r.routing && r.side === att.side && r.id !== att.id && (Math.abs(r.x - def.x) + Math.abs(r.y - def.y) === 1)).length;
  if (!isRanged && (adjFriends > 0 || (att.side === 'atk' && att.x > def.x) || (att.side === 'def' && att.x < def.x))) {
    flank = true;
    counter *= 1.25;
  }
  let terrainFactor = 1.0;
  if ((att.type === 'lcab' || att.type === 'hcab') && aTile.cavPen) terrainFactor *= aTile.cavPen;
  if (isRanged && dTile.rangedDef) terrainFactor *= dTile.rangedDef;
  const strength = 0.45 + 0.55 * (att.hp / att.maxHp);
  const atkVal = (att.atk + (!isRanged && !att.charged ? att.charge * 0.45 : 0) + (aTile.atk || 0) + aHillBonus) * strength * counter * terrainFactor;
  const defVal = (def.def + (def.braced ? 5 : 0) + (dTile.def || 0) + dHillBonus) * (def.routing ? 0.55 : 1);
  const base = atkVal * 2.35 - defVal * 0.72;
  const scale = isRanged ? 0.78 : 1;
  const minDmg = Math.max(6, Math.round(base * 0.88 * scale));
  const maxDmg = Math.max(8, Math.round(base * 1.12 * scale));
  const advantage = counter >= 1.25 ? 'strong' : (counter <= 0.88 ? 'weak' : 'even');
  return { minDmg, maxDmg, counter, flank, isRanged, aHill: aHillBonus > 0, dHill: dHillBonus > 0, advantage, chargeBonus: !isRanged && !att.charged };
}

export function resolveStrike(battle, att, def, isRanged = false) {
  if (att.dead || def.dead) return null;
  const uA = UNIT_TYPES[att.type];
  const uD = UNIT_TYPES[def.type];
  const aTileKind = battle.field.tiles[att.y][att.x];
  const dTileKind = battle.field.tiles[def.y][def.x];
  const aTile = tileMod(aTileKind);
  const dTile = tileMod(dTileKind);
  const aHillBonus = (att.trait === 'Hill Fighter' && (aTileKind === 'hill' || aTileKind === 'forest')) ? 3 : 0;
  const dHillBonus = (def.trait === 'Hill Fighter' && (dTileKind === 'hill' || dTileKind === 'forest')) ? 3 : 0;

  // Rock-paper-scissors counter multiplier!
  let counter = (uA.vs && uA.vs[def.type]) ? uA.vs[def.type] : 1.0;
  // Flanking bonus: attacking from behind or if another friendly unit is adjacent to defender
  let flank = false;
  const adjFriends = battle.regs.filter(r => !r.dead && !r.routing && r.side === att.side && r.id !== att.id && (Math.abs(r.x - def.x) + Math.abs(r.y - def.y) === 1)).length;
  if (!isRanged && (adjFriends > 0 || (att.side === 'atk' && att.x > def.x) || (att.side === 'def' && att.x < def.x))) {
    flank = true;
    counter *= 1.25;
  }

  // Terrain & Cavalry penalties
  let terrainFactor = 1.0;
  if ((att.type === 'lcab' || att.type === 'hcab') && aTile.cavPen) terrainFactor *= aTile.cavPen;
  if (isRanged && dTile.rangedDef) terrainFactor *= dTile.rangedDef;

  const strength = 0.45 + 0.55 * (att.hp / att.maxHp);
  const atkVal = (att.atk + (!isRanged && !att.charged ? att.charge * 0.45 : 0) + (aTile.atk || 0) + aHillBonus) * strength * counter * terrainFactor;
  const defVal = (def.def + (def.braced ? 5 : 0) + (dTile.def || 0) + dHillBonus) * (def.routing ? 0.55 : 1);

  const isFirstCharge = !isRanged && !att.charged;
  let dmg = Math.max(8, Math.round((atkVal * 2.35 - defVal * 0.72) * (0.88 + Math.random() * 0.24)));
  if (isRanged) {
    dmg = Math.round(dmg * 0.78);
    att.ammo = Math.max(0, att.ammo - 1);
  } else {
    att.charged = true;
  }

  def.hp = Math.max(0, def.hp - dmg);
  def.soldiers = Math.max(0, Math.round(def.origSoldiers * (def.hp / def.maxHp)));

  const hpPctLost = dmg / Math.max(1, def.maxHp);
  let moraleDrop = hpPctLost * 48 + (flank ? 14 : 0) + (uA.fear || 0) + (counter > 1.2 ? 7 : 0);
  if (def.braced) moraleDrop *= 0.65;
  def.morale = Math.max(0, def.morale - Math.round(moraleDrop));

  let tag = '';
  if (def.hp <= 0) {
    def.dead = true;
    def.soldiers = 0;
    tag = 'SHATTERED!';
    // Nearby allies lose morale when a friendly unit falls
    for (const r of battle.regs) {
      if (!r.dead && r.side === def.side && Math.abs(r.x - def.x) + Math.abs(r.y - def.y) <= 2) {
        r.morale = Math.max(0, r.morale - 9);
      }
    }
  } else if (def.morale <= 12 && !def.routing) {
    def.routing = true;
    tag = 'ROUTS!';
  } else if (flank) {
    tag = 'FLANK!';
  }

  // Counter-attack in melee if defender survives and isn't routing
  let retDmg = 0;
  if (!isRanged && !def.dead && !def.routing && Math.abs(att.x - def.x) + Math.abs(att.y - def.y) === 1) {
    const rCounter = (uD.vs && uD.vs[att.type]) ? uD.vs[att.type] : 1.0;
    const defPow = def.atk * (0.4 + 0.6 * (def.hp / def.maxHp)) * rCounter * 0.55;
    retDmg = Math.max(4, Math.round((defPow * 1.6 - att.def * 0.55) * (0.85 + Math.random() * 0.3)));
    att.hp = Math.max(1, att.hp - retDmg);
    att.soldiers = Math.max(1, Math.round(att.origSoldiers * (att.hp / att.maxHp)));
    att.morale = Math.max(10, att.morale - Math.round(retDmg * 0.16));
  }

  att.dmgDealt = (att.dmgDealt || 0) + dmg;
  if (retDmg > 0) def.dmgDealt = (def.dmgDealt || 0) + retDmg;
  battle.log.unshift(`${att.name} ${isRanged ? 'volleys' : 'strikes'} ${def.name} for ${dmg} dmg${retDmg ? ` (${retDmg} counter)` : ''}${tag ? ' — ' + tag : ''}`);
  if (battle.log.length > 6) battle.log.pop();

  battle.effects.push({
    kind: isRanged ? 'arrow' : 'clash',
    x1: att.x, y1: att.y, x2: def.x, y2: def.y,
    dmg, tag, t: 0,
    heavy: att.type === 'elephant' || (isFirstCharge && (att.type === 'hcab' || att.type === 'lcab')) || tag === 'SHATTERED!',
  });
  if (att.type === 'elephant' || tag === 'SHATTERED!') {
    battle.shake = Math.max(battle.shake || 0, tag === 'SHATTERED!' ? 10 : 6);
  }
  battle.lastMove = null;

  att.acted = true;
  att.moved = true;
  checkBattleEnd(battle);
  return { dmg, retDmg, tag, isRanged };
}

export function checkBattleEnd(battle) {
  const atkAlive = battle.regs.some(r => r.side === 'atk' && !r.dead && !r.routing);
  const defAlive = battle.regs.some(r => r.side === 'def' && !r.dead && !r.routing);
  if (!atkAlive || !defAlive) {
    battle.phase = 'done';
    const winner = atkAlive ? 'atk' : 'def';
    battle.result = finalizeBattleCounts(battle, winner);
    return true;
  }
  if (battle.turn > 18) {
    // Defender holds the field on stalemate
    battle.phase = 'done';
    battle.result = finalizeBattleCounts(battle, 'def');
    return true;
  }
  return false;
}

function finalizeBattleCounts(battle, winner) {
  const atkUnits = { spear: 0, sword: 0, archer: 0, lcab: 0, hcab: 0, elephant: 0 };
  const defUnits = { spear: 0, sword: 0, archer: 0, lcab: 0, hcab: 0, elephant: 0 };
  let atkStart = 0, defStart = 0, atkEnd = 0, defEnd = 0;

  let mvp = null;
  for (const r of battle.regs) {
    if ((r.dmgDealt || 0) > (mvp?.dmgDealt || 0)) mvp = r;
    // Routing units lose extra stragglers during pursuit
    const surviving = r.dead ? 0 : (r.routing ? Math.round(r.soldiers * 0.65) : r.soldiers);
    if (r.side === 'atk') {
      atkStart += r.origSoldiers;
      atkEnd += surviving;
      atkUnits[r.type] += surviving;
    } else {
      defStart += r.origSoldiers;
      defEnd += surviving;
      defUnits[r.type] += surviving;
    }
  }
  return {
    winner,
    atkLoss: Math.max(0, atkStart - atkEnd),
    defLoss: Math.max(0, defStart - defEnd),
    atkRemaining: atkUnits,
    defRemaining: defUnits,
    atkStart, defStart,
    mvp: mvp ? { name: mvp.name, side: mvp.side, dmgDealt: mvp.dmgDealt || 0, type: mvp.type } : null,
  };
}

export function runEnemyTacticalTurn(battle) {
  const enemySide = battle.playerSide === 'atk' ? 'def' : 'atk';
  const enemies = battle.regs.filter(r => r.side === enemySide && !r.dead && !r.routing);
  const targets = battle.regs.filter(r => r.side === battle.playerSide && !r.dead && !r.routing);

  for (const u of enemies) {
    if (battle.phase === 'done') break;
    u.braced = false;
    // Try firing ranged first
    const atkOpts = getAttackTargets(battle, u);
    if (u.type === 'archer' && atkOpts.length > 0) {
      atkOpts.sort((a, b) => (a.reg.type === 'elephant' ? -10 : a.reg.hp) - (b.reg.type === 'elephant' ? -10 : b.reg.hp));
      resolveStrike(battle, u, atkOpts[0].reg, true);
      continue;
    }
    // Check immediate melee attack
    const meleeNow = atkOpts.filter(o => !o.ranged);
    if (meleeNow.length > 0) {
      meleeNow.sort((a, b) => a.reg.hp - b.reg.hp);
      resolveStrike(battle, u, meleeNow[0].reg, false);
      continue;
    }
    // Otherwise march toward nearest living target
    const liveTargets = targets.filter(t => !t.dead && !t.routing);
    if (liveTargets.length === 0) break;
    liveTargets.sort((a, b) => (Math.abs(a.x - u.x) + Math.abs(a.y - u.y)) - (Math.abs(b.x - u.x) + Math.abs(b.y - u.y)));
    const goal = liveTargets[0];
    const moves = getReachableTiles(battle, u);
    if (moves.length > 0) {
      // Archers prefer staying ~2-3 tiles away; melee closes to 1
      const idealDist = u.type === 'archer' ? 3 : 1;
      moves.sort((a, b) => {
        const da = Math.abs(a.x - goal.x) + Math.abs(a.y - goal.y);
        const db = Math.abs(b.x - goal.x) + Math.abs(b.y - goal.y);
        return Math.abs(da - idealDist) - Math.abs(db - idealDist);
      });
      u.x = moves[0].x;
      u.y = moves[0].y;
      u.moved = true;
    }
    const postOpts = getAttackTargets(battle, u);
    if (postOpts.length > 0) {
      resolveStrike(battle, u, postOpts[0].reg, postOpts[0].ranged);
    } else if (u.type === 'spear') {
      u.braced = true;
    }
  }

  // Advance turn & refresh all units
  if (battle.phase !== 'done') {
    battle.turn++;
    for (const r of battle.regs) {
      r.acted = false;
      r.moved = false;
      if (r.side === battle.playerSide) r.braced = false;
      if (!r.dead && !r.routing) {
        const sideGen = r.side === 'atk' ? battle.atkGeneral : battle.defGeneral;
        const rally = (sideGen && sideGen.command >= 5) ? 4 : 0;
        r.morale = Math.min(r.maxMorale, r.morale + 2 + rally);
      }
      // Routing units flee off-edge
      if (!r.dead && r.routing) {
        const dir = r.side === 'atk' ? -1 : 1;
        r.x = clamp(r.x + dir, 0, GRID_W - 1);
      }
    }
    battle.phase = 'player';
    checkBattleEnd(battle);
  }
}

export function quickResolveRemaining(battle) {
  let safety = 40;
  while (battle.phase !== 'done' && safety-- > 0) {
    // Player auto-acts smartly
    const myUnits = battle.regs.filter(r => r.side === battle.playerSide && !r.dead && !r.routing);
    const foeUnits = battle.regs.filter(r => r.side !== battle.playerSide && !r.dead && !r.routing);
    for (const u of myUnits) {
      if (battle.phase === 'done') break;
      const opts = getAttackTargets(battle, u);
      if (opts.length > 0) {
        resolveStrike(battle, u, opts[0].reg, opts[0].ranged);
      } else if (foeUnits.length > 0) {
        const liveF = foeUnits.filter(f => !f.dead && !f.routing);
        if (!liveF.length) break;
        const g = liveF[0];
        const moves = getReachableTiles(battle, u);
        if (moves.length > 0) {
          moves.sort((a, b) => (Math.abs(a.x - g.x) + Math.abs(a.y - g.y)) - (Math.abs(b.x - g.x) + Math.abs(b.y - g.y)));
          u.x = moves[0].x; u.y = moves[0].y;
        }
        const post = getAttackTargets(battle, u);
        if (post.length > 0) resolveStrike(battle, u, post[0].reg, post[0].ranged);
      }
    }
    if (battle.phase !== 'done') runEnemyTacticalTurn(battle);
  }
  return battle.result;
}

// Deterministic Pre-Battle Power Prediction (shown on Pre-Battle modal odds bar!)
export function estimateBattleOdds(state, atkArmy, defArmy, province) {
  const atkB = getKingdomBonuses(state.kingdoms[atkArmy.owner]);
  const defB = getKingdomBonuses(state.kingdoms[defArmy.owner]);
  const tInfo = TERRAIN_INFO[province.terrain] || TERRAIN_INFO.Plains;
  const calc = (army, bonuses, isDef) => {
    const trait = army.general?.trait || '';
    let sc = 0;
    for (const id of UNIT_ORDER) {
      const cnt = army.units[id] || 0;
      if (cnt <= 0) continue;
      const u = UNIT_TYPES[id];
      let val = (u.atk * 1.1 + u.def * 0.95 + u.charge * 0.5 * (trait === 'Bold Charger' ? 1.25 : 1)) * (1 + bonuses.atk);
      if (id === 'archer') val *= bonuses.archerAtk;
      if (id === 'lcab' || id === 'hcab') val *= bonuses.cavAtk;
      if (id === 'elephant') val *= bonuses.eleHp * (trait === 'Elephant Lord' ? 1.32 : 1.15);
      if (trait === 'Iron Wall') val *= 1.08;
      sc += (cnt / u.size) * val;
    }
    sc *= 1 + (army.general?.command || 2) * 0.055 + (army.general?.tactics || 1) * 0.04;
    sc *= 1 + (((army.morale || 80) + (bonuses.moraleBonus || 0)) / 100 - 0.5) * 0.16;
    if (isDef) sc *= (army.stance === 'fortify' ? 1.18 : 1) * (1 + tInfo.def * 0.07 + (province.river ? 0.06 : 0) + (province.fort * 0.05));
    return Math.max(1, sc);
  };
  const a = calc(atkArmy, atkB, false), d = calc(defArmy, defB, true);
  const atkPct = Math.round((a / (a + d)) * 100);
  const label = atkPct >= 70 ? 'Decisive Advantage' : (atkPct >= 56 ? 'Favorable Odds' : (atkPct >= 44 ? 'Evenly Matched' : (atkPct >= 30 ? 'Uphill Clash' : 'Perilous Assault')));
  return { atkPct, defPct: 100 - atkPct, label };
}

export function applyFormation(battle, preset = 'balanced') {
  if (!battle || battle.turn > 1 || battle.phase !== 'player') return false;
  const side = battle.playerSide;
  const mine = battle.regs.filter(r => r.side === side && !r.dead && !r.acted && !r.moved);
  if (!mine.length) return false;
  const frontX = side === 'atk' ? 1 : GRID_W - 2;
  const backX = side === 'atk' ? 0 : GRID_W - 1;
  const fwdX = side === 'atk' ? 2 : GRID_W - 3;
  const used = new Set(battle.regs.filter(r => !r.dead && r.side !== side).map(r => `${r.x},${r.y}`));
  const place = (r, tx, ty) => {
    const tries = [[tx, ty], [frontX, ty], [backX, ty], [tx, 2], [tx, 3], [tx, 1], [tx, 4], [frontX, 0], [frontX, 5]];
    for (const [cx, cy] of tries) {
      const key = `${cx},${cy}`;
      if (cx >= 0 && cx < GRID_W && cy >= 0 && cy < GRID_H && !used.has(key)) {
        r.x = cx; r.y = cy; used.add(key); return;
      }
    }
  };
  if (preset === 'flanks') {
    const flankRows = [0, 5, 1, 4];
    const centerRows = [2, 3, 1, 4];
    let fi = 0, ci = 0, bi = 0;
    for (const r of mine) {
      if (r.type === 'lcab' || r.type === 'hcab') place(r, fwdX, flankRows[fi++ % flankRows.length]);
      else if (r.type === 'archer') place(r, backX, centerRows[bi++ % centerRows.length]);
      else place(r, frontX, centerRows[ci++ % centerRows.length]);
    }
  } else if (preset === 'shield') {
    const rows = [2, 3, 1, 4, 0, 5];
    let si = 0, ai = 0;
    for (const r of mine) {
      if (r.type === 'spear' || r.type === 'sword' || r.type === 'elephant') {
        place(r, fwdX, rows[si++ % rows.length]);
        if (r.type === 'spear') r.braced = true;
      } else place(r, backX, rows[ai++ % rows.length]);
    }
  } else {
    const rows = [2, 3, 1, 4, 0, 5];
    let fi = 0, bi = 0;
    for (const r of mine) {
      r.braced = false;
      if (r.type === 'archer') place(r, backX, rows[bi++ % rows.length]);
      else place(r, frontX, rows[fi++ % rows.length]);
    }
  }
  battle.log.unshift(`Deployed in ${preset === 'flanks' ? 'Cavalry Flanks' : (preset === 'shield' ? 'Shield Line' : 'Balanced')} formation.`);
  return true;
}

// Fast campaign Auto-Resolve (respects terrain, fort, river, general, composition!)
export function autoResolveBattle(state, atkArmy, defArmy, province) {
  const atkK = state.kingdoms[atkArmy.owner];
  const defK = state.kingdoms[defArmy.owner];
  const atkB = getKingdomBonuses(atkK);
  const defB = getKingdomBonuses(defK);
  const tInfo = TERRAIN_INFO[province.terrain] || TERRAIN_INFO.Plains;

  const evalArmy = (army, foeArmy, bonuses, isDef) => {
    const trait = army.general?.trait || '';
    const foeCavShare = totalSoldiers(foeArmy.units) > 0
      ? ((foeArmy.units.lcab || 0) + (foeArmy.units.hcab || 0)) / totalSoldiers(foeArmy.units)
      : 0;
    const foeArchShare = totalSoldiers(foeArmy.units) > 0
      ? (foeArmy.units.archer || 0) / totalSoldiers(foeArmy.units)
      : 0;
    const foeEle = (foeArmy.units.elephant || 0) > 0;
    let score = 0;
    for (const id of UNIT_ORDER) {
      const cnt = army.units[id] || 0;
      if (cnt <= 0) continue;
      const u = UNIT_TYPES[id];
      const regs = cnt / u.size;
      const chargeMult = trait === 'Bold Charger' ? 1.25 : 1;
      let val = (u.atk * 1.1 + u.def * 0.95 + u.charge * 0.5 * chargeMult) * (1 + bonuses.atk);
      if (id === 'archer') {
        val *= bonuses.archerAtk * (foeEle ? 1.18 : 1);
      } else if (id === 'spear') {
        val *= 1 + foeCavShare * 0.25;
      } else if (id === 'lcab' || id === 'hcab') {
        val *= bonuses.cavAtk * (1 + foeArchShare * 0.22);
      } else if (id === 'elephant') {
        val *= bonuses.eleHp * (trait === 'Elephant Lord' ? 1.32 : 1.15);
      }
      if (trait === 'Iron Wall') val *= 1.08;
      score += regs * val;
    }
    const genMult = 1 + (army.general?.command || 2) * 0.055 + (army.general?.tactics || 1) * 0.04;
    const moraleMult = 1 + (((army.morale || 80) + (bonuses.moraleBonus || 0)) / 100 - 0.5) * 0.16;
    score *= genMult * moraleMult;
    if (trait === 'Hill Fighter' && (province.terrain === 'Hills' || province.terrain === 'Mountains' || province.terrain === 'Forest' || province.terrain === 'Jungle')) {
      score *= 1.14;
    }
    if (isDef) {
      const stanceMult = army.stance === 'fortify' ? 1.18 : 1.0;
      score *= stanceMult * (1 + tInfo.def * 0.07 + (province.river ? 0.06 : 0) + (province.fort * 0.05));
    }
    return Math.max(1, score * (0.93 + Math.random() * 0.14));
  };

  const aScore = evalArmy(atkArmy, defArmy, atkB, false);
  const dScore = evalArmy(defArmy, atkArmy, defB, true);
  const winner = aScore >= dScore ? 'atk' : 'def';
  const ratio = Math.min(aScore, dScore) / Math.max(aScore, dScore);

  const atkLossFrac = winner === 'atk' ? clamp(0.03 + ratio * 0.25, 0.03, 0.40) : clamp(0.45 + (1 - ratio) * 0.45, 0.42, 0.94);
  const defLossFrac = winner === 'def' ? clamp(0.03 + ratio * 0.25, 0.03, 0.40) : clamp(0.45 + (1 - ratio) * 0.45, 0.42, 0.94);

  const atkRem = {};
  const defRem = {};
  const atkStart = totalSoldiers(atkArmy.units);
  const defStart = totalSoldiers(defArmy.units);
  let atkEnd = 0, defEnd = 0;

  for (const id of UNIT_ORDER) {
    atkRem[id] = Math.max(0, Math.round((atkArmy.units[id] || 0) * (1 - atkLossFrac)));
    defRem[id] = Math.max(0, Math.round((defArmy.units[id] || 0) * (1 - defLossFrac)));
    atkEnd += atkRem[id];
    defEnd += defRem[id];
  }
  return {
    winner,
    atkLoss: atkStart - atkEnd,
    defLoss: defStart - defEnd,
    atkRemaining: atkRem,
    defRemaining: defRem,
    atkStart, defStart,
  };
}

export function applyBattleResult(state, atkArmy, defArmy, province, result) {
  const atkK = state.kingdoms[atkArmy.owner];
  const defK = state.kingdoms[defArmy.owner];
  // Preserve pre-battle regiment strength so friendly reinforcement recovers casualties
  if (!atkArmy.peakUnits) atkArmy.peakUnits = { ...atkArmy.units };
  if (!defArmy.peakUnits) defArmy.peakUnits = { ...defArmy.units };
  atkArmy.units = result.atkRemaining;
  defArmy.units = result.defRemaining;

  const winArmy = result.winner === 'atk' ? atkArmy : defArmy;
  const loseArmy = result.winner === 'atk' ? defArmy : atkArmy;
  const winK = state.kingdoms[winArmy.owner];
  const loseK = state.kingdoms[loseArmy.owner];

  winArmy.morale = Math.min(100, Math.max(45, winArmy.morale - 8));
  loseArmy.morale = 30;

  // Check total wipe vs retreat
  const loserLeft = totalSoldiers(loseArmy.units);
  if (loserLeft < 180) {
    state.armies = state.armies.filter(a => a.id !== loseArmy.id);
  } else {
    // Retreat to adjacent friendly province if available
    const retreatOpts = province.adj.map(id => state.provinces[id]).filter(p => p.controller === loseArmy.owner || p.owner === loseArmy.owner);
    if (retreatOpts.length > 0) {
      loseArmy.provId = retreatOpts[0].id;
    } else {
      const cap = loseK ? state.provinces[loseK.capital] : null;
      if (cap && cap.controller === loseArmy.owner) loseArmy.provId = cap.id;
      else state.armies = state.armies.filter(a => a.id !== loseArmy.id);
    }
  }

  if (totalSoldiers(winArmy.units) <= 0) {
    state.armies = state.armies.filter(a => a.id !== winArmy.id);
  }

  // Prestige, General XP Promotion, War Exhaustion & War Score!
  if (winK) {
    winK.prestige = clamp(winK.prestige + 4, 0, 100);
    winK.warExhaustion = clamp((winK.warExhaustion || 0) + 0.25, 0, 20);
  }
  if (loseK) {
    loseK.prestige = clamp(loseK.prestige - 3, 0, 100);
    loseK.warExhaustion = clamp((loseK.warExhaustion || 0) + 1.2, 0, 20);
  }
  if (winArmy.general && winArmy.owner !== 'rebels') {
    winArmy.general.wins = (winArmy.general.wins || 0) + 1;
    if (winArmy.general.wins % 2 === 0 && winArmy.general.wins <= 6) {
      if (winArmy.general.command < 6 && (winArmy.general.wins === 2 || winArmy.general.tactics >= 6)) {
        winArmy.general.command++;
        result.genPromoted = `${winArmy.general.name} promoted (+1 Command → ${winArmy.general.command})!`;
      } else if (winArmy.general.tactics < 6) {
        winArmy.general.tactics++;
        result.genPromoted = `${winArmy.general.name} promoted (+1 Tactics → ${winArmy.general.tactics})!`;
      }
    }
  }

  const war = state.wars.find(w =>
    (w.attackers.includes(atkArmy.owner) && w.defenders.includes(defArmy.owner)) ||
    (w.attackers.includes(defArmy.owner) && w.defenders.includes(atkArmy.owner))
  );
  if (war) {
    war.battles++;
    const totalEngaged = (result.atkStart || 0) + (result.defStart || 0);
    const sizeSwing = clamp(3 + totalEngaged / 1600, 4, 16);
    const winLoss = result.winner === 'atk' ? (result.atkLoss || 0) : (result.defLoss || 0);
    const loseLoss = result.winner === 'atk' ? (result.defLoss || 0) : (result.atkLoss || 0);
    const decisive = winLoss > 0 ? clamp(loseLoss / Math.max(100, winLoss), 0.8, 1.5) : 1.5;
    const baseSwing = clamp(sizeSwing * (0.75 + decisive * 0.25), 4, 18);
    const winMult = getKingdomBonuses(winK).warScoreMult;
    const swing = Math.round(baseSwing * winMult);
    const atkWon = result.winner === 'atk';
    const winnerIsWarAtk = war.attackers.includes(atkWon ? atkArmy.owner : defArmy.owner);
    war.battleScore = Math.round(clamp((war.battleScore ?? 0) + (winnerIsWarAtk ? swing : -swing), -40, 40));
    recomputeWarScore(state, war);
    result.wsSwing = winnerIsWarAtk ? swing : -swing;
  }

  if (winArmy.owner === state.playerId) state.stats.battlesWon++;
  if (loseArmy.owner === state.playerId) state.stats.battlesLost++;

  state.chronicle.unshift({
    turn: state.turn,
    date: getDateLabel(state),
    text: `Battle of ${province.name}: ${winK?.name || winArmy.owner} defeated ${loseK?.name || loseArmy.owner} (${result.winner === 'atk' ? result.defLoss : result.atkLoss} slain vs ${result.winner === 'atk' ? result.atkLoss : result.defLoss} lost).`,
    type: 'war',
  });
}
