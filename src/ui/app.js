// ---------------------------------------------------------------------------
// MANDALA 1100 — Main Game Controller & UI Views
// ---------------------------------------------------------------------------
import {
  BUILDINGS, CUSTOM_SWATCHES, EMBLEMS, EMPIRE_OVEREXT_THRESHOLD, GOVERNMENTS, ROYAL_DECREES,
  RELIGION_COLORS, RULER_TRAITS, SACRED_SEATS, SACRED_SEAT_BONUSES, SEASONS, TECHS, TERRAIN_INFO,
  TRADE_GOODS, TRADE_NODES, UNIT_ORDER, UNIT_TYPES,
} from '../engine/constants.js';
import {
  calcEconomy, calcKingdomScore, classifyRealmRegion, computeTradeNodes, createBaseCampaign,
  estimateProvinceIncome, getActiveWarBetween, getDateLabel, getEmpireOverextension, getGoverningCap, getKingdomBonuses,
  getKingdomProvinces, recomputeWarScore, refreshSacredBonuses, supplyLimitForProvince, totalSoldiers,
} from '../engine/state.js';
import {
  annexVassal, assaultSiege, boostStability, breakAlliance, buildSpyNetwork, buildStructure,
  callAllyToWar, claimMissionReward, convertProvinceFaith, coreAllAffordable, coreProvince,
  demandVassalage, declareWar, detachSiegeForce, developProvince, disbandRegiment, enactDecree,
  endTurn, fabricateClaim, finishPendingTactical, forgeAlliance, getClaimStats, getDiploAcceptance,
  getMacroCandidates, getMissionStatus, getPlayerAlerts, getProvincePeaceCost, getWarLeniency,
  hireGeneral, hireMercenaries, improveRelations, insultRival, mergeArmiesAtProvince, moveArmy,
  moveCapital, negotiatePeace, openTacticalFromPending, pacifyGovernors, recruitRegiment,
  reduceWarExhaustion, renameArmy, repayLoan, researchTech, resolveEventChoice, resolvePendingAuto,
  royalMarriage, sabotageGarrison, sendGift, setArmyStance, splitArmyHalf, suppressUnrest, takeLoan,
} from '../engine/simulation.js';
import { applyFormation, estimateBattleOdds, quickResolveRemaining } from '../engine/battle.js';
import { AtlasRenderer } from './renderer.js';
import {
  braceSelectedUnit, drawBattleCanvas, endPlayerBattleTurn, handleBattleClick,
  handleBattleHover, undoLastBattleMove,
} from './battle_view.js';
import { sfx } from './audio.js';

const SAVE_KEY = 'mandala_1100_save_v2_6';
const SAVE_SLOTS = [
  { id: 'slot1', label: 'Slot I', key: SAVE_KEY },
  { id: 'slot2', label: 'Slot II', key: 'mandala_1100_slot2_v2_6' },
  { id: 'slot3', label: 'Slot III', key: 'mandala_1100_slot3_v2_6' },
];
const AUTOSAVE_KEY = 'mandala_1100_autosave_v2_6';
const FEATURED_REALMS = new Set(['chola','wchalukya','pala','ghaznavid','song','byzantium','hre','heian','gondor','westeros_north','the_empire','poseidonis']);

function getSaveSummary(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const s = JSON.parse(raw);
    const k = s.kingdoms?.[s.playerId];
    if (!k) return null;
    return `${k.name} · ${s.year} CE · T${s.turn}`;
  } catch { return null; }
}

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function fmtGold(v) {
  const n = Number(v || 0);
  return (n >= 0 ? '+' : '') + n.toFixed(1);
}

