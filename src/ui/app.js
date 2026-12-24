// ---------------------------------------------------------------------------
// MANDALA 1100 — Main Game Controller & UI Views
// ---------------------------------------------------------------------------
import {
  BUILDINGS, CUSTOM_SWATCHES, EMBLEMS, EMPIRE_OVEREXT_THRESHOLD, GOVERNMENTS, SACRED_SEATS,
  SEASONS, TECHS, TERRAIN_INFO, TRADE_GOODS, TRADE_NODES, UNIT_ORDER, UNIT_TYPES,
} from '../engine/constants.js';
import {
  calcEconomy, calcKingdomScore, computeTradeNodes, createBaseCampaign,
  getActiveWarBetween, getDateLabel, getEmpireOverextension, getKingdomBonuses,
  getKingdomProvinces, totalSoldiers,
} from '../engine/state.js';
import {
  assaultSiege, boostStability, breakAlliance, buildStructure, coreProvince,
  demandVassalage, declareWar, developProvince, endTurn, fabricateClaim,
  finishPendingTactical, forgeAlliance, hireGeneral, improveRelations,
  mergeArmiesAtProvince, moveArmy, negotiatePeace, openTacticalFromPending,
  pacifyGovernors, recruitRegiment, repayLoan, researchTech, resolveEventChoice,
  resolvePendingAuto, sendGift, suppressUnrest, takeLoan,
} from '../engine/simulation.js';
import { quickResolveRemaining } from '../engine/battle.js';
import { AtlasRenderer } from './renderer.js';
import {
  braceSelectedUnit, drawBattleCanvas, endPlayerBattleTurn, handleBattleClick,
} from './battle_view.js';
import { sfx } from './audio.js';

