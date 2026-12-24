// ---------------------------------------------------------------------------
// MANDALA 1100 — High-FPS Cartographic Canvas 2D Renderer (3,090 Provinces)
// Natural Earth global projection · Multi-landmass islands · Inland seas · O(1) RGB color-picking
// ---------------------------------------------------------------------------
import {
  CULTURE_COLORS, RELIGION_COLORS, TERRAIN_INFO, TRADE_NODES,
} from '../engine/constants.js';
import { areEnemies, totalSoldiers } from '../engine/state.js';

function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi)) {
      inside = !inside;
    }
  }
  return inside;
}

function hexToRgba(hex, a) {
  const c = (hex || '#888888').replace('#', '');
  const n = parseInt(c.length === 3 ? c.split('').map(x => x + x).join('') : c, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export class AtlasRenderer {
  constructor(canvas, mapData) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mapData = mapData;

    // Camera in map coordinates (center cx, cy, zoom scale)
    this.cam = { cx: mapData.w * 0.49, cy: mapData.h * 0.50, zoom: 1.0 };
    this.targetZoom = 1.0;

    // Prebuild Path2D objects for maximum 60fps performance across all landmasses
    this.mainPath = this._buildPolyPath(mapData.mainland);
    this.lankaPath = this._buildPolyPath(mapData.lanka);
    if (Array.isArray(mapData.landmasses) && mapData.landmasses.length) {
      this.landmasses = mapData.landmasses.map(lm => ({
        id: lm.id,
        key: lm.key,
        pts: lm.pts,
        path: lm.id === 0 ? this.mainPath : (lm.id === 1 ? this.lankaPath : this._buildPolyPath(lm.pts)),
      }));
    } else {
      this.landmasses = [
        { id: 0, pts: mapData.mainland, path: this.mainPath },
        { id: 1, pts: mapData.lanka, path: this.lankaPath },
        { id: 2, pts: mapData.cyprus, path: mapData.cyprus?.length ? this._buildPolyPath(mapData.cyprus) : null },
      ].filter(lm => lm.pts && lm.pts.length && lm.path);
    }
    this.lakeEntries = Object.entries(mapData.lakes || {}).map(([id, pts]) => ({
      id, pts, path: this._buildPolyPath(pts),
    }));
    this.provPaths = mapData.provinces.map(p => this._buildPolyPath(p.p));
    this.riverPaths = Object.values(mapData.rivers).map(pts => {
      const path = new Path2D();
      pts.forEach(([x, y], i) => i === 0 ? path.moveTo(x, y) : path.lineTo(x, y));
      return path;
    });

    // Procedural parchment grain & occupied hatch patterns
    this.grainPattern = this._createGrainPattern();
    this.hatchPattern = this._createHatchPattern();

    // Offscreen Canvas Cache (smooth pan/zoom across 3,090+ provinces!)
    this.cacheScale = 1.0;
    this.staticShelfCanvas = this._makeOffscreen(1.0);
    this.staticGeoCanvas = this._makeOffscreen(this.cacheScale);
    this.fillCacheCanvas = this._makeOffscreen(this.cacheScale);
    this.pickCanvas = this._makeOffscreen(1.0);
    this._fillCacheKey = '';
    this._buildStaticShelfCache();
    this._buildStaticGeoCache();
    this._buildPickCache();

    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.width = 800;
    this.height = 600;
    this.resize();
  }

  _makeOffscreen(scale) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(this.mapData.w * scale));
    c.height = Math.max(1, Math.round(this.mapData.h * scale));
    return c;
  }

  _buildStaticShelfCache() {
    const c = this.staticShelfCanvas;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.save();
    ctx.shadowColor = 'rgba(8,18,26,0.68)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#3a687d';
    ctx.strokeStyle = '#538a9e';
    ctx.lineWidth = 10;
    ctx.lineJoin = 'round';
    for (const lm of this.landmasses) ctx.stroke(lm.path);
    for (const lm of this.landmasses) ctx.fill(lm.path);
    ctx.restore();
  }

  _buildStaticGeoCache() {
    const c = this.staticGeoCanvas;
    const ctx = c.getContext('2d');
    const sc = this.cacheScale;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.save();
    ctx.scale(sc, sc);

    for (const lm of this.landmasses) {
      ctx.save();
      ctx.clip(lm.path);

      // Parchment grain texture
      if (this.grainPattern) {
        ctx.fillStyle = this.grainPattern;
        ctx.fillRect(0, 0, this.mapData.w, this.mapData.h);
      }

      // Static hand-drawn terrain glyphs (mountains, subtle hills, canopy hints)
      for (const p of this.mapData.provinces) {
        if ((p.lk || 0) !== lm.id) continue;
        if (p.t === 'Mountains') {
          ctx.strokeStyle = 'rgba(34,24,14,0.34)';
          ctx.fillStyle = 'rgba(242,232,208,0.22)';
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(p.x - 9, p.y + 4); ctx.lineTo(p.x - 2, p.y - 6); ctx.lineTo(p.x + 5, p.y + 4);
          ctx.moveTo(p.x - 1, p.y + 5); ctx.lineTo(p.x + 6, p.y - 4); ctx.lineTo(p.x + 12, p.y + 5);
          ctx.fill();
          ctx.stroke();
        } else if (p.t === 'Hills') {
          ctx.strokeStyle = 'rgba(34,24,14,0.20)';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.arc(p.x, p.y + 6, 6.5, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
        } else if (p.t === 'Forest' || p.t === 'Jungle') {
          ctx.fillStyle = 'rgba(20,42,20,0.16)';
          ctx.beginPath();
          ctx.arc(p.x - 4.5, p.y + 5, 2.2, 0, Math.PI * 2);
          ctx.arc(p.x + 4, p.y + 6, 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Smooth Rivers
      ctx.strokeStyle = 'rgba(42,102,142,0.62)';
      ctx.lineWidth = 1.85;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const rp of this.riverPaths) ctx.stroke(rp);

      // Thin Interior Province Mesh
      ctx.strokeStyle = 'rgba(30,20,12,0.30)';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      for (const e of this.mapData.edges) {
        const pa = this.mapData.provinces[e[0]];
        if ((pa.lk || 0) !== lm.id) continue;
        ctx.moveTo(e[2], e[3]);
        ctx.lineTo(e[4], e[5]);
      }
      ctx.stroke();

      ctx.restore();
    }

    // Crisp Coastline Ink Stroke
    ctx.strokeStyle = '#140c06';
    ctx.lineWidth = 2.1;
    ctx.lineJoin = 'round';
    for (const lm of this.landmasses) ctx.stroke(lm.path);

    // Inland Seas & Major Lakes (cached on staticGeoCanvas — zero per-frame cost!)
    if (this.lakeEntries.length) {
      for (const lake of this.lakeEntries) {
        ctx.save();
        ctx.fillStyle = '#234a60';
        ctx.fill(lake.path);
        ctx.clip(lake.path);
        ctx.strokeStyle = '#4b8296';
        ctx.lineWidth = 8;
        ctx.lineJoin = 'round';
        ctx.stroke(lake.path);
        ctx.restore();
        ctx.strokeStyle = '#140c06';
        ctx.lineWidth = 1.9;
        ctx.lineJoin = 'round';
        ctx.stroke(lake.path);
      }
      ctx.fillStyle = 'rgba(218,225,222,0.30)';
      ctx.textAlign = 'center';
      ctx.font = `italic 600 13px "Palatino Linotype", Georgia, serif`;
      ctx.fillText('CASPIAN', 1282, 553);
      ctx.fillText('SEA', 1282, 568);
      ctx.font = `italic 600 10px "Palatino Linotype", Georgia, serif`;
      ctx.fillText('ARAL', 1452, 468);
    }
    ctx.restore();
  }

  _buildPickCache() {
    const c = this.pickCanvas;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.imageSmoothingEnabled = false;
    for (const lm of this.landmasses) {
      ctx.save();
      ctx.clip(lm.path);
      for (let i = 0; i < this.mapData.provinces.length; i++) {
        const p = this.mapData.provinces[i];
        if ((p.lk || 0) !== lm.id) continue;
        const enc = p.i + 1; // 0 = ocean
        ctx.fillStyle = `rgb(${(enc >> 16) & 255},${(enc >> 8) & 255},${enc & 255})`;
        ctx.fill(this.provPaths[p.i]);
      }
      ctx.restore();
    }
    // Carve inland seas out of color-pick buffer so O(1) hover/click returns -1 (water)
    if (this.lakeEntries.length) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000';
      for (const lake of this.lakeEntries) ctx.fill(lake.path);
      ctx.restore();
    }
    this.pickW = c.width;
    this.pickH = c.height;
    this.pickPixels = ctx.getImageData(0, 0, c.width, c.height).data;
  }

  _computeFillCacheKey(state, ui) {
    let h = 2166136261;
    const provs = state.provinces;
    for (let i = 0; i < provs.length; i++) {
      const p = provs[i];
      const o = p.owner || '';
      const c = p.controller || '';
      for (let j = 0; j < o.length; j++) h = Math.imul(h ^ o.charCodeAt(j), 16777619);
      if (c !== o) {
        for (let j = 0; j < c.length; j++) h = Math.imul(h ^ c.charCodeAt(j), 16777619);
      }
      h = Math.imul(h ^ (p.id & 255), 16777619);
    }
    const cCount = (ui.mode === 'custom' && ui.customSelected) ? ui.customSelected.size : -1;
    if (cCount > 0) {
      for (const id of ui.customSelected) h = Math.imul(h ^ (id + 17), 16777619);
    }
    return `${ui.mapmode || 'political'}|${ui.mode}|${state.playerId}|${ui.customColor || ''}|${cCount}|${state.turn}|${h >>> 0}`;
  }

  _ensureFillCache(state, ui) {
    const key = this._computeFillCacheKey(state, ui);
    if (key === this._fillCacheKey) return;
    this._fillCacheKey = key;

    const c = this.fillCacheCanvas;
    const ctx = c.getContext('2d');
    const sc = this.cacheScale;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.save();
    ctx.scale(sc, sc);

    for (const lm of this.landmasses) {
      ctx.save();
      ctx.clip(lm.path);

      for (const p of state.provinces) {
        if ((p.landId || 0) !== lm.id) continue;
        const path = this.provPaths[p.id];
        ctx.fillStyle = this._getProvinceColor(p, state, ui);
        ctx.fill(path);

        if (p.controller !== p.owner && ui.mapmode === 'political') {
          ctx.fillStyle = this.hatchPattern;
          ctx.fill(path);
          const capK = state.kingdoms[p.controller];
          if (capK) {
            ctx.fillStyle = hexToRgba(capK.color, 0.28);
            ctx.fill(path);
          }
        }
      }

      // Thick Kingdom International Borders (cached!)
      ctx.strokeStyle = 'rgba(20,12,6,0.92)';
      ctx.lineWidth = 2.35;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (const e of this.mapData.edges) {
        const pa = state.provinces[e[0]], pb = state.provinces[e[1]];
        if ((pa.landId || 0) !== lm.id) continue;
        const customDiff = ui.mode === 'custom' && ui.customSelected &&
          (ui.customSelected.has(pa.id) !== ui.customSelected.has(pb.id));
        if (pa.owner !== pb.owner || customDiff) {
          ctx.moveTo(e[2], e[3]);
          ctx.lineTo(e[4], e[5]);
        }
      }
      ctx.stroke();

      ctx.restore();
    }
    ctx.restore();
  }

  _buildPolyPath(pts) {
    const p = new Path2D();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) p.moveTo(pts[i][0], pts[i][1]);
      else p.lineTo(pts[i][0], pts[i][1]);
    }
    p.closePath();
    return p;
  }

  _createGrainPattern() {
    const c = document.createElement('canvas');
    c.width = 96; c.height = 96;
    const g = c.getContext('2d');
    for (let i = 0; i < 620; i++) {
      const x = Math.random() * 96, y = Math.random() * 96;
      const dark = Math.random() > 0.5;
      g.fillStyle = dark ? 'rgba(38,24,10,0.045)' : 'rgba(255,244,214,0.04)';
      g.fillRect(x, y, Math.random() * 2 + 1, Math.random() * 2 + 1);
    }
    return this.ctx.createPattern(c, 'repeat');
  }

  _createHatchPattern() {
    const c = document.createElement('canvas');
    c.width = 10; c.height = 10;
    const g = c.getContext('2d');
    g.strokeStyle = 'rgba(20,12,6,0.42)';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(-2, 10); g.lineTo(10, -2);
    g.moveTo(2, 14); g.lineTo(14, 2);
    g.stroke();
    return this.ctx.createPattern(c, 'repeat');
  }

  resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect() || { width: window.innerWidth, height: window.innerHeight };
    this.width = Math.max(300, Math.round(rect.width));
    this.height = Math.max(240, Math.round(rect.height));
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = this.width + 'px';
    this.canvas.style.height = this.height + 'px';
  }

  fitToMap(xOffsetRatio = 0) {
    const pad = xOffsetRatio > 0 ? 0.68 : 0.90;
    const sx = (this.width * pad) / this.mapData.w;
    const sy = (this.height * 0.88) / this.mapData.h;
    this.cam.zoom = Math.max(0.32, Math.min(sx, sy));
    this.cam.cx = this.mapData.w * (0.49 - xOffsetRatio);
    this.cam.cy = this.mapData.h * 0.50;
  }

  focusPoint(x, y, minZoom = 1.65) {
    this.cam.cx = x;
    this.cam.cy = y;
    this.cam.zoom = Math.max(this.cam.zoom, minZoom);
  }

  screenToMap(sx, sy) {
    return [
      (sx - this.width * 0.5) / this.cam.zoom + this.cam.cx,
      (sy - this.height * 0.5) / this.cam.zoom + this.cam.cy,
    ];
  }

  mapToScreen(mx, my) {
    return [
      (mx - this.cam.cx) * this.cam.zoom + this.width * 0.5,
      (my - this.cam.cy) * this.cam.zoom + this.height * 0.5,
    ];
  }

  panByScreen(dx, dy) {
    this.cam.cx -= dx / this.cam.zoom;
    this.cam.cy -= dy / this.cam.zoom;
    this.cam.cx = Math.max(-120, Math.min(this.mapData.w + 120, this.cam.cx));
    this.cam.cy = Math.max(-120, Math.min(this.mapData.h + 120, this.cam.cy));
  }

  zoomAt(sx, sy, factor) {
    const [bx, by] = this.screenToMap(sx, sy);
    this.cam.zoom = Math.max(0.32, Math.min(5.2, this.cam.zoom * factor));
    const [ax, ay] = this.screenToMap(sx, sy);
    this.cam.cx += bx - ax;
    this.cam.cy += by - ay;
  }

  _decodePickId(ix, iy) {
    if (ix < 0 || iy < 0 || ix >= this.pickW || iy >= this.pickH) return { id: -1, a: 0 };
    const off = (iy * this.pickW + ix) * 4;
    const data = this.pickPixels;
    const a = data[off + 3];
    if (a === 0) return { id: -1, a: 0 };
    const enc = (data[off] << 16) | (data[off + 1] << 8) | data[off + 2];
    return { id: enc - 1, a };
  }

  hitTest(sx, sy, provinces) {
    const [mx, my] = this.screenToMap(sx, sy);
    const ix = Math.floor(mx);
    const iy = Math.floor(my);
    if (ix < 0 || iy < 0 || ix >= this.pickW || iy >= this.pickH) return -1;

    // O(1) RGB color-pick from offscreen pickCanvas pixel buffer
    const { id, a } = this._decodePickId(ix, iy);
    if (a === 0) return -1;
    if (a === 255 && id >= 0 && id < provinces.length && pointInPoly(mx, my, provinces[id].poly)) {
      return id;
    }

    // Anti-aliased seam / coastline pixel: check 4-neighbors first (still O(1))
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dx, dy] of dirs) {
      const nb = this._decodePickId(ix + dx, iy + dy);
      if (nb.a === 255 && nb.id >= 0 && nb.id < provinces.length && pointInPoly(mx, my, provinces[nb.id].poly)) {
        return nb.id;
      }
    }

    // Final exact fallback only if pixel sits right on a sub-pixel coastline seam
    const lm = this.landmasses.find(l => pointInPoly(mx, my, l.pts));
    if (!lm) return -1;
    if (lm.id === 0 && this.lakeEntries.some(l => pointInPoly(mx, my, l.pts))) return -1;
    let bestId = -1, bestD = Infinity;
    for (const p of provinces) {
      if ((p.landId || 0) !== lm.id) continue;
      const dx = p.x - mx, dy = p.y - my;
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; bestId = p.id; }
    }
    return bestId;
  }

  _getProvinceColor(p, state, ui) {
    const mode = ui.mapmode || 'political';
    const customSet = ui.customSelected;
    if (ui.mode === 'custom' && customSet && customSet.has(p.id)) {
      return ui.customColor || '#b83227';
    }
    const ownerK = state.kingdoms[p.owner];
    if (mode === 'terrain') {
      return (TERRAIN_INFO[p.terrain] || TERRAIN_INFO.Plains).color;
    }
    if (mode === 'development') {
      const dev = p.tax + p.prod + p.man;
      const t = Math.max(0, Math.min(1, (dev - 4) / 16));
      const r = Math.round(135 + t * 110);
      const g = Math.round(70 + t * 155);
      const b = Math.round(52 + (1 - Math.abs(t - 0.5) * 2) * 20);
      return `rgb(${r},${g},${b})`;
    }
    if (mode === 'religion') {
      return RELIGION_COLORS[p.rel] || '#9c8c72';
    }
    if (mode === 'culture') {
      return CULTURE_COLORS[p.cul] || '#8f8470';
    }
    if (mode === 'trade') {
      return TRADE_NODES[p.trade]?.color || '#b89f6e';
    }
    if (mode === 'diplomacy') {
      const pid = state.playerId;
      const pk = state.kingdoms[pid];
      if (p.owner === pid) return '#2f8a5b';
      if (areEnemies(state, pid, p.owner)) return '#b83227';
      if (pk?.allies?.[p.owner]) return '#3d7cc4';
      if (state.kingdoms[p.owner]?.vassalOf === pid) return '#4ea3a8';
      if (pk?.claims?.[p.id]) return '#d99e36';
      const op = pk?.relations?.[p.owner] || 0;
      if (op > 35) return '#75a365';
      if (op < -35) return '#ab6052';
      return '#b8ab92';
    }
    // Political default
    return ownerK ? ownerK.color : '#8b7b62';
  }

  render(state, ui) {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // 1. Deep Cartographic Ocean Backdrop
    const grad = ctx.createRadialGradient(
      this.width * 0.45, this.height * 0.45, 40,
      this.width * 0.5, this.height * 0.5, Math.max(this.width, this.height) * 0.85
    );
    grad.addColorStop(0, '#2c5369');
    grad.addColorStop(0.55, '#1f3e52');
    grad.addColorStop(1, '#142938');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Enter map camera transform
    ctx.save();
    ctx.translate(this.width * 0.5, this.height * 0.5);
    ctx.scale(this.cam.zoom, this.cam.zoom);
    ctx.translate(-this.cam.cx, -this.cam.cy);

    const z = this.cam.zoom;
    const invZ = 1 / z;

    // 2. Subtle Nautical Rhumb Lines & Compass Roses
    this._drawOceanChart(ctx, invZ);

    // 3. Cached Offscreen Landmass Layers (O(1) blits for silky 60fps pan/zoom!)
    this._ensureFillCache(state, ui);
    ctx.drawImage(this.staticShelfCanvas, 0, 0, this.mapData.w, this.mapData.h);
    ctx.drawImage(this.fillCacheCanvas, 0, 0, this.mapData.w, this.mapData.h);
    ctx.drawImage(this.staticGeoCanvas, 0, 0, this.mapData.w, this.mapData.h);

    // 4. Lightweight Dynamic Highlights (hover, selected, custom brush, peace targets)
    this._drawDynamicHighlights(ctx, state, ui, invZ);

    // 5. Sea Lanes & Strait Crossings (Rama Setu, Bay of Bengal, Arabian Sea)
    this._drawSeaLanes(ctx, state, invZ);

    // 6. Trade Node Arrows & Medallions (in Trade Mapmode)
    if (ui.mapmode === 'trade') {
      this._drawTradeOverlay(ctx, invZ);
    }

    // 7. Kingdom Political Labels (sized to realm span, clean parchment halo!)
    if (ui.mapmode === 'political' || ui.mapmode === 'diplomacy' || ui.mode === 'pick' || ui.mode === 'custom') {
      this._drawKingdomLabels(ctx, state, ui, z);
    }

    // 8. City Dots, Capitals, Sacred Centers, Forts, Siege Rings & Hover Labels
    this._drawLandmarks(ctx, state, ui, z, invZ);

    // 9. Reachable Army Move Highlights
    if (ui.mode === 'play' && ui.selectedArmyId) {
      this._drawArmyMoveTargets(ctx, state, ui, invZ);
    }

    // 10. Animated Army Banners
    if (ui.mode === 'play') {
      this._drawArmies(ctx, state, ui, invZ, z);
    }

    ctx.restore();
  }

  _drawOceanChart(ctx, invZ) {
    ctx.save();
    ctx.strokeStyle = 'rgba(205,220,230,0.065)';
    ctx.lineWidth = Math.max(0.6, invZ);
    const roses = [
      { x: 1656, y: 1357, r: 44 },
      { x: 2256, y: 1357, r: 40 },
      { x: 2790, y: 1357, r: 38 },
      { x: 79, y: 643, r: 34 },
      { x: 380, y: 1120, r: 36 },
    ];
    for (const rose of roses) {
      for (let i = 0; i < 16; i++) {
        const ang = (i * Math.PI) / 8;
        ctx.beginPath();
        ctx.moveTo(rose.x, rose.y);
        ctx.lineTo(rose.x + Math.cos(ang) * 2800, rose.y + Math.sin(ang) * 2800);
        ctx.stroke();
      }
      // Subtle compass rose medallion
      ctx.save();
      ctx.translate(rose.x, rose.y);
      ctx.strokeStyle = 'rgba(232,208,154,0.22)';
      ctx.lineWidth = 1.2 * Math.max(0.7, invZ);
      ctx.beginPath(); ctx.arc(0, 0, rose.r, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, rose.r * 0.82, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        const len = i % 2 === 0 ? rose.r * 0.92 : rose.r * 0.62;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(232,208,154,0.25)' : 'rgba(232,208,154,0.12)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a - 0.14) * rose.r * 0.2, Math.sin(a - 0.14) * rose.r * 0.2);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.lineTo(Math.cos(a + 0.14) * rose.r * 0.2, Math.sin(a + 0.14) * rose.r * 0.2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Sea labels (positioned cleanly for 3000 x 1486 Natural Earth)
    ctx.fillStyle = 'rgba(218,225,222,0.22)';
    ctx.font = `italic 600 24px "Palatino Linotype", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('ARABIAN SEA', 1658, 1220);
    ctx.fillText('BAY OF BENGAL', 2212, 1240);
    ctx.fillText('SOUTH CHINA SEA', 2772, 1214);
    ctx.fillText('ATLANTIC OCEAN', 100, 415);
    ctx.font = `italic 600 22px "Palatino Linotype", Georgia, serif`;
    ctx.fillText('INDIAN OCEAN', 1984, 1450);
    ctx.font = `italic 600 18px "Palatino Linotype", Georgia, serif`;
    ctx.fillText('BLACK SEA', 939, 506);
    ctx.fillText('NORTH SEA', 306, 184);
    ctx.font = `italic 600 16px "Palatino Linotype", Georgia, serif`;
    ctx.fillText('MEDITERRANEAN', 655, 725);
    ctx.fillText('SEA', 655, 743);
    ctx.font = `italic 600 14px "Palatino Linotype", Georgia, serif`;
    ctx.fillText('BALTIC SEA', 607, 152);
    ctx.fillText('WEST MED', 328, 616);
    ctx.font = `italic 600 17px "Palatino Linotype", Georgia, serif`;
    ctx.fillText('ANDAMAN SEA', 2383, 1354);
    ctx.fillText('EAST CHINA SEA', 2877, 916);
    ctx.font = `italic 600 15px "Palatino Linotype", Georgia, serif`;
    ctx.fillText('YELLOW SEA', 2798, 700);
    ctx.font = `italic 600 13px "Palatino Linotype", Georgia, serif`;
    ctx.fillText('GULF OF OMAN', 1545, 1007);
    ctx.fillText('GULF OF ADEN', 1315, 1334);
    ctx.save();
    ctx.translate(571, 527);
    ctx.rotate(0.76);
    ctx.font = `italic 600 10px "Palatino Linotype", Georgia, serif`;
    ctx.fillText('ADRIATIC', 0, 0);
    ctx.restore();
    ctx.save();
    ctx.translate(1083, 1085);
    ctx.rotate(0.96);
    ctx.font = `italic 600 14px "Palatino Linotype", Georgia, serif`;
    ctx.fillText('RED SEA', 0, 0);
    ctx.restore();
    ctx.save();
    ctx.translate(1367, 934);
    ctx.rotate(0.45);
    ctx.font = `italic 600 11px "Palatino Linotype", Georgia, serif`;
    ctx.fillText('PERSIAN GULF', 0, 0);
    ctx.restore();
    ctx.restore();
  }

  _drawDynamicHighlights(ctx, state, ui, invZ) {
    ctx.save();
    for (const lm of this.landmasses) {
      ctx.save();
      ctx.clip(lm.path);

      if (ui.mode === 'custom' && ui.customSelected?.size) {
        ctx.strokeStyle = 'rgba(255,236,168,0.85)';
        ctx.lineWidth = Math.max(1.2, 2.0 * invZ);
        for (const id of ui.customSelected) {
          const p = state.provinces[id];
          if (p && (p.landId || 0) === lm.id) ctx.stroke(this.provPaths[id]);
        }
      }
      if (ui.peaceSelectedProvs?.size) {
        ctx.fillStyle = 'rgba(244,208,104,0.45)';
        for (const id of ui.peaceSelectedProvs) {
          const p = state.provinces[id];
          if (p && (p.landId || 0) === lm.id) ctx.fill(this.provPaths[id]);
        }
      }
      if (ui.hoverProvId >= 0 && ui.hoverProvId !== ui.selectedProvId) {
        const hp = state.provinces[ui.hoverProvId];
        if (hp && (hp.landId || 0) === lm.id) {
          ctx.fillStyle = 'rgba(255,244,210,0.20)';
          ctx.fill(this.provPaths[hp.id]);
        }
      }
      if (ui.selectedProvId >= 0) {
        const sp = state.provinces[ui.selectedProvId];
        if (sp && (sp.landId || 0) === lm.id) {
          ctx.fillStyle = 'rgba(255,244,196,0.26)';
          ctx.fill(this.provPaths[sp.id]);
          ctx.strokeStyle = '#f7e1a1';
          ctx.lineWidth = Math.max(1.8, 2.8 * invZ);
          ctx.stroke(this.provPaths[sp.id]);
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  _drawSeaLanes(ctx, state, invZ) {
    const lanes = this.mapData.seaLanes || [];
    if (!lanes.length) return;
    ctx.save();
    for (const [a, b, kind] of lanes) {
      const pa = state.provinces[a];
      const pb = state.provinces[b];
      if (!pa || !pb) continue;
      ctx.beginPath();
      if (kind === 'strait') {
        ctx.strokeStyle = 'rgba(242,223,179,0.85)';
        ctx.lineWidth = Math.max(1.0, 1.8 * invZ);
        ctx.setLineDash([4 * invZ, 3 * invZ]);
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
      } else {
        ctx.strokeStyle = 'rgba(242,223,179,0.52)';
        ctx.lineWidth = Math.max(1.0, 1.6 * invZ);
        ctx.setLineDash([7 * invZ, 5 * invZ]);
        const mx = (pa.x + pb.x) * 0.5;
        const arc = pa.name === 'Hormuz' ? 62 : (pa.name === 'Nagapattinam' ? 88 : 20);
        const my = (pa.y + pb.y) * 0.5 + arc;
        ctx.moveTo(pa.x, pa.y);
        ctx.quadraticCurveTo(mx, my, pb.x, pb.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawTradeOverlay(ctx, invZ) {
    ctx.save();
    for (const node of Object.values(TRADE_NODES)) {
      for (const targetId of node.feeds) {
        const dest = TRADE_NODES[targetId];
        if (!dest) continue;
        ctx.strokeStyle = 'rgba(255,232,168,0.75)';
        ctx.lineWidth = Math.max(1.8, 3.2 * invZ);
        ctx.setLineDash([7 * invZ, 5 * invZ]);
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        const mx = (node.x + dest.x) * 0.5;
        const my = (node.y + dest.y) * 0.5 + 32;
        ctx.quadraticCurveTo(mx, my, dest.x, dest.y);
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);
    for (const node of Object.values(TRADE_NODES)) {
      ctx.fillStyle = '#241a11';
      ctx.strokeStyle = '#e8c468';
      ctx.lineWidth = 2 * invZ;
      ctx.beginPath();
      ctx.arc(node.x, node.y, 13 * Math.pow(invZ, 0.5), 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f5e4b8';
      ctx.strokeStyle = 'rgba(18,12,6,0.92)';
      ctx.lineWidth = Math.max(2.2, 3.2 * Math.pow(invZ, 0.45));
      ctx.font = `bold ${Math.max(8.5, 11 * Math.pow(invZ, 0.45))}px "Palatino Linotype", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.strokeText(node.name, node.x, node.y + 23 * Math.pow(invZ, 0.5));
      ctx.fillText(node.name, node.x, node.y + 23 * Math.pow(invZ, 0.5));
    }
    ctx.restore();
  }

  _drawKingdomLabels(ctx, state, ui, z) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const groups = {};
    for (const p of state.provinces) {
      const gid = (ui.mode === 'custom' && ui.customSelected?.has(p.id)) ? '__custom__' : p.owner;
      if (!groups[gid]) groups[gid] = { sx: 0, sy: 0, minX: 1e9, maxX: -1e9, minY: 1e9, maxY: -1e9, n: 0 };
      const g = groups[gid];
      g.sx += p.x; g.sy += p.y; g.n++;
      if (p.x < g.minX) g.minX = p.x;
      if (p.x > g.maxX) g.maxX = p.x;
      if (p.y < g.minY) g.minY = p.y;
      if (p.y > g.maxY) g.maxY = p.y;
    }

    const sorted = Object.entries(groups).sort((a, b) => {
      if (a[0] === '__custom__') return -1;
      if (b[0] === '__custom__') return 1;
      return b[1].n - a[1].n;
    });
    const placed = [];

    for (const [gid, g] of sorted) {
      if (g.n === 0) continue;
      const isCustom = gid === '__custom__';
      const k = isCustom ? { name: ui.customName || 'Your Kingdom' } : state.kingdoms[gid];
      if (!k) continue;
      const span = Math.max(g.maxX - g.minX, g.maxY - g.minY);
      if (!isCustom && g.n <= 6 && z < 1.25) continue;
      if (!isCustom && g.n <= 11 && z < 0.78) continue;

      const cx = g.sx / g.n;
      const cy = g.sy / g.n;
      const baseSize = Math.max(7.2, Math.min(16, span * 0.088));
      const shortName = k.name.replace(' Kingdom', '').replace(' Sultanate', '').replace(' Dynasty', '').replace(' Empire', '').toUpperCase();
      ctx.font = `700 ${baseSize.toFixed(1)}px "Palatino Linotype", Georgia, serif`;
      const tw = ctx.measureText(shortName).width + 6;
      const th = baseSize + 4;
      const box = [cx - tw / 2, cy - th / 2, cx + tw / 2, cy + th / 2];
      const overlaps = !isCustom && placed.some(b => !(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3]));
      if (overlaps && z < 1.6) continue;
      placed.push(box);

      ctx.lineWidth = Math.max(1.8, baseSize * 0.25);
      ctx.strokeStyle = 'rgba(20,12,6,0.84)';
      ctx.fillStyle = isCustom ? '#ffe89c' : 'rgba(255,246,224,0.92)';
      ctx.strokeText(shortName, cx, cy);
      ctx.fillText(shortName, cx, cy);
    }
    ctx.restore();
  }

  _drawLandmarks(ctx, state, ui, z, invZ) {
    ctx.save();
    for (const p of state.provinces) {
      // Capitals get gold crown dot
      if (p.isCapital) {
        ctx.fillStyle = '#f5d273';
        ctx.strokeStyle = '#1d130b';
        ctx.lineWidth = Math.max(0.8, 1.3 * invZ);
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(2.6, 3.6 * Math.pow(invZ, 0.55)), 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else if (p.sacred && z >= 0.85) {
        ctx.fillStyle = '#f2c15c';
        ctx.strokeStyle = '#5e211a';
        ctx.lineWidth = 1 * invZ;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2 * Math.pow(invZ, 0.5), 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else if (p.fort > 0 && z >= 1.1) {
        const s = 2.6 * Math.pow(invZ, 0.45);
        ctx.fillStyle = '#ded4be';
        ctx.strokeStyle = '#1d130b';
        ctx.lineWidth = 0.8 * invZ;
        ctx.fillRect(p.x - s, p.y - s, s * 2, s * 2);
        ctx.strokeRect(p.x - s, p.y - s, s * 2, s * 2);
      }

      // Province name labels appear cleanly when zoomed in!
      if ((z >= 1.65 && p.id !== ui.selectedProvId) || (z >= 1.0 && p.isCapital)) {
        ctx.font = `${p.isCapital ? '600' : '500'} ${Math.max(5.5, 8.2 * Math.pow(invZ, 0.55))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255,248,228,0.92)';
        ctx.strokeStyle = 'rgba(18,10,4,0.82)';
        ctx.lineWidth = 1.9 * Math.pow(invZ, 0.55);
        const ly = p.y + (p.isCapital ? 10 : 8) * Math.pow(invZ, 0.5);
        ctx.strokeText(p.name, p.x, ly);
        ctx.fillText(p.name, p.x, ly);
      }

      // Active Siege ring indicator
      if (p.siege) {
        const frac = Math.min(1, p.siege.progress / Math.max(1, p.siege.needed));
        const r = 9 * Math.pow(invZ, 0.55);
        ctx.strokeStyle = 'rgba(20,12,6,0.75)';
        ctx.lineWidth = 3 * invZ;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#e85b42';
        ctx.lineWidth = 2.2 * invZ;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();
  }

  _drawArmyMoveTargets(ctx, state, ui, invZ) {
    const army = state.armies.find(a => a.id === ui.selectedArmyId);
    if (!army || army.movesLeft < 0.6 || army.owner !== state.playerId) return;
    const cur = state.provinces[army.provId];
    if (!cur) return;
    ctx.save();
    for (const adjId of cur.adj) {
      const np = state.provinces[adjId];
      const allowed = np.owner === army.owner || np.controller === army.owner ||
        state.kingdoms[np.owner]?.vassalOf === army.owner ||
        state.kingdoms[army.owner]?.allies?.[np.owner] ||
        areEnemies(state, army.owner, np.owner) || np.owner === 'rebels';
      if (!allowed) continue;
      const isFoe = areEnemies(state, army.owner, np.controller) || np.owner === 'rebels';
      ctx.strokeStyle = isFoe ? '#ff6a4f' : '#ffe38c';
      ctx.lineWidth = Math.max(1.8, 2.8 * invZ);
      ctx.beginPath();
      ctx.moveTo(cur.x, cur.y);
      ctx.lineTo(np.x, np.y);
      ctx.stroke();

      ctx.fillStyle = isFoe ? 'rgba(235,74,50,0.45)' : 'rgba(255,227,140,0.45)';
      ctx.beginPath();
      ctx.arc(np.x, np.y, 7 * Math.pow(invZ, 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawArmies(ctx, state, ui, invZ, z) {
    // Group armies by province so banners stack cleanly
    const byProv = {};
    for (const a of state.armies) {
      if (!byProv[a.provId]) byProv[a.provId] = [];
      byProv[a.provId].push(a);
    }
    ctx.save();
    for (const [pidStr, list] of Object.entries(byProv)) {
      const p = state.provinces[Number(pidStr)];
      if (!p) continue;
      list.forEach((a, idx) => {
        const men = totalSoldiers(a.units);
        const label = men >= 1000 ? `${(men / 1000).toFixed(1)}k` : String(men);
        const k = a.owner === 'rebels' ? { color: '#2b2220' } : state.kingdoms[a.owner];
        const isPlayer = a.owner === state.playerId;
        const isSelected = a.id === ui.selectedArmyId;
        const bx = p.x + idx * 11 * Math.pow(invZ, 0.55);
        const by = p.y - 10 * Math.pow(invZ, 0.55) - idx * 8 * Math.pow(invZ, 0.55);
        const w = Math.max(24, 30 * Math.pow(invZ, 0.55));
        const h = Math.max(11, 13.5 * Math.pow(invZ, 0.55));

        // Shadow & banner body
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(bx - w / 2 + 1.2 * invZ, by - h / 2 + 1.5 * invZ, w, h);

        ctx.fillStyle = isSelected ? '#f5e1a4' : (k?.color || '#4a3d31');
        ctx.strokeStyle = isSelected ? '#ffffff' : (isPlayer ? '#f7d779' : (a.owner === 'rebels' ? '#d9483b' : '#1a110a'));
        ctx.lineWidth = (isSelected ? 2.2 : 1.4) * Math.pow(invZ, 0.55);
        ctx.fillRect(bx - w / 2, by - h / 2, w, h);
        ctx.strokeRect(bx - w / 2, by - h / 2, w, h);

        // Moves pip (green dot if player army still has moves!)
        if (isPlayer && a.movesLeft >= 0.8) {
          ctx.fillStyle = '#5ee88c';
          ctx.beginPath();
          ctx.arc(bx - w / 2 + 3.2 * Math.pow(invZ, 0.55), by, 2.1 * Math.pow(invZ, 0.55), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.font = `700 ${Math.max(7.2, 8.8 * Math.pow(invZ, 0.55))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isSelected ? '#1a120a' : '#fff8ea';
        ctx.fillText(label, bx + (isPlayer ? 1.5 * Math.pow(invZ, 0.55) : 0), by + 0.5);

        // Tiny morale bar underneath
        const mf = Math.max(0, Math.min(1, a.morale / 100));
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(bx - w / 2, by + h / 2 + 1 * invZ, w, 2.2 * Math.pow(invZ, 0.55));
        ctx.fillStyle = mf > 0.6 ? '#54c96b' : (mf > 0.35 ? '#e0b03b' : '#db4b3b');
        ctx.fillRect(bx - w / 2, by + h / 2 + 1 * invZ, w * mf, 2.2 * Math.pow(invZ, 0.55));
      });
    }
    ctx.restore();
  }
}