function emblemSvg(id) {
  const em = EMBLEMS.find(e => e.id === id) || EMBLEMS[0];
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${em.svg}</svg>`;
}

export function bootMandalaGame(mapData) {
  const root = document.getElementById('app');
  root.innerHTML = `
    <div id="map-stage"><canvas id="map-canvas"></canvas></div>
    <div id="hud-layer"></div>
    <div id="modal-layer"></div>
    <div id="hover-tip" style="display:none"></div>
    <div id="toast-bar"></div>
  `;

  const canvas = document.getElementById('map-canvas');
  const stage = document.getElementById('map-stage');
  const hudLayer = document.getElementById('hud-layer');
  const modalLayer = document.getElementById('modal-layer');
  const hoverTip = document.getElementById('hover-tip');
  const toastBar = document.getElementById('toast-bar');

  const renderer = new AtlasRenderer(canvas, mapData);
  const titleOffset = () => (window.innerWidth > 900 ? 0.185 : 0);
  renderer.fitToMap(titleOffset());

  // Application State
  let state = createBaseCampaign(mapData, { playerKingdomId: 'chola' });
  const ui = {
    mode: 'title', // 'title' | 'pick' | 'custom' | 'play'
    mapmode: 'political',
    selectedProvId: -1,
    hoverProvId: -1,
    selectedArmyId: null,
    pickKingdomId: 'chola',
    difficulty: 'normal',
    turnsPerYear: 4,
    // Custom Kingdom Painter state
    customName: 'Maharaja Mandala',
    customRuler: 'Vikrama',
    customTitle: 'Maharaja',
    customColor: CUSTOM_SWATCHES[0],
    customEmblem: 'chakra',
    customGov: 'mandala',
    customRel: 'Shaiva',
    customBrush: 0, // 0 = single, 1 = small, 2 = large
    customErase: false,
    customSelected: new Set(),
    customVersion: 0,
    highlightRealm: false,
    // Modals
    modal: null, // null | 'court' | 'tech' | 'diplo' | 'ledger' | 'peace' | 'save' | 'battle_pre' | 'battle_tac'
    diploTargetId: null,
    peaceTargetId: null,
    peaceSelectedProvs: new Set(),
    peaceGold: 0,
    peaceVassal: false,
    activeBattle: null,
    muted: false,
    musicOn: false,
    volume: 0.72,
    autoSave: true,
    lowPower: false,
    showMinimap: true,
    outlinerOpen: true,
    pickSearch: '',
    pickRegion: 'All',
    searchQuery: '',
    idleIdx: 0,
    macroTab: 'market',
    ledgerTab: 'ranks',
    chronFilter: 'all',
    diploSearch: '',
    diploFilter: 'all',
  };

  // Seed default 5-province cluster in Central India for instant preview when opening Custom Builder
  function seedCustomCluster(count = 5, centerId = null) {
    ui.customSelected.clear();
    const start = centerId !== null ? state.provinces[centerId] : state.provinces.find(p => p.name === 'Dhara') || state.provinces[0];
    const q = [start.id];
    ui.customSelected.add(start.id);
    while (ui.customSelected.size < Math.min(count, state.provinces.length) && q.length) {
      const cur = state.provinces[q.shift()];
      const nbs = [...cur.adj].sort(() => Math.random() - 0.5);
      for (const n of nbs) {
        if (!ui.customSelected.has(n) && ui.customSelected.size < count) {
          ui.customSelected.add(n);
          q.push(n);
        }
      }
    }
    ui.customVersion++;
  }

  function toast(msg, ms = 2600) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    toastBar.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 220); }, ms);
  }

  // Dirty render loop (WebGL ripples decoupled from 2D overlay & minimap!)
  let needsRender = true;
  let needsOverlay = true;
  let battleAnimId = null;
  let lastSlowDraw = 0;
  function requestRender(forceOverlay = true) {
    needsRender = true;
    if (forceOverlay) needsOverlay = true;
  }
  function renderLoop(now = 0) {
    if (document.hidden) {
      requestAnimationFrame(renderLoop);
      return;
    }
    const gliding = renderer.stepCamera();
    const modalOpen = !!ui.modal;
    const fx = modalOpen ? false : renderer.hasActiveFX(ui);
    const fastFX = fx === 'fast';
    const slowDue = fx === 'slow' && (now - lastSlowDraw >= 33);
    if (needsRender || gliding || fastFX || slowDue) {
      const forceOv = needsOverlay;
      needsRender = false;
      needsOverlay = false;
      if (slowDue) lastSlowDraw = now;
      const overlayUpdated = renderer.render(state, ui, forceOv);
      if (overlayUpdated) {
        const mc = document.getElementById('minimap-canvas');
        if (mc && ui.showMinimap) renderer.renderMinimap(mc, state, ui);
      }
    }
    requestAnimationFrame(renderLoop);
  }
  requestAnimationFrame(renderLoop);

  window.addEventListener('resize', () => {
    renderer.resize();
    requestRender();
  });

  // -------------------------------------------------------------------------
  // MAP POINTER / DRAG / ZOOM / BRUSH INTERACTION
  // -------------------------------------------------------------------------
  let isDown = false, dragging = false, movedDist = 0, miniDrag = false;
  let lastX = 0, lastY = 0;
  let paintingCustom = false;
  let activePointers = new Map();
  let lastPinchDist = 0;

  function applyCustomBrush(provId) {
    if (provId < 0) return;
    const toTouch = new Set([provId]);
    if (ui.customBrush >= 1) {
      for (const a of state.provinces[provId].adj) toTouch.add(a);
    }
    if (ui.customBrush >= 2) {
      const layer1 = Array.from(toTouch);
      for (const id of layer1) {
        for (const a of state.provinces[id].adj) toTouch.add(a);
      }
    }
    for (const id of toTouch) {
      if (ui.customErase) ui.customSelected.delete(id);
      else ui.customSelected.add(id);
    }
    ui.customVersion++;
    sfx.paint();
    updateCustomStatsBar();
    requestRender();
  }

  stage.addEventListener('pointerdown', (e) => {
    sfx.unlock();
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      dragging = true;
      return;
    }
    isDown = true; dragging = false; movedDist = 0;
    lastX = e.clientX; lastY = e.clientY;
    const rect = canvas.getBoundingClientRect();
    const hit = renderer.hitTest(e.clientX - rect.left, e.clientY - rect.top, state.provinces);
    if (ui.mode === 'custom' && e.shiftKey && hit >= 0) {
      paintingCustom = true;
      applyCustomBrush(hit);
    }
  });

  let hoverRafId = 0;
  let pendingHoverEvt = null;
  let hoverTipW = 220, hoverTipH = 84;

  function flushHoverMove() {
    hoverRafId = 0;
    const ev = pendingHoverEvt;
    pendingHoverEvt = null;
    if (!ev || isDown || ui.modal) {
      hoverTip.style.display = 'none';
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const sx = ev.clientX - rect.left;
    const sy = ev.clientY - rect.top;
    if (sx < 0 || sy < 0 || sx > rect.width || sy > rect.height) {
      if (ui.hoverProvId !== -1) {
        ui.hoverProvId = -1;
        requestRender();
      }
      hoverTip.style.display = 'none';
      return;
    }
    const hit = renderer.hitTest(sx, sy, state.provinces);
    const changed = hit !== ui.hoverProvId;
    if (changed) {
      ui.hoverProvId = hit;
      requestRender();
      if (hit >= 0) {
        const p = state.provinces[hit];
        const ok = state.kingdoms[p.owner];
        const arm = state.armies.filter(a => a.provId === p.id);
        const troops = arm.reduce((s, a) => s + totalSoldiers(a.units), 0);
        hoverTip.innerHTML = `
          <b>${esc(p.name)}</b> ${p.isCapital ? '★' : ''} ${p.sacred ? '✦' : ''}<br/>
          <span style="color:${esc(ok?.color || '#fff')}">■</span> ${esc(ok?.name || p.owner)}${p.controller !== p.owner ? ` (Occ. by ${esc(state.kingdoms[p.controller]?.name || p.controller)})` : ''}<br/>
          ${p.terrain}${p.river ? ' · River' : ''}${p.coast ? ' · Port' : ''} · ${p.good}<br/>
          Dev: <b>${p.tax}</b>/${p.prod}/${p.man} · Fort ${p.fort}${troops ? `<br/>Host: <b>${troops}</b> men` : ''}
        `;
        hoverTip.style.display = 'block';
        hoverTipW = hoverTip.offsetWidth || 220;
        hoverTipH = hoverTip.offsetHeight || 84;
      } else {
        hoverTip.style.display = 'none';
        return;
      }
    }
    if (hit >= 0) {
      hoverTip.style.display = 'block';
      const left = ev.clientX + 14 + hoverTipW > window.innerWidth - 8
        ? Math.max(8, ev.clientX - hoverTipW - 14)
        : Math.max(8, ev.clientX + 14);
      const top = ev.clientY + 14 + hoverTipH > window.innerHeight - 8
        ? Math.max(8, ev.clientY - hoverTipH - 14)
        : Math.max(8, ev.clientY + 14);
      hoverTip.style.left = left + 'px';
      hoverTip.style.top = top + 'px';
    }
  }

  window.addEventListener('pointermove', (e) => {
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist > 10 && dist > 10) {
        const rect = canvas.getBoundingClientRect();
        const mx = (pts[0].x + pts[1].x) * 0.5 - rect.left;
        const my = (pts[0].y + pts[1].y) * 0.5 - rect.top;
        renderer.zoomAt(mx, my, dist / lastPinchDist);
        requestRender();
      }
      lastPinchDist = dist;
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    if (isDown) {
      if (hoverRafId) { cancelAnimationFrame(hoverRafId); hoverRafId = 0; pendingHoverEvt = null; }
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      movedDist += Math.hypot(dx, dy);
      if (paintingCustom) {
        const hit = renderer.hitTest(sx, sy, state.provinces);
        if (hit >= 0) applyCustomBrush(hit);
      } else if (movedDist > 4) {
        dragging = true;
        renderer.panByScreen(dx, dy);
        requestRender();
      }
      hoverTip.style.display = 'none';
      return;
    }

    // Throttle hover hit-testing via requestAnimationFrame
    pendingHoverEvt = { clientX: e.clientX, clientY: e.clientY };
    if (!hoverRafId) hoverRafId = requestAnimationFrame(flushHoverMove);
  });

  window.addEventListener('pointerup', (e) => {
    miniDrag = false;
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) lastPinchDist = 0;
    if (!isDown) return;
    isDown = false;
    const wasPaint = paintingCustom;
    paintingCustom = false;
    if (dragging || wasPaint) { dragging = false; return; }
    if (ui.modal) return;

    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    if (ui.mode === 'play') {
      // 1. Direct army banner hit-test (handles upward-offset banners on tilted 3D terrain)
      const playerBanner = renderer.hitTestArmy(sx, sy, state.playerId);
      if (playerBanner) {
        ui.selectedProvId = playerBanner.provId;
        ui.selectedArmyId = playerBanner.armyId;
        sfx.click();
        renderUI();
        requestRender();
        return;
      }
      // 2. Direct move-target circle hit-test for the selected player army
      if (ui.selectedArmyId) {
        const targetProvId = renderer.hitTestMoveTarget(sx, sy);
        if (targetProvId >= 0) {
          onMapProvinceClick(targetProvId);
          return;
        }
      }
    }

    let hit = renderer.hitTest(sx, sy, state.provinces);
    if (hit < 0 && ui.mode === 'play') {
      const anyBanner = renderer.hitTestArmy(sx, sy);
      if (anyBanner) hit = anyBanner.provId;
    }
    if (hit < 0) return;

    onMapProvinceClick(hit);
  });

  function closeContextMenu() {
    const old = document.getElementById('map-ctx-menu');
    if (old) old.remove();
  }
  stage.addEventListener('contextmenu', (e) => {
    if (ui.mode !== 'play' || ui.modal) return;
    e.preventDefault();
    closeContextMenu();
    const rect = canvas.getBoundingClientRect();
    const hit = renderer.hitTest(e.clientX - rect.left, e.clientY - rect.top, state.provinces);
    if (hit < 0) return;
    const p = state.provinces[hit];
    const k = state.kingdoms[state.playerId];
    const selArmy = ui.selectedArmyId ? state.armies.find(a => a.id === ui.selectedArmyId && a.owner === state.playerId) : null;
    const canMove = selArmy && selArmy.provId !== hit && state.provinces[selArmy.provId]?.adj.includes(hit);
    const isMine = p.owner === state.playerId;
    const war = !isMine ? getActiveWarBetween(state, state.playerId, p.owner) : null;
    const menu = document.createElement('div');
    menu.id = 'map-ctx-menu';
    menu.className = 'ctx-menu';
    menu.style.left = Math.min(window.innerWidth - 190, e.clientX + 4) + 'px';
    menu.style.top = Math.min(window.innerHeight - 210, e.clientY + 4) + 'px';
    menu.innerHTML = `<div class="ctx-head">${esc(p.name)}</div>
      <button class="ctx-item" data-cx="inspect">Inspect Deed</button>
      ${canMove ? `<button class="ctx-item" data-cx="move">⚔ Move ${esc(selArmy.name)} Here</button>` : ''}
      ${!isMine && !k.claims[p.id] && !p.core[state.playerId] && p.owner !== 'rebels' ? `<button class="ctx-item" data-cx="claim">Fabricate Claim</button>` : ''}
      ${!isMine && p.owner !== 'rebels' ? `<button class="ctx-item" data-cx="diplo">Diplomacy (${esc(state.kingdoms[p.owner]?.name || p.owner)})</button>` : ''}
      ${!isMine && p.owner !== 'rebels' ? (war ? `<button class="ctx-item" data-cx="peace">Peace Treaty</button>` : `<button class="ctx-item" data-cx="war">Declare War</button>`) : ''}
      <button class="ctx-item" data-cx="focus">Center Camera</button>`;
    document.body.appendChild(menu);
    menu.querySelectorAll('[data-cx]').forEach(btn => btn.onclick = () => {
      const act = btn.dataset.cx;
      closeContextMenu();
      if (act === 'inspect') { ui.selectedProvId = hit; renderUI(); }
      else if (act === 'focus') { renderer.focusPoint(p.x, p.y, 1.9); requestRender(); }
      else if (act === 'move' && selArmy) onMapProvinceClick(hit);
      else if (act === 'claim') { const r = fabricateClaim(state, state.playerId, hit); if (r.ok) sfx.spy(); toast(r.msg); renderUI(); }
      else if (act === 'diplo') { ui.diploTargetId = p.owner; ui.modal = 'diplo'; renderModal(); }
      else if (act === 'war') { const r = declareWar(state, state.playerId, p.owner, k.claims[hit] ? 'Claim' : 'Conquest'); if (r.ok) sfx.conch(); toast(r.msg); renderUI(); }
      else if (act === 'peace') { ui.peaceTargetId = p.owner; ui.peaceSelectedProvs = new Set(state.provinces.filter(x => x.owner === p.owner && x.controller === state.playerId).map(x => x.id)); ui.peaceGold = 0; ui.peaceVassal = false; ui.modal = 'peace'; renderModal(); }
    });
  });
  window.addEventListener('pointerdown', (e) => {
    if (!e.target.closest?.('#map-ctx-menu')) closeContextMenu();
  });

  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const factor = e.deltaY < 0 ? 1.16 : 0.86;
    renderer.zoomAt(e.clientX - rect.left, e.clientY - rect.top, factor);
    requestRender();
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
    if (ui.modal === 'battle_tac' && ui.activeBattle) {
      if (e.code === 'Space') { e.preventDefault(); endPlayerBattleTurn(ui.activeBattle, () => renderTacticalBattleModal()); }
      else if (e.key === 'b' || e.key === 'B') braceSelectedUnit(ui.activeBattle, () => renderTacticalBattleModal());
      else if (e.key === 'u' || e.key === 'U') undoLastBattleMove(ui.activeBattle, () => renderTacticalBattleModal());
      else if (e.code === 'Escape') { ui.activeBattle.selectedId = null; renderTacticalBattleModal(); }
      return;
    }
    if (e.code === 'Escape' && ui.modal) { closeModal(); return; }
    if (ui.mode === 'play' && !ui.modal) {
      if (e.code === 'Space') { e.preventDefault(); onEndTurn(); }
      else if (e.code === 'Tab') { e.preventDefault(); cycleIdleArmy(); }
      else if (e.code === 'Escape') { ui.selectedProvId = -1; ui.selectedArmyId = null; renderUI(); requestRender(); }
      else if (e.key === 'c' || e.key === 'C') {
        const cap = state.provinces[state.kingdoms[state.playerId].capital];
        if (cap) { renderer.focusPoint(cap.x, cap.y, 1.7); ui.selectedProvId = cap.id; renderUI(); }
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault(); ui.searchQuery = ''; ui.modal = 'search'; sfx.paper(); renderModal();
      } else if (e.key === 'g' || e.key === 'G') {
        e.preventDefault(); ui.modal = 'macro'; sfx.paper(); renderModal();
      } else if (e.key === 'm' || e.key === 'M') {
        ui.showMinimap = !ui.showMinimap; renderUI();
      } else if (e.key === '?' || e.key === 'h' || e.key === 'H') {
        ui.modal = 'hotkeys'; sfx.paper(); renderModal();
      } else if (['1','2','3','4','5','6','7'].includes(e.key)) {
        const modes = ['political','terrain','development','religion','culture','trade','diplomacy'];
        ui.mapmode = modes[Number(e.key) - 1]; sfx.click(); renderUI();
      }
      const pan = 55;
      if (e.key === 'w' || e.key === 'ArrowUp') { renderer.panByScreen(0, pan); requestRender(); }
      if (e.key === 's' || e.key === 'ArrowDown') { renderer.panByScreen(0, -pan); requestRender(); }
      if (e.key === 'a' || e.key === 'ArrowLeft') { renderer.panByScreen(pan, 0); requestRender(); }
      if (e.key === 'd' || e.key === 'ArrowRight') { renderer.panByScreen(-pan, 0); requestRender(); }
    }
  });

  function cycleIdleArmy() {
    const idle = state.armies.filter(a => a.owner === state.playerId && a.movesLeft >= 0.6 && a.stance !== 'fortify' && !state.provinces[a.provId]?.siege);
    if (!idle.length) { toast('All armies have marched or entrenched this turn.'); return; }
    ui.idleIdx = (ui.idleIdx || 0) % idle.length;
    const a = idle[ui.idleIdx++];
    const p = state.provinces[a.provId];
    if (p) {
      ui.selectedProvId = p.id;
      ui.selectedArmyId = a.id;
      renderer.focusPoint(p.x, p.y, 1.85);
      sfx.click();
      renderUI();
    }
  }

  // -------------------------------------------------------------------------
  // MAP CLICK DISPATCH
  // -------------------------------------------------------------------------
  function onMapProvinceClick(provId) {
    const p = state.provinces[provId];
    if (!p) return;

    if (ui.mode === 'title') return;

    if (ui.mode === 'pick') {
      ui.pickKingdomId = p.owner;
      ui.selectedProvId = provId;
      sfx.click();
      renderUI();
      requestRender();
      return;
    }

    if (ui.mode === 'custom') {
      if (ui.customBrush > 0) {
        applyCustomBrush(provId);
      } else {
        if (ui.customSelected.has(provId)) ui.customSelected.delete(provId);
        else ui.customSelected.add(provId);
        ui.customVersion++;
        sfx.paint();
        updateCustomStatsBar();
        requestRender();
      }
      return;
    }

    // Play Mode: if a player army is selected and player clicked an adjacent province -> MOVE IT!
    if (ui.selectedArmyId) {
      const army = state.armies.find(a => a.id === ui.selectedArmyId && a.owner === state.playerId);
      if (army && army.provId !== provId && state.provinces[army.provId].adj.includes(provId)) {
        const fromP = state.provinces[army.provId];
        const res = moveArmy(state, army.id, provId);
        if (res.ok) {
          sfx.march();
          renderer.animateArmyMove(army.id, fromP, p);
          ui.selectedProvId = provId;
          if (res.battle) {
            sfx.conch();
            renderer.addPulse(p.x, p.y, '#ff7a5c', 'BATTLE!');
            ui.modal = 'battle_pre';
            ui.selectedArmyId = null;
          } else if (res.captured) {
            sfx.siege();
            renderer.addPulse(p.x, p.y, '#f5d273', 'SEIZED!');
            toast(res.msg);
          } else if (res.siege) {
            sfx.siege();
            renderer.addPulse(p.x, p.y, '#e85b42', 'SIEGE!');
            toast(res.msg);
          } else {
            toast(res.msg);
          }
          renderUI();
          requestRender();
          return;
        } else {
          toast(res.msg);
        }
      }
    }

    // Otherwise select province & auto-select player's army stationed there if any
    ui.selectedProvId = provId;
    const hereArmy = state.armies.find(a => a.owner === state.playerId && a.provId === provId);
    ui.selectedArmyId = hereArmy ? hereArmy.id : null;
    sfx.click();
    renderUI();
    requestRender();
  }

  function onEndTurn() {
    if (ui.mode !== 'play' || ui.modal) return;
    const res = endTurn(state);
    if (!res.ok) { toast(res.msg); return; }
    sfx.turn();
    // Auto-save every 5 turns into separate slot
    if (ui.autoSave && state.turn % 5 === 0) {
      try {
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ ...state, provinces: state.provinces.map(({ poly, ...rest }) => rest) }));
      } catch {}
    }
    if (state.pendingBattle) {
      sfx.conch();
      ui.modal = 'battle_pre';
    } else if (state.pendingEvent) {
      sfx.bell();
      ui.modal = 'event';
    } else if (state.victory) {
      if (state.victory.type === 'victory') sfx.victory();
      else sfx.defeat();
      ui.modal = 'victory';
    } else {
      const isMonsoon = state.turnsPerYear === 4 && state.seasonIdx === 1;
      if (isMonsoon) toast(`Monsoon Season ${state.year} — rains slow marches & attrition rises!`);
    }
    renderUI();
    requestRender();
  }

  // -------------------------------------------------------------------------
  // UI RENDERING
  // -------------------------------------------------------------------------
  function renderUI() {
    hudLayer.innerHTML = '';
    if (ui.mode === 'title') renderTitle();
    else if (ui.mode === 'pick') renderHistoricalPicker();
    else if (ui.mode === 'custom') renderCustomBuilder();
    else renderCampaignHUD();

    renderModal();
    requestRender();
  }

  function renderTitle() {
    const saveMeta = getSaveSummary(SAVE_KEY);
    const autoMeta = getSaveSummary(AUTOSAVE_KEY);
    const totalProvs = state.provinces.length;
    const totalKingdoms = Object.values(state.kingdoms).filter(k => k.alive).length;
    const mandalaCrest = `<svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="none" stroke="#f0cf7d" stroke-width="2" stroke-dasharray="3 2"/>
      <circle cx="32" cy="32" r="22" fill="rgba(196,155,74,0.12)" stroke="#c49b4a" stroke-width="1.5"/>
      <path d="M32 6l4 14 13-5-8 11 11 8-14 2 2 14-8-11-8 11 2-14-14-2 11-8-8-11 13 5z" fill="#f0cf7d" opacity="0.92"/>
      <circle cx="32" cy="32" r="6" fill="#1a120a" stroke="#fff3c4" stroke-width="1.5"/>
      <circle cx="32" cy="32" r="2.5" fill="#f0cf7d"/>
    </svg>`;
    hudLayer.innerHTML = `
      <div class="title-overlay">
        <div class="title-hero">
          <div class="title-crest">
            ${mandalaCrest}
            <div>
              <h1>Mandala 1100</h1>
              <div class="title-sanskrit">चक्रवर्ती · Sovereign Edition</div>
            </div>
          </div>
          <div class="title-rule"></div>
          <div class="tagline">Illuminated Grand Strategy · 1100 – 1200 CE</div>
          <div class="title-pills">
            <span class="title-pill">${totalProvs.toLocaleString()} Provinces</span>
            <span class="title-pill">${totalKingdoms} Realms</span>
            <span class="title-pill">Tactical Battles</span>
            <span class="title-pill">Raga Audio</span>
          </div>
          <p>
            Rule Chola, Chalukya, Pala, Ghaznavid, Song, Byzantium, or mythic realms—or forge a custom empire of
            <b>1–${(totalProvs - 1).toLocaleString()} provinces</b>—across the complete 1100 CE globe uniting Bharatavarsha, Eurasia, Africa, the Americas, Atlantis, Mu, Westeros, Middle-earth &amp; the Old World.
          </p>
          <div class="title-btns">
            <button class="btn btn-gold" id="btn-play-hist" style="padding:8px 14px;font-size:13px;">Play Historical / Mythic Realm</button>
            <button class="btn btn-wax" id="btn-play-custom" style="padding:8px 12px;">Forge Custom Kingdom</button>
            ${saveMeta ? `<button class="btn btn-parch" id="btn-load-title">Continue: ${esc(saveMeta)}</button>` : ''}
            ${autoMeta ? `<button class="btn btn-sm" id="btn-load-auto">Autosave: ${esc(autoMeta)}</button>` : ''}
          </div>
          <div style="margin-top:11px;display:flex;gap:8px;align-items:center;font-size:11px;color:var(--cream-dim);">
            <button class="btn btn-sm" id="btn-title-music">${ui.musicOn ? '🎵 Raga On' : '🎵 Play Raga Ambience'}</button>
            <span>Press <b>?</b> in-game for hotkeys</span>
          </div>
        </div>
        <div style="align-self:flex-end;pointer-events:auto;background:rgba(20,14,10,0.84);border:1px solid var(--brass-dim);border-radius:5px;padding:6px 10px;font-size:11px;color:var(--cream-dim);backdrop-filter:blur(6px);">
          Scroll to zoom · Drag to pan · 6,213 live Natural Earth provinces
        </div>
      </div>
    `;
    document.getElementById('btn-play-hist').onclick = () => {
      sfx.click(); ui.mode = 'pick'; ui.pickKingdomId = 'chola';
      const cap = state.provinces[state.kingdoms.chola?.capital];
      if (cap) renderer.focusPoint(cap.x, cap.y, 1.35);
      renderUI();
    };
    document.getElementById('btn-play-custom').onclick = () => {
      sfx.click(); ui.mode = 'custom';
      if (ui.customSelected.size === 0) seedCustomCluster(8);
      renderer.fitToMap(titleOffset()); renderUI();
    };
    const tm = document.getElementById('btn-title-music');
    if (tm) tm.onclick = () => { ui.musicOn = sfx.toggleMusic(); renderTitle(); };
    const ld = document.getElementById('btn-load-title');
    if (ld) ld.onclick = () => loadFromStorage(SAVE_KEY);
    const la = document.getElementById('btn-load-auto');
    if (la) la.onclick = () => loadFromStorage(AUTOSAVE_KEY);
  }

  function renderHistoricalPicker() {
    const q = (ui.pickSearch || '').trim().toLowerCase();
    const reg = ui.pickRegion || 'All';
    const allList = Object.values(state.kingdoms).filter(k => k.alive)
      .map(k => ({ k, cnt: getKingdomProvinces(state, k.id).length, grp: classifyRealmRegion(state, k.id) }))
      .sort((a, b) => b.cnt - a.cnt);
    const list = allList.filter(({ k, grp }) =>
      (reg === 'All' || (reg === 'Featured' ? FEATURED_REALMS.has(k.id) : grp === reg)) &&
      (!q || k.name.toLowerCase().includes(q) || k.ruler.toLowerCase().includes(q) || (k.cul || '').toLowerCase().includes(q))
    );
    const selK = state.kingdoms[ui.pickKingdomId] || (list[0]?.k || allList[0].k);
    const selTrait = RULER_TRAITS.find(t => t.id === selK.rulerTrait);
    const selProvs = getKingdomProvinces(state, selK.id);
    const selDev = selProvs.reduce((s, p) => s + p.tax + p.prod + p.man, 0);
    const selTroops = state.armies.filter(a => a.owner === selK.id).reduce((s, a) => s + totalSoldiers(a.units), 0);

    hudLayer.innerHTML = `
      <div class="setup-panel">
        <div class="setup-head">
          <h2>Choose Realm (1100 CE)</h2>
          <button class="drawer-close" id="btn-back-title">×</button>
        </div>
        <div class="setup-body">
          <div style="background:rgba(196,155,74,0.14);border:1px solid var(--brass);border-radius:6px;padding:10px;">
            <div style="display:flex;align-items:center;gap:9px;margin-bottom:6px;">
              <div class="shield-badge" style="background:${selK.color}">${emblemSvg(selK.emblem)}</div>
              <div>
                <div style="font-family:var(--font-display);font-size:16px;font-weight:700;color:var(--brass-hi);">${esc(selK.name)}</div>
                <div style="font-size:11px;color:var(--cream-dim);">${esc(selK.title)} ${esc(selK.ruler)} (${selK.admRuler}/${selK.dipRuler}/${selK.milRuler}) · ${esc(selK.rel)}</div>
              </div>
            </div>
            <div style="font-size:11px;line-height:1.4;color:var(--cream);margin-bottom:6px;">${esc(selK.desc)}</div>
            ${selTrait ? `<div style="font-size:10px;color:#ffe6a3;margin-bottom:5px;">${selTrait.icon} <b>${esc(selTrait.name)}</b>: ${esc(selTrait.desc)}</div>` : ''}
            <div style="display:flex;gap:8px;font-size:11px;color:var(--brass-hi);flex-wrap:wrap;">
              <span><b>${selProvs.length}</b> provs</span>·<span><b>${selDev}</b> dev</span>·<span><b>${(selTroops / 1000).toFixed(1)}k</b> men</span>·<span>${esc(selK.bonusLabel)}</span>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <div class="field"><label>Difficulty</label>
              <select id="sel-diff">
                <option value="easy" ${ui.difficulty === 'easy' ? 'selected' : ''}>Easy (+Gold/Troops)</option>
                <option value="normal" ${ui.difficulty === 'normal' ? 'selected' : ''}>Normal (Historical)</option>
                <option value="hard" ${ui.difficulty === 'hard' ? 'selected' : ''}>Hard (Bold AI)</option>
              </select>
            </div>
            <div class="field"><label>Turn Pace</label>
              <select id="sel-pace">
                <option value="4" ${ui.turnsPerYear === 4 ? 'selected' : ''}>Seasonal (400 turns)</option>
                <option value="1" ${ui.turnsPerYear === 1 ? 'selected' : ''}>Yearly (100 turns)</option>
              </select>
            </div>
          </div>

          <div class="field">
            <input id="inp-pick-search" placeholder="Search 203 realms, rulers, cultures..." value="${esc(ui.pickSearch)}"/>
          </div>
          <div class="filter-pills">
            ${['All', 'Featured', 'India', 'Asia', 'Europe', 'Africa', 'Americas', 'Mythic'].map(r => `<button class="fp-btn ${reg === r ? 'active' : ''}" data-preg="${r}">${r}</button>`).join('')}
          </div>

          <div class="sec-title" style="color:var(--brass-hi);border-color:var(--brass-dim);">Click map or list (${list.length}/${allList.length} Realms)</div>
          <div class="kingdom-list">
            ${list.map(({ k, cnt }) => `
              <div class="k-row ${k.id === selK.id ? 'active' : ''}" data-kid="${k.id}">
                <div style="display:flex;align-items:center;gap:7px;">
                  <span class="k-dot" style="background:${k.color}"></span>
                  <div>
                    <div style="font-weight:700;font-size:12px;">${esc(k.name)}</div>
                    <div style="font-size:10px;color:var(--cream-dim);">${esc(k.rel)} · ${esc(k.cul)}</div>
                  </div>
                </div>
                <span style="font-size:11px;color:var(--brass-hi);font-weight:700;">${cnt}</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="setup-foot">
          <button class="btn" id="btn-switch-custom" style="flex:1;">Custom Realm</button>
          <button class="btn btn-gold" id="btn-start-hist" style="flex:1.4;">Begin Reign →</button>
        </div>
      </div>
    `;

    document.getElementById('btn-back-title').onclick = () => { ui.mode = 'title'; renderUI(); };
    document.getElementById('btn-switch-custom').onclick = () => {
      ui.mode = 'custom'; if (!ui.customSelected.size) seedCustomCluster(8); renderUI();
    };
    document.getElementById('sel-diff').onchange = (e) => { ui.difficulty = e.target.value; };
    document.getElementById('sel-pace').onchange = (e) => { ui.turnsPerYear = Number(e.target.value); };
    const ps = document.getElementById('inp-pick-search');
    if (ps) ps.oninput = (e) => { ui.pickSearch = e.target.value; const pos = e.target.selectionStart; renderHistoricalPicker(); const nps = document.getElementById('inp-pick-search'); if (nps) { nps.focus(); nps.setSelectionRange(pos, pos); } };
    hudLayer.querySelectorAll('[data-preg]').forEach(b => b.onclick = () => { ui.pickRegion = b.dataset.preg; sfx.click(); renderHistoricalPicker(); });
    hudLayer.querySelectorAll('.k-row').forEach(row => {
      row.onclick = () => {
        ui.pickKingdomId = row.dataset.kid;
        const cap = state.provinces[state.kingdoms[ui.pickKingdomId].capital];
        if (cap) renderer.focusPoint(cap.x, cap.y, 1.35);
        sfx.click(); renderUI();
      };
    });
    document.getElementById('btn-start-hist').onclick = () => {
      sfx.conch();
      state = createBaseCampaign(mapData, {
        playerKingdomId: selK.id,
        difficulty: ui.difficulty,
        turnsPerYear: ui.turnsPerYear,
      });
      renderer.resetCaches();
      ui.mode = 'play';
      const cap = state.provinces[state.kingdoms[state.playerId].capital];
      ui.selectedProvId = cap.id;
      ui.selectedArmyId = state.armies.find(a => a.owner === state.playerId)?.id || null;
      renderer.focusPoint(cap.x, cap.y, 1.55);
      renderUI();
      toast(`Long live ${state.kingdoms[state.playerId].name}!`);
    };
  }

  function updateCustomStatsBar() {
    const el = document.getElementById('custom-stats-pill');
    if (!el) return;
    const ids = Array.from(ui.customSelected);
    const dev = ids.reduce((s, id) => {
      const p = state.provinces[id];
      return s + (p ? p.tax + p.prod + p.man : 0);
    }, 0);
    const ports = ids.filter(id => state.provinces[id]?.coast).length;
    const tier = ids.length === 0 ? 'Select Provinces' : ids.length <= 3 ? 'Petty Chiefdom' : ids.length <= 12 ? 'Regional Kingdom' : ids.length <= 35 ? 'Great Empire' : ids.length <= 90 ? 'Imperial Titan' : 'Chakravartin Start';
    el.innerHTML = `<b style="color:var(--brass-hi)">${ids.length}</b> provs · <b>${dev}</b> dev · <b>${ports}</b> ports · <span style="color:var(--cream-dim)">${tier}</span>`;
    const btn = document.getElementById('btn-start-custom');
    if (btn) btn.disabled = ids.length === 0;
  }

  function renderCustomBuilder() {
    hudLayer.innerHTML = `
      <div class="custom-hud-bar" id="custom-stats-pill"></div>
      <div class="setup-panel">
        <div class="setup-head">
          <h2>Forge Custom Kingdom</h2>
          <button class="drawer-close" id="btn-back-title">×</button>
        </div>
        <div class="setup-body">
          <p style="font-size:11px;color:var(--cream-dim);line-height:1.4;">
            Click <b>any provinces on the map</b> to claim them for your kingdom (1 to ${state.provinces.length - 1}!). Hold <b>Shift+Drag</b> or pick a brush to paint rapidly.
          </p>

          <div style="display:flex;gap:4px;flex-wrap:wrap;">
            <button class="btn btn-sm ${!ui.customErase && ui.customBrush === 0 ? 'btn-gold' : ''}" data-brush="0">Single</button>
            <button class="btn btn-sm ${!ui.customErase && ui.customBrush === 1 ? 'btn-gold' : ''}" data-brush="1">Brush S</button>
            <button class="btn btn-sm ${!ui.customErase && ui.customBrush === 2 ? 'btn-gold' : ''}" data-brush="2">Brush L</button>
            <button class="btn btn-sm ${ui.customErase ? 'btn-wax' : ''}" id="btn-erase">Erase</button>
            <button class="btn btn-sm" id="btn-clear-sel">Clear</button>
          </div>

          <div style="display:flex;gap:4px;flex-wrap:wrap;">
            <span style="font-size:10px;color:var(--cream-dim);align-self:center;margin-right:2px;">Presets:</span>
            <button class="btn btn-sm" data-preset="1">1</button>
            <button class="btn btn-sm" data-preset="5">5</button>
            <button class="btn btn-sm" data-preset="15">15</button>
            <button class="btn btn-sm" data-preset="40">40</button>
            <button class="btn btn-sm" data-preset="100">100</button>
            <button class="btn btn-sm" data-preset="200">200</button>
            <button class="btn btn-sm" data-preset="300">300</button>
            <button class="btn btn-sm" data-preset="400">400</button>
            <button class="btn btn-sm" data-preset="500">500</button>
            <button class="btn btn-sm" data-preset="600">600</button>
            <button class="btn btn-sm" data-preset="700">700</button>
            <button class="btn btn-sm" data-preset="800">800</button>
            <button class="btn btn-sm" data-preset="900">900</button>
            <button class="btn btn-sm" id="btn-rand-cluster">Random</button>
          </div>

          <div class="field"><label>Kingdom Name</label><input id="inp-cname" value="${esc(ui.customName)}" maxlength="28"/></div>
          <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:6px;">
            <div class="field"><label>Ruler Name</label><input id="inp-cruler" value="${esc(ui.customRuler)}" maxlength="26"/></div>
            <div class="field"><label>Title</label>
              <select id="sel-ctitle">
                ${['Maharaja','Raja','Chhatrapati','Emperor','Aji','Radun',"Tu'i Tonga","Ali'i Nui",'Frontier','Great Sun','Sachem','Uku','Cacique','Tlatoani','Halach Uinic','Coquitao','Iyya','Ouboutou','Zipa','Chimu Capac','Sapa Inca','Mallku','Toqui','Lonko','Lawspeaker','Mansa','Negus','Mai','Sarki','Oba','Mwene','Mambo','Manikongo','Kabaka','Andriana','Tenno','Wang','Hoang De','Devaraja','Prabu','Lakan','Kolano','Elder','Chief','Pope','Doge','Duke','Basileus','Caliph','Count','Mepe','Baron','Grand Prince','Knyaz','Emir','Huangdi','King','Sultan','Shah','Khan','Atabeg','Dai','Malik','Amir','Samanta','Rani','Chakravartin','Gyalpo','Tsenpo','Sawbwa','Phaya','Min'].map(t => `<option ${ui.customTitle===t?'selected':''}>${t}</option>`).join('')}
              </select>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <div class="field"><label>Government</label>
              <select id="sel-cgov">
                ${GOVERNMENTS.map(g => `<option value="${g.id}" ${ui.customGov===g.id?'selected':''}>${g.name}</option>`).join('')}
              </select>
            </div>
            <div class="field"><label>State Faith</label>
              <select id="sel-crel">
                ${Object.keys(RELIGION_COLORS).map(r => `<option value="${esc(r)}" ${ui.customRel===r?'selected':''}>${esc(r)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="field"><label>Banner Color</label>
            <div class="swatch-grid">
              ${CUSTOM_SWATCHES.map(c => `<div class="swatch ${ui.customColor===c?'active':''}" data-col="${c}" style="background:${c}"></div>`).join('')}
            </div>
          </div>

          <div class="field"><label>Royal Crest</label>
            <div class="emblem-grid">
              ${EMBLEMS.map(em => `<button class="emblem-btn ${ui.customEmblem===em.id?'active':''}" data-emb="${em.id}" title="${em.name}">${emblemSvg(em.id)}</button>`).join('')}
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <div class="field"><label>Difficulty</label>
              <select id="sel-cdiff">
                <option value="easy" ${ui.difficulty==='easy'?'selected':''}>Easy</option>
                <option value="normal" ${ui.difficulty==='normal'?'selected':''}>Normal</option>
                <option value="hard" ${ui.difficulty==='hard'?'selected':''}>Hard</option>
              </select>
            </div>
            <div class="field"><label>Turn Pace</label>
              <select id="sel-cpace">
                <option value="4" ${ui.turnsPerYear===4?'selected':''}>Seasonal (400t)</option>
                <option value="1" ${ui.turnsPerYear===1?'selected':''}>Yearly (100t)</option>
              </select>
            </div>
          </div>
        </div>
        <div class="setup-foot">
          <button class="btn" id="btn-to-pick">Historical</button>
          <button class="btn btn-gold" id="btn-start-custom" style="flex:1.5;">Found Kingdom →</button>
        </div>
      </div>
    `;

    updateCustomStatsBar();
    document.getElementById('btn-back-title').onclick = () => { ui.mode = 'title'; renderUI(); };
    document.getElementById('btn-to-pick').onclick = () => { ui.mode = 'pick'; renderUI(); };
    hudLayer.querySelectorAll('[data-brush]').forEach(b => b.onclick = () => {
      ui.customBrush = Number(b.dataset.brush); ui.customErase = false; renderUI();
    });
    document.getElementById('btn-erase').onclick = () => { ui.customErase = !ui.customErase; renderUI(); };
    document.getElementById('btn-clear-sel').onclick = () => { ui.customSelected.clear(); ui.customVersion++; updateCustomStatsBar(); requestRender(); };
    hudLayer.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => {
      const center = ui.customSelected.size > 0 ? Array.from(ui.customSelected)[0] : null;
      seedCustomCluster(Number(b.dataset.preset), center);
      sfx.paint(); updateCustomStatsBar(); requestRender();
    });
    document.getElementById('btn-rand-cluster').onclick = () => {
      const rid = Math.floor(Math.random() * state.provinces.length);
      seedCustomCluster(Math.max(1, ui.customSelected.size || 8), rid);
      const cp = state.provinces[rid];
      renderer.focusPoint(cp.x, cp.y, 1.3);
      sfx.paint(); updateCustomStatsBar(); requestRender();
    };
    document.getElementById('inp-cname').oninput = (e) => { ui.customName = e.target.value; requestRender(); };
    document.getElementById('inp-cruler').oninput = (e) => { ui.customRuler = e.target.value; };
    document.getElementById('sel-ctitle').onchange = (e) => { ui.customTitle = e.target.value; };
    document.getElementById('sel-cgov').onchange = (e) => { ui.customGov = e.target.value; };
    document.getElementById('sel-crel').onchange = (e) => { ui.customRel = e.target.value; };
    document.getElementById('sel-cdiff').onchange = (e) => { ui.difficulty = e.target.value; };
    document.getElementById('sel-cpace').onchange = (e) => { ui.turnsPerYear = Number(e.target.value); };
    hudLayer.querySelectorAll('[data-col]').forEach(s => s.onclick = () => {
      ui.customColor = s.dataset.col; renderUI();
    });
    hudLayer.querySelectorAll('[data-emb]').forEach(s => s.onclick = () => {
      ui.customEmblem = s.dataset.emb; renderUI();
    });
    document.getElementById('btn-start-custom').onclick = () => {
      const ids = Array.from(ui.customSelected);
      if (ids.length === 0) { toast('Select at least 1 province!'); return; }
      if (ids.length >= state.provinces.length) { toast('Leave at least 1 rival province to conquer!'); return; }
      sfx.horn();
      state = createBaseCampaign(mapData, {
        difficulty: ui.difficulty,
        turnsPerYear: ui.turnsPerYear,
        customKingdom: {
          name: ui.customName,
          ruler: ui.customRuler,
          title: ui.customTitle,
          color: ui.customColor,
          emblem: ui.customEmblem,
          gov: ui.customGov,
          rel: ui.customRel,
          provIds: ids,
        },
      });
      renderer.resetCaches();
      ui.mode = 'play';
      const cap = state.provinces[state.kingdoms[state.playerId].capital];
      ui.selectedProvId = cap.id;
      ui.selectedArmyId = state.armies.find(a => a.owner === state.playerId)?.id || null;
      renderer.focusPoint(cap.x, cap.y, 1.45);
      renderUI();
      toast(`Founded ${state.kingdoms[state.playerId].name} with ${ids.length} provinces!`);
    };
  }

  function buildLegendHtml() {
    const m = ui.mapmode;
    if (m === 'political') return '';
    let items = [];
    if (m === 'terrain') {
      items = Object.entries(TERRAIN_INFO).map(([n, info]) => [info.color, n]);
    } else if (m === 'development') {
      items = [['rgb(135,70,52)', 'Low (4)'], ['rgb(190,148,72)', 'Mid (12)'], ['rgb(245,225,52)', 'Rich (20+)']];
    } else if (m === 'diplomacy') {
      items = [['#2f8a5b', 'You'], ['#b83227', 'At War'], ['#3d7cc4', 'Ally'], ['#4ea3a8', 'Vassal'], ['#d99e36', 'Claim'], ['#75a365', 'Friendly'], ['#ab6052', 'Hostile']];
    } else if (m === 'trade') {
      items = [['#c45b2c', 'Coromandel'], ['#2b7a9e', 'Bengal'], ['#d99e36', 'Gujarat'], ['#288c72', 'Malacca'], ['#3c859e', 'Venice'], ['#c9a227', 'China']];
    } else if (m === 'religion') {
      items = [['#d9772b', 'Shaiva'], ['#e0b648', 'Vaishnava'], ['#b8463c', 'Buddhist'], ['#2f825e', 'Sunni'], ['#d9c25b', 'Catholic'], ['#8f4f9c', 'Orthodox']];
    } else if (m === 'culture') {
      items = [['#d49a1a', 'Tamil'], ['#8f2632', 'Kannada'], ['#276e42', 'Hindustani'], ['#c9a227', 'Han'], ['#2f5e9e', 'French'], ['#a84532', 'Afghan']];
    }
    return `<div class="mm-legend">${items.map(([c, l]) => `<span class="mm-leg-item"><span class="mm-leg-dot" style="background:${c}"></span>${esc(l)}</span>`).join('')}</div>`;
  }

  function renderCampaignHUD() {
    const k = state.kingdoms[state.playerId];
    const govCap = getGoverningCap(k);
    const eco = calcEconomy(state, state.playerId);
    const isMonsoon = state.turnsPerYear === 4 && state.seasonIdx === 1;
    const myWars = state.wars.filter(w => w.attackers.includes(k.id) || w.defenders.includes(k.id));
    sfx.setWarMood(myWars.length > 0);
    const alerts = getPlayerAlerts(state);
    const myArmies = state.armies.filter(a => a.owner === k.id);
    const mySieges = state.provinces.filter(p => p.siege && p.siege.attacker === k.id);
    const latestChron = state.chronicle[0];

    const drawerHtml = ui.selectedProvId >= 0 ? buildProvinceDrawerHtml(ui.selectedProvId) : '';

    hudLayer.innerHTML = `
      <div class="hud-top">
        <div class="hud-brand ${ui.highlightRealm ? 'hl-active' : ''}" id="hud-brand-toggle" title="Click to toggle 3D Wall of Light realm highlight">
          <div class="shield-badge" style="background:${k.color}">${emblemSvg(k.emblem)}</div>
          <div>
            <div class="hud-kname">${esc(k.name)}</div>
            <div class="hud-sub">${esc(k.title)} ${esc(k.ruler)} · ${eco.provCount} provs${k.decree ? ` · ${ROYAL_DECREES.find(d => d.id === k.decree)?.icon || '📜'}` : ''}</div>
          </div>
        </div>
        <div class="res-strip">
          <div class="res-pill" title="Treasury & Net Income/turn">
            <span class="lbl">Gold</span>
            <span class="val">${Math.floor(k.gold)}</span>
            <span class="delta ${eco.net >= 0 ? 'pos' : 'neg'}">${fmtGold(eco.net)}</span>
          </div>
          <div class="res-pill" title="Manpower Reserve & Gain/turn">
            <span class="lbl">Man</span>
            <span class="val">${(k.manpower / 1000).toFixed(1)}k</span>
            <span class="delta pos">+${eco.manpowerGain}</span>
          </div>
          <div class="res-pill" title="Admin / Diplo / Military Monarch Points">
            <span class="mp-adm"><b>${Math.floor(k.adm)}</b> A</span>
            <span class="mp-dip"><b>${Math.floor(k.dip)}</b> D</span>
            <span class="mp-mil"><b>${Math.floor(k.mil)}</b> M</span>
          </div>
          <div class="res-pill" title="Stability (-3..+3) & Prestige (0..100)">
            <span class="lbl">Stab</span><span class="val">${k.stab >= 0 ? '+' : ''}${k.stab}</span>
            <span class="lbl" style="margin-left:4px;">Prs</span><span class="val">${Math.round(k.prestige)}</span>
          </div>
          ${(eco.provCount > govCap || (k.govDisloyalty || 0) > 0) ? `
            <div class="res-pill" title="Governor Loyalty (empires over ${govCap.toLocaleString()} provs face succession & satrap revolts; raised by ADM tech)">
              <span class="lbl">Satraps</span>
              <span class="val" style="color:${(k.govDisloyalty || 0) >= 60 ? '#ff8b78' : ((k.govDisloyalty || 0) >= 35 ? '#f5cf6e' : '#7ae09d')}">${Math.round(100 - (k.govDisloyalty || 0))}%</span>
            </div>
          ` : ''}
        </div>
        <div class="hud-actions">
          <button class="btn btn-sm" id="nav-search" title="Search 6,213 provinces & 203 realms (F)">🔍</button>
          <button class="btn btn-sm" id="nav-macro" title="Macro Builder (G)">Build</button>
          <button class="btn btn-sm" id="nav-missions" title="Imperial Missions">Goals</button>
          <button class="btn btn-sm" id="nav-court">Court</button>
          <button class="btn btn-sm" id="nav-tech">Tech</button>
          <button class="btn btn-sm" id="nav-diplo">Diplo${myWars.length ? ` ⚔${myWars.length}` : ''}</button>
          <button class="btn btn-sm" id="nav-ledger">Ledger</button>
          <button class="btn btn-sm" id="nav-save">Save</button>
          <button class="btn btn-sm" id="nav-music" title="Toggle Indian Raga Ambience" style="color:${ui.musicOn ? '#f0cf7d' : 'var(--cream)'};border-color:${ui.musicOn ? 'var(--brass-hi)' : 'var(--brass-dim)'};">${ui.musicOn ? '♫ On' : '♫ Raga'}</button>
          <button class="btn btn-sm" id="nav-mute" title="Mute SFX">${ui.muted ? '🔇' : '🔊'}</button>
          <button class="btn btn-sm" id="nav-help" title="Keyboard Shortcuts (?)">?</button>
        </div>
      </div>

      ${alerts.length ? `
        <div class="alert-ribbon">
          ${alerts.map(a => `<button class="alert-pill ${a.kind}" data-alert="${a.id}" data-aprov="${a.provId ?? ''}" data-aarmy="${a.armyId ?? ''}" data-atarget="${a.targetId ?? ''}" title="${esc(a.tip)}">${a.icon} ${esc(a.label)}</button>`).join('')}
        </div>
      ` : ''}

      ${drawerHtml}

      <div class="zoom-pills">
        <button id="zm-in" title="Zoom In">+</button>
        <button id="zm-out" title="Zoom Out">−</button>
        <button id="zm-cap" title="Focus Capital (C)">⌖</button>
        <button id="zm-fit" title="Full Map">🗺</button>
      </div>

      <div class="outliner ${ui.outlinerOpen ? '' : 'collapsed'}">
        <div class="outliner-head" id="ol-toggle">
          <span>${ui.outlinerOpen ? 'Outliner' : '☰'}</span>
          <span>${ui.outlinerOpen ? '▾' : '◂'}</span>
        </div>
        ${ui.outlinerOpen ? `
          <div class="outliner-body">
            ${myWars.length ? `<div class="ol-sec">Active Wars</div>` + myWars.map(w => {
              const isAtk = w.attackers.includes(k.id);
              const foe = (isAtk ? w.defenders : w.attackers)[0];
              const ws = isAtk ? w.score : -w.score;
              return `<div class="ol-row" data-ol-war="${foe}"><span>⚔ ${esc((state.kingdoms[foe]?.name || foe).slice(0, 14))}</span><b style="color:${ws >= 0 ? '#6be094' : '#ff8a75'}">${ws >= 0 ? '+' : ''}${ws}%</b></div>`;
            }).join('') : ''}
            ${mySieges.length ? `<div class="ol-sec">Sieges</div>` + mySieges.map(p => `<div class="ol-row" data-ol-prov="${p.id}"><span>🏰 ${esc(p.name.slice(0, 13))}</span><span style="color:#f5cf6e">${p.siege.progress.toFixed(1)}/${p.siege.needed}</span></div>`).join('') : ''}
            <div class="ol-sec">Armies (${myArmies.length})</div>
            ${myArmies.slice(0, 10).map(a => `<div class="ol-row" data-ol-army="${a.id}" data-ol-prov="${a.provId}"><span>${a.stance === 'fortify' ? '⛨' : (a.stance === 'raid' ? '🔥' : (a.movesLeft >= 0.6 ? '🟢' : '⚪'))} ${esc(a.name.slice(0, 13))}</span><b>${(totalSoldiers(a.units) / 1000).toFixed(1)}k</b></div>`).join('')}
          </div>
        ` : ''}
      </div>

      <div class="dock-bottom-left" style="${ui.selectedProvId >= 0 && window.innerWidth > 900 ? 'left:354px;' : ''}">
        ${buildLegendHtml()}
        <div class="mapmode-bar" style="flex-wrap:nowrap;max-width:none;">
          ${[
            ['political', 'Political'], ['terrain', 'Terrain'], ['development', 'Dev'],
            ['religion', 'Religion'], ['culture', 'Culture'], ['trade', 'Trade'], ['diplomacy', 'Diplo'],
          ].map(([m, label]) => `<button class="mm-btn ${ui.mapmode===m?'active':''}" data-mm="${m}">${label}</button>`).join('')}
          <span class="mm-sep"></span>
          <button class="hl-realm-btn ${ui.highlightRealm ? 'active' : ''}" id="btn-highlight-realm" title="Toggle 3D Wall of Light around your realm's outer borders &amp; coastlines">✦ Highlight Realm</button>
        </div>
      </div>

      ${latestChron ? `<div class="chron-ticker" id="chron-open" title="Open Full Chronicle" style="${ui.selectedProvId >= 0 ? (window.innerWidth > 1360 ? 'left:842px;transform:none;max-width:calc(100vw - 1096px);' : 'display:none;') : ''}"><b>[${esc(latestChron.date)}]</b> ${esc(latestChron.text)}</div>` : ''}

      <div class="dock-bottom-right">
        ${ui.showMinimap ? `
          <div class="minimap-card">
            <div class="minimap-head" id="mm-toggle"><span>World Atlas (M)</span><span>−</span></div>
            <canvas id="minimap-canvas"></canvas>
          </div>
        ` : `<button class="btn btn-sm" id="mm-toggle">🗺 Atlas (M)</button>`}
        <div class="turn-card">
          <div class="turn-date">
            <div class="yr">${state.year} CE</div>
            <div class="sn ${isMonsoon ? 'monsoon' : ''}">${state.turnsPerYear === 4 ? SEASONS[state.seasonIdx] : 'Year'} · T${state.turn}</div>
          </div>
          <button class="btn btn-gold" id="btn-end-turn" style="padding:8px 14px;font-size:13px;">End Turn ▸</button>
        </div>
      </div>
    `;

    // Bind Top Bar Actions
    const toggleHighlightRealm = () => {
      ui.highlightRealm = !ui.highlightRealm;
      sfx.click();
      renderCampaignHUD();
      requestRender(false);
    };
    const hbt = document.getElementById('hud-brand-toggle');
    if (hbt) hbt.onclick = toggleHighlightRealm;
    const hrb = document.getElementById('btn-highlight-realm');
    if (hrb) hrb.onclick = toggleHighlightRealm;

    document.getElementById('nav-search').onclick = () => { sfx.paper(); ui.searchQuery = ''; ui.modal = 'search'; renderModal(); };
    document.getElementById('nav-macro').onclick = () => { sfx.paper(); ui.modal = 'macro'; renderModal(); };
    document.getElementById('nav-missions').onclick = () => { sfx.paper(); ui.modal = 'missions'; renderModal(); };
    document.getElementById('nav-court').onclick = () => { sfx.paper(); ui.modal = 'court'; renderModal(); };
    document.getElementById('nav-tech').onclick = () => { sfx.paper(); ui.modal = 'tech'; renderModal(); };
    document.getElementById('nav-diplo').onclick = () => { sfx.paper(); ui.diploTargetId = ui.diploTargetId || Object.keys(state.kingdoms).find(x => x !== state.playerId && state.kingdoms[x].alive); ui.modal = 'diplo'; renderModal(); };
    document.getElementById('nav-ledger').onclick = () => { sfx.paper(); ui.modal = 'ledger'; renderModal(); };
    document.getElementById('nav-save').onclick = () => { sfx.paper(); ui.modal = 'save'; renderModal(); };
    document.getElementById('nav-music').onclick = () => { ui.musicOn = sfx.toggleMusic(); renderUI(); };
    document.getElementById('nav-mute').onclick = () => { ui.muted = sfx.toggleMute(); renderUI(); };
    document.getElementById('nav-help').onclick = () => { sfx.paper(); ui.modal = 'hotkeys'; renderModal(); };
    document.getElementById('btn-end-turn').onclick = onEndTurn;

    const ct = document.getElementById('chron-open');
    if (ct) ct.onclick = () => { sfx.paper(); ui.modal = 'ledger'; renderModal(); };
    const olt = document.getElementById('ol-toggle');
    if (olt) olt.onclick = () => { ui.outlinerOpen = !ui.outlinerOpen; sfx.click(); renderUI(); };
    const mmt = document.getElementById('mm-toggle');
    if (mmt) mmt.onclick = () => { ui.showMinimap = !ui.showMinimap; sfx.click(); renderUI(); };

    // Minimap pan interaction (click or drag!)
    const mini = document.getElementById('minimap-canvas');
    if (mini) {
      const panFromMini = (e) => {
        const rect = mini.getBoundingClientRect();
        const fx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const fy = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        renderer.focusPoint(fx * mapData.w, fy * mapData.h, renderer.cam.zoom, true);
        requestRender();
      };
      mini.addEventListener('pointerdown', (e) => { miniDrag = true; panFromMini(e); e.stopPropagation(); });
      mini.addEventListener('pointermove', (e) => { if (miniDrag) { panFromMini(e); e.stopPropagation(); } });
      renderer.renderMinimap(mini, state, ui);
    }

    // Alerts binding
    hudLayer.querySelectorAll('[data-alert]').forEach(btn => btn.onclick = () => {
      const id = btn.dataset.alert;
      sfx.click();
      if (id === 'idle') cycleIdleArmy();
      else if (id === 'war') {
        const tid = btn.dataset.atarget;
        ui.peaceTargetId = tid;
        ui.peaceSelectedProvs = new Set(state.provinces.filter(p => p.owner === tid && p.controller === state.playerId).map(p => p.id));
        ui.peaceGold = 0; ui.peaceVassal = false;
        ui.modal = 'peace'; renderModal();
      } else if (id === 'uncored' || id === 'unrest') {
        const pid = Number(btn.dataset.aprov);
        if (pid >= 0 && state.provinces[pid]) {
          ui.selectedProvId = pid;
          renderer.focusPoint(state.provinces[pid].x, state.provinces[pid].y, 1.85);
          renderUI();
        }
      } else if (id === 'tech') { ui.modal = 'tech'; renderModal(); }
      else if (id === 'mission') { ui.modal = 'missions'; renderModal(); }
      else if (id === 'gold' || id === 'satrap') { ui.modal = 'court'; renderModal(); }
    });

    // Outliner binding
    hudLayer.querySelectorAll('[data-ol-war]').forEach(el => el.onclick = () => {
      const tid = el.dataset.olWar;
      ui.peaceTargetId = tid;
      ui.peaceSelectedProvs = new Set(state.provinces.filter(p => p.owner === tid && p.controller === state.playerId).map(p => p.id));
      ui.peaceGold = 0; ui.peaceVassal = false;
      ui.modal = 'peace'; renderModal();
    });
    hudLayer.querySelectorAll('[data-ol-prov]').forEach(el => el.onclick = () => {
      const pid = Number(el.dataset.olProv);
      const aid = el.dataset.olArmy ? Number(el.dataset.olArmy) : null;
      if (pid >= 0 && state.provinces[pid]) {
        ui.selectedProvId = pid;
        if (aid) ui.selectedArmyId = aid;
        renderer.focusPoint(state.provinces[pid].x, state.provinces[pid].y, 1.75);
        sfx.click(); renderUI();
      }
    });

    document.getElementById('zm-in').onclick = () => { renderer.zoomAt(renderer.width / 2, renderer.height / 2, 1.35); requestRender(); };
    document.getElementById('zm-out').onclick = () => { renderer.zoomAt(renderer.width / 2, renderer.height / 2, 0.74); requestRender(); };
    document.getElementById('zm-cap').onclick = () => {
      const cap = state.provinces[k.capital];
      if (cap) { renderer.focusPoint(cap.x, cap.y, 1.7); ui.selectedProvId = cap.id; renderUI(); }
    };
    document.getElementById('zm-fit').onclick = () => { renderer.fitToMap(); requestRender(); };
    hudLayer.querySelectorAll('[data-mm]').forEach(b => b.onclick = () => {
      ui.mapmode = b.dataset.mm; sfx.click(); renderUI();
    });

    if (ui.selectedProvId >= 0) bindProvinceDrawerEvents(ui.selectedProvId);
  }

  function buildProvinceDrawerHtml(provId) {
    const p = state.provinces[provId];
    if (!p) return '';
    const k = state.kingdoms[state.playerId];
    const ownerK = state.kingdoms[p.owner];
    const isMine = p.owner === state.playerId;
    const isCtrl = p.controller === state.playerId;
    const tInfo = TERRAIN_INFO[p.terrain] || TERRAIN_INFO.Plains;
    const goodInfo = TRADE_GOODS[p.good] || { icon: '📦', bonus: '' };
    const hereArmies = state.armies.filter(a => a.provId === p.id);
    const myArmiesHere = hereArmies.filter(a => a.owner === state.playerId);

    const devCost = (stat) => Math.round((32 + p[stat] * 10) * tInfo.devCost);
    const b = getKingdomBonuses(k);
    const coreCost = Math.max(15, Math.round((p.tax + p.prod + p.man) * 6.5 * b.coreCostMult * (k.claims[p.id] ? 0.65 : 1)));

    const war = !isMine ? getActiveWarBetween(state, state.playerId, p.owner) : null;
    const claimStats = !isMine ? getClaimStats(state, state.playerId, p.owner) : null;
    const siegeSpyNet = p.siege && p.siege.attacker === state.playerId ? (k.spyNetworks?.[p.controller] || 0) : 0;
    const pInc = estimateProvinceIncome(state, p);
    const { limit: supLim } = supplyLimitForProvince(state, p, state.playerId);
    const presentMen = hereArmies.reduce((s, a) => s + totalSoldiers(a.units), 0);
    const supColor = presentMen > supLim ? '#9c2b24' : (presentMen > supLim * 0.75 ? '#9c6b17' : '#2b6e4e');

    return `
      <div class="drawer-left">
        <div class="drawer-head">
          <div>
            <h2>${esc(p.name)} ${p.isCapital ? '★' : ''}</h2>
            <div class="sub"><span style="color:${ownerK?.color || '#aaa'}">■</span> ${esc(ownerK?.name || p.owner)} ${p.controller !== p.owner ? `· Occupied by ${esc(state.kingdoms[p.controller]?.name || p.controller)}` : ''}</div>
          </div>
          <button class="drawer-close" id="btn-close-prov">×</button>
        </div>
        <div class="drawer-body">
          <div class="tag-row">
            <span class="tag">${p.terrain}</span>
            ${p.river ? '<span class="tag">River</span>' : ''}
            ${p.coast ? '<span class="tag">Port</span>' : ''}
            ${p.sacred ? '<span class="tag tag-gold">Sacred Center</span>' : ''}
            <span class="tag">${goodInfo.icon} ${p.good}</span>
            ${isMine && !p.core[state.playerId] ? '<span class="tag tag-red">Non-Core</span>' : ''}
          </div>

          <div class="dev-grid">
            <div class="dev-box">
              <div class="dl">Tax</div><div class="dv">${p.tax}</div>
              ${isMine && isCtrl ? `<button class="btn btn-sm btn-parch" data-dev="tax" style="width:100%;">+${devCost('tax')} A</button>` : ''}
            </div>
            <div class="dev-box">
              <div class="dl">Prod</div><div class="dv">${p.prod}</div>
              ${isMine && isCtrl ? `<button class="btn btn-sm btn-parch" data-dev="prod" style="width:100%;">+${devCost('prod')} D</button>` : ''}
            </div>
            <div class="dev-box">
              <div class="dl">Man</div><div class="dv">${p.man}</div>
              ${isMine && isCtrl ? `<button class="btn btn-sm btn-parch" data-dev="man" style="width:100%;">+${devCost('man')} M</button>` : ''}
            </div>
          </div>

          <div class="stat-grid">
            <span>Faith: <b>${p.rel}</b></span>
            <span>Culture: <b>${p.cul}</b></span>
            <span>Autonomy: <b>${Math.round(p.autonomy)}%</b></span>
            <span>Unrest: <b style="color:${p.unrest > 45 ? '#9c2b24' : 'inherit'}">${Math.round(p.unrest)}%</b></span>
            <span>Fort Lv: <b>${p.fort}</b></span>
            <span>Node: <b>${esc(TRADE_NODES[p.trade]?.name || p.trade)}</b></span>
            <span>Income: <b>+${pInc.total.toFixed(1)}g/t</b></span>
            <span>Supply: <b style="color:${supColor}">${(presentMen/1000).toFixed(1)}k/${(supLim/1000).toFixed(1)}k</b></span>
          </div>

          ${p.siege ? `<div style="padding:5px 8px;background:rgba(156,43,36,0.16);border:1px solid #9c2b24;border-radius:4px;font-size:11px;">
            <b>Under Siege</b> by ${esc(state.kingdoms[p.siege.attacker]?.name || p.siege.attacker)} (${p.siege.progress.toFixed(1)} / ${p.siege.needed} turns)
          </div>` : ''}

          ${isMine ? `
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              ${!p.core[state.playerId] ? `<button class="btn btn-sm btn-gold" id="btn-core" title="${k.claims[p.id] ? 'Claim discount −35% active!' : 'Integrate into core province'}">Core (${coreCost} ADM${k.claims[p.id] ? ' · Claim!' : ''})</button>` : ''}
              ${p.core[state.playerId] && isCtrl && p.rel !== k.rel ? `<button class="btn btn-sm btn-parch" id="btn-convert">Convert (${k.rel}, 45 A)</button>` : ''}
              ${p.core[state.playerId] && !p.isCapital && isCtrl ? `<button class="btn btn-sm btn-parch" id="btn-movecap">Move Capital (100 A)</button>` : ''}
              ${p.unrest > 0 ? `<button class="btn btn-sm btn-wax" id="btn-suppress">Suppress (30 MIL)</button>` : ''}
            </div>
          ` : `
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              <button class="btn btn-sm btn-parch" id="btn-open-diplo">Diplomacy</button>
              ${!k.claims[p.id] && !p.core[state.playerId] && p.owner !== 'rebels' ? `<button class="btn btn-sm btn-parch" id="btn-claim" title="${Math.round(claimStats.undetectedChance * 100)}% undetected chance">Claim (${claimStats.cost} D · ${Math.round(claimStats.undetectedChance * 100)}%)</button>` : (k.claims[p.id] ? `<span class="tag tag-gold">Claimed (-35% Core)</span>` : '')}
              ${p.siege && p.siege.attacker === state.playerId && siegeSpyNet >= 30 ? `<button class="btn btn-sm btn-jade" id="btn-sabotage">Sabotage Fort (25 D)</button>` : ''}
              ${war ? `<button class="btn btn-sm btn-gold" id="btn-open-peace">Peace Treaty</button>` : `<button class="btn btn-sm btn-wax" id="btn-quick-war">Declare War</button>`}
            </div>
          `}

          ${hereArmies.length > 0 ? `
            <div class="sec-title">Armies Present</div>
            ${hereArmies.map(a => {
              const ak = a.owner === 'rebels' ? { name: 'Rebels', color: '#2b2220' } : state.kingdoms[a.owner];
              const comp = UNIT_ORDER.filter(t => a.units[t] > 0).map(t => `${UNIT_TYPES[t].glyph}${a.units[t]}`).join(' ');
              const isSel = a.id === ui.selectedArmyId;
              const isMineA = a.owner === state.playerId;
              return `<div class="army-box ${isSel ? 'sel' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                  <b>${esc(a.name)}</b>
                  <span><b>${totalSoldiers(a.units)}</b> men · ${a.movesLeft.toFixed(1)}/${a.maxMoves || 3} mv</span>
                </div>
                <div style="color:var(--ink-soft);font-size:10px;margin:2px 0;">${esc(ak?.name || a.owner)} · Gen. ${esc(a.general?.name || 'None')} (${a.general?.command || 0}/${a.general?.tactics || 0}${a.general?.wins ? ` · ${a.general.wins}W` : ''}${a.general?.trait ? `, ${a.general.trait}` : ''}) · Morale ${Math.round(a.morale)}%</div>
                <div style="font-size:10px;margin-bottom:3px;">${comp}</div>
                ${isMineA ? `
                  <div style="display:flex;gap:4px;flex-wrap:wrap;">
                    <button class="btn btn-sm ${isSel ? 'btn-gold' : 'btn-parch'}" data-selarmy="${a.id}">${isSel ? 'Click Adjacent' : 'Select'}</button>
                    <button class="btn btn-sm btn-parch" data-gen="${a.id}">New Gen (40M)</button>
                    <button class="btn btn-sm btn-parch" data-split="${a.id}">Split ½</button>
                    <button class="btn btn-sm btn-parch" data-rename="${a.id}">Rename</button>
                    ${p.siege && p.siege.attacker === state.playerId ? `<button class="btn btn-sm btn-wax" data-assault="${a.id}">Storm Fort</button><button class="btn btn-sm btn-parch" data-detach="${a.id}">Detach Siege</button>` : ''}
                  </div>
                  <div class="stance-row">
                    ${[['march','March'],['fortify','⛨ Fortify'],['raid','🔥 Raid']].map(([st, lbl]) => `<button class="btn btn-sm ${a.stance === st ? 'btn-gold' : 'btn-parch'}" style="font-size:9.5px;padding:1px 6px;" data-stance="${st}" data-sarmy="${a.id}">${lbl}</button>`).join('')}
                  </div>
                  <div class="disband-strip">
                    ${UNIT_ORDER.filter(t => a.units[t] > 0).map(t => `<button class="disband-chip" data-disband="${t}" data-darmy="${a.id}" title="Disband 1 ${UNIT_TYPES[t].short} regiment (+40% manpower refund)">−1 ${UNIT_TYPES[t].short}</button>`).join('')}
                  </div>
                ` : ''}
              </div>`;
            }).join('')}
            ${myArmiesHere.length >= 2 ? `<button class="btn btn-sm btn-parch" id="btn-merge-armies">Merge Friendly Armies</button>` : ''}
          ` : ''}

          ${isMine && isCtrl ? `
            <div class="sec-title">Buildings</div>
            <div class="bld-list">
              ${Object.values(BUILDINGS).map(bd => {
                const lv = p.buildings[bd.id] || 0;
                const cost = Math.round((bd.baseCost + lv * bd.costStep) * b.buildCostMult * (p.good === 'Timber' ? 0.9 : 1));
                const pips = Array.from({ length: bd.max }, (_, idx) => `<span class="lv-pip ${idx < lv ? 'on' : ''}"></span>`).join('');
                return `<div class="bld-row">
                  <div><div class="bname">${bd.short}<span class="lv-pips">${pips}</span></div><div class="blv">${bd.effect.split(',')[0]}</div></div>
                  <button class="btn btn-sm btn-parch" data-bld="${bd.id}" ${lv >= bd.max ? 'disabled' : ''}>${lv >= bd.max ? 'Max' : `${cost}g`}</button>
                </div>`;
              }).join('')}
            </div>

            <div class="sec-title">Recruit Regiments</div>
            <div class="unit-grid">
              ${UNIT_ORDER.map(ut => {
                const u = UNIT_TYPES[ut];
                const disc = 1 - p.buildings.barracks * 0.12;
                const loc = (ut === 'elephant' && p.good === 'Elephants') ? 0.78 : ((ut === 'lcab' || ut === 'hcab') && p.good === 'Horses' ? 0.85 : 1);
                const cost = Math.max(12, Math.round(u.cost * disc * loc));
                return `<button class="unit-btn" data-rec="${ut}">
                  <span><b>${u.glyph} ${u.short}</b> (${u.size})</span>
                  <span style="font-size:10px;color:var(--ink-soft);">${cost}g · ${u.manpower} mp</span>
                </button>`;
              }).join('')}
            </div>
            <button class="btn btn-sm btn-parch" id="btn-hire-merc" style="width:100%;" title="Instant 1,200 veterans (600 Sword, 300 Arch, 300 Lt Cav) for 0 Manpower!">Hire Free Company (180g · 0 mp)</button>
          ` : ''}
        </div>
      </div>
    `;
  }

  function bindProvinceDrawerEvents(provId) {
    const close = document.getElementById('btn-close-prov');
    if (close) close.onclick = () => { ui.selectedProvId = -1; ui.selectedArmyId = null; renderUI(); };
    hudLayer.querySelectorAll('[data-dev]').forEach(btn => btn.onclick = () => {
      const r = developProvince(state, state.playerId, provId, btn.dataset.dev);
      if (r.ok) sfx.coin(); toast(r.msg); renderUI();
    });
    const core = document.getElementById('btn-core');
    if (core) core.onclick = () => {
      const r = coreProvince(state, state.playerId, provId);
      if (r.ok) { sfx.click(); renderer.addPulse(state.provinces[provId].x, state.provinces[provId].y, '#f0cf7d', 'CORED!'); }
      toast(r.msg); renderUI();
    };
    const conv = document.getElementById('btn-convert');
    if (conv) conv.onclick = () => {
      const r = convertProvinceFaith(state, state.playerId, provId);
      if (r.ok) { sfx.bell(); renderer.addPulse(state.provinces[provId].x, state.provinces[provId].y, '#6be094', 'CONVERTED!'); }
      toast(r.msg); renderUI();
    };
    const mcap = document.getElementById('btn-movecap');
    if (mcap) mcap.onclick = () => {
      const r = moveCapital(state, state.playerId, provId);
      if (r.ok) { sfx.bell(); renderer.addPulse(state.provinces[provId].x, state.provinces[provId].y, '#ffe58f', 'CAPITAL!'); }
      toast(r.msg); renderUI();
    };
    const merc = document.getElementById('btn-hire-merc');
    if (merc) merc.onclick = () => {
      const r = hireMercenaries(state, state.playerId, provId);
      if (r.ok) { sfx.drum(); ui.selectedArmyId = r.army.id; renderer.addPulse(state.provinces[provId].x, state.provinces[provId].y, '#ffbe55', 'FREE CO!'); }
      toast(r.msg); renderUI();
    };
    const sup = document.getElementById('btn-suppress');
    if (sup) sup.onclick = () => {
      const r = suppressUnrest(state, state.playerId, provId);
      if (r.ok) sfx.drum(); toast(r.msg); renderUI();
    };
    hudLayer.querySelectorAll('[data-bld]').forEach(btn => btn.onclick = () => {
      const r = buildStructure(state, state.playerId, provId, btn.dataset.bld);
      if (r.ok) { sfx.coin(); renderer.addPulse(state.provinces[provId].x, state.provinces[provId].y, '#7ae09d', 'BUILT!'); }
      toast(r.msg); renderUI();
    });
    hudLayer.querySelectorAll('[data-rec]').forEach(btn => btn.onclick = () => {
      const r = recruitRegiment(state, state.playerId, provId, btn.dataset.rec, ui.selectedArmyId);
      if (r.ok) { sfx.drum(); ui.selectedArmyId = r.army.id; }
      toast(r.msg); renderUI();
    });
    hudLayer.querySelectorAll('[data-selarmy]').forEach(btn => btn.onclick = () => {
      ui.selectedArmyId = Number(btn.dataset.selarmy); sfx.click(); renderUI();
    });
    hudLayer.querySelectorAll('[data-gen]').forEach(btn => btn.onclick = () => {
      const r = hireGeneral(state, state.playerId, Number(btn.dataset.gen));
      if (r.ok) sfx.horn(); toast(r.msg); renderUI();
    });
    hudLayer.querySelectorAll('[data-assault]').forEach(btn => btn.onclick = () => {
      const r = assaultSiege(state, Number(btn.dataset.assault));
      if (r.ok) sfx.siege(); toast(r.msg); renderUI();
    });
    hudLayer.querySelectorAll('[data-split]').forEach(btn => btn.onclick = () => {
      const r = splitArmyHalf(state, state.playerId, Number(btn.dataset.split));
      if (r.ok) sfx.drum(); toast(r.msg); renderUI();
    });
    hudLayer.querySelectorAll('[data-detach]').forEach(btn => btn.onclick = () => {
      const r = detachSiegeForce(state, state.playerId, Number(btn.dataset.detach));
      if (r.ok) sfx.drum(); toast(r.msg); renderUI();
    });
    hudLayer.querySelectorAll('[data-rename]').forEach(btn => btn.onclick = () => {
      const aid = Number(btn.dataset.rename);
      const a = state.armies.find(x => x.id === aid && x.owner === state.playerId);
      if (!a) return;
      const next = window.prompt('Rename army host:', a.name);
      if (next != null) { const r = renameArmy(state, state.playerId, aid, next); toast(r.msg); renderUI(); }
    });
    hudLayer.querySelectorAll('[data-stance]').forEach(btn => btn.onclick = () => {
      const r = setArmyStance(state, state.playerId, Number(btn.dataset.sarmy), btn.dataset.stance);
      if (r.ok) sfx.click(); toast(r.msg); renderUI();
    });
    hudLayer.querySelectorAll('[data-disband]').forEach(btn => btn.onclick = () => {
      const r = disbandRegiment(state, state.playerId, Number(btn.dataset.darmy), btn.dataset.disband);
      if (r.ok) { sfx.click(); if (r.disbandedArmy) ui.selectedArmyId = null; }
      toast(r.msg); renderUI();
    });
    const merge = document.getElementById('btn-merge-armies');
    if (merge) merge.onclick = () => {
      const r = mergeArmiesAtProvince(state, state.playerId, provId);
      toast(r.msg); renderUI();
    };
    const claim = document.getElementById('btn-claim');
    if (claim) claim.onclick = () => {
      const r = fabricateClaim(state, state.playerId, provId);
      if (r.ok) sfx.spy(); toast(r.msg); renderUI();
    };
    const sab = document.getElementById('btn-sabotage');
    if (sab) sab.onclick = () => {
      const r = sabotageGarrison(state, state.playerId, provId);
      if (r.ok) sfx.spy(); toast(r.msg); renderUI();
    };
    const od = document.getElementById('btn-open-diplo');
    if (od) od.onclick = () => { ui.diploTargetId = state.provinces[provId].owner; ui.modal = 'diplo'; renderModal(); };
    const qw = document.getElementById('btn-quick-war');
    if (qw) qw.onclick = () => {
      const target = state.provinces[provId].owner;
      const r = declareWar(state, state.playerId, target, state.kingdoms[state.playerId].claims[provId] ? 'Claim' : 'Conquest');
      if (r.ok) sfx.horn(); toast(r.msg); renderUI();
    };
    const op = document.getElementById('btn-open-peace');
    if (op) op.onclick = () => {
      ui.peaceTargetId = state.provinces[provId].owner;
      ui.peaceSelectedProvs = new Set(state.provinces.filter(p => p.owner === ui.peaceTargetId && p.controller === state.playerId).map(p => p.id));
      ui.peaceGold = 0; ui.peaceVassal = false;
      ui.modal = 'peace'; renderModal();
    };
  }

  // -------------------------------------------------------------------------
  // MODALS
  // -------------------------------------------------------------------------
  function renderModal() {
    if (battleAnimId) { cancelAnimationFrame(battleAnimId); battleAnimId = null; }
    if (!ui.modal) { modalLayer.innerHTML = ''; return; }
    if (ui.modal === 'court') return renderCourtModal();
    if (ui.modal === 'tech') return renderTechModal();
    if (ui.modal === 'diplo') return renderDiploModal();
    if (ui.modal === 'peace') return renderPeaceModal();
    if (ui.modal === 'ledger') return renderLedgerModal();
    if (ui.modal === 'event') return renderEventModal();
    if (ui.modal === 'save') return renderSaveModal();
    if (ui.modal === 'battle_pre') return renderPreBattleModal();
    if (ui.modal === 'battle_tac') return renderTacticalBattleModal();
    if (ui.modal === 'victory') return renderVictoryModal();
    if (ui.modal === 'search') return renderSearchModal();
    if (ui.modal === 'hotkeys') return renderHotkeysModal();
    if (ui.modal === 'macro') return renderMacroModal();
    if (ui.modal === 'missions') return renderMissionsModal();
  }

  function closeModal() { ui.modal = null; renderUI(); }

  function renderCourtModal() {
    const k = state.kingdoms[state.playerId];
    const govCap = getGoverningCap(k);
    const nodes = computeTradeNodes(state);
    const eco = calcEconomy(state, k.id, nodes);
    const b = getKingdomBonuses(k);
    const stabCost = Math.round((85 + Math.max(0, k.stab) * 35) * b.stabCostMult);

    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box">
      <div class="modal-head"><h2>Royal Court & Treasury — ${esc(k.name)}</h2><button class="drawer-close" id="m-close">×</button></div>
      <div class="modal-body">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div style="background:rgba(255,249,236,0.7);padding:10px;border:1px solid var(--parchment-edge);border-radius:5px;">
            <div class="sec-title">Treasury Breakdown / Turn</div>
            <div style="display:flex;flex-direction:column;gap:3px;font-size:12px;margin-top:6px;">
              <div style="display:flex;justify-content:space-between;"><span>Tax Revenue</span><b>+${eco.tax.toFixed(1)}g</b></div>
              <div style="display:flex;justify-content:space-between;"><span>Trade Nodes</span><b>+${eco.trade.toFixed(1)}g</b></div>
              <div style="display:flex;justify-content:space-between;"><span>Gold Mines</span><b>+${eco.goldMine.toFixed(1)}g</b></div>
              <div style="display:flex;justify-content:space-between;"><span>Vassal Tribute</span><b>+${eco.tribute.toFixed(1)}g</b></div>
              <div style="display:flex;justify-content:space-between;color:#8c2822;"><span>Army (${eco.totalRegiments}/${eco.forceLimit} cap)</span><b>−${eco.armyMaint.toFixed(1)}g</b></div>
              <div style="display:flex;justify-content:space-between;color:#8c2822;"><span>Fort Maintenance</span><b>−${eco.fortMaint.toFixed(1)}g</b></div>
              <div style="display:flex;justify-content:space-between;color:#8c2822;"><span>Loan Interest (${k.loans})</span><b>−${eco.loanInt.toFixed(1)}g</b></div>
              <div style="border-top:1px solid #b59a6e;padding-top:4px;display:flex;justify-content:space-between;font-weight:700;"><span>Net Balance</span><span>${fmtGold(eco.net)}g</span></div>
            </div>
          </div>
          <div style="background:rgba(255,249,236,0.7);padding:10px;border:1px solid var(--parchment-edge);border-radius:5px;display:flex;flex-direction:column;gap:8px;">
            <div class="sec-title">Crown Governance</div>
            <div style="font-size:12px;"><b>${esc(k.title)} ${esc(k.ruler)}</b> · Age ${k.rulerAge || 32} (Reign ${k.reignYears || 1}y) · Stats: ${k.admRuler}/${k.dipRuler}/${k.milRuler}</div>
            ${(() => { const rt = RULER_TRAITS.find(t => t.id === k.rulerTrait); return rt ? `<div class="tag tag-gold" style="align-self:flex-start;">${rt.icon} ${esc(rt.name)}: ${esc(rt.desc)}</div>` : ''; })()}
            <div style="font-size:11px;color:var(--ink-soft);">${esc(k.govLabel)} · Faith: ${k.rel} · Culture: ${k.cul}</div>
            <div style="display:flex;gap:5px;align-items:center;font-size:11px;">
              <span>Tax Policy:</span>
              ${['low','normal','high'].map(tr => `<button class="btn btn-sm ${k.taxRate===tr?'btn-gold':'btn-parch'}" data-tax="${tr}">${tr.toUpperCase()}</button>`).join('')}
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn btn-sm btn-gold" id="btn-stab" ${k.stab >= 3 ? 'disabled' : ''}>Boost Stability (${stabCost} ADM)</button>
              <button class="btn btn-sm btn-parch" id="btn-loan">Take Loan (+140g)</button>
              <button class="btn btn-sm btn-parch" id="btn-repay" ${k.loans <= 0 ? 'disabled' : ''}>Repay Loan (140g)</button>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;gap:8px;">
              <span>War Exhaustion: <b style="color:${(k.warExhaustion||0)>=8?'#9c2b24':((k.warExhaustion||0)>=3?'#9c6b17':'#2b6e4e')}">${(k.warExhaustion||0).toFixed(1)} / 20</b></span>
              <button class="btn btn-sm btn-parch" id="btn-we" ${(k.warExhaustion||0)<=0.1?'disabled':''}>Ease Exhaustion (35 DIP)</button>
            </div>
            <div style="border-top:1px solid rgba(110,82,46,0.2);padding-top:6px;display:flex;flex-direction:column;gap:5px;">
              <div style="font-size:11px;display:flex;justify-content:space-between;">
                <span><b>Satrap / Governor Loyalty</b> (${eco.provCount}/${govCap.toLocaleString()} cap)</span>
                <b style="color:${(k.govDisloyalty||0)>=60?'#9c2b24':((k.govDisloyalty||0)>=35?'#9c6b17':'#2b6e4e')}">${Math.round(100 - (k.govDisloyalty||0))}% Loyal</b>
              </div>
              ${(eco.provCount > govCap || (k.govDisloyalty || 0) > 0) ? `
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                  <button class="btn btn-sm btn-parch" id="btn-pac-gold">Imperial Stipends (${90 + Math.round(getEmpireOverextension(eco.provCount, k) * 0.6)}g)</button>
                  <button class="btn btn-sm btn-parch" id="btn-pac-adm">Rotate Governors (65 ADM)</button>
                </div>
              ` : `<div style="font-size:10px;color:var(--ink-soft);">Regional governors remain obedient while realm stays at or below ${govCap.toLocaleString()} provinces (raise cap via ADM tech).</div>`}
            </div>
          </div>
        </div>
        <div class="sec-title">Royal Decrees (शिलालेख)${k.decree && state.turn < (k.decreeUntil || 0) ? ` · Locked until T${k.decreeUntil}` : ''}</div>
        <div class="decree-grid">
          ${ROYAL_DECREES.map(d => {
            const active = k.decree === d.id;
            const locked = k.decree && !active && state.turn < (k.decreeUntil || 0);
            return `<div class="decree-card ${active ? 'active' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <b>${d.icon} ${esc(d.name)}</b>
                <span class="decree-sk">${d.sanskrit}</span>
              </div>
              <div style="color:var(--ink-soft);font-size:10.5px;line-height:1.35;">${esc(d.desc)}</div>
              ${active ? `<span style="color:#2b6e4e;font-weight:700;font-size:10.5px;">✓ Active Decree</span>` : `<button class="btn btn-sm btn-parch" data-decree="${d.id}" ${locked ? 'disabled' : ''}>Proclaim (${d.goldCost}g · ${d.mpCost} ${d.mpKey.toUpperCase()})</button>`}
            </div>`;
          }).join('')}
        </div>
        ${(k.heldSeats || []).length ? `<div class="sec-title">Sacred Seat Blessings (${k.heldSeats.length}/7)</div>
          <div class="tag-row">${k.heldSeats.map(sn => `<span class="tag tag-gold">✦ ${esc(sn)}: ${esc(SACRED_SEAT_BONUSES[sn]?.label || '')}</span>`).join('')}</div>` : ''}
        <div class="sec-title">Mandala Trade Nodes</div>
        <table class="ledger">
          <thead><tr><th>Node</th><th>Node Value</th><th>Your Power Share</th><th>Est. Income</th></tr></thead>
          <tbody>
            ${Object.values(nodes)
              .sort((a, b) => ((b.shares[k.id] || 0) / Math.max(1, b.totalPower)) - ((a.shares[k.id] || 0) / Math.max(1, a.totalPower)) || (b.totalValue - a.totalValue))
              .slice(0, 18)
              .map(n => {
                const myS = n.shares[k.id] || 0;
                const pct = n.totalPower > 0 ? (myS / n.totalPower) : 0;
                return `<tr class="${pct > 0.005 ? 'me' : ''}"><td><b>${n.name}</b></td><td>${n.totalValue.toFixed(1)}</td><td>${(pct * 100).toFixed(1)}%</td><td>${(pct * n.totalValue * 0.34 * b.tradeMult).toFixed(1)}g</td></tr>`;
              }).join('')}
          </tbody>
        </table>
      </div>
      <div class="modal-foot"><button class="btn btn-parch" id="m-ok">Close</button></div>
    </div></div>`;
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('m-ok').onclick = closeModal;
    modalLayer.querySelectorAll('[data-tax]').forEach(btn => btn.onclick = () => {
      k.taxRate = btn.dataset.tax; sfx.click(); renderCourtModal(); renderUI();
    });
    document.getElementById('btn-stab').onclick = () => { const r = boostStability(state, k.id); toast(r.msg); renderUI(); };
    document.getElementById('btn-loan').onclick = () => { const r = takeLoan(state, k.id); if (r.ok) sfx.coin(); toast(r.msg); renderUI(); };
    document.getElementById('btn-repay').onclick = () => { const r = repayLoan(state, k.id); if (r.ok) sfx.coin(); toast(r.msg); renderUI(); };
    document.getElementById('btn-we').onclick = () => { const r = reduceWarExhaustion(state, k.id); if (r.ok) sfx.peace(); toast(r.msg); renderUI(); };
    const pg = document.getElementById('btn-pac-gold');
    if (pg) pg.onclick = () => { const r = pacifyGovernors(state, k.id, 'gold'); if (r.ok) sfx.coin(); toast(r.msg); renderUI(); };
    const pa = document.getElementById('btn-pac-adm');
    if (pa) pa.onclick = () => { const r = pacifyGovernors(state, k.id, 'adm'); if (r.ok) sfx.click(); toast(r.msg); renderUI(); };
    modalLayer.querySelectorAll('[data-decree]').forEach(btn => btn.onclick = () => {
      const r = enactDecree(state, k.id, btn.dataset.decree);
      if (r.ok) sfx.bell(); toast(r.msg); renderUI();
    });
  }

  function renderTechModal() {
    const k = state.kingdoms[state.playerId];
    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box">
      <div class="modal-head"><h2>Royal Technologies & Traditions (1100–1200 CE)</h2><button class="drawer-close" id="m-close">×</button></div>
      <div class="modal-body">
        <div class="tech-cols">
          ${[['adm','Administration (ADM)'],['dip','Diplomacy & Trade (DIP)'],['mil','Warfare (MIL)']].map(([br, title]) => `
            <div class="tech-col">
              <h3>${title} — ${Math.floor(k[br])}</h3>
              ${TECHS[br].map(t => {
                const done = k.tech[br] >= t.tier;
                const isNext = k.tech[br] + 1 === t.tier;
                const cost = Math.round(t.cost + Math.max(0, t.year - state.year) * 3.5);
                return `<div class="tech-card ${done ? 'done' : (isNext ? 'next' : '')}">
                  <div style="font-weight:700;">Lv.${t.tier}: ${t.name}</div>
                  <div style="color:var(--ink-soft);margin:2px 0;">${t.effect} · Era ${t.year}</div>
                  ${done ? '<span style="color:#2b6e4e;font-weight:700;">✓ Unlocked</span>' : (isNext ? `<button class="btn btn-sm btn-gold" data-tech="${br}" style="margin-top:4px;width:100%;">Unlock (${cost} ${br.toUpperCase()})</button>` : `<span style="color:var(--ink-soft);">Requires Lv.${t.tier - 1}</span>`)}
                </div>`;
              }).join('')}
            </div>
          `).join('')}
        </div>
      </div>
      <div class="modal-foot"><button class="btn btn-parch" id="m-ok">Close</button></div>
    </div></div>`;
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('m-ok').onclick = closeModal;
    modalLayer.querySelectorAll('[data-tech]').forEach(btn => btn.onclick = () => {
      const r = researchTech(state, k.id, btn.dataset.tech);
      if (r.ok) sfx.victory(); toast(r.msg); renderUI();
    });
  }

  function renderDiploModal() {
    const me = state.kingdoms[state.playerId];
    const dq = (ui.diploSearch || '').trim().toLowerCase();
    const df = ui.diploFilter || 'all';
    const neighborSet = new Set();
    for (const p of state.provinces) {
      if (p.owner !== me.id) continue;
      for (const aid of p.adj) {
        const o = state.provinces[aid].owner;
        if (o && o !== me.id && state.kingdoms[o]?.alive) neighborSet.add(o);
      }
    }
    const provCountByOwner = new Map();
    for (let i = 0; i < state.provinces.length; i++) {
      const o = state.provinces[i].owner;
      provCountByOwner.set(o, (provCountByOwner.get(o) || 0) + 1);
    }
    const allOthers = Object.values(state.kingdoms).filter(x => x.alive && x.id !== me.id)
      .sort((a, b) => (provCountByOwner.get(b.id) || 0) - (provCountByOwner.get(a.id) || 0));
    const others = allOthers.filter(o => {
      if (dq && !o.name.toLowerCase().includes(dq) && !o.ruler.toLowerCase().includes(dq)) return false;
      if (df === 'neighbors') return neighborSet.has(o.id);
      if (df === 'war') return !!getActiveWarBetween(state, me.id, o.id);
      if (df === 'allies') return !!me.allies?.[o.id];
      if (df === 'vassals') return o.vassalOf === me.id;
      return true;
    });
    const tk = state.kingdoms[ui.diploTargetId] || others[0] || allOthers[0];
    if (!tk) return closeModal();
    const tProvsList = getKingdomProvinces(state, tk.id);
    const tProvs = tProvsList.length;
    const tDev = tProvsList.reduce((s, p) => s + p.tax + p.prod + p.man, 0);
    const tSoldiers = state.armies.filter(a => a.owner === tk.id).reduce((s, a) => s + totalSoldiers(a.units), 0);
    const op = Math.round(me.relations[tk.id] || 0);
    const war = getActiveWarBetween(state, me.id, tk.id);
    const myActiveWars = state.wars.filter(w => w.attackers.includes(me.id) || w.defenders.includes(me.id));
    const callableWar = myActiveWars.find(w => !w.attackers.includes(tk.id) && !w.defenders.includes(tk.id));
    const allied = !!me.allies[tk.id];
    const married = !!me.marriages?.[tk.id];
    const truceLeft = Math.max(0, (me.truces[tk.id] || 0) - state.turn);
    const tAllies = Object.keys(tk.allies || {}).filter(id => state.kingdoms[id]?.alive).map(id => state.kingdoms[id].name);
    const tVassals = Object.values(state.kingdoms).filter(x => x.alive && x.vassalOf === tk.id).map(x => x.name);
    const myClaims = tProvsList.filter(p => me.claims[p.id]).map(p => p.name);
    const tCap = state.provinces[tk.capital];
    const tEco = calcEconomy(state, tk.id);
    const spyNet = (me.spyNetworks?.[tk.id]) || 0;
    const cStats = getClaimStats(state, me.id, tk.id);
    if (war) recomputeWarScore(state, war);
    const warIsAtk = war ? war.attackers.includes(me.id) : true;
    const myWarScore = war ? (warIsAtk ? war.score : -war.score) : 0;
    const myOccScore = war ? (warIsAtk ? (war.occScore || 0) : -(war.occScore || 0)) : 0;
    const myBatScore = war ? (warIsAtk ? (war.battleScore || 0) : -(war.battleScore || 0)) : 0;
    const tTrait = RULER_TRAITS.find(t => t.id === tk.rulerTrait);
    const allyAcc = (!allied && !war && tk.vassalOf !== me.id) ? getDiploAcceptance(state, 'alliance', me.id, tk.id) : null;
    const vasAcc = (!war && !tk.vassalOf) ? getDiploAcceptance(state, 'vassal', me.id, tk.id) : null;
    const heldVassalTurns = tk.vassalOf === me.id ? state.turn - (tk.vassalSince || 0) : 0;
    const annexCost = Math.max(40, Math.round(tDev * 3.5));

    const buildListHtml = () => others.map(o => {
      const w = getActiveWarBetween(state, me.id, o.id);
      return `<div style="padding:6px 8px;border-radius:4px;cursor:pointer;background:${o.id===tk.id?'rgba(196,155,74,0.3)':'rgba(255,249,236,0.55)'};border:1px solid var(--parchment-edge);display:flex;justify-content:space-between;align-items:center;font-size:11px;" data-dt="${o.id}">
        <span><span style="color:${o.color}">■</span> <b>${esc(o.name)}</b></span>
        <span>${w ? '⚔' : (o.vassalOf === me.id ? '♛' : (me.allies[o.id] ? '🤝' : (me.marriages?.[o.id] ? '💍' : Math.round(me.relations[o.id] || 0))))}</span>
      </div>`;
    }).join('') || '<div style="font-size:11px;color:var(--ink-soft);padding:8px;">No matching realms.</div>';

    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box" style="max-width:820px;">
      <div class="modal-head"><h2>Diplomacy &amp; Foreign Chancellery</h2><button class="drawer-close" id="m-close">×</button></div>
      <div class="modal-body" style="display:grid;grid-template-columns:232px 1fr;gap:12px;">
        <div style="display:flex;flex-direction:column;gap:5px;">
          <input id="d-search" placeholder="Filter realms..." value="${esc(ui.diploSearch)}" style="padding:5px 7px;border-radius:4px;border:1px solid var(--parchment-edge);background:#fffaf0;color:var(--ink);font-size:11px;"/>
          <div style="display:flex;gap:3px;flex-wrap:wrap;">
            ${[['all','All'],['neighbors','Border'],['war','War'],['allies','Allies'],['vassals','Vassals']].map(([id, lbl]) => `<button class="tab-btn ${df===id?'active':''}" style="padding:2px 6px;font-size:10px;" data-df="${id}">${lbl}</button>`).join('')}
          </div>
          <div id="d-list" style="max-height:50vh;overflow-y:auto;display:flex;flex-direction:column;gap:4px;">${buildListHtml()}</div>
        </div>
        <div style="background:rgba(255,249,236,0.75);border:1px solid var(--parchment-edge);border-radius:6px;padding:12px;display:flex;flex-direction:column;gap:9px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="shield-badge" style="background:${tk.color}">${emblemSvg(tk.emblem)}</div>
            <div>
              <h3 style="font-family:var(--font-display);font-size:19px;">${esc(tk.name)}</h3>
              <div style="font-size:11px;color:var(--ink-soft);">${esc(tk.title)} ${esc(tk.ruler)} (${tk.admRuler}/${tk.dipRuler}/${tk.milRuler})${tTrait ? ` · ${tTrait.icon} ${esc(tTrait.name)}` : ''} · ${tk.rel} · ${tk.cul}</div>
            </div>
          </div>
          ${tk.desc ? `<p style="font-size:11.5px;line-height:1.4;color:var(--ink-soft);font-style:italic;border-left:2px solid #b58d46;padding-left:8px;">${esc(tk.desc)}</p>` : ''}
          <div class="stat-grid">
            <span>Provinces: <b>${tProvs}</b> (${tDev} dev)</span>
            <span>Standing Army: <b>${tSoldiers}</b></span>
            <span>Capital: <b>${esc(tCap?.name || '—')}</b></span>
            <span>Est. Income: <b>+${tEco.income.toFixed(0)}g/t</b></span>
            <span>Spy Network: <b>${spyNet}%</b>${spyNet >= 30 ? ' (Intel)' : ''}</span>
            ${spyNet >= 30 ? `<span>Treasury / MP: <b>${Math.round(tk.gold)}g / ${Math.round(tk.manpower)}</b></span>` : `<span>Claim Stealth: <b>${Math.round(cStats.undetectedChance * 100)}%</b> (${cStats.cost} D)</span>`}
            <span>Tech (A/D/M): <b>${tk.tech.adm}/${tk.tech.dip}/${tk.tech.mil}</b></span>
            <span>Opinion: <b style="color:${op >= 25 ? '#2b6e4e' : (op < -20 ? '#9c2b24' : 'inherit')}">${op >= 0 ? '+' : ''}${op}</b></span>
            <span>Status: <b>${war ? 'AT WAR' : (tk.vassalOf === me.id ? `Your Vassal (${heldVassalTurns}t)` : (allied ? 'Allied' : (truceLeft ? `Truce (${truceLeft}t)` : 'Peace')))}</b></span>
            <span>Gov Bonus: <b>${esc(tk.bonusLabel || tk.govLabel)}</b></span>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;font-size:11px;padding:7px 9px;background:rgba(66,46,26,0.06);border-radius:4px;border:1px solid rgba(110,82,46,0.16);">
            <div><b>Allies:</b> ${tAllies.length ? esc(tAllies.join(', ')) : 'None'} · <b>Vassals:</b> ${tVassals.length ? esc(tVassals.join(', ')) : 'None'}</div>
            <div><b>Spy Perks:</b> <span style="color:${spyNet>=30?'#2b6e4e':'inherit'}">30% Intel</span> · <span style="color:${spyNet>=40?'#2b6e4e':'inherit'}">40% +15% Siege</span> · <span style="color:${spyNet>=75?'#2b6e4e':'inherit'}">75% +30% Siege</span> · <span style="color:${spyNet>=30?'#2b6e4e':'inherit'}">Sabotage Fort</span></div>
            <div><b>Your Claims:</b> ${myClaims.length ? esc(myClaims.join(', ')) : 'None — click a border province to fabricate a Claim.'}</div>
            ${allyAcc ? `<div class="factor-row"><b>Alliance (${allyAcc.score >= 0 ? '+' : ''}${allyAcc.score}):</b> ${allyAcc.factors.map(f => `<span class="f-chip ${f.val >= 0 ? 'pos' : 'neg'}">${esc(f.label)} ${f.val >= 0 ? '+' : ''}${f.val}</span>`).join('')}</div>` : ''}
            ${vasAcc && !allyAcc ? `<div class="factor-row"><b>Vassal (${vasAcc.score >= 0 ? '+' : ''}${vasAcc.score}):</b> ${vasAcc.factors.map(f => `<span class="f-chip ${f.val >= 0 ? 'pos' : 'neg'}">${esc(f.label)} ${f.val >= 0 ? '+' : ''}${f.val}</span>`).join('')}</div>` : ''}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;">
            <button class="btn btn-sm btn-parch" id="d-env">Envoys (20 D)</button>
            <button class="btn btn-sm btn-parch" id="d-gift">Gift (60g)</button>
            <button class="btn btn-sm btn-parch" id="d-spy" ${spyNet >= 100 ? 'disabled' : ''}>Spy Net (20 D)</button>
            ${!married && !war ? `<button class="btn btn-sm btn-parch" id="d-marry">💍 Marriage (15 D)</button>` : ''}
            <button class="btn btn-sm btn-parch" id="d-insult">Insult (+6 Prs)</button>
            ${!allied && !war && tk.vassalOf !== me.id ? `<button class="btn btn-sm btn-jade" id="d-ally">Alliance</button>` : ''}
            ${allied && callableWar ? `<button class="btn btn-sm btn-gold" id="d-call">Call to War</button>` : ''}
            ${allied && tk.vassalOf !== me.id ? `<button class="btn btn-sm btn-parch" id="d-unally">Break Ally</button>` : ''}
            ${tk.vassalOf === me.id ? `<button class="btn btn-sm btn-gold" id="d-annex" title="Requires 12t vassal & +110 opinion">Integrate (${annexCost} D)</button>` : (!war && !tk.vassalOf ? `<button class="btn btn-sm btn-parch" id="d-vassal">Vassalize</button>` : '')}
            ${war ? `<button class="btn btn-sm btn-gold" id="d-peace">Peace Treaty</button>` : `<button class="btn btn-sm btn-wax" id="d-war" ${truceLeft > 0 ? 'disabled' : ''}>Declare War</button>`}
          </div>
          ${war ? `<div style="padding:8px;background:rgba(156,43,36,0.12);border:1px solid #9c2b24;border-radius:4px;font-size:12px;">
            <b>Active ${war.cb} War</b> · War Score: <b>${myWarScore}%</b> <span style="font-size:11px;color:var(--ink-soft);">(Occ. ${myOccScore >= 0 ? '+' : ''}${myOccScore} · Battles ${myBatScore >= 0 ? '+' : ''}${myBatScore})</span> · Battles: ${war.battles}
          </div>` : ''}
        </div>
      </div>
      <div class="modal-foot"><button class="btn btn-parch" id="m-ok">Close</button></div>
    </div></div>`;
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('m-ok').onclick = closeModal;
    const ds = document.getElementById('d-search');
    if (ds) ds.oninput = (e) => { ui.diploSearch = e.target.value; const pos = e.target.selectionStart; renderDiploModal(); const nds = document.getElementById('d-search'); if (nds) { nds.focus(); nds.setSelectionRange(pos, pos); } };
    modalLayer.querySelectorAll('[data-df]').forEach(b => b.onclick = () => { ui.diploFilter = b.dataset.df; sfx.click(); renderDiploModal(); });
    modalLayer.querySelectorAll('[data-dt]').forEach(el => el.onclick = () => { ui.diploTargetId = el.dataset.dt; sfx.click(); renderDiploModal(); });
    document.getElementById('d-env').onclick = () => { const r = improveRelations(state, me.id, tk.id); if (r.ok) sfx.seal(); toast(r.msg); renderUI(); };
    document.getElementById('d-gift').onclick = () => { const r = sendGift(state, me.id, tk.id); if (r.ok) sfx.coin(); toast(r.msg); renderUI(); };
    const sp = document.getElementById('d-spy');
    if (sp) sp.onclick = () => { const r = buildSpyNetwork(state, me.id, tk.id); if (r.ok) sfx.spy(); toast(r.msg); renderUI(); };
    const mr = document.getElementById('d-marry');
    if (mr) mr.onclick = () => { const r = royalMarriage(state, me.id, tk.id); if (r.ok) sfx.marriage(); toast(r.msg); renderUI(); };
    const ins = document.getElementById('d-insult');
    if (ins) ins.onclick = () => { const r = insultRival(state, me.id, tk.id); if (r.ok) sfx.seal(); toast(r.msg); renderUI(); };
    const al = document.getElementById('d-ally');
    if (al) al.onclick = () => { const r = forgeAlliance(state, me.id, tk.id); if (r.ok) sfx.victory(); toast(r.msg); renderUI(); };
    const cw = document.getElementById('d-call');
    if (cw && callableWar) cw.onclick = () => { const r = callAllyToWar(state, me.id, tk.id, callableWar.id); if (r.ok) sfx.conch(); toast(r.msg); renderUI(); };
    const ual = document.getElementById('d-unally');
    if (ual) ual.onclick = () => { const r = breakAlliance(state, me.id, tk.id); toast(r.msg); renderUI(); };
    const anx = document.getElementById('d-annex');
    if (anx) anx.onclick = () => { const r = annexVassal(state, me.id, tk.id); if (r.ok) sfx.bell(); toast(r.msg); renderUI(); };
    const vs = document.getElementById('d-vassal');
    if (vs) vs.onclick = () => { const r = demandVassalage(state, me.id, tk.id); if (r.ok) sfx.bell(); toast(r.msg); renderUI(); };
    const dw = document.getElementById('d-war');
    if (dw) dw.onclick = () => { const r = declareWar(state, me.id, tk.id, 'Conquest'); if (r.ok) sfx.conch(); toast(r.msg); closeModal(); };
    const pc = document.getElementById('d-peace');
    if (pc) pc.onclick = () => {
      ui.peaceTargetId = tk.id;
      ui.peaceSelectedProvs = new Set(state.provinces.filter(p => p.owner === tk.id && p.controller === me.id).map(p => p.id));
      ui.peaceGold = 0; ui.peaceVassal = false;
      ui.modal = 'peace'; renderModal();
    };
  }

  function renderPeaceModal() {
    const me = state.kingdoms[state.playerId];
    const tk = state.kingdoms[ui.peaceTargetId];
    const war = tk ? getActiveWarBetween(state, me.id, tk.id) : null;
    if (!tk || !war) return closeModal();
    recomputeWarScore(state, war);
    const isAtk = war.attackers.includes(me.id);
    const myWS = isAtk ? war.score : -war.score;
    const occWS = isAtk ? (war.occScore || 0) : -(war.occScore || 0);
    const batWS = isAtk ? (war.battleScore || 0) : -(war.battleScore || 0);
    const leniency = getWarLeniency(state, war);
    const foeProvs = getKingdomProvinces(state, tk.id);
    let cost = 0;
    for (const pid of ui.peaceSelectedProvs) {
      const p = state.provinces[pid];
      if (p) cost += getProvincePeaceCost(state, me.id, p, war);
    }
    cost += Math.round(ui.peaceGold / 18) + (ui.peaceVassal ? 55 : 0);
    const willAccept = cost <= myWS + leniency || (cost === 0 && myWS >= -18);

    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box">
      <div class="modal-head"><h2>Peace Treaty with ${esc(tk.name)}</h2><button class="drawer-close" id="m-close">×</button></div>
      <div class="modal-body">
        <div style="padding:8px 12px;background:rgba(255,249,236,0.75);border:1px solid var(--parchment-edge);border-radius:5px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
            <span>War Score: <b style="font-size:15px;">${myWS}%</b> <span style="font-size:11px;color:var(--ink-soft);">(Occ. ${occWS >= 0 ? '+' : ''}${occWS} · Bat. ${batWS >= 0 ? '+' : ''}${batWS} · Exh. +${leniency})</span></span>
            <span>Treaty Demand Cost: <b style="font-size:15px;color:${willAccept ? '#2b6e4e' : '#9c2b24'}">${cost}% ${willAccept ? '✓' : '✗'}</b></span>
          </div>
          <div class="ws-gauge" title="Marker shows demand cost vs available War Score + Exhaustion">
            <div class="ws-gauge-fill" style="left:${myWS >= 0 ? 50 : Math.max(0, 50 + myWS * 0.5)}%;width:${Math.min(50, Math.abs(myWS) * 0.5)}%;background:${myWS >= 0 ? '#2b6e4e' : '#9c2b24'};"></div>
            <div class="ws-gauge-fill" style="left:${Math.max(0, Math.min(100, 50 + myWS * 0.5))}%;width:${Math.max(0, Math.min(100, leniency * 0.5))}%;background:rgba(232,190,90,0.65);"></div>
            <div class="ws-gauge-center"></div>
            <div class="ws-gauge-mark" style="left:${Math.max(1, Math.min(99, 50 + cost * 0.5))}%;"></div>
          </div>
          <div style="font-size:9.5px;color:var(--ink-soft);margin-top:3px;display:flex;justify-content:space-between;">
            <span>Red: Enemy Advantage · Green: Yours</span>
            <span>Gold: Exhaustion · Tick: Demand (${cost}%)</span>
          </div>
        </div>
        <div class="sec-title">Demand Cession of Provinces</div>
        <div style="max-height:220px;overflow-y:auto;display:grid;grid-template-columns:1fr 1fr;gap:4px;">
          ${foeProvs.map(p => {
            const pc = getProvincePeaceCost(state, me.id, p, war);
            const checked = ui.peaceSelectedProvs.has(p.id);
            const claimed = !!me.claims[p.id];
            return `<label style="display:flex;justify-content:space-between;align-items:center;padding:4px 7px;background:${checked?'rgba(196,155,74,0.28)':'rgba(255,249,236,0.55)'};border:1px solid var(--parchment-edge);border-radius:3px;font-size:11px;cursor:pointer;">
              <span><input type="checkbox" data-pp="${p.id}" ${checked?'checked':''}/> <b>${esc(p.name)}</b> ${p.controller===me.id?'(Occ.)':''} ${claimed?'(Claim)':''} ${p.isCapital?'★':''}</span>
              <span>${pc}%</span>
            </label>`;
          }).join('')}
        </div>
        <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-size:12px;">
          <label>War Reparations Gold: <input type="number" id="p-gold" min="0" max="500" step="20" value="${ui.peaceGold}" style="width:76px;padding:3px 6px;"/></label>
          <label><input type="checkbox" id="p-vas" ${ui.peaceVassal?'checked':''}/> Force Vassalage (55%)</label>
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn btn-parch" id="p-white">White Peace (0%)</button>
        <button class="btn btn-gold" id="p-send">Send Treaty Demand</button>
      </div>
    </div></div>`;
    document.getElementById('m-close').onclick = closeModal;
    modalLayer.querySelectorAll('[data-pp]').forEach(cb => cb.onchange = () => {
      const id = Number(cb.dataset.pp);
      if (cb.checked) ui.peaceSelectedProvs.add(id); else ui.peaceSelectedProvs.delete(id);
      renderPeaceModal();
    });
    document.getElementById('p-gold').onchange = (e) => { ui.peaceGold = Math.max(0, Number(e.target.value || 0)); renderPeaceModal(); };
    document.getElementById('p-vas').onchange = (e) => { ui.peaceVassal = e.target.checked; renderPeaceModal(); };
    document.getElementById('p-white').onclick = () => {
      const r = negotiatePeace(state, me.id, tk.id, { provinces: [], gold: 0, vassalize: false });
      toast(r.msg); if (r.ok) { sfx.peace(); closeModal(); }
    };
    document.getElementById('p-send').onclick = () => {
      const r = negotiatePeace(state, me.id, tk.id, {
        provinces: Array.from(ui.peaceSelectedProvs),
        gold: ui.peaceGold,
        vassalize: ui.peaceVassal,
      });
      toast(r.msg);
      if (r.ok) { sfx.peace(); ui.peaceSelectedProvs.clear(); closeModal(); }
    };
  }

  function renderLedgerModal() {
    const tab = ui.ledgerTab || 'ranks';
    const cf = ui.chronFilter || 'all';
    const heldSeats = SACRED_SEATS.filter(n => state.provinces.some(p => p.name === n && p.owner === state.playerId));
    let bodyHtml = '';
    if (tab === 'ranks') {
      const nodes = computeTradeNodes(state);
      const ranks = Object.values(state.kingdoms).filter(k => k.alive).map(k => ({
        k,
        provs: getKingdomProvinces(state, k.id).length,
        army: state.armies.filter(a => a.owner === k.id).reduce((s, a) => s + totalSoldiers(a.units), 0),
        eco: calcEconomy(state, k.id, nodes),
        score: calcKingdomScore(state, k.id),
      })).sort((a, b) => b.score - a.score);
      bodyHtml = `<div style="max-height:360px;overflow-y:auto;">
        <table class="ledger">
          <thead><tr><th>#</th><th>Kingdom</th><th>Provs</th><th>Army</th><th>Income</th><th>Score</th></tr></thead>
          <tbody>
            ${ranks.map((r, i) => `<tr class="${r.k.id===state.playerId?'me':''}">
              <td>${i + 1}</td>
              <td><span style="color:${r.k.color}">■</span> ${esc(r.k.name)}</td>
              <td>${r.provs}</td><td>${(r.army/1000).toFixed(1)}k</td><td>+${r.eco.income.toFixed(0)}g</td><td>${r.score}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
    } else if (tab === 'seats') {
      bodyHtml = `<table class="ledger">
        <thead><tr><th>Sacred Seat</th><th>Holder</th><th>Blessing Bonus</th></tr></thead>
        <tbody>
          ${SACRED_SEATS.map(name => {
            const sp = state.provinces.find(p => p.name === name);
            const hk = sp ? state.kingdoms[sp.owner] : null;
            return `<tr class="${sp?.owner===state.playerId?'me':''}" style="cursor:pointer;" data-lseat="${sp?.id ?? -1}">
              <td><b>✦ ${esc(name)}</b></td>
              <td>${hk ? `<span style="color:${hk.color}">■</span> ${esc(hk.name)}` : '—'}</td>
              <td>${esc(SACRED_SEAT_BONUSES[name]?.label || '')}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>`;
    } else if (tab === 'wars') {
      bodyHtml = state.wars.length ? `<table class="ledger">
        <thead><tr><th>Attackers</th><th>Defenders</th><th>CB</th><th>WS (Occ/Bat)</th><th>Battles</th></tr></thead>
        <tbody>
          ${state.wars.map(w => {
            recomputeWarScore(state, w);
            return `<tr>
              <td>${esc(w.attackers.map(id => state.kingdoms[id]?.name || id).join(', '))}</td>
              <td>${esc(w.defenders.map(id => state.kingdoms[id]?.name || id).join(', '))}</td>
              <td>${esc(w.cb)}</td>
              <td><b>${w.score >= 0 ? '+' : ''}${w.score}%</b> (${w.occScore || 0}/${w.battleScore || 0})</td>
              <td>${w.battles}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>` : `<div style="padding:18px;text-align:center;color:var(--ink-soft);">The Mandala stands at peace. No active wars.</div>`;
    } else {
      const entries = state.chronicle.filter(c => cf === 'all' || c.type === cf);
      bodyHtml = `<div style="display:flex;gap:4px;margin-bottom:4px;">
        ${[['all','All'],['war','War'],['royal','Royal'],['diplomacy','Diplomacy'],['warn','Alerts']].map(([id, lbl]) => `<button class="tab-btn ${cf===id?'active':''}" data-cf="${id}">${lbl}</button>`).join('')}
      </div>
      <div style="max-height:330px;overflow-y:auto;font-size:11.5px;line-height:1.5;">
        ${entries.map(c => `<div style="border-bottom:1px solid rgba(110,82,46,0.15);padding:4px 0;"><b>[${esc(c.date)}]</b> ${esc(c.text)}</div>`).join('')}
      </div>`;
    }

    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box" style="max-width:780px;">
      <div class="modal-head"><h2>Imperial Ledger &amp; Chronicle</h2><button class="drawer-close" id="m-close">×</button></div>
      <div class="modal-body">
        <div style="font-size:11px;padding:6px 10px;background:rgba(196,155,74,0.18);border:1px solid #9e752c;border-radius:4px;">
          <b>Victory Paths:</b> <b>${Math.round(state.provinces.length * 0.3)} provs</b> (${getKingdomProvinces(state, state.playerId).length}/${Math.round(state.provinces.length * 0.3)}) ·
          <b>7 Sacred Seats</b> (${heldSeats.length}/7) · <b>Rank #1 at 1200 CE</b>
        </div>
        <div class="tab-bar">
          ${[['ranks','Rankings'],['seats','Sacred Seats (7)'],['wars',`Active Wars (${state.wars.length})`],['chron','Chronicle']].map(([id, lbl]) => `<button class="tab-btn ${tab===id?'active':''}" data-lt="${id}">${lbl}</button>`).join('')}
        </div>
        ${bodyHtml}
      </div>
      <div class="modal-foot"><button class="btn btn-parch" id="m-ok">Close</button></div>
    </div></div>`;
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('m-ok').onclick = closeModal;
    modalLayer.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => { ui.ledgerTab = b.dataset.lt; sfx.click(); renderLedgerModal(); });
    modalLayer.querySelectorAll('[data-cf]').forEach(b => b.onclick = () => { ui.chronFilter = b.dataset.cf; sfx.click(); renderLedgerModal(); });
    modalLayer.querySelectorAll('[data-lseat]').forEach(el => el.onclick = () => {
      const pid = Number(el.dataset.lseat);
      if (pid >= 0 && state.provinces[pid]) { ui.selectedProvId = pid; renderer.focusPoint(state.provinces[pid].x, state.provinces[pid].y, 1.9); closeModal(); }
    });
  }

  function renderMacroModal() {
    const k = state.kingdoms[state.playerId];
    const tab = ui.macroTab || 'market';
    const cands = getMacroCandidates(state, k.id, tab);
    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box" style="max-width:740px;">
      <div class="modal-head"><h2>Royal Macro Builder (G)</h2><button class="drawer-close" id="m-close">×</button></div>
      <div class="modal-body">
        <div class="tab-bar">
          ${[['market','Bazaar'],['stepwell','Stepwell'],['temple','Temple'],['fort','Citadel'],['barracks','Barracks'],['core','Core Land'],['dev','Develop']].map(([id, lbl]) => `<button class="tab-btn ${tab===id?'active':''}" data-mt="${id}">${lbl}</button>`).join('')}
          ${tab === 'core' ? `<button class="btn btn-sm btn-gold" id="btn-core-all" style="margin-left:auto;">Core All Affordable</button>` : ''}
        </div>
        <div style="font-size:11px;color:var(--ink-soft);">Treasury: <b>${Math.floor(k.gold)}g</b> · ADM: <b>${Math.floor(k.adm)}</b> · Sorted by highest ROI across your empire.</div>
        <div style="max-height:360px;overflow-y:auto;">
          ${cands.length ? `<table class="ledger">
            <thead><tr><th>Province</th><th>Terrain</th><th>Benefit / ROI</th><th>Action</th></tr></thead>
            <tbody>
              ${cands.map(c => `<tr>
                <td><b style="cursor:pointer;text-decoration:underline;" data-mgoto="${c.p.id}">${esc(c.p.name)}</b></td>
                <td>${c.p.terrain}</td>
                <td>${esc(c.value)}</td>
                <td><button class="btn btn-sm btn-parch" data-mact="${c.p.id}">${tab === 'core' ? `Core (${c.cost} A)` : (tab === 'dev' ? `Tax+ (${c.cost} A)` : `Build (${c.cost}g)`)}</button></td>
              </tr>`).join('')}
            </tbody>
          </table>` : `<div style="padding:18px;text-align:center;color:var(--ink-soft);">All eligible provinces are already upgraded!</div>`}
        </div>
      </div>
      <div class="modal-foot"><button class="btn btn-parch" id="m-ok">Close</button></div>
    </div></div>`;
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('m-ok').onclick = closeModal;
    modalLayer.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => { ui.macroTab = b.dataset.mt; sfx.click(); renderMacroModal(); });
    modalLayer.querySelectorAll('[data-mgoto]').forEach(el => el.onclick = () => {
      const pid = Number(el.dataset.mgoto);
      if (state.provinces[pid]) { ui.selectedProvId = pid; renderer.focusPoint(state.provinces[pid].x, state.provinces[pid].y, 1.9); closeModal(); }
    });
    const ca = document.getElementById('btn-core-all');
    if (ca) ca.onclick = () => { const r = coreAllAffordable(state, k.id); if (r.ok) sfx.bell(); toast(r.msg); renderUI(); };
    modalLayer.querySelectorAll('[data-mact]').forEach(b => b.onclick = () => {
      const pid = Number(b.dataset.mact);
      let r;
      if (tab === 'core') r = coreProvince(state, k.id, pid);
      else if (tab === 'dev') r = developProvince(state, k.id, pid, 'tax');
      else r = buildStructure(state, k.id, pid, tab);
      if (r.ok) sfx.coin();
      toast(r.msg);
      renderMacroModal();
      renderCampaignHUD();
    });
  }

  function renderMissionsModal() {
    const k = state.kingdoms[state.playerId];
    const missions = getMissionStatus(state, k.id);
    const doneCnt = missions.filter(m => m.claimed).length;
    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box" style="max-width:780px;">
      <div class="modal-head"><h2>Imperial Missions (दिग्विजय संकल्प) — ${doneCnt}/${missions.length}</h2><button class="drawer-close" id="m-close">×</button></div>
      <div class="modal-body">
        <div class="mission-grid">
          ${missions.map(m => {
            const rParts = Object.entries(m.reward).map(([rk, rv]) => `+${rv} ${rk === 'gold' ? 'g' : (rk === 'manpower' ? 'mp' : rk.toUpperCase())}`).join(' · ');
            return `<div class="mission-card ${m.claimed ? 'claimed' : (m.done ? 'ready' : '')}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <b>${esc(m.name)}</b>
                <span class="decree-sk">${m.sanskrit}</span>
              </div>
              <div style="color:var(--ink-soft);font-size:10.5px;">${esc(m.desc)}</div>
              <div class="prog-track"><div class="prog-fill" style="width:${m.pct}%"></div></div>
              <div style="display:flex;flex-direction:column;gap:2px;font-size:10px;color:var(--ink-soft);">
                <span>Progress: <b>${m.cur.toLocaleString()} / ${m.goal.toLocaleString()}</b> (${m.pct}%)</span>
                <span style="color:#5c4020;"><b>Reward:</b> ${rParts}</span>
              </div>
              ${m.claimed ? `<span style="color:#2b6e4e;font-weight:700;">✓ Claimed</span>` : (m.done ? `<button class="btn btn-sm btn-gold" data-mclaim="${m.id}">Claim Reward!</button>` : '')}
            </div>`;
          }).join('')}
        </div>
      </div>
      <div class="modal-foot"><button class="btn btn-parch" id="m-ok">Close</button></div>
    </div></div>`;
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('m-ok').onclick = closeModal;
    modalLayer.querySelectorAll('[data-mclaim]').forEach(b => b.onclick = () => {
      const r = claimMissionReward(state, k.id, b.dataset.mclaim);
      if (r.ok) sfx.mission();
      toast(r.msg);
      renderUI();
    });
  }

  function renderEventModal() {
    const ev = state.pendingEvent;
    if (!ev) return closeModal();
    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box" style="max-width:520px;">
      <div class="modal-head"><h2>${ev.isHistorical ? 'Royal Chronicle' : 'Dispatch'} — ${getDateLabel(state)}</h2></div>
      <div class="modal-body">
        <h3 style="font-family:var(--font-display);font-size:21px;color:#5e2219;">${esc(ev.title)}</h3>
        <p style="font-size:13px;line-height:1.55;">${esc(ev.text)}</p>
        <div style="display:flex;flex-direction:column;gap:7px;margin-top:6px;">
          ${ev.options.map((o, idx) => `<button class="btn btn-parch" data-ev="${idx}" style="justify-content:flex-start;padding:9px 12px;">${esc(o.label)}</button>`).join('')}
        </div>
      </div>
    </div></div>`;
    modalLayer.querySelectorAll('[data-ev]').forEach(btn => btn.onclick = () => {
      sfx.click();
      resolveEventChoice(state, Number(btn.dataset.ev));
      closeModal();
    });
  }

  function renderSaveModal() {
    const autoMeta = getSaveSummary(AUTOSAVE_KEY);
    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box dark" style="max-width:480px;">
      <div class="modal-head"><h2>Royal Save Archive &amp; Settings</h2><button class="drawer-close" id="m-close">×</button></div>
      <div class="modal-body">
        ${SAVE_SLOTS.map(sl => {
          const meta = getSaveSummary(sl.key);
          return `<div class="save-slot">
            <div><b style="color:var(--brass-hi);">${sl.label}</b><div style="font-size:10.5px;color:var(--cream-dim);">${meta ? esc(meta) : 'Empty Slot'}</div></div>
            <div style="display:flex;gap:5px;">
              <button class="btn btn-sm btn-gold" data-svslot="${sl.key}">Save</button>
              <button class="btn btn-sm btn-parch" data-ldslot="${sl.key}" ${meta ? '' : 'disabled'}>Load</button>
            </div>
          </div>`;
        }).join('')}
        <button class="btn" id="sv-load-auto" ${autoMeta ? '' : 'disabled'}>${autoMeta ? `Load Autosave: ${esc(autoMeta)}` : 'No Autosave Yet'}</button>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button class="btn" id="sv-exp">Export JSON</button>
          <label class="btn" style="cursor:pointer;">Import JSON<input type="file" id="sv-imp" accept=".json" style="display:none;"/></label>
        </div>
        <div style="border-top:1px solid var(--brass-dim);padding-top:9px;display:flex;flex-direction:column;gap:7px;font-size:12px;">
          <label style="display:flex;justify-content:space-between;align-items:center;">
            <span>Master Audio Volume (${Math.round(ui.volume * 100)}%)</span>
            <input type="range" id="sv-vol" min="0" max="1" step="0.05" value="${ui.volume}" style="width:140px;"/>
          </label>
          <label style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;">
            <span>Indian Raga Ambience (Tanpura + Yaman/Bhairav)</span>
            <input type="checkbox" id="sv-music" ${ui.musicOn ? 'checked' : ''}/>
          </label>
          <label style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;">
            <span>Auto-Save Every 5 Turns</span>
            <input type="checkbox" id="sv-auto" ${ui.autoSave ? 'checked' : ''}/>
          </label>
          <label style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;">
            <span>Static Water / Low Power Mode</span>
            <input type="checkbox" id="sv-lowpower" ${ui.lowPower ? 'checked' : ''}/>
          </label>
        </div>
        <button class="btn btn-wax" id="sv-menu">Return to Title Menu</button>
      </div>
    </div></div>`;
    document.getElementById('m-close').onclick = closeModal;
    modalLayer.querySelectorAll('[data-svslot]').forEach(btn => btn.onclick = () => {
      try {
        localStorage.setItem(btn.dataset.svslot, JSON.stringify({ ...state, provinces: state.provinces.map(({ poly, ...rest }) => rest) }));
        sfx.coin(); toast('Campaign saved to archive!'); renderSaveModal();
      } catch (err) { toast('Save failed: ' + err.message); }
    });
    modalLayer.querySelectorAll('[data-ldslot]').forEach(btn => btn.onclick = () => loadFromStorage(btn.dataset.ldslot));
    document.getElementById('sv-load-auto').onclick = () => loadFromStorage(AUTOSAVE_KEY);
    document.getElementById('sv-vol').oninput = (e) => { ui.volume = Number(e.target.value); sfx.setVolume(ui.volume); };
    document.getElementById('sv-music').onchange = (e) => { if (e.target.checked !== ui.musicOn) ui.musicOn = sfx.toggleMusic(); };
    document.getElementById('sv-auto').onchange = (e) => { ui.autoSave = e.target.checked; };
    document.getElementById('sv-lowpower').onchange = (e) => { ui.lowPower = e.target.checked; requestRender(false); };
    document.getElementById('sv-imp').onchange = (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const fr = new FileReader();
      fr.onload = () => {
        try {
          const saved = JSON.parse(String(fr.result));
          hydrateLoadedState(saved);
        } catch (err) { toast('Invalid save file: ' + err.message); }
      };
      fr.readAsText(f);
    };
    document.getElementById('sv-exp').onclick = () => {
      const exportState = { ...state, provinces: state.provinces.map(({ poly, ...rest }) => rest) };
      const blob = new Blob([JSON.stringify(exportState)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `mandala_1100_${state.year}.json`;
      a.click();
      toast('Exported JSON save.');
    };
    document.getElementById('sv-menu').onclick = () => {
      ui.modal = null; ui.mode = 'title'; ui.mapmode = 'political'; ui.highlightRealm = false;
      state = createBaseCampaign(mapData, { playerKingdomId: 'chola' });
      renderer.resetCaches();
      renderer.fitToMap(titleOffset()); renderUI();
    };
  }

  function hydrateLoadedState(saved) {
    // Reattach static Voronoi polygons from mapData & normalize backward-compatible fields
    saved.provinces = saved.provinces.map((p, i) => ({ ...p, poly: mapData.provinces[i].p }));
    for (const k of Object.values(saved.kingdoms || {})) {
      k.spyNetworks ||= {};
      k.heldSeats ||= [];
      k.claimedMissions ||= {};
      k.marriages ||= {};
      if (!k.rulerTrait) k.rulerTrait = RULER_TRAITS[0].id;
    }
    for (const a of (saved.armies || [])) a.peakUnits ||= { ...a.units };
    for (const w of (saved.wars || [])) recomputeWarScore(saved, w);
    saved.pendingBattles ||= [];
    refreshSacredBonuses(saved);
    state = saved;
    renderer.resetCaches();
    ui.mode = 'play'; ui.modal = null;
    const cap = state.provinces[state.kingdoms[state.playerId].capital];
    if (cap) renderer.focusPoint(cap.x, cap.y, 1.5);
    sfx.bell(); renderUI();
    toast(`Loaded ${state.kingdoms[state.playerId].name} (${getDateLabel(state)}).`);
  }

  function loadFromStorage(key = SAVE_KEY) {
    const raw = localStorage.getItem(key);
    if (!raw) { toast('No saved campaign found.'); return; }
    try {
      hydrateLoadedState(JSON.parse(raw));
    } catch (e) { toast('Failed to load save: ' + e.message); }
  }

  function renderPreBattleModal() {
    const pb = state.pendingBattle;
    if (!pb) return closeModal();
    const atk = state.armies.find(a => a.id === pb.atkArmyId);
    const def = state.armies.find(a => a.id === pb.defArmyId);
    const p = state.provinces[pb.provId];
    if (!atk || !def || !p) {
      state.pendingBattle = null;
      if (Array.isArray(state.pendingBattles) && state.pendingBattles.length > 0) {
        state.pendingBattle = state.pendingBattles.shift();
        return renderPreBattleModal();
      }
      return closeModal();
    }
    const ak = atk.owner === 'rebels' ? { name: 'Rebels', color: '#2b2220' } : state.kingdoms[atk.owner];
    const dk = def.owner === 'rebels' ? { name: 'Rebels', color: '#2b2220' } : state.kingdoms[def.owner];
    const listU = (u) => UNIT_ORDER.filter(id => u[id] > 0).map(id => `${UNIT_TYPES[id].glyph} ${UNIT_TYPES[id].short}: ${u[id]}`).join('<br/>');
    const odds = estimateBattleOdds(state, atk, def, p);

    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box dark" style="max-width:620px;">
      <div class="modal-head"><h2>⚔ Battle Joined at ${esc(p.name)}</h2></div>
      <div class="modal-body">
        <div style="text-align:center;font-size:12px;color:var(--cream-dim);">
          Terrain: <b style="color:var(--brass-hi)">${p.terrain}</b> ${p.river ? '· River Ford Crossing' : ''} ${p.fort > 0 ? `· Fort Lv.${p.fort} Defense` : ''}
        </div>
        <div>
          <div style="font-size:10.5px;text-align:center;color:var(--brass-hi);margin-bottom:3px;">Forecast: <b>${odds.label}</b></div>
          <div class="odds-bar"><div class="odds-atk" style="width:${odds.atkPct}%">${odds.atkPct}%</div><div class="odds-def" style="width:${odds.defPct}%">${odds.defPct}%</div></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center;">
          <div style="padding:10px;border-radius:6px;border:1.5px solid ${ak?.color||'#888'};background:rgba(255,255,255,0.05);">
            <div style="font-family:var(--font-display);font-size:16px;color:var(--brass-hi);">${esc(ak?.name || atk.owner)}</div>
            <div style="font-size:11px;color:var(--cream-dim);">Gen. ${esc(atk.general?.name)} · ${totalSoldiers(atk.units)} men</div>
            <div style="font-size:11px;margin-top:6px;line-height:1.45;">${listU(atk.units)}</div>
          </div>
          <div style="font-family:var(--font-display);font-size:20px;color:var(--brass-hi);">VS</div>
          <div style="padding:10px;border-radius:6px;border:1.5px solid ${dk?.color||'#888'};background:rgba(255,255,255,0.05);">
            <div style="font-family:var(--font-display);font-size:16px;color:var(--brass-hi);">${esc(dk?.name || def.owner)}</div>
            <div style="font-size:11px;color:var(--cream-dim);">Gen. ${esc(def.general?.name)} · ${totalSoldiers(def.units)} men</div>
            <div style="font-size:11px;margin-top:6px;line-height:1.45;">${listU(def.units)}</div>
          </div>
        </div>
      </div>
      <div class="modal-foot" style="justify-content:center;">
        <button class="btn btn-parch" id="bt-auto">Auto-Resolve</button>
        <button class="btn btn-gold" id="bt-tac">Command Tactical Battle →</button>
      </div>
    </div></div>`;
    document.getElementById('bt-auto').onclick = () => {
      const res = resolvePendingAuto(state);
      sfx.clash();
      if (res) toast(`${res.result.winner === 'atk' ? res.atkName : res.defName} won at ${res.provName}! (${res.result.atkLoss} vs ${res.result.defLoss} slain)`, 4000);
      if (state.pendingBattle) { ui.modal = 'battle_pre'; renderUI(); }
      else closeModal();
    };
    document.getElementById('bt-tac').onclick = () => {
      ui.activeBattle = openTacticalFromPending(state);
      ui.modal = 'battle_tac';
      sfx.horn();
      renderModal();
    };
  }

  function buildUnitInspInner(bt) {
    const insp = bt.regs.find(r => r.id === (bt.hoverId ?? bt.selectedId) && !r.dead);
    if (!insp) return { empty: true, html: 'Hover or select any regiment to inspect combat stats &amp; counters.' };
    const ut = UNIT_TYPES[insp.type];
    const vsTxt = Object.entries(ut.vs || {}).map(([k, v]) => `+${Math.round((v - 1) * 100)}% vs ${UNIT_TYPES[k]?.short || k}`).join(', ') || 'Balanced';
    return {
      empty: false,
      html: `<b style="color:var(--brass-hi);">${esc(insp.name)}</b>
        <span>${insp.soldiers} men</span>
        <span>ATK <b>${insp.atk}</b></span><span>DEF <b>${insp.def}</b></span><span>CHG <b>${insp.charge}</b></span>
        <span>HP <b>${insp.hp}/${insp.maxHp}</b></span><span>MOR <b>${insp.morale}</b></span>
        ${insp.type === 'archer' ? `<span>Ammo <b>${insp.ammo}</b></span>` : ''}
        <span style="color:#6be094;">${esc(vsTxt)}</span>`,
    };
  }

  function renderTacticalBattleModal() {
    const bt = ui.activeBattle;
    if (!bt) return closeModal();

    const sel = bt.regs.find(r => r.id === bt.selectedId && !r.dead);
    const atkLive = bt.regs.filter(r => r.side === 'atk' && !r.dead && !r.routing).reduce((s, r) => s + r.soldiers, 0);
    const defLive = bt.regs.filter(r => r.side === 'def' && !r.dead && !r.routing).reduce((s, r) => s + r.soldiers, 0);
    const liveAtkPct = Math.round((atkLive / Math.max(1, atkLive + defLive)) * 100);
    const inspData = buildUnitInspInner(bt);
    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box dark" style="max-width:740px;">
      <div class="modal-head">
        <h2>⚔ ${esc(bt.provName)} — Turn ${bt.turn} (${bt.field.terrain}${bt.field.hasRiver ? ', River' : ''})</h2>
        <span style="font-size:11px;color:var(--brass-hi);">${bt.phase === 'done' ? 'BATTLE OVER' : (bt.phase === 'player' ? 'YOUR COMMAND' : 'ENEMY TURN')}</span>
      </div>
      <div class="modal-body">
        <div class="battle-wrap">
          <div class="battle-hud">
            <span><b style="color:${bt.atkColor}">■</b> ${esc(bt.atkName)} (${atkLive})</span>
            <span style="font-size:11px;color:var(--cream-dim);">Click → Gold move · Red strike · Hover for forecast!</span>
            <span><b style="color:${bt.defColor}">■</b> ${esc(bt.defName)} (${defLive})</span>
          </div>
          <div class="odds-bar" style="width:100%;height:10px;"><div class="odds-atk" style="width:${liveAtkPct}%;padding:0;"></div><div class="odds-def" style="width:${100 - liveAtkPct}%;padding:0;"></div></div>
          <div class="battle-canvas-box"><canvas id="battle-canvas"></canvas></div>
          <div class="unit-insp" style="${inspData.empty ? 'color:var(--cream-dim);' : ''}">${inspData.html}</div>
          <div style="display:flex;gap:8px;width:100%;justify-content:space-between;align-items:center;flex-wrap:wrap;">
            ${bt.turn === 1 && bt.phase === 'player' && !bt.regs.some(r => r.side === bt.playerSide && (r.moved || r.acted)) ? `
              <div style="display:flex;gap:4px;align-items:center;font-size:10.5px;color:var(--cream-dim);">
                <span>Form:</span>
                <button class="btn btn-sm btn-parch" data-form="balanced">Balanced</button>
                <button class="btn btn-sm btn-parch" data-form="flanks">Flanks</button>
                <button class="btn btn-sm btn-parch" data-form="shield">Shield Line</button>
              </div>
            ` : `<div style="font-size:11px;color:var(--cream-dim);">${sel ? `Selected: <b style="color:var(--brass-hi)">${sel.name}</b>` : 'Select one of your regiments'}</div>`}
            ${bt.phase !== 'done' ? `
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn btn-sm btn-parch" id="tb-undo" ${!bt.lastMove ? 'disabled' : ''} title="Undo last move before attacking (U)">Undo Move</button>
                <button class="btn btn-sm btn-parch" id="tb-brace" ${!sel || sel.acted ? 'disabled' : ''} title="Brace Shield Wall (B)">Shield Wall</button>
                <button class="btn btn-sm btn-parch" id="tb-auto">Auto-Resolve Rest</button>
                <button class="btn btn-sm btn-gold" id="tb-end" title="End Battle Turn (Space)">End Turn ▸</button>
              </div>
            ` : `
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                <b style="color:${bt.result.winner === bt.playerSide ? '#6be094' : '#f07667'};font-size:13px;">${bt.result.winner === bt.playerSide ? 'VICTORY!' : 'DEFEAT!'} (${bt.result.atkLoss} vs ${bt.result.defLoss} casualties)</b>
                ${bt.result.mvp ? `<span class="mvp-pill">★ MVP: ${esc(bt.result.mvp.name)} (${bt.result.mvp.dmgDealt} dmg)</span>` : ''}
                <button class="btn btn-gold" id="tb-finish">Return to Campaign Map</button>
              </div>
            `}
          </div>
          <div class="battle-log">${bt.log.map(l => `<div>• ${esc(l)}</div>`).join('')}</div>
        </div>
      </div>
    </div></div>`;

    const bc = document.getElementById('battle-canvas');
    const tick = () => {
      if (ui.modal !== 'battle_tac' || !document.getElementById('battle-canvas')) return;
      const keep = drawBattleCanvas(bc, bt);
      if (keep) battleAnimId = requestAnimationFrame(tick);
      else battleAnimId = null;
    };
    tick();

    bc.onclick = (e) => handleBattleClick(bt, bc, e.clientX, e.clientY, () => renderTacticalBattleModal());
    bc.onmousemove = (e) => handleBattleHover(bt, bc, e.clientX, e.clientY, () => {
      const inspEl = modalLayer.querySelector('.unit-insp');
      if (inspEl) {
        const nextInsp = buildUnitInspInner(bt);
        inspEl.style.color = nextInsp.empty ? 'var(--cream-dim)' : '';
        inspEl.innerHTML = nextInsp.html;
      }
      if (!battleAnimId) tick();
    });
    const undo = document.getElementById('tb-undo');
    if (undo) undo.onclick = () => undoLastBattleMove(bt, () => renderTacticalBattleModal());
    modalLayer.querySelectorAll('[data-form]').forEach(btn => btn.onclick = () => {
      if (applyFormation(bt, btn.dataset.form)) { sfx.march(); renderTacticalBattleModal(); }
    });
    const brace = document.getElementById('tb-brace');
    if (brace) brace.onclick = () => braceSelectedUnit(bt, () => renderTacticalBattleModal());
    const endB = document.getElementById('tb-end');
    if (endB) endB.onclick = () => endPlayerBattleTurn(bt, () => renderTacticalBattleModal());
    const autoB = document.getElementById('tb-auto');
    if (autoB) autoB.onclick = () => { quickResolveRemaining(bt); sfx.clash(); renderTacticalBattleModal(); };
    const fin = document.getElementById('tb-finish');
    if (fin) fin.onclick = () => {
      const won = bt.result.winner === bt.playerSide;
      const res = finishPendingTactical(state, bt);
      ui.activeBattle = null;
      if (won) sfx.victory(); else sfx.defeat();
      if (res && res.genPromoted) toast(`★ ${res.genPromoted}`, 4200);
      else if (res && res.wsSwing) toast(`Battle settled! War Score shifted ${res.wsSwing > 0 ? '+' : ''}${res.wsSwing}%.`, 3400);
      if (state.pendingBattle) { ui.modal = 'battle_pre'; renderUI(); }
      else closeModal();
    };
  }

  function renderSearchModal() {
    const buildResults = () => {
      const q = (ui.searchQuery || '').trim().toLowerCase();
      const kHits = Object.values(state.kingdoms).filter(k => k.alive && (!q || k.name.toLowerCase().includes(q) || k.ruler.toLowerCase().includes(q))).slice(0, 8);
      const pHits = q ? state.provinces.filter(p => p.name.toLowerCase().includes(q)).slice(0, 14) : [];
      return `${kHits.length ? `<div class="sec-title">Realms</div>` + kHits.map(k => `<div class="search-res" data-sk="${k.id}"><span><span style="color:${k.color}">■</span> <b>${esc(k.name)}</b> · ${esc(k.ruler)}</span><span style="font-size:10px;color:var(--ink-soft);">Capital</span></div>`).join('') : ''}
        ${pHits.length ? `<div class="sec-title">Provinces</div>` + pHits.map(p => `<div class="search-res" data-sp="${p.id}"><span><span style="color:${state.kingdoms[p.owner]?.color || '#777'}">■</span> <b>${esc(p.name)}</b> · ${p.terrain}</span><span style="font-size:10px;color:var(--ink-soft);">${esc(state.kingdoms[p.owner]?.name || p.owner)}</span></div>`).join('') : (q && !kHits.length ? `<div style="font-size:12px;color:var(--ink-soft);padding:10px;">No matches for "${esc(ui.searchQuery)}".</div>` : '')}`;
    };
    const bindResultClicks = (box) => {
      box.querySelectorAll('[data-sk]').forEach(el => el.onclick = () => {
        const k = state.kingdoms[el.dataset.sk];
        const cap = k ? state.provinces[k.capital] : null;
        if (cap) { ui.selectedProvId = cap.id; renderer.focusPoint(cap.x, cap.y, 1.65); }
        sfx.click(); closeModal();
      });
      box.querySelectorAll('[data-sp]').forEach(el => el.onclick = () => {
        const p = state.provinces[Number(el.dataset.sp)];
        if (p) { ui.selectedProvId = p.id; renderer.focusPoint(p.x, p.y, 2.0); }
        sfx.click(); closeModal();
      });
    };
    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box" style="max-width:520px;">
      <div class="modal-head"><h2>Find Province or Realm</h2><button class="drawer-close" id="m-close">×</button></div>
      <div class="modal-body">
        <input id="srch-inp" placeholder="Search 6,213 provinces or 203 realms..." value="${esc(ui.searchQuery)}" style="padding:8px 10px;border-radius:4px;border:1.5px solid #8a6b35;font-size:13px;background:#fffaf0;color:var(--ink);"/>
        <div id="srch-results" style="max-height:320px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;">${buildResults()}</div>
      </div>
    </div></div>`;
    document.getElementById('m-close').onclick = closeModal;
    const inp = document.getElementById('srch-inp');
    const resBox = document.getElementById('srch-results');
    bindResultClicks(resBox);
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
    inp.oninput = (e) => {
      ui.searchQuery = e.target.value;
      resBox.innerHTML = buildResults();
      bindResultClicks(resBox);
    };
  }

  function renderHotkeysModal() {
    const keys = [
      ['WASD / Arrows', 'Pan the world map'],
      ['Scroll / Pinch', 'Zoom smoothly in or out'],
      ['Space', 'End campaign turn (or battle turn)'],
      ['Tab', 'Cycle to next idle army with moves'],
      ['C', 'Glide camera to your capital'],
      ['F', 'Search 6,213 provinces & 203 realms'],
      ['G', 'Open Royal Macro Builder (ROI)'],
      ['M', 'Toggle world minimap'],
      ['1 – 7', 'Switch mapmodes (Political → Diplo)'],
      ['B / U (Battle)', 'Shield Wall brace / Undo last move'],
      ['Esc', 'Close modal or deselect army'],
    ];
    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box" style="max-width:460px;">
      <div class="modal-head"><h2>Royal Command Shortcuts</h2><button class="drawer-close" id="m-close">×</button></div>
      <div class="modal-body">
        <div class="hk-grid">${keys.map(([k, d]) => `<span class="hk-key">${k}</span><span>${d}</span>`).join('')}</div>
      </div>
      <div class="modal-foot"><button class="btn btn-parch" id="m-ok">Got It</button></div>
    </div></div>`;
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('m-ok').onclick = closeModal;
  }

  function renderVictoryModal() {
    const v = state.victory;
    if (!v) return closeModal();
    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box" style="max-width:480px;text-align:center;">
      <div class="modal-head" style="justify-content:center;"><h2>${esc(v.title)}</h2></div>
      <div class="modal-body">
        <p style="font-size:14px;line-height:1.5;">${esc(v.reason)}</p>
        <div class="stat-grid" style="text-align:left;">
          <span>Battles Won: <b>${state.stats.battlesWon}</b></span>
          <span>Battles Lost: <b>${state.stats.battlesLost}</b></span>
          <span>Provinces Conquered: <b>${state.stats.provsConquered}</b></span>
          <span>Wars Won: <b>${state.stats.warsWon}</b></span>
        </div>
      </div>
      <div class="modal-foot" style="justify-content:center;">
        ${v.type !== 'defeat' ? `<button class="btn btn-gold" id="v-endless">Continue Endless Mode</button>` : ''}
        <button class="btn btn-parch" id="v-new">New Campaign</button>
      </div>
    </div></div>`;
    const end = document.getElementById('v-endless');
    if (end) end.onclick = () => { state.endless = true; state.victory = null; closeModal(); };
    document.getElementById('v-new').onclick = () => {
      ui.modal = null; ui.mode = 'title'; ui.highlightRealm = false;
      state = createBaseCampaign(mapData, { playerKingdomId: 'chola' });
      renderer.resetCaches();
      renderer.fitToMap(); renderUI();
    };
  }

  // Initial draw
  renderUI();
}
