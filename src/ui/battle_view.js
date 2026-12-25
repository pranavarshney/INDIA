// ---------------------------------------------------------------------------
// MANDALA 1100 — AAA Canvas Tactical Battle Renderer (9x6 Total War Grid)
// Animated slide motion, multi-arrow salvos, screen shake, live damage forecast
// ---------------------------------------------------------------------------
import { UNIT_TYPES } from '../engine/constants.js';
import {
  GRID_H, GRID_W, computeStrikeForecast, getAttackTargets, getReachableTiles, getRegAt,
  resolveStrike, runEnemyTacticalTurn,
} from '../engine/battle.js';
import { sfx } from './audio.js';

export const CELL_W = 80;
export const CELL_H = 66;

// Crisp custom Canvas vector unit silhouettes (consistent across all OS/browsers!)
function drawUnitSilhouette(ctx, type, cx, cy, color = '#fff9eb') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2;
  if (type === 'spear') {
    // Crossed pikes + kite shield center
    ctx.beginPath();
    ctx.moveTo(-10, 9); ctx.lineTo(8, -10);
    ctx.moveTo(10, 9); ctx.lineTo(-8, -10);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -10); ctx.lineTo(4, -9); ctx.lineTo(7, -6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(-4, -9); ctx.lineTo(-7, -6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 1, 4.2, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'sword') {
    // Crossed curved talwars
    ctx.beginPath();
    ctx.moveTo(-9, 8); ctx.quadraticCurveTo(0, -1, 9, -9);
    ctx.moveTo(9, 8); ctx.quadraticCurveTo(0, -1, -9, -9);
    ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-7, 4); ctx.lineTo(-3, 8); ctx.moveTo(7, 4); ctx.lineTo(3, 8); ctx.stroke();
  } else if (type === 'archer') {
    // Recurve composite bow + nocked arrow
    ctx.beginPath();
    ctx.moveTo(-5, -10); ctx.quadraticCurveTo(6, 0, -5, 10);
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-5, -10); ctx.lineTo(-5, 10); ctx.stroke();
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(10, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(6, -3); ctx.lineTo(6, 3); ctx.closePath(); ctx.fill();
  } else if (type === 'lcab') {
    // Swift cavalry crescent pennant + lance
    ctx.beginPath(); ctx.moveTo(-10, 8); ctx.lineTo(10, -8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2, -1); ctx.lineTo(10, -8); ctx.lineTo(5, 2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(-5, 5, 3.6, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'hcab') {
    // Armored knight heater shield + heavy lance chevron
    ctx.beginPath();
    ctx.moveTo(-7, -9); ctx.lineTo(7, -9); ctx.lineTo(7, 0);
    ctx.quadraticCurveTo(7, 8, 0, 11); ctx.quadraticCurveTo(-7, 8, -7, 0); ctx.closePath();
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.moveTo(-4, -1); ctx.lineTo(4, -1); ctx.stroke();
  } else if (type === 'elephant') {
    // Iconic War Elephant (Gaja) head, curved tusks & royal howdah dome!
    ctx.beginPath();
    ctx.ellipse(0, 1, 8.5, 6.8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Ears
    ctx.beginPath(); ctx.ellipse(-9, 0, 3.5, 5.2, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, 0, 3.5, 5.2, 0.25, 0, Math.PI * 2); ctx.fill();
    // Trunk
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.quadraticCurveTo(0, 11, 3, 12); ctx.stroke();
    // Howdah crown
    ctx.fillStyle = '#ffe28a';
    ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(0, -11); ctx.lineTo(5, -5); ctx.closePath(); ctx.fill();
    // Tusks
    ctx.strokeStyle = '#fffdf5'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-4, 5); ctx.quadraticCurveTo(-8, 10, -5, 11); ctx.moveTo(4, 5); ctx.quadraticCurveTo(8, 10, 5, 11); ctx.stroke();
  }
  ctx.restore();
}

export function drawBattleCanvas(canvas, battle) {
  const ctx = canvas.getContext('2d');
  const W = GRID_W * CELL_W;
  const H = GRID_H * CELL_H;
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }

  let animating = false;
  const tNow = (performance.now ? performance.now() : Date.now()) * 0.001;

  // Screen shake decay for heavy cavalry / elephant charges & shatters
  let ox = 0, oy = 0;
  if (battle.shake && battle.shake > 0.25) {
    ox = (Math.random() - 0.5) * battle.shake;
    oy = (Math.random() - 0.5) * battle.shake;
    battle.shake *= 0.82;
    animating = true;
  } else {
    battle.shake = 0;
  }

  ctx.save();
  ctx.translate(ox, oy);

  // Terrain palette (painterly sunlit tones)
  const tileBg = {
    grass:  ['#728d4f', '#668144'],
    sand:   ['#d6b676', '#caa867'],
    mud:    ['#61624c', '#545540'],
    river:  ['#306d94', '#286085'],
    ford:   ['#5e8d96', '#53818b'],
    forest: ['#416637', '#37582e'],
    hill:   ['#94895d', '#84794e'],
  };

  for (let y = 0; y < GRID_H; y++) {
    for (let x = 0; x < GRID_W; x++) {
      const kind = battle.field.tiles[y][x];
      const pal = tileBg[kind] || tileBg.grass;
      const px = x * CELL_W, py = y * CELL_H;
      ctx.fillStyle = pal[(x + y) % 2];
      ctx.fillRect(px, py, CELL_W, CELL_H);

      // Subtle warm directional bevel
      ctx.fillStyle = 'rgba(255,248,220,0.06)';
      ctx.fillRect(px, py, CELL_W, 4);
      ctx.fillStyle = 'rgba(18,12,6,0.08)';
      ctx.fillRect(px, py + CELL_H - 4, CELL_W, 4);

      if (kind === 'forest') {
        // Layered banyan/sal canopy clusters with soft ground shadows
        const trees = [[20, 20, 12], [58, 44, 13], [42, 22, 9]];
        for (const [tx, ty, tr] of trees) {
          ctx.fillStyle = 'rgba(12,22,10,0.34)';
          ctx.beginPath(); ctx.ellipse(px + tx + 3, py + ty + 5, tr, tr * 0.72, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#243d1d';
          ctx.beginPath(); ctx.arc(px + tx, py + ty, tr, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#33592a';
          ctx.beginPath(); ctx.arc(px + tx - 2, py + ty - 2, tr * 0.74, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(140,185,105,0.22)';
          ctx.beginPath(); ctx.arc(px + tx - 4, py + ty - 4, tr * 0.38, 0, Math.PI * 2); ctx.fill();
        }
      } else if (kind === 'hill') {
        ctx.fillStyle = 'rgba(116,102,60,0.45)';
        ctx.beginPath();
        ctx.moveTo(px + 8, py + CELL_H - 12);
        ctx.quadraticCurveTo(px + CELL_W * 0.48, py + 12, px + CELL_W - 8, py + CELL_H - 12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(235,220,175,0.22)';
        ctx.beginPath();
        ctx.moveTo(px + 12, py + CELL_H - 12);
        ctx.quadraticCurveTo(px + CELL_W * 0.42, py + 18, px + CELL_W * 0.48, py + CELL_H - 12);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(42,32,16,0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(px + CELL_W / 2, py + CELL_H - 8, 27, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      } else if (kind === 'river') {
        const wave = Math.sin(tNow * 2.2 + y * 1.3) * 3;
        ctx.strokeStyle = 'rgba(185,225,245,0.42)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px + 20, py + 6 + wave); ctx.quadraticCurveTo(px + 30, py + 33 + wave, px + 18, py + 60 + wave); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px + 52, py + 10 - wave); ctx.quadraticCurveTo(px + 42, py + 34 - wave, px + 54, py + 58 - wave); ctx.stroke();
        animating = true;
      } else if (kind === 'ford') {
        ctx.fillStyle = 'rgba(212,188,138,0.62)';
        ctx.fillRect(px + 6, py + 17, CELL_W - 12, CELL_H - 34);
        ctx.strokeStyle = 'rgba(245,234,202,0.5)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(px + 8, py + CELL_H * 0.5); ctx.lineTo(px + CELL_W - 8, py + CELL_H * 0.5); ctx.stroke();
        ctx.setLineDash([]);
      } else if (kind === 'mud') {
        ctx.fillStyle = 'rgba(54,48,36,0.34)';
        ctx.beginPath(); ctx.ellipse(px + 26, py + 24, 14, 7, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(px + 56, py + 44, 12, 6, -0.3, 0, Math.PI * 2); ctx.fill();
      } else if (kind === 'sand') {
        ctx.strokeStyle = 'rgba(145,112,62,0.22)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(px + 10, py + 24); ctx.quadraticCurveTo(px + 40, py + 16, px + 70, py + 26); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px + 14, py + 48); ctx.quadraticCurveTo(px + 44, py + 40, px + 68, py + 50); ctx.stroke();
      }

      // Subtle tactical grid line
      ctx.strokeStyle = 'rgba(20,14,8,0.20)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 0.5, py + 0.5, CELL_W - 1, CELL_H - 1);
    }
  }

  // Soft edge vignette around the battlefield frame
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.28, W * 0.5, H * 0.5, W * 0.65);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(12,8,4,0.38)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Stone Citadel Battlements when defending a Fort province!
  if ((battle.fort || 0) > 0) {
    const wx = (GRID_W - 2) * CELL_W - 5;
    ctx.save();
    ctx.fillStyle = '#9c927d';
    ctx.strokeStyle = '#33291e';
    ctx.lineWidth = 1.6;
    ctx.fillRect(wx, 0, 9, H);
    ctx.strokeRect(wx, 0, 9, H);
    // Battlement crenels & central gatehouse
    ctx.fillStyle = '#c9be9e';
    for (let y = 6; y < H - 8; y += 22) {
      if (Math.abs(y - H * 0.5) < 28) continue;
      ctx.fillRect(wx - 2, y, 13, 10);
      ctx.strokeRect(wx - 2, y, 13, 10);
    }
    ctx.fillStyle = '#3b2c1d';
    ctx.fillRect(wx - 2, H * 0.5 - 22, 13, 44);
    ctx.strokeStyle = '#f0cf7d99';
    ctx.strokeRect(wx - 2, H * 0.5 - 22, 13, 44);
    ctx.restore();
  }

  // Highlight reachable moves & attack targets for selected player regiment
  const sel = battle.regs.find(r => r.id === battle.selectedId && !r.dead);
  let targetMap = new Map();
  if (sel && sel.side === battle.playerSide && battle.phase === 'player') {
    const moves = getReachableTiles(battle, sel);
    for (const m of moves) {
      const mx = m.x * CELL_W + 3, my = m.y * CELL_H + 3;
      ctx.fillStyle = 'rgba(244,218,120,0.28)';
      ctx.strokeStyle = '#f5d77f';
      ctx.lineWidth = 2;
      ctx.fillRect(mx, my, CELL_W - 6, CELL_H - 6);
      ctx.strokeRect(mx, my, CELL_W - 6, CELL_H - 6);
    }
    const targets = getAttackTargets(battle, sel);
    for (const t of targets) {
      targetMap.set(t.reg.id, t);
      const isHov = battle.hoverId === t.reg.id;
      const pulse = 0.30 + Math.sin(tNow * 6) * 0.08;
      ctx.fillStyle = isHov ? 'rgba(235,78,56,0.52)' : `rgba(224,74,56,${pulse.toFixed(2)})`;
      ctx.strokeStyle = isHov ? '#fff2b8' : '#ff8066';
      ctx.lineWidth = isHov ? 3 : 2.2;
      ctx.fillRect(t.reg.x * CELL_W + 2, t.reg.y * CELL_H + 2, CELL_W - 4, CELL_H - 4);
      ctx.strokeRect(t.reg.x * CELL_W + 2, t.reg.y * CELL_H + 2, CELL_W - 4, CELL_H - 4);
      animating = true;
    }
  }

  // Draw Regiments with smooth slide interpolation
  for (const r of battle.regs) {
    if (r.dead) continue;
    if (typeof r.rx !== 'number') { r.rx = r.x; r.ry = r.y; }
    const dx = r.x - r.rx, dy = r.y - r.ry;
    if (Math.hypot(dx, dy) > 0.015) {
      r.rx += dx * 0.28;
      r.ry += dy * 0.28;
      animating = true;
    } else {
      r.rx = r.x; r.ry = r.y;
    }

    const px = r.rx * CELL_W + 7;
    const py = r.ry * CELL_H + 6;
    const rw = CELL_W - 14;
    const rh = CELL_H - 12;
    const bg = r.side === 'atk' ? battle.atkColor : battle.defColor;
    const isSel = r.id === battle.selectedId;
    const targetInfo = targetMap.get(r.id);

    ctx.save();
    if (r.acted && r.side === battle.playerSide) ctx.globalAlpha = 0.62;
    // Drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(px + 2, py + 3, rw, rh, 6) : ctx.rect(px + 2, py + 3, rw, rh);
    ctx.fill();

    // Unit card body (rich gradient bevel)
    const cg = ctx.createLinearGradient(px, py, px, py + rh);
    cg.addColorStop(0, r.routing ? '#4f403b' : bg);
    cg.addColorStop(1, r.routing ? '#2d2420' : '#18100a');
    ctx.fillStyle = cg;
    ctx.strokeStyle = isSel ? '#fff5be' : (r.braced ? '#7ce8ff' : '#f0cf7d99');
    ctx.lineWidth = isSel ? 3 : 1.7;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(px, py, rw, rh, 6) : ctx.rect(px, py, rw, rh);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,248,220,0.14)';
    ctx.fillRect(px + 3, py + 2, rw - 6, 8);
    ctx.stroke();

    // Crisp custom vector silhouette & soldier count
    drawUnitSilhouette(ctx, r.type, px + rw / 2, py + 17, r.routing ? '#d6c5bc' : '#fff9eb');

    ctx.fillStyle = '#fff9eb';
    ctx.font = '700 9.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.routing ? 'ROUTING' : `${r.soldiers}`, px + rw / 2, py + 36);

    // HP bar
    const hpf = Math.max(0, r.hp / Math.max(1, r.maxHp));
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(px + 5, py + rh - 13, rw - 10, 4.5);
    ctx.fillStyle = hpf > 0.55 ? '#66db82' : (hpf > 0.3 ? '#e8bd4c' : '#e05846');
    ctx.fillRect(px + 5, py + rh - 13, (rw - 10) * hpf, 4.5);

    // Morale bar
    const mf = Math.max(0, r.morale / Math.max(1, r.maxMorale));
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(px + 5, py + rh - 6.5, rw - 10, 3);
    ctx.fillStyle = r.routing ? '#db483b' : '#7acbf5';
    ctx.fillRect(px + 5, py + rh - 6.5, (rw - 10) * mf, 3);

    // Ammo / Braced badges
    if (r.type === 'archer' && r.ammo > 0) {
      ctx.fillStyle = '#f5e2a4';
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`➵${r.ammo}`, px + rw - 4, py + 10);
    }
    if (r.braced) {
      ctx.fillStyle = '#7ce8ff';
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('⛨', px + 4, py + 10);
    }
    // Advantage indicator chevron when targetable by selected player unit
    if (targetInfo && sel) {
      const fc = computeStrikeForecast(battle, sel, r, targetInfo.ranged);
      if (fc && fc.advantage !== 'even') {
        ctx.fillStyle = fc.advantage === 'strong' ? '#6be094' : '#ff8a75';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(fc.advantage === 'strong' ? '▲' : '▼', px + 4, py + 11);
      }
    }
    ctx.restore();
  }

  // Draw transient combat effects (multi-arrow salvos, dust bursts, clash rings, crisp damage tags)
  const keep = [];
  for (const ef of battle.effects) {
    const cx1 = ef.x1 * CELL_W + CELL_W / 2;
    const cy1 = ef.y1 * CELL_H + CELL_H / 2;
    const cx2 = ef.x2 * CELL_W + CELL_W / 2;
    const cy2 = ef.y2 * CELL_H + CELL_H / 2;
    const p = Math.min(1, ef.t / 32);
    ctx.save();
    ctx.globalAlpha = 1 - p * 0.78;
    if (ef.kind === 'arrow') {
      // Staggered 5-arrow volley!
      for (let i = 0; i < 5; i++) {
        const lp = Math.max(0, Math.min(1, p * 1.25 - i * 0.06));
        if (lp <= 0 || lp >= 1) continue;
        const spread = (i - 2) * 6;
        const ax = cx1 + (cx2 - cx1) * lp;
        const ay = cy1 + (cy2 - cy1) * lp + spread - Math.sin(lp * Math.PI) * (36 + i * 3);
        ctx.strokeStyle = '#fff0b3';
        ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.moveTo(ax - 7, ay); ctx.lineTo(ax + 7, ay); ctx.stroke();
      }
    } else if (ef.kind === 'dust') {
      ctx.fillStyle = `rgba(235,212,165,${(0.35 * (1 - p)).toFixed(2)})`;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(cx1 + (i - 1.5) * 9, cy1 + 8 - p * 12 + (i % 2) * 4, 4 + p * 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ef.t++;
      if (ef.t < 24) { keep.push(ef); animating = true; }
      continue;
    } else {
      ctx.strokeStyle = ef.heavy ? '#ffae42' : '#ffda78';
      ctx.lineWidth = ef.heavy ? 4.2 : 2.8;
      ctx.beginPath(); ctx.arc(cx2, cy2, 10 + p * (ef.heavy ? 32 : 22), 0, Math.PI * 2); ctx.stroke();
      if (ef.heavy) {
        ctx.fillStyle = `rgba(240,210,150,${(0.32 * (1 - p)).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(cx2, cy2, 6 + p * 26, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.font = 'bold 13.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = ef.tag === 'SHATTERED!' ? '#ff8b78' : '#ffefb8';
    ctx.strokeStyle = '#1a1008';
    ctx.lineWidth = 3.2;
    const txt = ef.tag ? `-${ef.dmg} ${ef.tag}` : `-${ef.dmg}`;
    ctx.strokeText(txt, cx2, cy2 - 14 - p * 20);
    ctx.fillText(txt, cx2, cy2 - 14 - p * 20);
    ctx.restore();
    ef.t++;
    if (ef.t < 32) { keep.push(ef); animating = true; }
  }
  battle.effects = keep;

  // Crisp Hover Damage Forecast Banner on Canvas
  if (sel && sel.side === battle.playerSide && battle.phase === 'player' && battle.hoverId != null) {
    const tInfo = targetMap.get(battle.hoverId);
    if (tInfo) {
      const fc = computeStrikeForecast(battle, sel, tInfo.reg, tInfo.ranged);
      if (fc) {
        const lines = [
          `${sel.name} → ${tInfo.reg.name}: ${fc.minDmg}–${fc.maxDmg} dmg`,
          `${fc.counter > 1.05 ? `Counter ×${fc.counter.toFixed(2)} ` : ''}${fc.flank ? '· FLANK ' : ''}${fc.chargeBonus ? '· CHARGE ' : ''}${fc.aHill ? '· Hill+ ' : ''}${fc.dHill ? '· Def Hill+' : ''}`.trim() || 'Balanced Engagement',
        ];
        const bx = Math.min(W - 234, Math.max(8, tInfo.reg.x * CELL_W - 60));
        const by = tInfo.reg.y <= 1 ? (tInfo.reg.y + 1) * CELL_H + 6 : tInfo.reg.y * CELL_H - 46;
        ctx.save();
        ctx.fillStyle = 'rgba(20,14,10,0.92)';
        ctx.strokeStyle = fc.advantage === 'strong' ? '#6be094' : (fc.advantage === 'weak' ? '#ff8066' : '#f0cf7d');
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(bx, by, 226, 38, 5) : ctx.rect(bx, by, 226, 38);
        ctx.fill(); ctx.stroke();
        ctx.textAlign = 'left';
        ctx.fillStyle = '#fff6de';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.fillText(lines[0], bx + 8, by + 15);
        ctx.fillStyle = fc.advantage === 'strong' ? '#6be094' : (fc.advantage === 'weak' ? '#ff9985' : '#f0cf7d');
        ctx.font = '600 10px system-ui, sans-serif';
        ctx.fillText(lines[1], bx + 8, by + 30);
        ctx.restore();
      }
    }
  }

  // Empty-tile terrain hover tooltip when not hovering an attack target
  if (battle.hoverTile && !sel?.dead) {
    const { x: hx, y: hy } = battle.hoverTile;
    if (hx >= 0 && hx < GRID_W && hy >= 0 && hy < GRID_H && !getRegAt(battle, hx, hy)) {
      const tk = battle.field.tiles[hy][hx];
      const info = {
        hill: 'Hill: +3 Def / +2 Atk',
        forest: 'Forest: +2 Def · −35% Ranged · −Cav',
        river: 'Shallow River: −3 Def · 2 Move Cost',
        ford: 'River Ford: −2 Def',
        mud: 'Marsh Mud: −1 Def · −25% Cav',
        sand: 'Desert Sands: Open Field',
        grass: 'Open Field: Ideal for Charges',
      }[tk] || 'Open Field';
      ctx.save();
      ctx.fillStyle = 'rgba(18,13,9,0.82)';
      ctx.strokeStyle = 'rgba(240,207,125,0.45)';
      ctx.lineWidth = 1;
      ctx.fillRect(8, H - 28, 224, 21);
      ctx.strokeRect(8, H - 28, 224, 21);
      ctx.fillStyle = '#f5e4b8';
      ctx.font = '600 10.5px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(info, 15, H - 17.5);
      ctx.restore();
    }
  }

  ctx.restore();
  return animating;
}

export function handleBattleHover(battle, canvas, clientX, clientY, onUpdate) {
  if (!battle || battle.phase !== 'player') return;
  const rect = canvas.getBoundingClientRect();
  const gx = Math.floor(((clientX - rect.left) / rect.width) * GRID_W);
  const gy = Math.floor(((clientY - rect.top) / rect.height) * GRID_H);
  const hit = (gx >= 0 && gx < GRID_W && gy >= 0 && gy < GRID_H) ? getRegAt(battle, gx, gy) : null;
  const nextId = hit ? hit.id : null;
  const tileChanged = !battle.hoverTile || battle.hoverTile.x !== gx || battle.hoverTile.y !== gy;
  if (nextId !== battle.hoverId || tileChanged) {
    battle.hoverId = nextId;
    battle.hoverTile = (gx >= 0 && gx < GRID_W && gy >= 0 && gy < GRID_H) ? { x: gx, y: gy } : null;
    onUpdate();
  }
}

export function handleBattleClick(battle, canvas, clientX, clientY, onUpdate) {
  if (!battle || battle.phase !== 'player') return;
  const rect = canvas.getBoundingClientRect();
  const gx = Math.floor(((clientX - rect.left) / rect.width) * GRID_W);
  const gy = Math.floor(((clientY - rect.top) / rect.height) * GRID_H);
  if (gx < 0 || gx >= GRID_W || gy < 0 || gy >= GRID_H) return;

  const clicked = getRegAt(battle, gx, gy);
  const sel = battle.regs.find(r => r.id === battle.selectedId && !r.dead);

  if (sel && sel.side === battle.playerSide && clicked && clicked.side !== battle.playerSide) {
    const targets = getAttackTargets(battle, sel);
    const hit = targets.find(t => t.reg.id === clicked.id);
    if (hit) {
      if (sel.type === 'elephant') sfx.elephant();
      else if (hit.ranged) sfx.arrow();
      else sfx.clash();
      resolveStrike(battle, sel, clicked, hit.ranged);
      battle.selectedId = null;
      battle.hoverId = null;
      onUpdate();
      return;
    }
  }

  if (clicked && clicked.side === battle.playerSide && !clicked.routing) {
    battle.selectedId = clicked.id;
    sfx.click();
    onUpdate();
    return;
  }

  if (sel && sel.side === battle.playerSide && !clicked) {
    const moves = getReachableTiles(battle, sel);
    if (moves.some(m => m.x === gx && m.y === gy)) {
      battle.lastMove = { regId: sel.id, x: sel.x, y: sel.y };
      battle.effects.push({ kind: 'dust', x1: sel.x, y1: sel.y, x2: gx, y2: gy, dmg: 0, tag: '', t: 0 });
      sel.x = gx;
      sel.y = gy;
      sel.moved = true;
      sfx.march();
      if (getAttackTargets(battle, sel).length === 0) battle.selectedId = null;
      onUpdate();
      return;
    }
    battle.selectedId = null;
    onUpdate();
  }
}

export function undoLastBattleMove(battle, onUpdate) {
  if (!battle || !battle.lastMove || battle.phase !== 'player') return;
  const reg = battle.regs.find(r => r.id === battle.lastMove.regId && !r.dead && !r.acted);
  if (!reg) { battle.lastMove = null; return; }
  reg.x = battle.lastMove.x;
  reg.y = battle.lastMove.y;
  reg.moved = false;
  battle.selectedId = reg.id;
  battle.lastMove = null;
  sfx.click();
  onUpdate();
}

export function braceSelectedUnit(battle, onUpdate) {
  const sel = battle.regs.find(r => r.id === battle.selectedId && !r.dead && r.side === battle.playerSide);
  if (!sel || sel.acted) return;
  sel.braced = true;
  sel.acted = true;
  sel.moved = true;
  battle.lastMove = null;
  sel.morale = Math.min(sel.maxMorale, sel.morale + 5);
  battle.log.unshift(`${sel.name} forms a braced Shield Wall (+5 Def, +5 Morale).`);
  if (battle.log.length > 6) battle.log.pop();
  battle.selectedId = null;
  sfx.click();
  onUpdate();
}

export function endPlayerBattleTurn(battle, onUpdate) {
  if (!battle || battle.phase !== 'player') return;
  battle.lastMove = null;
  battle.hoverId = null;
  battle.phase = 'enemy';
  battle.selectedId = null;
  runEnemyTacticalTurn(battle);
  sfx.drum();
  onUpdate();
}
