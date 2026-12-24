// ---------------------------------------------------------------------------
// MANDALA 1100 — Canvas Tactical Battle Renderer (9x6 Total War Turn-Based Grid)
// ---------------------------------------------------------------------------
import { UNIT_TYPES } from '../engine/constants.js';
import {
  GRID_H, GRID_W, getAttackTargets, getReachableTiles, getRegAt,
  resolveStrike, runEnemyTacticalTurn,
} from '../engine/battle.js';
import { sfx } from './audio.js';

export const CELL_W = 74;
export const CELL_H = 62;

export function drawBattleCanvas(canvas, battle) {
  const ctx = canvas.getContext('2d');
  const W = GRID_W * CELL_W;
  const H = GRID_H * CELL_H;
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }

  // Terrain palette
  const tileBg = {
    grass: ['#6c8749', '#617a40'],
    sand:  ['#cfb074', '#c4a263'],
    mud:   ['#5e5f4b', '#525441'],
    river: ['#356f94', '#2d6285'],
    ford:  ['#5f8b94', '#55808a'],
    forest:['#426438', '#38572f'],
    hill:  ['#8c8256', '#7d7349'],
  };

  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      const kind = battle.field.tiles[y][x];
      const pal = tileBg[kind] || tileBg.grass;
      ctx.fillStyle = pal[(x + y) % 2];
      ctx.fillRect(x * CELL_W, y * CELL_H, CELL_W, CELL_H);

      const px = x * CELL_W, py = y * CELL_H;
      // Subtle terrain icons
      if (kind === 'forest') {
        ctx.fillStyle = '#263d20';
        ctx.beginPath(); ctx.arc(px + 18, py + 18, 9, 0, Math.PI * 2); ctx.arc(px + 54, py + 44, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2f4f28';
        ctx.beginPath(); ctx.arc(px + 16, py + 16, 7, 0, Math.PI * 2); ctx.arc(px + 52, py + 42, 8, 0, Math.PI * 2); ctx.fill();
      } else if (kind === 'hill') {
        ctx.strokeStyle = 'rgba(42,32,16,0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(px + CELL_W / 2, py + CELL_H - 8, 26, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        ctx.beginPath(); ctx.arc(px + CELL_W / 2, py + CELL_H - 16, 17, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
      } else if (kind === 'river') {
        ctx.strokeStyle = 'rgba(185,225,245,0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px + 18, py + 8); ctx.quadraticCurveTo(px + 28, py + 31, px + 18, py + 54); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px + 48, py + 6); ctx.quadraticCurveTo(px + 38, py + 31, px + 48, py + 56); ctx.stroke();
      } else if (kind === 'ford') {
        ctx.fillStyle = 'rgba(196,174,126,0.52)';
        ctx.fillRect(px + 6, py + 18, CELL_W - 12, CELL_H - 36);
      }

      // Grid line
      ctx.strokeStyle = 'rgba(20,14,8,0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 0.5, py + 0.5, CELL_W - 1, CELL_H - 1);
    }
  }

  // Highlight reachable moves & attack targets for selected player regiment
  const sel = battle.regs.find(r => r.id === battle.selectedId && !r.dead);
  if (sel && sel.side === battle.playerSide && battle.phase === 'player') {
    const moves = getReachableTiles(battle, sel);
    for (const m of moves) {
      ctx.fillStyle = 'rgba(244,218,120,0.30)';
      ctx.strokeStyle = '#f5d77f';
      ctx.lineWidth = 2;
      ctx.fillRect(m.x * CELL_W + 3, m.y * CELL_H + 3, CELL_W - 6, CELL_H - 6);
      ctx.strokeRect(m.x * CELL_W + 3, m.y * CELL_H + 3, CELL_W - 6, CELL_H - 6);
    }
    const targets = getAttackTargets(battle, sel);
    for (const t of targets) {
      ctx.fillStyle = 'rgba(224,74,56,0.36)';
      ctx.strokeStyle = '#ff8066';
      ctx.lineWidth = 2.5;
      ctx.fillRect(t.reg.x * CELL_W + 2, t.reg.y * CELL_H + 2, CELL_W - 4, CELL_H - 4);
      ctx.strokeRect(t.reg.x * CELL_W + 2, t.reg.y * CELL_H + 2, CELL_W - 4, CELL_H - 4);
    }
  }

  // Draw Regiments
  for (const r of battle.regs) {
    if (r.dead) continue;
    const u = UNIT_TYPES[r.type];
    const px = r.x * CELL_W + 7;
    const py = r.y * CELL_H + 6;
    const rw = CELL_W - 14;
    const rh = CELL_H - 12;
    const bg = r.side === 'atk' ? battle.atkColor : battle.defColor;
    const isSel = r.id === battle.selectedId;

    ctx.save();
    if (r.acted && r.side === battle.playerSide) ctx.globalAlpha = 0.65;
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(px + 2, py + 3, rw, rh);
    // Card
    ctx.fillStyle = r.routing ? '#403430' : bg;
    ctx.strokeStyle = isSel ? '#fff5be' : (r.braced ? '#7ce8ff' : '#18100a');
    ctx.lineWidth = isSel ? 3 : 1.8;
    ctx.fillRect(px, py, rw, rh);
    ctx.strokeRect(px, py, rw, rh);

    // Inner bevel & glyph
    ctx.fillStyle = '#fff8ea';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(u.glyph, px + rw / 2, py + 16);

    ctx.font = '700 9px system-ui, sans-serif';
    ctx.fillText(r.routing ? 'ROUTING' : `${r.soldiers}`, px + rw / 2, py + 31);

    // HP bar
    const hpf = Math.max(0, r.hp / r.maxHp);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(px + 4, py + rh - 12, rw - 8, 4);
    ctx.fillStyle = hpf > 0.55 ? '#66db82' : (hpf > 0.3 ? '#e8bd4c' : '#e05846');
    ctx.fillRect(px + 4, py + rh - 12, (rw - 8) * hpf, 4);

    // Morale bar
    const mf = Math.max(0, r.morale / r.maxMorale);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(px + 4, py + rh - 6, rw - 8, 3);
    ctx.fillStyle = r.routing ? '#db483b' : '#7acbf5';
    ctx.fillRect(px + 4, py + rh - 6, (rw - 8) * mf, 3);

    // Ammo / Braced badge
    if (r.type === 'archer' && r.ammo > 0) {
      ctx.fillStyle = '#f5e2a4';
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`➵${r.ammo}`, px + rw - 3, py + 9);
    }
    if (r.braced) {
      ctx.fillStyle = '#7ce8ff';
      ctx.font = 'bold 8px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('⛨', px + 3, py + 9);
    }
    ctx.restore();
  }

  // Draw transient combat effects
  const keep = [];
  for (const ef of battle.effects) {
    const cx1 = ef.x1 * CELL_W + CELL_W / 2;
    const cy1 = ef.y1 * CELL_H + CELL_H / 2;
    const cx2 = ef.x2 * CELL_W + CELL_W / 2;
    const cy2 = ef.y2 * CELL_H + CELL_H / 2;
    const p = Math.min(1, ef.t / 28);
    ctx.save();
    ctx.globalAlpha = 1 - p * 0.8;
    if (ef.kind === 'arrow') {
      const ax = cx1 + (cx2 - cx1) * p;
      const ay = cy1 + (cy2 - cy1) * p - Math.sin(p * Math.PI) * 32;
      ctx.strokeStyle = '#fff0b3';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(ax - 7, ay); ctx.lineTo(ax + 7, ay); ctx.stroke();
    } else {
      ctx.strokeStyle = '#ffda78';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx2, cy2, 10 + p * 22, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffefb8';
    ctx.strokeStyle = '#1a1008';
    ctx.lineWidth = 3;
    const txt = ef.tag ? `-${ef.dmg} ${ef.tag}` : `-${ef.dmg}`;
    ctx.strokeText(txt, cx2, cy2 - 12 - p * 18);
    ctx.fillText(txt, cx2, cy2 - 12 - p * 18);
    ctx.restore();
    ef.t++;
    if (ef.t < 28) keep.push(ef);
  }
  battle.effects = keep;
}

