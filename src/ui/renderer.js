// ---------------------------------------------------------------------------
// MANDALA 1100 v2.6 — High-FPS Cartographic Canvas 2D Renderer (6,213 Provinces — Old World, Middle-earth, Westeros & Globe)
// Natural Earth global projection · Multi-landmass islands · Inland seas · O(1) RGB color-picking
// ---------------------------------------------------------------------------
import {
  CULTURE_COLORS, RELIGION_COLORS, TERRAIN_INFO, TRADE_NODES, projectLL,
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

    // Camera in map coordinates (center cx, cy, zoom scale) + smooth glide target
    this.cam = { cx: mapData.w * 0.49, cy: mapData.h * 0.50, zoom: 1.0 };
    this.targetCam = null;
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

    // Offscreen Canvas Cache (smooth pan/zoom across 6,213+ provinces!)
    this.cacheScale = 1.0;
    this.staticShelfCanvas = this._makeOffscreen(1.0);
    this.staticGeoCanvas = this._makeOffscreen(this.cacheScale);
    this.fillCacheCanvas = this._makeOffscreen(this.cacheScale);
    this.pickCanvas = this._makeOffscreen(1.0);
    this._fillCacheKey = '';
    this.pulses = []; // [{ x, y, color, label, t, maxT }]
    this.armyAnim = new Map(); // armyId -> { fx, fy, tx, ty, t }
    this._tradeAnimT = 0;
    this.miniBaseCanvas = document.createElement('canvas');
    this.miniBaseCanvas.width = 216;
    this.miniBaseCanvas.height = Math.round(216 * (mapData.h / mapData.w));
    this._miniFillKey = '';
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
    ctx.lineJoin = 'round';
    // Outer deep drop shadow
    ctx.shadowColor = 'rgba(6,15,24,0.72)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#2d5c73';
    ctx.strokeStyle = 'rgba(68,126,152,0.42)';
    ctx.lineWidth = 22;
    for (const lm of this.landmasses) ctx.stroke(lm.path);
    ctx.shadowColor = 'transparent';
    // Mid turquoise bathymetry band
    ctx.strokeStyle = 'rgba(90,156,178,0.52)';
    ctx.lineWidth = 12;
    for (const lm of this.landmasses) ctx.stroke(lm.path);
    // Sunlit shallow coastal shoal halo
    ctx.strokeStyle = 'rgba(148,205,216,0.34)';
    ctx.lineWidth = 5;
    for (const lm of this.landmasses) ctx.stroke(lm.path);
    ctx.fillStyle = '#3a687d';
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

      // Static hand-drawn terrain glyphs (illuminated mountains, hills, canopies, desert dunes)
      for (const p of this.mapData.provinces) {
        if ((p.lk || 0) !== lm.id) continue;
        if (p.t === 'Mountains') {
          // Sunlit west slope + ink-shaded east ridge
          ctx.fillStyle = 'rgba(246,236,214,0.28)';
          ctx.beginPath();
          ctx.moveTo(p.x - 9, p.y + 4); ctx.lineTo(p.x - 2, p.y - 6.5); ctx.lineTo(p.x - 1, p.y + 4);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(40,26,14,0.22)';
          ctx.beginPath();
          ctx.moveTo(p.x - 2, p.y - 6.5); ctx.lineTo(p.x + 5, p.y + 4); ctx.lineTo(p.x - 1, p.y + 4);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(34,24,14,0.42)';
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(p.x - 9, p.y + 4); ctx.lineTo(p.x - 2, p.y - 6.5); ctx.lineTo(p.x + 5, p.y + 4);
          ctx.moveTo(p.x - 1, p.y + 5); ctx.lineTo(p.x + 6, p.y - 4.5); ctx.lineTo(p.x + 12, p.y + 5);
          ctx.stroke();
        } else if (p.t === 'Hills') {
          ctx.strokeStyle = 'rgba(34,24,14,0.24)';
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.arc(p.x - 2, p.y + 6, 6.2, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(p.x + 4, p.y + 8, 4.5, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
        } else if (p.t === 'Forest' || p.t === 'Jungle') {
          ctx.fillStyle = p.t === 'Jungle' ? 'rgba(12,38,16,0.24)' : 'rgba(20,42,20,0.18)';
          ctx.beginPath();
          ctx.arc(p.x - 4.8, p.y + 4.8, 2.3, 0, Math.PI * 2);
          ctx.arc(p.x + 0.2, p.y + 3.2, 2.0, 0, Math.PI * 2);
          ctx.arc(p.x + 4.6, p.y + 5.8, 1.9, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.t === 'Desert') {
          ctx.strokeStyle = 'rgba(120,82,36,0.16)';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(p.x - 6, p.y + 4); ctx.quadraticCurveTo(p.x, p.y + 1.5, p.x + 6, p.y + 4);
          ctx.stroke();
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
      const [casX, casY] = projectLL(50.65, 41.47, this.mapData.proj);
      const [aralX, aralY] = projectLL(59.91, 44.79, this.mapData.proj);
      const [vicX, vicY] = projectLL(33.0, -1.1, this.mapData.proj);
      const [chadX, chadY] = projectLL(14.1, 13.0, this.mapData.proj);
      const [supX, supY] = projectLL(-88.0, 47.4, this.mapData.proj);
      ctx.fillStyle = 'rgba(218,225,222,0.30)';
      ctx.textAlign = 'center';
      ctx.font = `italic 600 13px "Palatino Linotype", Georgia, serif`;
      ctx.fillText('CASPIAN', casX, casY - 7);
      ctx.fillText('SEA', casX, casY + 8);
      ctx.font = `italic 600 10px "Palatino Linotype", Georgia, serif`;
      ctx.fillText('ARAL', aralX, aralY);
      ctx.font = `italic 600 9px "Palatino Linotype", Georgia, serif`;
      ctx.fillText('LAKE', vicX, vicY - 4);
      ctx.fillText('VICTORIA', vicX, vicY + 6);
      ctx.fillText('CHAD', chadX, chadY);
      ctx.fillText('SUPERIOR', supX, supY);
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
    const warKey = (state.wars || []).map(w => `${w.id}:${w.attackers.join(',')}-${w.defenders.join(',')}`).join(';');
    const cCount = (ui.mode === 'custom' && ui.customSelected) ? ui.customSelected.size : -1;
    if (cCount > 0) {
      for (const id of ui.customSelected) h = Math.imul(h ^ (id + 17), 16777619);
    }
    return `${ui.mapmode || 'political'}|${ui.mode}|${state.playerId}|${ui.customColor || ''}|${cCount}|${state.turn}|${warKey}|${h >>> 0}`;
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

      // Thick Kingdom International Borders + Subtle Player Gold Inner Rim (cached!)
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

      if (ui.mode === 'play' && (ui.mapmode === 'political' || ui.mapmode === 'diplomacy')) {
        ctx.strokeStyle = 'rgba(246,214,126,0.58)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (const e of this.mapData.edges) {
          const pa = state.provinces[e[0]], pb = state.provinces[e[1]];
          if ((pa.landId || 0) !== lm.id) continue;
          const aMe = pa.owner === state.playerId, bMe = pb.owner === state.playerId;
          if (aMe !== bMe) {
            ctx.moveTo(e[2], e[3]);
            ctx.lineTo(e[4], e[5]);
          }
        }
        ctx.stroke();

        // Subtle crimson frontier line against active war enemies
        if (state.wars && state.wars.length) {
          ctx.strokeStyle = 'rgba(235,78,56,0.75)';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (const e of this.mapData.edges) {
            const pa = state.provinces[e[0]], pb = state.provinces[e[1]];
            if ((pa.landId || 0) !== lm.id) continue;
            const aWar = areEnemies(state, state.playerId, pa.owner);
            const bWar = areEnemies(state, state.playerId, pb.owner);
            if ((pa.owner === state.playerId && bWar) || (pb.owner === state.playerId && aWar)) {
              ctx.moveTo(e[2], e[3]);
              ctx.lineTo(e[4], e[5]);
            }
          }
          ctx.stroke();
        }
      }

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
    const pad = xOffsetRatio > 0 ? 0.72 : 0.92;
    const sx = (this.width * pad) / this.mapData.w;
    const sy = (this.height * 0.92) / this.mapData.h;
    this.cam.zoom = Math.max(0.18, Math.min(sx, sy));
    this.cam.cx = this.mapData.w * (0.49 - xOffsetRatio);
    this.cam.cy = this.mapData.h * 0.44;
    this.targetCam = null;
  }

  focusPoint(x, y, minZoom = 1.65, instant = false) {
    const tz = Math.max(this.cam.zoom, minZoom);
    if (instant) {
      this.cam.cx = x;
      this.cam.cy = y;
      this.cam.zoom = tz;
      this.targetCam = null;
    } else {
      this.targetCam = { cx: x, cy: y, zoom: Math.min(6.0, tz) };
    }
  }

  addPulse(x, y, color = '#f0cf7d', label = '') {
    this.pulses.push({ x, y, color, label, t: 0, maxT: 48 });
  }

  animateArmyMove(armyId, fromP, toP) {
    if (!fromP || !toP) return;
    this.armyAnim.set(armyId, { fx: fromP.x, fy: fromP.y, tx: toP.x, ty: toP.y, t: 0 });
  }

  hasActiveFX(ui) {
    if (this.pulses.length > 0 || this.armyAnim.size > 0) return 'fast';
    if (ui.mapmode === 'trade') return 'slow';
    return null;
  }

  stepCamera() {
    if (!this.targetCam) return false;
    const k = 0.20;
    const dx = this.targetCam.cx - this.cam.cx;
    const dy = this.targetCam.cy - this.cam.cy;
    const dz = this.targetCam.zoom - this.cam.zoom;
    if (Math.abs(dx) < 0.8 && Math.abs(dy) < 0.8 && Math.abs(dz) < 0.008) {
      this.cam.cx = this.targetCam.cx;
      this.cam.cy = this.targetCam.cy;
      this.cam.zoom = this.targetCam.zoom;
      this.targetCam = null;
      return false;
    }
    this.cam.cx += dx * k;
    this.cam.cy += dy * k;
    this.cam.zoom += dz * k;
    return true;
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
    this.targetCam = null;
    this.cam.cx -= dx / this.cam.zoom;
    this.cam.cy -= dy / this.cam.zoom;
    this.cam.cx = Math.max(-120, Math.min(this.mapData.w + 120, this.cam.cx));
    this.cam.cy = Math.max(-120, Math.min(this.mapData.h + 120, this.cam.cy));
  }

  zoomAt(sx, sy, factor) {
    this.targetCam = null;
    const [bx, by] = this.screenToMap(sx, sy);
    this.cam.zoom = Math.max(0.18, Math.min(6.0, this.cam.zoom * factor));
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
    if ((lm.id === 0 || lm.id === 35) && this.lakeEntries.some(l => pointInPoly(mx, my, l.pts))) return -1;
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

    // 7. Kingdom Political Labels (smoothly fade out at high zoom so they never clash with province names)
    this._kingdomLabelRects = [];
    this._kingdomLabelNames = new Set();
    if (ui.mapmode === 'political' || ui.mapmode === 'diplomacy' || ui.mode === 'pick' || ui.mode === 'custom') {
      this._drawKingdomLabels(ctx, state, ui, z);
    }

    // 8. City Dots, Capitals, Sacred Centers, Forts & Siege Rings (markers only; labels drawn in crisp screen space)
    this._drawLandmarks(ctx, state, ui, z, invZ);

    // 9. Reachable Army Move Highlights
    if (ui.mode === 'play' && ui.selectedArmyId) {
      this._drawArmyMoveTargets(ctx, state, ui, invZ);
    }

    // 10. Animated Army Banners
    if (ui.mode === 'play') {
      this._drawArmies(ctx, state, ui, invZ, z);
    }

    // 10b. Map Action Pulse Rings (Capture, Core, Build, Liberate!)
    if (this.pulses.length) {
      this._drawPulses(ctx, invZ);
    }

    ctx.restore();

    // 11. Screen-Space Province Labels (LOD tiers, priority sort, AABB collision, crisp 9-10px, hovered/selected on top)
    this._drawProvinceLabels(ctx, state, ui, z);

    // 12. Subtle Seasonal Atmosphere Vignette & Monsoon Rain Sheen
    this._drawSeasonAtmosphere(ctx, state, ui);

    // 13. Delicate Illuminated Atlas Viewport Corner Brackets
    this._drawAtlasFrame(ctx);
  }

  _drawAtlasFrame(ctx) {
    const W = this.width, H = this.height;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.strokeStyle = 'rgba(240,207,125,0.20)';
    ctx.lineWidth = 1;
    const b = 18;
    // Bottom-corner delicate brass brackets (keeps top HUD unobstructed)
    ctx.beginPath();
    ctx.moveTo(6, H - 6 - b); ctx.lineTo(6, H - 6); ctx.lineTo(6 + b, H - 6);
    ctx.moveTo(W - 6, H - 6 - b); ctx.lineTo(W - 6, H - 6); ctx.lineTo(W - 6 - b, H - 6);
    ctx.stroke();
    ctx.restore();
  }

  _drawSeasonAtmosphere(ctx, state, ui) {
    if (ui.mode !== 'play') return;
    const W = this.width, H = this.height;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const isMonsoon = state.turnsPerYear === 4 && state.seasonIdx === 1;
    const isWinter = state.turnsPerYear === 4 && state.seasonIdx === 3;
    if (isMonsoon) {
      ctx.fillStyle = 'rgba(26,52,74,0.10)';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(210,235,248,0.11)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 42; i++) {
        const rx = ((i * 197 + state.turn * 73) % (W + 120)) - 60;
        const ry = ((i * 131 + state.turn * 41) % (H + 80)) - 40;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 14, ry + 34);
      }
      ctx.stroke();
    } else if (isWinter) {
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.34, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(185,212,232,0.12)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
    } else {
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.38, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(12,8,4,0.28)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  renderMinimap(miniCanvas, state, ui) {
    if (!miniCanvas) return;
    const mw = this.miniBaseCanvas.width;
    const mh = this.miniBaseCanvas.height;
    if (miniCanvas.width !== mw || miniCanvas.height !== mh) {
      miniCanvas.width = mw;
      miniCanvas.height = mh;
    }
    const key = `${this._fillCacheKey}`;
    if (key !== this._miniFillKey) {
      this._miniFillKey = key;
      const bctx = this.miniBaseCanvas.getContext('2d');
      bctx.fillStyle = '#142938';
      bctx.fillRect(0, 0, mw, mh);
      bctx.drawImage(this.fillCacheCanvas, 0, 0, mw, mh);
      bctx.strokeStyle = 'rgba(240,207,125,0.28)';
      bctx.lineWidth = 1;
      bctx.strokeRect(0.5, 0.5, mw - 1, mh - 1);
    }
    const ctx = miniCanvas.getContext('2d');
    ctx.drawImage(this.miniBaseCanvas, 0, 0);
    // Draw live viewport camera rectangle
    const sx = mw / this.mapData.w;
    const sy = mh / this.mapData.h;
    const [x1, y1] = this.screenToMap(0, 0);
    const [x2, y2] = this.screenToMap(this.width, this.height);
    const rx = Math.max(1, x1 * sx), ry = Math.max(1, y1 * sy);
    const rw = Math.max(6, Math.min(mw - rx - 1, (x2 - x1) * sx));
    const rh = Math.max(5, Math.min(mh - ry - 1, (y2 - y1) * sy));
    ctx.strokeStyle = '#ffe59c';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rx, ry, rw, rh);
    if (ui.mode === 'play' && state.kingdoms[state.playerId]) {
      const cap = state.provinces[state.kingdoms[state.playerId].capital];
      if (cap) {
        ctx.fillStyle = '#fff3b8';
        ctx.beginPath(); ctx.arc(cap.x * sx, cap.y * sy, 2.3, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  _drawOceanChart(ctx, invZ) {
    ctx.save();
    const proj = this.mapData.proj;
    // Faint cartographic latitude/longitude graticule lines
    ctx.strokeStyle = 'rgba(225,212,178,0.06)';
    ctx.lineWidth = Math.max(0.6, 0.8 * invZ);
    for (let lat = -45; lat <= 60; lat += 15) {
      ctx.beginPath();
      for (let lon = -175; lon <= 175; lon += 10) {
        const [gx, gy] = projectLL(lon, lat, proj);
        if (lon === -175) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
      }
      ctx.stroke();
    }
    for (let lon = -150; lon <= 150; lon += 30) {
      ctx.beginPath();
      for (let lat = -55; lat <= 65; lat += 10) {
        const [gx, gy] = projectLL(lon, lat, proj);
        if (lat === -55) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(205,220,230,0.065)';
    ctx.lineWidth = Math.max(0.6, invZ);
    const roseLL = [
      { lon: 63.48, lat: 10.49, r: 44 },
      { lon: 90.48, lat: 10.49, r: 40 },
      { lon: 114.51, lat: 10.49, r: 38 },
      { lon: -68.5, lat: 24.5, r: 42 },
      { lon: 2.0, lat: -26.0, r: 44 },
      { lon: -128.0, lat: 16.0, r: 52 },
      { lon: -133.5, lat: -36.0, r: 44 },
      { lon: 62.0, lat: -22.0, r: 46 },
      { lon: 146.0, lat: 16.0, r: 42 },
      { lon: 96.0, lat: -24.0, r: 46 },
    ];
    for (const rose of roseLL) {
      const [rx, ry] = projectLL(rose.lon, rose.lat, proj);
      for (let i = 0; i < 16; i++) {
        const ang = (i * Math.PI) / 8;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + Math.cos(ang) * 3400, ry + Math.sin(ang) * 3400);
        ctx.stroke();
      }
      // Subtle compass rose medallion
      ctx.save();
      ctx.translate(rx, ry);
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

    // Sea labels (projected dynamically via Natural Earth so expansions stay exact!)
    const seaLabel = (text, lon, lat, size, rot = 0) => {
      const [x, y] = projectLL(lon, lat, proj);
      ctx.font = `italic 600 ${size}px "Palatino Linotype", Georgia, serif`;
      if (rot) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillText(text, 0, 0);
        ctx.restore();
      } else {
        ctx.fillText(text, x, y);
      }
    };
    ctx.fillStyle = 'rgba(218,225,222,0.22)';
    ctx.textAlign = 'center';
    seaLabel('ARABIAN SEA', 63.99, 15.78, 24);
    seaLabel('BAY OF BENGAL', 88.98, 15.01, 24);
    seaLabel('SOUTH CHINA SEA', 114.49, 16.01, 22);
    seaLabel('NORTH ATLANTIC', -24.50, 51.50, 20);
    seaLabel('SUNSET SEA', -69.50, 21.50, 14);
    seaLabel('SOUTH ATLANTIC', 2.00, -18.00, 22);
    seaLabel('GULF OF MEXICO', -90.00, 24.80, 14);
    seaLabel('CARIBBEAN SEA', -73.00, 15.00, 14);
    seaLabel('NORTH PACIFIC', -144.00, 24.00, 30);
    seaLabel('SOUTH PACIFIC', -134.50, -42.00, 22);
    seaLabel('BERING STRAIT', -168.00, 62.00, 11);
    seaLabel('BERING STRAIT', 164.00, 56.00, 11);
    seaLabel('GULF OF GUINEA', 2.00, 1.00, 16);
    seaLabel('MOZAMBIQUE CHANNEL', 40.50, -18.50, 12, -1.05);
    seaLabel('INDIAN OCEAN', 78.00, -18.00, 28);
    seaLabel('PACIFIC OCEAN', 143.50, 12.00, 28);
    seaLabel('CORAL SEA', 150.50, -17.50, 18);
    seaLabel('TIMOR SEA', 124.50, -11.50, 15);
    seaLabel('ARAFURA SEA', 135.50, -9.80, 15);
    seaLabel('JAVA SEA', 111.50, -5.00, 14);
    seaLabel('PHILIPPINE SEA', 134.50, 20.50, 19);
    seaLabel('SEA OF JAPAN', 134.20, 39.20, 14);
    seaLabel('BLACK SEA', 34.18, 43.30, 18);
    seaLabel('NORTH SEA', 3.22, 56.19, 18);
    seaLabel('MEDITERRANEAN', 19.47, 34.83, 16);
    seaLabel('SEA', 19.47, 34.05, 16);
    seaLabel('BALTIC SEA', 19.41, 57.52, 14);
    seaLabel('WEST MED', 3.99, 39.03, 14);
    seaLabel('ANDAMAN SEA', 96.21, 10.61, 16);
    seaLabel('EAST CHINA SEA', 124.20, 28.50, 15);
    seaLabel('YELLOW SEA', 122.20, 35.80, 14);
    seaLabel('GREAT AUSTRALIAN BIGHT', 131.50, -37.20, 16);
    seaLabel('POLYNESIA', -176.20, -17.00, 11);
    seaLabel('TASMAN SEA', 162.00, -39.50, 14);
    seaLabel('GULF OF OMAN', 59.80, 23.99, 13);
    seaLabel('GULF OF ADEN', 48.18, 11.38, 13);
    seaLabel('ADRIATIC', 15.99, 42.48, 10, 0.76);
    seaLabel('RED SEA', 38.29, 20.98, 14, 0.96);
    seaLabel('PERSIAN GULF', 51.98, 26.79, 11, 0.45);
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
    const z = this.cam.zoom;
    ctx.save();
    // Soften long global shipping webs at world-view zoom so continents pop clearly
    ctx.globalAlpha = z < 0.62 ? 0.28 : (z < 0.95 ? 0.62 : 0.92);
    for (const [a, b, kind] of lanes) {
      const pa = state.provinces[a];
      const pb = state.provinces[b];
      if (!pa || !pb) continue;
      ctx.beginPath();
      if (kind === 'wrap') {
        const west = pa.x < pb.x ? pa : pb;
        const east = pa.x < pb.x ? pb : pa;
        const my = (west.y + east.y) * 0.5;
        ctx.strokeStyle = 'rgba(168,220,240,0.82)';
        ctx.lineWidth = Math.max(1.0, 1.8 * invZ);
        ctx.setLineDash([5 * invZ, 3.5 * invZ]);
        // Draw crisp edge exit stubs at zoomed-out world view instead of full-map laser lines
        const stub = z < 0.72 ? 85 : this.mapData.w;
        ctx.moveTo(west.x, west.y);
        ctx.lineTo(Math.max(0, west.x - stub), z < 0.72 ? west.y : my);
        ctx.moveTo(east.x, east.y);
        ctx.lineTo(Math.min(this.mapData.w, east.x + stub), z < 0.72 ? east.y : my);
      } else if (kind === 'caravan') {
        ctx.strokeStyle = 'rgba(242,196,100,0.85)';
        ctx.lineWidth = Math.max(1.1, 1.8 * invZ);
        ctx.setLineDash([5 * invZ, 3.5 * invZ]);
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
      } else if (kind === 'strait') {
        ctx.strokeStyle = 'rgba(242,223,179,0.82)';
        ctx.lineWidth = Math.max(1.0, 1.6 * invZ);
        ctx.setLineDash([4 * invZ, 3 * invZ]);
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
      } else {
        ctx.strokeStyle = 'rgba(242,223,179,0.48)';
        ctx.lineWidth = Math.max(0.9, 1.45 * invZ);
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

  _drawPulses(ctx, invZ) {
    const keep = [];
    ctx.save();
    for (const pl of this.pulses) {
      const p = pl.t / pl.maxT;
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.strokeStyle = pl.color;
      ctx.lineWidth = Math.max(1.5, 2.8 * invZ * (1 - p * 0.5));
      ctx.beginPath();
      ctx.arc(pl.x, pl.y, (8 + p * 34) * Math.pow(invZ, 0.45), 0, Math.PI * 2);
      ctx.stroke();
      if (pl.label) {
        ctx.font = `700 ${Math.max(8, 10.5 * Math.pow(invZ, 0.55))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = pl.color;
        ctx.strokeStyle = 'rgba(18,12,6,0.92)';
        ctx.lineWidth = 2.6 * Math.pow(invZ, 0.55);
        const ly = pl.y - (16 + p * 22) * Math.pow(invZ, 0.55);
        ctx.strokeText(pl.label, pl.x, ly);
        ctx.fillText(pl.label, pl.x, ly);
      }
      pl.t++;
      if (pl.t < pl.maxT) keep.push(pl);
    }
    this.pulses = keep;
    ctx.restore();
  }

  _drawTradeOverlay(ctx, invZ) {
    ctx.save();
    this._tradeAnimT = (this._tradeAnimT + 0.008) % 1;
    const proj = this.mapData.proj;
    const nodePos = {};
    for (const [id, node] of Object.entries(TRADE_NODES)) {
      nodePos[id] = (node.lon !== undefined && node.lat !== undefined)
        ? projectLL(node.lon, node.lat, proj)
        : [node.x, node.y];
    }
    for (const [nid, node] of Object.entries(TRADE_NODES)) {
      const [nx, ny] = nodePos[nid];
      for (const targetId of node.feeds) {
        if (!nodePos[targetId]) continue;
        const [dx, dy] = nodePos[targetId];
        ctx.strokeStyle = 'rgba(255,232,168,0.68)';
        ctx.lineWidth = Math.max(1.5, 2.8 * invZ);
        ctx.setLineDash([7 * invZ, 5 * invZ]);
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        const mx = (nx + dx) * 0.5;
        const my = (ny + dy) * 0.5 + 32;
        ctx.quadraticCurveTo(mx, my, dx, dy);
        ctx.stroke();
        // Animated golden caravan / dhow dot flowing along trade route
        const t = this._tradeAnimT;
        const qx = (1 - t) * (1 - t) * nx + 2 * (1 - t) * t * mx + t * t * dx;
        const qy = (1 - t) * (1 - t) * ny + 2 * (1 - t) * t * my + t * t * dy;
        ctx.setLineDash([]);
        ctx.fillStyle = '#ffe58f';
        ctx.beginPath();
        ctx.arc(qx, qy, Math.max(2.2, 3.8 * Math.pow(invZ, 0.5)), 0, Math.PI * 2);
        ctx.fill();
        ctx.setLineDash([7 * invZ, 5 * invZ]);
      }
    }
    ctx.setLineDash([]);
    for (const [nid, node] of Object.entries(TRADE_NODES)) {
      const [nx, ny] = nodePos[nid];
      ctx.fillStyle = '#241a11';
      ctx.strokeStyle = '#e8c468';
      ctx.lineWidth = 2 * invZ;
      ctx.beginPath();
      ctx.arc(nx, ny, 13 * Math.pow(invZ, 0.5), 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f5e4b8';
      ctx.strokeStyle = 'rgba(18,12,6,0.92)';
      ctx.lineWidth = Math.max(2.2, 3.2 * Math.pow(invZ, 0.45));
      ctx.font = `bold ${Math.max(8.5, 11 * Math.pow(invZ, 0.45))}px "Palatino Linotype", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.strokeText(node.name, nx, ny + 23 * Math.pow(invZ, 0.5));
      ctx.fillText(node.name, nx, ny + 23 * Math.pow(invZ, 0.5));
    }
    ctx.restore();
  }

  _drawKingdomLabels(ctx, state, ui, z) {
    // Smoothly fade out large kingdom labels between z = 1.0 and z = 1.85 so zoomed province names stay spotless
    if (z >= 1.85) return;
    const kAlpha = z <= 1.0 ? 1.0 : Math.max(0, (1.85 - z) / 0.85);

    ctx.save();
    ctx.globalAlpha = kAlpha;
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
      if (!isCustom && g.n <= 6 && z < 1.05) continue;
      if (!isCustom && g.n <= 11 && z < 0.72) continue;

      const cx = g.sx / g.n;
      const cy = g.sy / g.n;
      const [sx, sy] = this.mapToScreen(cx, cy);
      if (sx < -120 || sx > this.width + 120 || sy < -40 || sy > this.height + 40) continue;

      const baseSize = Math.max(7.2, Math.min(16, span * 0.088));
      const shortName = k.name.replace(' Kingdom', '').replace(' Sultanate', '').replace(' Dynasty', '').replace(' Empire', '').toUpperCase();
      ctx.font = `700 ${baseSize.toFixed(1)}px "Palatino Linotype", Georgia, serif`;
      const tw = ctx.measureText(shortName).width + 6;
      const th = baseSize + 4;
      const box = [cx - tw / 2, cy - th / 2, cx + tw / 2, cy + th / 2];
      // Strict AABB collision check at every zoom level
      const overlaps = !isCustom && placed.some(b => !(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3]));
      if (overlaps) continue;
      placed.push(box);
      // Save screen-space rect & short name so province labels never print over kingdom banners
      if (kAlpha > 0.25) {
        const [s1x, s1y] = this.mapToScreen(box[0], box[1]);
        const [s2x, s2y] = this.mapToScreen(box[2], box[3]);
        this._kingdomLabelRects.push([s1x - 2, s1y - 1, s2x + 2, s2y + 1]);
        this._kingdomLabelNames.add(shortName.toLowerCase());
      }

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
      // Capitals get gold crown emblem, Sacred seats get lotus halo, Forts get battlement turret!
      const sc = Math.pow(invZ, 0.55);
      if (p.isCapital) {
        ctx.fillStyle = '#f5d273';
        ctx.strokeStyle = '#1d130b';
        ctx.lineWidth = Math.max(0.8, 1.2 * invZ);
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(2.6, 3.7 * sc), 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        if (z >= 1.25) {
          const r = 3.2 * sc;
          ctx.fillStyle = '#ffe99c';
          ctx.beginPath();
          ctx.moveTo(p.x - r, p.y - r * 0.8);
          ctx.lineTo(p.x - r * 0.45, p.y - r * 1.9);
          ctx.lineTo(p.x, p.y - r * 1.15);
          ctx.lineTo(p.x + r * 0.45, p.y - r * 1.9);
          ctx.lineTo(p.x + r, p.y - r * 0.8);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
      } else if (p.sacred && z >= 0.85) {
        ctx.strokeStyle = 'rgba(245,205,98,0.65)';
        ctx.lineWidth = 1.2 * invZ;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.4 * sc, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#f2c15c';
        ctx.strokeStyle = '#5e211a';
        ctx.lineWidth = 1 * invZ;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.3 * Math.pow(invZ, 0.5), 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else if (p.fort > 0 && z >= 1.15) {
        const s = 2.8 * Math.pow(invZ, 0.45);
        ctx.fillStyle = '#e6dcc5';
        ctx.strokeStyle = '#1d130b';
        ctx.lineWidth = 0.85 * invZ;
        ctx.fillRect(p.x - s, p.y - s, s * 2, s * 2);
        ctx.strokeRect(p.x - s, p.y - s, s * 2, s * 2);
        // Tiny crenellations on forts!
        ctx.fillRect(p.x - s, p.y - s * 1.45, s * 0.65, s * 0.45);
        ctx.fillRect(p.x + s * 0.35, p.y - s * 1.45, s * 0.65, s * 0.45);
      }

      // Active Siege ring indicator + subtle rising smoke puff
      if (p.siege) {
        const frac = Math.min(1, p.siege.progress / Math.max(1, p.siege.needed));
        const r = 9 * sc;
        ctx.strokeStyle = 'rgba(20,12,6,0.75)';
        ctx.lineWidth = 3 * invZ;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#e85b42';
        ctx.lineWidth = 2.2 * invZ;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.stroke();
        // Siege smoke wisps
        const now = (performance.now ? performance.now() : 0) * 0.002;
        ctx.fillStyle = 'rgba(55,48,44,0.42)';
        ctx.beginPath(); ctx.arc(p.x + Math.sin(now + p.id) * 2 * sc, p.y - 10 * sc, 3.2 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(235,120,52,0.52)';
        ctx.beginPath(); ctx.arc(p.x + 2 * sc, p.y - 6 * sc, 1.8 * sc, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawProvinceLabels(ctx, state, ui, z) {
    // Zoom-threshold LOD:
    //   z < 0.72: only hovered/selected (plus kingdom labels dominate world view)
    //   0.72 <= z < 1.85: capitals (+ sacred seats at z >= 1.15)
    //   z >= 1.85: all province labels (collision-culled)
    const showCapitals = z >= 0.72;
    const showSacred = z >= 1.15;
    const showAll = z >= 1.85;
    const hoverId = ui.hoverProvId;
    const selId = ui.selectedProvId;
    if (!showCapitals && hoverId < 0 && selId < 0) return;

    const W = this.width;
    const H = this.height;
    const candidates = [];
    for (let i = 0; i < state.provinces.length; i++) {
      const p = state.provinces[i];
      const isHover = p.id === hoverId;
      const isSel = p.id === selId;
      let prio = -1;
      if (isHover) prio = 4;
      else if (isSel) prio = 3;
      else if (p.isCapital && showCapitals) prio = 2;
      else if (p.sacred && showSacred) prio = 1;
      else if (showAll) prio = 0;
      if (prio < 0) continue;
      // Avoid duplicating capital label directly matching an already-drawn kingdom label (e.g. POLONNARUWA / Polonnaruwa)
      if (prio === 2 && this._kingdomLabelNames && this._kingdomLabelNames.has(p.name.toLowerCase())) continue;

      const [sx, sy] = this.mapToScreen(p.x, p.y);
      if (sx < -60 || sx > W + 60 || sy < -24 || sy > H + 24) continue;
      candidates.push({ p, sx, sy, prio, dev: (p.tax || 0) + (p.prod || 0) + (p.man || 0) });
    }
    if (!candidates.length) return;

    // Priority: hovered > selected > capital > sacred > highest total dev > rest
    candidates.sort((a, b) => (b.prio - a.prio) || (b.dev - a.dev) || (a.p.id - b.p.id));

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    const placed = [];
    // Reserve active kingdom label footprints so province names NEVER clash with realm banners!
    if (this._kingdomLabelRects && this._kingdomLabelRects.length) {
      for (const kr of this._kingdomLabelRects) placed.push(kr);
    }
    // Reserve active army banner footprints in screen space so labels avoid covering troop counts
    if (ui.mode === 'play') {
      const invZ = 1 / z;
      const seenProv = new Set();
      for (const a of state.armies) {
        if (seenProv.has(a.provId)) continue;
        seenProv.add(a.provId);
        const ap = state.provinces[a.provId];
        if (!ap) continue;
        const [asx, asy] = this.mapToScreen(ap.x, ap.y - 10 * Math.pow(invZ, 0.55));
        if (asx < -40 || asx > W + 40 || asy < -25 || asy > H + 25) continue;
        const bw = Math.max(24, 30 * Math.pow(invZ, 0.55)) * z * 0.5 + 3;
        const bh = Math.max(11, 13.5 * Math.pow(invZ, 0.55)) * z * 0.5 + 3;
        placed.push([asx - bw, asy - bh, asx + bw, asy + bh]);
      }
    }

    const toDraw = [];
    for (const c of candidates) {
      const { p, sx, sy, prio } = c;
      const isTop = prio >= 3; // hovered or selected
      const fontSize = isTop ? 10.5 : (prio === 2 ? 10 : 9.5);
      const fontWeight = (prio >= 2) ? '700' : (prio === 1 ? '600' : '500');
      const font = `${fontWeight} ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.font = font;
      const textW = ctx.measureText(p.name).width;
      const padX = isTop ? 5 : 4;
      const padY = 2;
      const offY = prio === 2 ? 10 : (isTop ? 12 : 8.5);
      let lx = sx;
      let ly = sy + offY;
      if (isTop) {
        // Clamp hovered/selected label inside viewport so it never clips
        const halfW = textW * 0.5 + padX + 2;
        const halfH = fontSize * 0.5 + padY + 2;
        lx = Math.max(halfW, Math.min(W - halfW, lx));
        ly = Math.max(halfH, Math.min(H - halfH, ly));
      }
      const box = [
        lx - textW * 0.5 - padX,
        ly - fontSize * 0.5 - padY,
        lx + textW * 0.5 + padX,
        ly + fontSize * 0.5 + padY,
      ];
      if (!isTop) {
        if (box[0] < 2 || box[2] > W - 2 || box[1] < 2 || box[3] > H - 2) continue;
        let hit = false;
        for (let i = 0; i < placed.length; i++) {
          const b = placed[i];
          if (!(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3])) {
            hit = true;
            break;
          }
        }
        if (hit) continue;
      }
      placed.push(box);
      toDraw.push({ p, lx, ly, prio, font, box });
    }

    // Draw lowest priority first so selected (3) & hovered (4) always render strictly on top
    for (let i = toDraw.length - 1; i >= 0; i--) {
      const { p, lx, ly, prio, font, box } = toDraw[i];
      ctx.font = font;
      if (prio >= 3) {
        ctx.fillStyle = prio === 4 ? 'rgba(20,14,10,0.92)' : 'rgba(26,18,12,0.86)';
        ctx.strokeStyle = prio === 4 ? 'rgba(240,207,125,0.9)' : 'rgba(220,185,105,0.75)';
        ctx.lineWidth = 1;
        const bx = box[0], by = box[1], bw = box[2] - box[0], bh = box[3] - box[1];
        ctx.beginPath();
        ctx.rect(bx, by, bw, bh);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = prio === 4 ? '#ffe89c' : '#fff7dc';
        ctx.fillText(p.name, lx, ly);
      } else {
        ctx.strokeStyle = 'rgba(14,9,5,0.90)';
        ctx.lineWidth = 2.6;
        ctx.strokeText(p.name, lx, ly);
        ctx.fillStyle = prio === 2 ? '#fff4cf' : (prio === 1 ? '#f5e2a8' : 'rgba(255,248,228,0.94)');
        ctx.fillText(p.name, lx, ly);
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
      if (isFoe) ctx.strokeStyle = '#ff6a4f';
      else ctx.strokeStyle = '#ffe38c';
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

      // Show crisp move-cost badge along path when hovering an adjacent target!
      if (ui.hoverProvId === adjId) {
        const tInfo = TERRAIN_INFO[np.terrain] || TERRAIN_INFO.Plains;
        const seasonPen = state.turnsPerYear === 4 && state.seasonIdx === 1 ? 0.35 : 0;
        const mc = Math.max(0.6, tInfo.moveCost + seasonPen).toFixed(1);
        const mx = (cur.x + np.x) * 0.5, my = (cur.y + np.y) * 0.5;
        ctx.font = `700 ${Math.max(8, 10 * Math.pow(invZ, 0.55))}px system-ui, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(20,14,10,0.92)';
        ctx.fillRect(mx - 17 * Math.pow(invZ, 0.55), my - 7 * Math.pow(invZ, 0.55), 34 * Math.pow(invZ, 0.55), 14 * Math.pow(invZ, 0.55));
        ctx.fillStyle = isFoe ? '#ff9985' : '#ffe89c';
        ctx.fillText(`${mc} mv`, mx, my);
      }
    }
    ctx.restore();
  }

  _drawArmies(ctx, state, ui, invZ, z) {
    // At full-globe zoom (z < 0.62), draw subtle dots for foreign hosts and full banners only for player armies
    const showAllBanners = z >= 0.62;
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
        const isPlayer = a.owner === state.playerId;
        const k = a.owner === 'rebels' ? { color: '#2b2220' } : state.kingdoms[a.owner];
        if (!showAllBanners && !isPlayer) {
          if (z < 0.34) return;
          ctx.fillStyle = k?.color || '#4a3d31';
          ctx.strokeStyle = '#18100a';
          ctx.lineWidth = Math.max(0.6, 0.9 * invZ);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.8 * Math.pow(invZ, 0.55), 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          return;
        }
        const men = totalSoldiers(a.units);
        const label = men >= 1000 ? `${(men / 1000).toFixed(1)}k` : String(men);
        const isSelected = a.id === ui.selectedArmyId;
        let ax = p.x, ay = p.y;
        const anim = this.armyAnim.get(a.id);
        if (anim) {
          anim.t += 0.085;
          if (anim.t >= 1) {
            this.armyAnim.delete(a.id);
          } else {
            const ease = 1 - Math.pow(1 - anim.t, 3);
            ax = anim.fx + (anim.tx - anim.fx) * ease;
            ay = anim.fy + (anim.ty - anim.fy) * ease - Math.sin(anim.t * Math.PI) * 14 * Math.pow(invZ, 0.55);
          }
        }
        const bx = ax + idx * 11 * Math.pow(invZ, 0.55);
        const by = ay - 10 * Math.pow(invZ, 0.55) - idx * 8 * Math.pow(invZ, 0.55);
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

        // Moves pip / stance badge
        const pipR = 2.1 * Math.pow(invZ, 0.55);
        if (isPlayer && a.stance === 'fortify') {
          ctx.fillStyle = '#7ce8ff';
          ctx.beginPath();
          ctx.arc(bx - w / 2 + 3.2 * Math.pow(invZ, 0.55), by, pipR, 0, Math.PI * 2);
          ctx.fill();
        } else if (isPlayer && a.stance === 'raid') {
          ctx.fillStyle = '#ff9248';
          ctx.beginPath();
          ctx.arc(bx - w / 2 + 3.2 * Math.pow(invZ, 0.55), by, pipR, 0, Math.PI * 2);
          ctx.fill();
        } else if (isPlayer && a.movesLeft >= 0.8) {
          ctx.fillStyle = '#5ee88c';
          ctx.beginPath();
          ctx.arc(bx - w / 2 + 3.2 * Math.pow(invZ, 0.55), by, pipR, 0, Math.PI * 2);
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