const SAVE_KEY = 'mandala_1100_save_v1_7';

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
    // Modals
    modal: null, // null | 'court' | 'tech' | 'diplo' | 'ledger' | 'peace' | 'save' | 'battle_pre' | 'battle_tac'
    diploTargetId: null,
    peaceTargetId: null,
    peaceSelectedProvs: new Set(),
    peaceGold: 0,
    peaceVassal: false,
    activeBattle: null,
    muted: false,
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
  }

  function toast(msg, ms = 2600) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    toastBar.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 220); }, ms);
  }

  // Dirty render loop (60fps when animating tactical battles or dragging)
  let needsRender = true;
  let battleAnimId = null;
  function requestRender() { needsRender = true; }
  function renderLoop() {
    if (needsRender) {
      needsRender = false;
      renderer.render(state, ui);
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
  let isDown = false, dragging = false, movedDist = 0;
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

    // Hover tooltip
    if (sx >= 0 && sy >= 0 && sx <= rect.width && sy <= rect.height && !ui.modal) {
      const hit = renderer.hitTest(sx, sy, state.provinces);
      if (hit !== ui.hoverProvId) {
        ui.hoverProvId = hit;
        requestRender();
      }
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
        hoverTip.style.left = Math.min(window.innerWidth - 230, e.clientX + 14) + 'px';
        hoverTip.style.top = Math.min(window.innerHeight - 95, e.clientY + 14) + 'px';
      } else {
        hoverTip.style.display = 'none';
      }
    } else {
      hoverTip.style.display = 'none';
    }
  });

  window.addEventListener('pointerup', (e) => {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) lastPinchDist = 0;
    if (!isDown) return;
    isDown = false;
    const wasPaint = paintingCustom;
    paintingCustom = false;
    if (dragging || wasPaint) { dragging = false; return; }
    if (ui.modal) return;

    const rect = canvas.getBoundingClientRect();
    const hit = renderer.hitTest(e.clientX - rect.left, e.clientY - rect.top, state.provinces);
    if (hit < 0) return;

    onMapProvinceClick(hit);
  });

  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const factor = e.deltaY < 0 ? 1.16 : 0.86;
    renderer.zoomAt(e.clientX - rect.left, e.clientY - rect.top, factor);
    requestRender();
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (ui.mode === 'play' && !ui.modal) {
      if (e.code === 'Space') { e.preventDefault(); onEndTurn(); }
      if (e.code === 'Escape') { ui.selectedProvId = -1; ui.selectedArmyId = null; renderUI(); requestRender(); }
      const pan = 45;
      if (e.key === 'w' || e.key === 'ArrowUp') { renderer.panByScreen(0, pan); requestRender(); }
      if (e.key === 's' || e.key === 'ArrowDown') { renderer.panByScreen(0, -pan); requestRender(); }
      if (e.key === 'a' || e.key === 'ArrowLeft') { renderer.panByScreen(pan, 0); requestRender(); }
      if (e.key === 'd' || e.key === 'ArrowRight') { renderer.panByScreen(-pan, 0); requestRender(); }
    }
  });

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
        const res = moveArmy(state, army.id, provId);
        if (res.ok) {
          sfx.march();
          ui.selectedProvId = provId;
          if (res.battle) {
            sfx.horn();
            ui.modal = 'battle_pre';
            ui.selectedArmyId = null;
          } else if (res.captured || res.siege) {
            sfx.siege();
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
    if (state.pendingBattle) {
      sfx.horn();
      ui.modal = 'battle_pre';
    } else if (state.pendingEvent) {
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
    const hasSave = !!localStorage.getItem(SAVE_KEY);
    hudLayer.innerHTML = `
      <div class="title-overlay">
        <div class="title-hero">
          <h1>Mandala 1100</h1>
          <div class="tagline">v1.7 · Full Europe, Middle East, Rus', Persia, India &amp; China · 1100 – 1200 CE</div>
          <p>
            Command one of <b>89 medieval polities</b>—or carve out your own custom realm of
            <b>any number of provinces (1–3,089)</b>—across an expanded <b>3,090-province map</b> spanning
            the Holy Roman Empire, France, England, Scotland, Castile, the Almoravids, Papal States, Venice,
            Norman Sicily, Hungary, Poland, Scandinavia, Byzantium, the Crusades, Arabia, Egypt, Kievan Rus',
            Persia, India, Tibet, Burma, Song China, Liao &amp; Mongolia on a global Natural Earth projection.
          </p>
          <div class="title-btns">
            <button class="btn btn-gold" id="btn-play-hist">Play Historical Realm</button>
            <button class="btn btn-wax" id="btn-play-custom">Forge Custom Kingdom</button>
            ${hasSave ? `<button class="btn btn-parch" id="btn-load-title">Continue Saved Game</button>` : ''}
          </div>
          <div style="margin-top:10px;display:flex;gap:10px;font-size:11px;color:var(--cream-dim);">
            <span>v1.7 Full Europe</span>·<span>3,090 Provinces</span>·<span>Turn-Based 4X</span>
          </div>
        </div>
        <div style="align-self:flex-end;pointer-events:auto;background:rgba(20,14,10,0.8);border:1px solid var(--brass-dim);border-radius:5px;padding:6px 10px;font-size:11px;color:var(--cream-dim);">
          Scroll to zoom · Drag to pan the live 1100 CE map
        </div>
      </div>
    `;
    document.getElementById('btn-play-hist').onclick = () => {
      sfx.click(); ui.mode = 'pick'; ui.pickKingdomId = 'chola';
      renderer.fitToMap(titleOffset()); renderUI();
    };
    document.getElementById('btn-play-custom').onclick = () => {
      sfx.click(); ui.mode = 'custom';
      if (ui.customSelected.size === 0) seedCustomCluster(8);
      renderer.fitToMap(titleOffset()); renderUI();
    };
    const ld = document.getElementById('btn-load-title');
    if (ld) ld.onclick = () => loadFromStorage();
  }

  function renderHistoricalPicker() {
    const list = Object.values(state.kingdoms).filter(k => k.alive)
      .map(k => ({ k, cnt: getKingdomProvinces(state, k.id).length }))
      .sort((a, b) => b.cnt - a.cnt);
    const selK = state.kingdoms[ui.pickKingdomId] || list[0].k;
    const selProvs = getKingdomProvinces(state, selK.id);
    const selDev = selProvs.reduce((s, p) => s + p.tax + p.prod + p.man, 0);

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
                <div style="font-size:11px;color:var(--cream-dim);">${esc(selK.title)} ${esc(selK.ruler)} · ${esc(selK.rel)}</div>
              </div>
            </div>
            <div style="font-size:11px;line-height:1.4;color:var(--cream);margin-bottom:6px;">${esc(selK.desc)}</div>
            <div style="display:flex;gap:8px;font-size:11px;color:var(--brass-hi);flex-wrap:wrap;">
              <span><b>${selProvs.length}</b> Provinces</span>·<span><b>${selDev}</b> Dev</span>·<span>${esc(selK.bonusLabel)}</span>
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

          <div class="sec-title" style="color:var(--brass-hi);border-color:var(--brass-dim);">Click map or list (${list.length} Realms)</div>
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
    hudLayer.querySelectorAll('.k-row').forEach(row => {
      row.onclick = () => {
        ui.pickKingdomId = row.dataset.kid;
        const cap = state.provinces[state.kingdoms[ui.pickKingdomId].capital];
        if (cap) renderer.focusPoint(cap.x, cap.y, 1.3);
        sfx.click(); renderUI();
      };
    });
    document.getElementById('btn-start-hist').onclick = () => {
      sfx.horn();
      state = createBaseCampaign(mapData, {
        playerKingdomId: ui.pickKingdomId,
        difficulty: ui.difficulty,
        turnsPerYear: ui.turnsPerYear,
      });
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
            Click <b>any provinces on the map</b> to claim them for your kingdom (1 to 3089!). Hold <b>Shift+Drag</b> or pick a brush to paint rapidly.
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
                ${['Maharaja','Raja','Chhatrapati','Emperor','Pope','Doge','Duke','Basileus','Caliph','Count','Mepe','Baron','Grand Prince','Knyaz','Emir','Huangdi','King','Sultan','Shah','Khan','Atabeg','Dai','Malik','Amir','Samanta','Rani','Chakravartin','Gyalpo','Tsenpo','Sawbwa','Phaya','Min'].map(t => `<option ${ui.customTitle===t?'selected':''}>${t}</option>`).join('')}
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
                ${['Shaiva','Vaishnava','Buddhist','Vajrayana','Confucian','Tengrist','Orthodox','Catholic','Jain','Sunni','Ismaili','Shakta'].map(r => `<option ${ui.customRel===r?'selected':''}>${r}</option>`).join('')}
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
    document.getElementById('btn-clear-sel').onclick = () => { ui.customSelected.clear(); updateCustomStatsBar(); requestRender(); };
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
      ui.mode = 'play';
      const cap = state.provinces[state.kingdoms[state.playerId].capital];
      ui.selectedProvId = cap.id;
      ui.selectedArmyId = state.armies.find(a => a.owner === state.playerId)?.id || null;
      renderer.focusPoint(cap.x, cap.y, 1.45);
      renderUI();
      toast(`Founded ${state.kingdoms[state.playerId].name} with ${ids.length} provinces!`);
    };
  }

  function renderCampaignHUD() {
    const k = state.kingdoms[state.playerId];
    const eco = calcEconomy(state, state.playerId);
    const isMonsoon = state.turnsPerYear === 4 && state.seasonIdx === 1;
    const myWars = state.wars.filter(w => w.attackers.includes(k.id) || w.defenders.includes(k.id));

    const drawerHtml = ui.selectedProvId >= 0 ? buildProvinceDrawerHtml(ui.selectedProvId) : '';

    hudLayer.innerHTML = `
      <div class="hud-top">
        <div class="hud-brand">
          <div class="shield-badge" style="background:${k.color}">${emblemSvg(k.emblem)}</div>
          <div>
            <div class="hud-kname">${esc(k.name)}</div>
            <div class="hud-sub">${esc(k.title)} ${esc(k.ruler)} · ${eco.provCount} provs</div>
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
          ${(eco.provCount > EMPIRE_OVEREXT_THRESHOLD || (k.govDisloyalty || 0) > 0) ? `
            <div class="res-pill" title="Governor Loyalty (empires over ${EMPIRE_OVEREXT_THRESHOLD} provs face succession & satrap revolts)">
              <span class="lbl">Satraps</span>
              <span class="val" style="color:${(k.govDisloyalty || 0) >= 60 ? '#ff8b78' : ((k.govDisloyalty || 0) >= 35 ? '#f5cf6e' : '#7ae09d')}">${Math.round(100 - (k.govDisloyalty || 0))}%</span>
            </div>
          ` : ''}
        </div>
        <div class="hud-actions">
          <button class="btn btn-sm" id="nav-court">Court</button>
          <button class="btn btn-sm" id="nav-tech">Tech</button>
          <button class="btn btn-sm" id="nav-diplo">Diplo${myWars.length ? ` ⚔${myWars.length}` : ''}</button>
          <button class="btn btn-sm" id="nav-ledger">Ledger</button>
          <button class="btn btn-sm" id="nav-save">Save</button>
          <button class="btn btn-sm" id="nav-mute">${ui.muted ? '🔇' : '🔊'}</button>
        </div>
      </div>

      ${drawerHtml}

      <div class="zoom-pills">
        <button id="zm-in" title="Zoom In">+</button>
        <button id="zm-out" title="Zoom Out">−</button>
        <button id="zm-cap" title="Focus Capital">⌖</button>
        <button id="zm-fit" title="Full Map">🗺</button>
      </div>

      <div class="dock-bottom-left">
        <div class="mapmode-bar">
          ${[
            ['political', 'Political'], ['terrain', 'Terrain'], ['development', 'Dev'],
            ['religion', 'Religion'], ['culture', 'Culture'], ['trade', 'Trade'], ['diplomacy', 'Diplo'],
          ].map(([m, label]) => `<button class="mm-btn ${ui.mapmode===m?'active':''}" data-mm="${m}">${label}</button>`).join('')}
        </div>
      </div>

      <div class="dock-bottom-right">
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
    document.getElementById('nav-court').onclick = () => { sfx.click(); ui.modal = 'court'; renderModal(); };
    document.getElementById('nav-tech').onclick = () => { sfx.click(); ui.modal = 'tech'; renderModal(); };
    document.getElementById('nav-diplo').onclick = () => { sfx.click(); ui.diploTargetId = ui.diploTargetId || Object.keys(state.kingdoms).find(x => x !== state.playerId && state.kingdoms[x].alive); ui.modal = 'diplo'; renderModal(); };
    document.getElementById('nav-ledger').onclick = () => { sfx.click(); ui.modal = 'ledger'; renderModal(); };
    document.getElementById('nav-save').onclick = () => { sfx.click(); ui.modal = 'save'; renderModal(); };
    document.getElementById('nav-mute').onclick = () => { ui.muted = sfx.toggleMute(); renderUI(); };
    document.getElementById('btn-end-turn').onclick = onEndTurn;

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
          </div>

          ${p.siege ? `<div style="padding:5px 8px;background:rgba(156,43,36,0.16);border:1px solid #9c2b24;border-radius:4px;font-size:11px;">
            <b>Under Siege</b> by ${esc(state.kingdoms[p.siege.attacker]?.name || p.siege.attacker)} (${p.siege.progress.toFixed(1)} / ${p.siege.needed} turns)
          </div>` : ''}

          ${isMine ? `
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              ${!p.core[state.playerId] ? `<button class="btn btn-sm btn-gold" id="btn-core">Core (${coreCost} ADM)</button>` : ''}
              ${p.unrest > 0 ? `<button class="btn btn-sm btn-wax" id="btn-suppress">Suppress (30 MIL)</button>` : ''}
            </div>
          ` : `
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              <button class="btn btn-sm btn-parch" id="btn-open-diplo">Diplomacy</button>
              ${!k.claims[p.id] ? `<button class="btn btn-sm btn-parch" id="btn-claim">Claim (${k.tech.dip>=2?25:30} D)</button>` : `<span class="tag tag-gold">Claimed</span>`}
              ${war ? `<button class="btn btn-sm btn-gold" id="btn-open-peace">Peace Treaty</button>` : `<button class="btn btn-sm btn-wax" id="btn-quick-war">Declare War</button>`}
            </div>
          `}

          ${hereArmies.length > 0 ? `
            <div class="sec-title">Armies Present</div>
            ${hereArmies.map(a => {
              const ak = a.owner === 'rebels' ? { name: 'Rebels', color: '#2b2220' } : state.kingdoms[a.owner];
              const comp = UNIT_ORDER.filter(t => a.units[t] > 0).map(t => `${UNIT_TYPES[t].glyph}${a.units[t]}`).join(' ');
              const isSel = a.id === ui.selectedArmyId;
              return `<div style="padding:6px 7px;border-radius:4px;background:${isSel ? '#fff6dc' : 'rgba(255,249,236,0.65)'};border:${isSel ? '1.5px solid #9e752c' : '1px solid var(--parchment-edge)'};font-size:11px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <b>${esc(a.name)}</b>
                  <span><b>${totalSoldiers(a.units)}</b> men · ${a.movesLeft.toFixed(1)} mv</span>
                </div>
                <div style="color:var(--ink-soft);font-size:10px;margin:2px 0;">${esc(ak?.name || a.owner)} · Gen. ${esc(a.general?.name || 'None')} (${a.general?.command || 0}/${a.general?.tactics || 0}) · Morale ${Math.round(a.morale)}%</div>
                <div style="font-size:10px;margin-bottom:4px;">${comp}</div>
                ${a.owner === state.playerId ? `
                  <div style="display:flex;gap:4px;flex-wrap:wrap;">
                    <button class="btn btn-sm ${isSel ? 'btn-gold' : 'btn-parch'}" data-selarmy="${a.id}">${isSel ? 'Click Adjacent to Move' : 'Select'}</button>
                    <button class="btn btn-sm btn-parch" data-gen="${a.id}">New Gen (40M)</button>
                    ${p.siege && p.siege.attacker === state.playerId ? `<button class="btn btn-sm btn-wax" data-assault="${a.id}">Storm Fort</button>` : ''}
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
                return `<div class="bld-row">
                  <div><div class="bname">${bd.short} <span class="blv">Lv.${lv}/${bd.max}</span></div><div class="blv">${bd.effect.split(',')[0]}</div></div>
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
      if (r.ok) sfx.click(); toast(r.msg); renderUI();
    };
    const sup = document.getElementById('btn-suppress');
    if (sup) sup.onclick = () => {
      const r = suppressUnrest(state, state.playerId, provId);
      if (r.ok) sfx.drum(); toast(r.msg); renderUI();
    };
    hudLayer.querySelectorAll('[data-bld]').forEach(btn => btn.onclick = () => {
      const r = buildStructure(state, state.playerId, provId, btn.dataset.bld);
      if (r.ok) sfx.coin(); toast(r.msg); renderUI();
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
    const merge = document.getElementById('btn-merge-armies');
    if (merge) merge.onclick = () => {
      const r = mergeArmiesAtProvince(state, state.playerId, provId);
      toast(r.msg); renderUI();
    };
    const claim = document.getElementById('btn-claim');
    if (claim) claim.onclick = () => {
      const r = fabricateClaim(state, state.playerId, provId);
      if (r.ok) sfx.click(); toast(r.msg); renderUI();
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
  }

  function closeModal() { ui.modal = null; renderUI(); }

  function renderCourtModal() {
    const k = state.kingdoms[state.playerId];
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
            <div style="border-top:1px solid rgba(110,82,46,0.2);padding-top:6px;display:flex;flex-direction:column;gap:5px;">
              <div style="font-size:11px;display:flex;justify-content:space-between;">
                <span><b>Satrap / Governor Loyalty</b> (${eco.provCount}/${EMPIRE_OVEREXT_THRESHOLD} cap)</span>
                <b style="color:${(k.govDisloyalty||0)>=60?'#9c2b24':((k.govDisloyalty||0)>=35?'#9c6b17':'#2b6e4e')}">${Math.round(100 - (k.govDisloyalty||0))}% Loyal</b>
              </div>
              ${(eco.provCount > EMPIRE_OVEREXT_THRESHOLD || (k.govDisloyalty || 0) > 0) ? `
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                  <button class="btn btn-sm btn-parch" id="btn-pac-gold">Imperial Stipends (${90 + Math.round(getEmpireOverextension(eco.provCount) * 0.6)}g)</button>
                  <button class="btn btn-sm btn-parch" id="btn-pac-adm">Rotate Governors (65 ADM)</button>
                </div>
              ` : `<div style="font-size:10px;color:var(--ink-soft);">Regional governors remain obedient while realm stays at or below ${EMPIRE_OVEREXT_THRESHOLD} provinces.</div>`}
            </div>
          </div>
        </div>
        <div class="sec-title">Mandala Trade Nodes</div>
        <table class="ledger">
          <thead><tr><th>Node</th><th>Node Value</th><th>Your Power Share</th><th>Est. Income</th></tr></thead>
          <tbody>
            ${Object.values(nodes).map(n => {
              const myS = n.shares[k.id] || 0;
              const pct = n.totalPower > 0 ? (myS / n.totalPower) : 0;
              return `<tr><td><b>${n.name}</b></td><td>${n.totalValue.toFixed(1)}</td><td>${(pct * 100).toFixed(1)}%</td><td>${(pct * n.totalValue * 0.34 * b.tradeMult).toFixed(1)}g</td></tr>`;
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
    const pg = document.getElementById('btn-pac-gold');
    if (pg) pg.onclick = () => { const r = pacifyGovernors(state, k.id, 'gold'); if (r.ok) sfx.coin(); toast(r.msg); renderUI(); };
    const pa = document.getElementById('btn-pac-adm');
    if (pa) pa.onclick = () => { const r = pacifyGovernors(state, k.id, 'adm'); if (r.ok) sfx.click(); toast(r.msg); renderUI(); };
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
    const others = Object.values(state.kingdoms).filter(x => x.alive && x.id !== me.id)
      .sort((a, b) => getKingdomProvinces(state, b.id).length - getKingdomProvinces(state, a.id).length);
    const tk = state.kingdoms[ui.diploTargetId] || others[0];
    if (!tk) return closeModal();
    const tProvsList = getKingdomProvinces(state, tk.id);
    const tProvs = tProvsList.length;
    const tDev = tProvsList.reduce((s, p) => s + p.tax + p.prod + p.man, 0);
    const tSoldiers = state.armies.filter(a => a.owner === tk.id).reduce((s, a) => s + totalSoldiers(a.units), 0);
    const op = Math.round(me.relations[tk.id] || 0);
    const war = getActiveWarBetween(state, me.id, tk.id);
    const allied = !!me.allies[tk.id];
    const truceLeft = Math.max(0, (me.truces[tk.id] || 0) - state.turn);
    const tAllies = Object.keys(tk.allies || {}).filter(id => state.kingdoms[id]?.alive).map(id => state.kingdoms[id].name);
    const tVassals = Object.values(state.kingdoms).filter(x => x.alive && x.vassalOf === tk.id).map(x => x.name);
    const myClaims = tProvsList.filter(p => me.claims[p.id]).map(p => p.name);
    const tCap = state.provinces[tk.capital];
    const tEco = calcEconomy(state, tk.id);

    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box">
      <div class="modal-head"><h2>Diplomacy & Foreign Chancellery</h2><button class="drawer-close" id="m-close">×</button></div>
      <div class="modal-body" style="display:grid;grid-template-columns:220px 1fr;gap:12px;">
        <div style="max-height:56vh;overflow-y:auto;display:flex;flex-direction:column;gap:4px;">
          ${others.map(o => {
            const w = getActiveWarBetween(state, me.id, o.id);
            return `<div style="padding:6px 8px;border-radius:4px;cursor:pointer;background:${o.id===tk.id?'rgba(196,155,74,0.3)':'rgba(255,249,236,0.55)'};border:1px solid var(--parchment-edge);display:flex;justify-content:space-between;align-items:center;font-size:11px;" data-dt="${o.id}">
              <span><span style="color:${o.color}">■</span> <b>${esc(o.name)}</b></span>
              <span>${w ? '⚔' : (me.allies[o.id] ? '🤝' : (o.vassalOf === me.id ? '♛' : Math.round(me.relations[o.id] || 0)))}</span>
            </div>`;
          }).join('')}
        </div>
        <div style="background:rgba(255,249,236,0.75);border:1px solid var(--parchment-edge);border-radius:6px;padding:12px;display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="shield-badge" style="background:${tk.color}">${emblemSvg(tk.emblem)}</div>
            <div>
              <h3 style="font-family:var(--font-display);font-size:19px;">${esc(tk.name)}</h3>
              <div style="font-size:11px;color:var(--ink-soft);">${esc(tk.title)} ${esc(tk.ruler)} (${tk.admRuler}/${tk.dipRuler}/${tk.milRuler}) · ${tk.rel} · ${tk.cul}</div>
            </div>
          </div>
          ${tk.desc ? `<p style="font-size:12px;line-height:1.45;color:var(--ink-soft);font-style:italic;border-left:2px solid #b58d46;padding-left:8px;">${esc(tk.desc)}</p>` : ''}
          <div class="stat-grid">
            <span>Provinces: <b>${tProvs}</b> (${tDev} dev)</span>
            <span>Standing Army: <b>${tSoldiers}</b></span>
            <span>Capital: <b>${esc(tCap?.name || '—')}</b></span>
            <span>Est. Income: <b>+${tEco.income.toFixed(0)}g/t</b></span>
            <span>Tech (A/D/M): <b>${tk.tech.adm}/${tk.tech.dip}/${tk.tech.mil}</b></span>
            <span>Opinion: <b style="color:${op >= 25 ? '#2b6e4e' : (op < -20 ? '#9c2b24' : 'inherit')}">${op >= 0 ? '+' : ''}${op}</b></span>
            <span>Status: <b>${war ? 'AT WAR' : (tk.vassalOf === me.id ? 'Your Vassal' : (allied ? 'Allied' : (truceLeft ? `Truce (${truceLeft}t)` : 'Peace')))}</b></span>
            <span>Gov Bonus: <b>${esc(tk.bonusLabel || tk.govLabel)}</b></span>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;font-size:11px;padding:7px 9px;background:rgba(66,46,26,0.06);border-radius:4px;border:1px solid rgba(110,82,46,0.16);">
            <div><b>Allies:</b> ${tAllies.length ? esc(tAllies.join(', ')) : 'None'}</div>
            <div><b>Tributary Vassals:</b> ${tVassals.length ? esc(tVassals.join(', ')) : 'None'}</div>
            <div><b>Your Claims:</b> ${myClaims.length ? esc(myClaims.join(', ')) : 'None — click a border province to fabricate a Claim.'}</div>
            <div><b>Alliance Requirement:</b> +35 Opinion · <b>Vassalage:</b> +95 Opinion &amp; ≤6 provinces (3× smaller).</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            <button class="btn btn-sm btn-parch" id="d-env">Improve Relations (20 DIP)</button>
            <button class="btn btn-sm btn-parch" id="d-gift">Send Gift (60g)</button>
            ${!allied && !war && tk.vassalOf !== me.id ? `<button class="btn btn-sm btn-jade" id="d-ally">Forge Alliance</button>` : ''}
            ${allied && tk.vassalOf !== me.id ? `<button class="btn btn-sm btn-parch" id="d-unally">Break Alliance</button>` : ''}
            ${!war && !tk.vassalOf ? `<button class="btn btn-sm btn-parch" id="d-vassal">Demand Vassalage</button>` : ''}
            ${war ? `<button class="btn btn-sm btn-gold" id="d-peace">Negotiate Peace Treaty</button>` : `<button class="btn btn-sm btn-wax" id="d-war" ${truceLeft > 0 ? 'disabled' : ''}>Declare War</button>`}
          </div>
          ${war ? `<div style="padding:8px;background:rgba(156,43,36,0.12);border:1px solid #9c2b24;border-radius:4px;font-size:12px;">
            <b>Active ${war.cb} War</b> · War Score: <b>${war.attackers.includes(me.id) ? war.score : -war.score}%</b> · Battles: ${war.battles}
          </div>` : ''}
        </div>
      </div>
      <div class="modal-foot"><button class="btn btn-parch" id="m-ok">Close</button></div>
    </div></div>`;
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('m-ok').onclick = closeModal;
    modalLayer.querySelectorAll('[data-dt]').forEach(el => el.onclick = () => { ui.diploTargetId = el.dataset.dt; sfx.click(); renderDiploModal(); });
    document.getElementById('d-env').onclick = () => { const r = improveRelations(state, me.id, tk.id); toast(r.msg); renderUI(); };
    document.getElementById('d-gift').onclick = () => { const r = sendGift(state, me.id, tk.id); if (r.ok) sfx.coin(); toast(r.msg); renderUI(); };
    const al = document.getElementById('d-ally');
    if (al) al.onclick = () => { const r = forgeAlliance(state, me.id, tk.id); if (r.ok) sfx.victory(); toast(r.msg); renderUI(); };
    const ual = document.getElementById('d-unally');
    if (ual) ual.onclick = () => { const r = breakAlliance(state, me.id, tk.id); toast(r.msg); renderUI(); };
    const vs = document.getElementById('d-vassal');
    if (vs) vs.onclick = () => { const r = demandVassalage(state, me.id, tk.id); toast(r.msg); renderUI(); };
    const dw = document.getElementById('d-war');
    if (dw) dw.onclick = () => { const r = declareWar(state, me.id, tk.id, 'Conquest'); if (r.ok) sfx.horn(); toast(r.msg); closeModal(); };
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
    const myWS = war.attackers.includes(me.id) ? war.score : -war.score;
    const foeProvs = getKingdomProvinces(state, tk.id);
    let cost = 0;
    for (const pid of ui.peaceSelectedProvs) {
      const p = state.provinces[pid];
      if (p) cost += p.isCapital ? 26 : (6 + Math.round((p.tax + p.prod + p.man) * 0.9));
    }
    cost += Math.round(ui.peaceGold / 18) + (ui.peaceVassal ? 55 : 0);

    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box">
      <div class="modal-head"><h2>Peace Treaty with ${esc(tk.name)}</h2><button class="drawer-close" id="m-close">×</button></div>
      <div class="modal-body">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:rgba(255,249,236,0.75);border:1px solid var(--parchment-edge);border-radius:5px;">
          <span>Current War Score: <b style="font-size:15px;">${myWS}%</b></span>
          <span>Treaty Demand Cost: <b style="font-size:15px;color:${cost <= myWS + 20 ? '#2b6e4e' : '#9c2b24'}">${cost}%</b></span>
        </div>
        <div class="sec-title">Demand Cession of Provinces</div>
        <div style="max-height:220px;overflow-y:auto;display:grid;grid-template-columns:1fr 1fr;gap:4px;">
          ${foeProvs.map(p => {
            const pc = p.isCapital ? 26 : (6 + Math.round((p.tax + p.prod + p.man) * 0.9));
            const checked = ui.peaceSelectedProvs.has(p.id);
            return `<label style="display:flex;justify-content:space-between;align-items:center;padding:4px 7px;background:${checked?'rgba(196,155,74,0.28)':'rgba(255,249,236,0.55)'};border:1px solid var(--parchment-edge);border-radius:3px;font-size:11px;cursor:pointer;">
              <span><input type="checkbox" data-pp="${p.id}" ${checked?'checked':''}/> <b>${esc(p.name)}</b> ${p.controller===me.id?'(Occ.)':''} ${p.isCapital?'★':''}</span>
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
      toast(r.msg); if (r.ok) { sfx.turn(); closeModal(); }
    };
    document.getElementById('p-send').onclick = () => {
      const r = negotiatePeace(state, me.id, tk.id, {
        provinces: Array.from(ui.peaceSelectedProvs),
        gold: ui.peaceGold,
        vassalize: ui.peaceVassal,
      });
      toast(r.msg);
      if (r.ok) { sfx.victory(); ui.peaceSelectedProvs.clear(); closeModal(); }
    };
  }

  function renderLedgerModal() {
    const ranks = Object.values(state.kingdoms).filter(k => k.alive).map(k => ({
      k,
      provs: getKingdomProvinces(state, k.id).length,
      army: state.armies.filter(a => a.owner === k.id).reduce((s, a) => s + totalSoldiers(a.units), 0),
      eco: calcEconomy(state, k.id),
      score: calcKingdomScore(state, k.id),
    })).sort((a, b) => b.score - a.score);
    const heldSeats = SACRED_SEATS.filter(n => state.provinces.some(p => p.name === n && p.owner === state.playerId));

    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box">
      <div class="modal-head"><h2>Imperial Ledger & Chronicle</h2><button class="drawer-close" id="m-close">×</button></div>
      <div class="modal-body">
        <div style="font-size:11px;padding:6px 10px;background:rgba(196,155,74,0.18);border:1px solid #9e752c;border-radius:4px;">
          <b>Victory Paths:</b> Control <b>927 provinces</b> (${getKingdomProvinces(state, state.playerId).length}/927) ·
          Hold all <b>7 Sacred Seats</b> (${heldSeats.length}/7: ${SACRED_SEATS.map(s => heldSeats.includes(s) ? `<b>${s}✓</b>` : s).join(', ')}) ·
          Rank <b>#1 at 1200 CE</b>
        </div>
        <div style="max-height:240px;overflow-y:auto;">
          <table class="ledger">
            <thead><tr><th>#</th><th>Kingdom</th><th>Provs</th><th>Army</th><th>Income</th><th>Score</th></tr></thead>
            <tbody>
              ${ranks.map((r, i) => `<tr class="${r.k.id===state.playerId?'me':''}">
                <td>${i + 1}</td>
                <td><span style="color:${r.k.color}">■</span> ${esc(r.k.name)}</td>
                <td>${r.provs}</td><td>${r.army}</td><td>+${r.eco.income.toFixed(0)}g</td><td>${r.score}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div class="sec-title">Royal Chronicle (1100–${state.year} CE)</div>
        <div style="max-height:150px;overflow-y:auto;font-size:11px;line-height:1.45;">
          ${state.chronicle.map(c => `<div style="border-bottom:1px solid rgba(110,82,46,0.15);padding:3px 0;"><b>[${esc(c.date)}]</b> ${esc(c.text)}</div>`).join('')}
        </div>
      </div>
      <div class="modal-foot"><button class="btn btn-parch" id="m-ok">Close</button></div>
    </div></div>`;
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('m-ok').onclick = closeModal;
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
    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box dark" style="max-width:440px;">
      <div class="modal-head"><h2>Campaign Chronicle (Save / Load)</h2><button class="drawer-close" id="m-close">×</button></div>
      <div class="modal-body">
        <button class="btn btn-gold" id="sv-save">Save Campaign to Browser</button>
        <button class="btn btn-parch" id="sv-load">Load Saved Campaign</button>
        <button class="btn" id="sv-exp">Export Save JSON File</button>
        <button class="btn btn-wax" id="sv-menu">Return to Title Menu</button>
      </div>
    </div></div>`;
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('sv-save').onclick = () => {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify({ ...state, provinces: state.provinces.map(({ poly, ...rest }) => rest) }));
        sfx.coin(); toast('Campaign saved locally!');
      } catch (err) { toast('Save failed: ' + err.message); }
      closeModal();
    };
    document.getElementById('sv-load').onclick = () => loadFromStorage();
    document.getElementById('sv-exp').onclick = () => {
      const blob = new Blob([JSON.stringify(state)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `mandala_1100_${state.year}.json`;
      a.click();
      toast('Exported JSON save.');
    };
    document.getElementById('sv-menu').onclick = () => {
      ui.modal = null; ui.mode = 'title'; ui.mapmode = 'political';
      state = createBaseCampaign(mapData, { playerKingdomId: 'chola' });
      renderer.fitToMap(titleOffset()); renderUI();
    };
  }

  function loadFromStorage() {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) { toast('No saved campaign found.'); return; }
    try {
      const saved = JSON.parse(raw);
      // Reattach static Voronoi polygons from mapData
      saved.provinces = saved.provinces.map((p, i) => ({ ...p, poly: mapData.provinces[i].p }));
      state = saved;
      ui.mode = 'play'; ui.modal = null;
      const cap = state.provinces[state.kingdoms[state.playerId].capital];
      if (cap) renderer.focusPoint(cap.x, cap.y, 1.5);
      sfx.victory(); renderUI();
      toast(`Loaded ${state.kingdoms[state.playerId].name} (${getDateLabel(state)}).`);
    } catch (e) { toast('Failed to load save: ' + e.message); }
  }

  function renderPreBattleModal() {
    const pb = state.pendingBattle;
    if (!pb) return closeModal();
    const atk = state.armies.find(a => a.id === pb.atkArmyId);
    const def = state.armies.find(a => a.id === pb.defArmyId);
    const p = state.provinces[pb.provId];
    if (!atk || !def || !p) { state.pendingBattle = null; return closeModal(); }
    const ak = atk.owner === 'rebels' ? { name: 'Rebels', color: '#2b2220' } : state.kingdoms[atk.owner];
    const dk = def.owner === 'rebels' ? { name: 'Rebels', color: '#2b2220' } : state.kingdoms[def.owner];
    const listU = (u) => UNIT_ORDER.filter(id => u[id] > 0).map(id => `${UNIT_TYPES[id].glyph} ${UNIT_TYPES[id].short}: ${u[id]}`).join('<br/>');

    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box dark" style="max-width:600px;">
      <div class="modal-head"><h2>⚔ Battle Joined at ${esc(p.name)}</h2></div>
      <div class="modal-body">
        <div style="text-align:center;font-size:12px;color:var(--cream-dim);">
          Terrain: <b style="color:var(--brass-hi)">${p.terrain}</b> ${p.river ? '· River Ford Crossing' : ''} ${p.fort > 0 ? `· Fort Lv.${p.fort} Defense` : ''}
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
      closeModal();
    };
    document.getElementById('bt-tac').onclick = () => {
      ui.activeBattle = openTacticalFromPending(state);
      ui.modal = 'battle_tac';
      sfx.horn();
      renderModal();
    };
  }

  function renderTacticalBattleModal() {
    const bt = ui.activeBattle;
    if (!bt) return closeModal();

    const sel = bt.regs.find(r => r.id === bt.selectedId && !r.dead);
    modalLayer.innerHTML = `<div class="modal-backdrop"><div class="modal-box dark" style="max-width:740px;">
      <div class="modal-head">
        <h2>⚔ ${esc(bt.provName)} — Turn ${bt.turn} (${bt.field.terrain}${bt.field.hasRiver ? ', River' : ''})</h2>
        <span style="font-size:11px;color:var(--brass-hi);">${bt.phase === 'done' ? 'BATTLE OVER' : (bt.phase === 'player' ? 'YOUR COMMAND' : 'ENEMY TURN')}</span>
      </div>
      <div class="modal-body">
        <div class="battle-wrap">
          <div class="battle-hud">
            <span><b style="color:${bt.atkColor}">■</b> ${esc(bt.atkName)} (${bt.regs.filter(r=>r.side==='atk'&&!r.dead&&!r.routing).reduce((s,r)=>s+r.soldiers,0)})</span>
            <span style="font-size:11px;color:var(--cream-dim);">Click regiment → Gold move · Red strike/volley · Flank for +25% dmg!</span>
            <span><b style="color:${bt.defColor}">■</b> ${esc(bt.defName)} (${bt.regs.filter(r=>r.side==='def'&&!r.dead&&!r.routing).reduce((s,r)=>s+r.soldiers,0)})</span>
          </div>
          <div class="battle-canvas-box"><canvas id="battle-canvas"></canvas></div>
          <div style="display:flex;gap:8px;width:100%;justify-content:space-between;align-items:center;flex-wrap:wrap;">
            <div style="font-size:11px;color:var(--cream-dim);">
              ${sel ? `Selected: <b style="color:var(--brass-hi)">${sel.name}</b> · ${sel.soldiers} men · ATK ${sel.atk} DEF ${sel.def} MOR ${sel.morale}` : 'Select one of your regiments to command'}
            </div>
            ${bt.phase !== 'done' ? `
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm btn-parch" id="tb-brace" ${!sel || sel.acted ? 'disabled' : ''}>Shield Wall</button>
                <button class="btn btn-sm btn-parch" id="tb-auto">Auto-Resolve Rest</button>
                <button class="btn btn-sm btn-gold" id="tb-end">End Battle Turn ▸</button>
              </div>
            ` : `
              <div style="display:flex;gap:8px;align-items:center;">
                <b style="color:${bt.result.winner === bt.playerSide ? '#6be094' : '#f07667'}">${bt.result.winner === bt.playerSide ? 'VICTORY!' : 'DEFEAT!'} (${bt.result.atkLoss} vs ${bt.result.defLoss} casualties)</b>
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
      drawBattleCanvas(bc, bt);
      if (bt.effects.length > 0) battleAnimId = requestAnimationFrame(tick);
    };
    tick();

    bc.onclick = (e) => handleBattleClick(bt, bc, e.clientX, e.clientY, () => renderTacticalBattleModal());
    const brace = document.getElementById('tb-brace');
    if (brace) brace.onclick = () => braceSelectedUnit(bt, () => renderTacticalBattleModal());
    const endB = document.getElementById('tb-end');
    if (endB) endB.onclick = () => endPlayerBattleTurn(bt, () => renderTacticalBattleModal());
    const autoB = document.getElementById('tb-auto');
    if (autoB) autoB.onclick = () => { quickResolveRemaining(bt); sfx.clash(); renderTacticalBattleModal(); };
    const fin = document.getElementById('tb-finish');
    if (fin) fin.onclick = () => {
      const won = bt.result.winner === bt.playerSide;
      finishPendingTactical(state, bt);
      ui.activeBattle = null;
      if (won) sfx.victory(); else sfx.defeat();
      closeModal();
    };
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
      ui.modal = null; ui.mode = 'title';
      state = createBaseCampaign(mapData, { playerKingdomId: 'chola' });
      renderer.fitToMap(); renderUI();
    };
  }

  // Initial draw
  renderUI();
}
