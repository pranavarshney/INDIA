// ---------------------------------------------------------------------------
// MANDALA 1100 — Total War-Style Turn-Based Tactical Battle & Auto-Resolve
// ---------------------------------------------------------------------------
import { TERRAIN_INFO, UNIT_ORDER, UNIT_TYPES } from './constants.js';
import { clamp, getKingdomBonuses, totalSoldiers } from './state.js';

export const GRID_W = 9;
export const GRID_H = 6;

// Build up to 7 crisp tactical regiments from an army's unit pool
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
  // Merge excess regiments past 8 per side (keeping armies snappy & tactical!)
  while (raw.length > 8) {
    raw.sort((a, b) => a.soldiers - b.soldiers);
    const sameIdx = raw.findIndex((r, idx) => idx > 0 && r.type === raw[0].type);
    if (sameIdx > 0) {
      raw[sameIdx].soldiers += raw[0].soldiers;
      raw[sameIdx].maxSoldiers = Math.max(raw[sameIdx].maxSoldiers, raw[sameIdx].soldiers);
      raw.splice(0, 1);
    } else {
      raw[1].soldiers += raw[0].soldiers;
      raw[1].maxSoldiers = Math.max(raw[1].maxSoldiers, raw[1].soldiers);
      raw.splice(0, 1);
    }
  }

  let nextId = side === 'atk' ? 1 : 101;
  // Sort: front line melee center, archers behind, cavalry/elephants on flanks
  const orderRank = { spear: 1, sword: 2, elephant: 3, hcab: 4, lcab: 5, archer: 6 };
  raw.sort((a, b) => orderRank[a.type] - orderRank[b.type]);

  for (const r of raw) {
    const u = UNIT_TYPES[r.type];
    const ratio = clamp(r.soldiers / Math.max(1, u.size), 0.3, 2.2);
    const maxHp = Math.round(u.hp * ratio * (r.type === 'elephant' ? bonuses.eleHp : 1));
    const genMorale = general ? general.command * 3 : 0;
    regs.push({
      id: nextId++,
      side,
      owner: ownerId,
      type: r.type,
      name: u.short,
      soldiers: r.soldiers,
      origSoldiers: r.soldiers,
      hp: maxHp,
      maxHp,
      morale: clamp(u.morale + bonuses.moraleBonus + genMorale, 35, 115),
      maxMorale: clamp(u.morale + bonuses.moraleBonus + genMorale, 35, 115),
      atk: Math.round(u.atk * (1 + bonuses.atk) * (r.type === 'archer' ? bonuses.archerAtk : 1) * ((r.type === 'lcab' || r.type === 'hcab') ? bonuses.cavAtk : 1)),
      def: u.def,
      charge: Math.round(u.charge * ((r.type === 'lcab' || r.type === 'hcab') ? bonuses.cavAtk : 1)),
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

  // Give defender slight terrain boost if defending home forts
  if (province.fort > 0 && province.controller === defArmy.owner) {
    for (const r of defRegs) r.def += province.fort;
  }

  return {
    atkArmyId: atkArmy.id,
    defArmyId: defArmy.id,
    atkOwner: atkArmy.owner,
    defOwner: defArmy.owner,
    atkName: atkK.name,
    defName: defK.name,
    atkColor: atkK.color,
    defColor: defK.color,
    atkGeneral: atkArmy.general,
    defGeneral: defArmy.general,
    playerSide: atkArmy.owner === state.playerId ? 'atk' : 'def',
    provId: province.id,
    provName: province.name,
    field,
    regs: [...atkRegs, ...defRegs],
    turn: 1,
    phase: 'player', // 'player' | 'enemy' | 'done'
    selectedId: null,
    log: [`Battle joined at ${province.name} (${province.terrain}${province.river ? ', River Crossing' : ''})!`],
    effects: [], // animated arrows, clashes, floating numbers
    result: null, // { winner: 'atk'|'def', atkLoss, defLoss, atkRemaining, defRemaining }
  };
}

export function getRegAt(battle, x, y) {
  return battle.regs.find(r => !r.dead && r.x === x && r.y === y) || null;
}

export function getReachableTiles(battle, reg) {
  if (!reg || reg.moved || reg.dead || reg.routing) return [];
  const res = [];
  const seen = new Set([`${reg.x},${reg.y}`]);
  const q = [{ x: reg.x, y: reg.y, d: 0 }];
  while (q.length) {
    const cur = q.shift();
    if (cur.d >= reg.move) continue;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (nx < 0 || nx >= GRID_W || ny < 0 || ny >= GRID_H) continue;
      const key = `${nx},${ny}`;
      if (seen.has(key)) continue;
      const occ = getRegAt(battle, nx, ny);
      if (occ) continue;
      const kind = battle.field.tiles[ny][nx];
      const cost = (kind === 'river' || kind === 'mud') ? 2 : (kind === 'forest' && (reg.type === 'lcab' || reg.type === 'hcab') ? 2 : 1);
      if (cur.d + cost <= reg.move) {
        seen.add(key);
        res.push({ x: nx, y: ny });
        q.push({ x: nx, y: ny, d: cur.d + cost });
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
    if (reg.type === 'archer' && reg.ammo > 0 && dist <= reg.range && dist >= 1) {
      targets.push({ reg: other, ranged: true, dist });
    } else if (dist === 1) {
      targets.push({ reg: other, ranged: false, dist });
    }
  }
  return targets;
}

export function resolveStrike(battle, att, def, isRanged = false) {
  if (att.dead || def.dead) return null;
  const uA = UNIT_TYPES[att.type];
  const uD = UNIT_TYPES[def.type];
  const aTile = tileMod(battle.field.tiles[att.y][att.x]);
  const dTile = tileMod(battle.field.tiles[def.y][def.x]);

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
  const atkVal = (att.atk + (!isRanged && !att.charged ? att.charge * 0.45 : 0) + (aTile.atk || 0)) * strength * counter * terrainFactor;
  const defVal = (def.def + (def.braced ? 5 : 0) + (dTile.def || 0)) * (def.routing ? 0.55 : 1);

  let dmg = Math.max(8, Math.round((atkVal * 2.35 - defVal * 0.72) * (0.88 + Math.random() * 0.24)));
  if (isRanged) {
    dmg = Math.round(dmg * 0.78);
    att.ammo = Math.max(0, att.ammo - 1);
  } else {
    att.charged = true;
  }

  def.hp = Math.max(0, def.hp - dmg);
  def.soldiers = Math.max(0, Math.round(def.origSoldiers * (def.hp / def.maxHp)));

  let moraleDrop = dmg * 0.34 + (flank ? 14 : 0) + (uA.fear || 0) + (counter > 1.2 ? 7 : 0);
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

  battle.log.unshift(`${att.name} ${isRanged ? 'volleys' : 'strikes'} ${def.name} for ${dmg} dmg${retDmg ? ` (${retDmg} counter)` : ''}${tag ? ' — ' + tag : ''}`);
  if (battle.log.length > 6) battle.log.pop();

  battle.effects.push({
    kind: isRanged ? 'arrow' : 'clash',
    x1: att.x, y1: att.y, x2: def.x, y2: def.y,
    dmg, tag, t: 0,
  });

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

  for (const r of battle.regs) {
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
      if (!r.dead && !r.routing) r.morale = Math.min(r.maxMorale, r.morale + 2);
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

// Fast campaign Auto-Resolve (respects terrain, fort, river, general, composition!)
export function autoResolveBattle(state, atkArmy, defArmy, province) {
  const atkK = state.kingdoms[atkArmy.owner];
  const defK = state.kingdoms[defArmy.owner];
  const atkB = getKingdomBonuses(atkK);
  const defB = getKingdomBonuses(defK);
  const tInfo = TERRAIN_INFO[province.terrain] || TERRAIN_INFO.Plains;

  const evalArmy = (army, bonuses, isDef) => {
    let score = 0;
    for (const id of UNIT_ORDER) {
      const cnt = army.units[id] || 0;
      if (cnt <= 0) continue;
      const u = UNIT_TYPES[id];
      const regs = cnt / u.size;
      let val = (u.atk * 1.1 + u.def * 0.95 + u.charge * 0.5) * (1 + bonuses.atk);
      if (id === 'archer') val *= bonuses.archerAtk;
      if (id === 'lcab' || id === 'hcab') val *= bonuses.cavAtk;
      if (id === 'elephant') val *= bonuses.eleHp * 1.15;
      score += regs * val;
    }
    score *= 1 + (army.general?.command || 2) * 0.06 + (army.morale / 100 - 0.5) * 0.2;
    if (isDef) {
      score *= 1 + tInfo.def * 0.09 + (province.river ? 0.08 : 0) + (province.fort * 0.06);
    }
    return Math.max(1, score * (0.9 + Math.random() * 0.2));
  };

  const aScore = evalArmy(atkArmy, atkB, false);
  const dScore = evalArmy(defArmy, defB, true);
  const winner = aScore >= dScore ? 'atk' : 'def';
  const ratio = Math.min(aScore, dScore) / Math.max(aScore, dScore);

  const atkLossFrac = winner === 'atk' ? clamp(0.14 + ratio * 0.26, 0.1, 0.45) : clamp(0.45 + (1 - ratio) * 0.35, 0.42, 0.88);
  const defLossFrac = winner === 'def' ? clamp(0.14 + ratio * 0.26, 0.1, 0.45) : clamp(0.48 + (1 - ratio) * 0.36, 0.45, 0.92);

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

  // Prestige & War Score!
  if (winK) winK.prestige = clamp(winK.prestige + 4, 0, 100);
  if (loseK) loseK.prestige = clamp(loseK.prestige - 3, 0, 100);

  const war = state.wars.find(w =>
    (w.attackers.includes(atkArmy.owner) && w.defenders.includes(defArmy.owner)) ||
    (w.attackers.includes(defArmy.owner) && w.defenders.includes(atkArmy.owner))
  );
  if (war) {
    war.battles++;
    const swing = 9;
    const atkWon = result.winner === 'atk';
    const winnerIsWarAtk = war.attackers.includes(atkWon ? atkArmy.owner : defArmy.owner);
    war.score = clamp(war.score + (winnerIsWarAtk ? swing : -swing), -100, 100);
  }

  if (winArmy.owner === state.playerId) state.stats.battlesWon++;
  if (loseArmy.owner === state.playerId) state.stats.battlesLost++;

  state.chronicle.unshift({
    turn: state.turn,
    date: `${['Spring', 'Monsoon', 'Autumn', 'Winter'][state.seasonIdx]} ${state.year}`,
    text: `Battle of ${province.name}: ${winK?.name || winArmy.owner} defeated ${loseK?.name || loseArmy.owner} (${result.winner === 'atk' ? result.defLoss : result.atkLoss} slain vs ${result.winner === 'atk' ? result.atkLoss : result.defLoss} lost).`,
    type: 'war',
  });
}