export function handleBattleClick(battle, canvas, clientX, clientY, onUpdate) {
  if (!battle || battle.phase !== 'player') return;
  const rect = canvas.getBoundingClientRect();
  const gx = Math.floor(((clientX - rect.left) / rect.width) * GRID_W);
  const gy = Math.floor(((clientY - rect.top) / rect.height) * GRID_H);
  if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) return;

  const clicked = getRegAt(battle, gx, gy);
  const sel = battle.regs.find(r => r.id === battle.selectedId && !r.dead);

  // If clicked an enemy in attack range of selected unit -> ATTACK!
  if (sel && sel.side === battle.playerSide && clicked && clicked.side !== battle.playerSide) {
    const targets = getAttackTargets(battle, sel);
    const hit = targets.find(t => t.reg.id === clicked.id);
    if (hit) {
      if (sel.type === 'elephant') sfx.elephant();
      else if (hit.ranged) sfx.arrow();
      else sfx.clash();
      resolveStrike(battle, sel, clicked, hit.ranged);
      battle.selectedId = null;
      onUpdate();
      return;
    }
  }

  // If clicked own unit -> SELECT it
  if (clicked && clicked.side === battle.playerSide && !clicked.routing) {
    battle.selectedId = clicked.id;
    sfx.click();
    onUpdate();
    return;
  }

  // If clicked empty reachable tile -> MOVE!
  if (sel && sel.side === battle.playerSide && !clicked) {
    const moves = getReachableTiles(battle, sel);
    if (moves.some(m => m.x === gx && m.y === gy)) {
      sel.x = gx;
      sel.y = gy;
      sel.moved = true;
      sfx.march();
      // Auto-keep selected if it can still attack!
      if (getAttackTargets(battle, sel).length === 0) battle.selectedId = null;
      onUpdate();
      return;
    }
  }
}

export function braceSelectedUnit(battle, onUpdate) {
  const sel = battle.regs.find(r => r.id === battle.selectedId && !r.dead && r.side === battle.playerSide);
  if (!sel || sel.acted) return;
  sel.braced = true;
  sel.acted = true;
  sel.moved = true;
  sel.morale = Math.min(sel.maxMorale, sel.morale + 5);
  battle.log.unshift(`${sel.name} forms a braced Shield Wall (+5 Def, +5 Morale).`);
  battle.selectedId = null;
  sfx.click();
  onUpdate();
}

export function endPlayerBattleTurn(battle, onUpdate) {
  if (!battle || battle.phase !== 'player') return;
  battle.phase = 'enemy';
  battle.selectedId = null;
  runEnemyTacticalTurn(battle);
  sfx.drum();
  onUpdate();
}
