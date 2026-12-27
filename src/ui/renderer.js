// ---------------------------------------------------------------------------
// MANDALA 1100 — Three.js (WebGL2) GPU Shader Map Renderer + Hybrid 2D Overlay
// Paradox-style LUT Architecture · 3D Topographic Relief · Animated Ocean
// War-table perspective tilt · Exact raycast picking · Zero CDN offline bundle
// ---------------------------------------------------------------------------
import * as THREE from './three_entry.js';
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

function parseHexRGB(hex, out, off = 0) {
  const c = (hex || '#888888').replace('#', '');
  const n = parseInt(c.length === 3 ? c.split('').map(x => x + x).join('') : c, 16) || 0x888888;
  out[off] = (n >> 16) & 255;
  out[off + 1] = (n >> 8) & 255;
  out[off + 2] = n & 255;
}

// Fast deterministic 2D value noise + FBM + ridged multifractal noise (for height/normal bake)
function _hash2(ix, iy) {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function _vnoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = _hash2(ix, iy);
  const b = _hash2(ix + 1, iy);
  const c = _hash2(ix, iy + 1);
  const d = _hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function _fbm(x, y, oct = 4) {
  let sum = 0, amp = 0.5, freq = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * _vnoise(x * freq, y * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

function _ridged(x, y, oct = 3) {
  let sum = 0, amp = 0.55, freq = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    const n = _vnoise(x * freq, y * freq);
    const r = 1.0 - Math.abs(n * 2.0 - 1.0);
    sum += amp * r * r;
    norm += amp;
    amp *= 0.5;
    freq *= 2.11;
  }
  return sum / norm;
}

const _LUT_W = 128;
const _LUT_H = 64;
const _TERRAIN_BASE_H = {
  Mountains: 0.72,
  Hills: 0.40,
  Forest: 0.22,
  Jungle: 0.21,
  Desert: 0.19,
  Plains: 0.14,
  Farmland: 0.12,
  Coast: 0.08,
  Marsh: 0.05,
};

const _MAPMODE_ID = {
  political: 0,
  terrain: 1,
  development: 2,
  religion: 3,
  culture: 4,
  trade: 5,
  diplomacy: 6,
};

const _VERTEX_SHADER = `
  uniform sampler2D uTerrainTex;
  uniform float uDispScale;
  out vec2 vUv;
  out float vHeight;
  out vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 terr = texture(uTerrainTex, uv);
    float h = terr.b;
    vHeight = h;
    vec3 displaced = position;
    displaced.z += max(0.0, h) * uDispScale;
    vec4 wp = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const _FRAGMENT_SHADER = `
  precision highp float;
  precision highp int;

  uniform sampler2D uPickMap;
  uniform sampler2D uColorLUT;
  uniform sampler2D uOwnerLUT;
  uniform sampler2D uTerrainTex;
  uniform vec2 uMapSize;
  uniform vec2 uPickTexel;
  uniform float uTime;
  uniform float uZoom;
  uniform int uMapMode;
  uniform int uIsCustom;
  uniform float uRealmHighlight;
  uniform vec3 uSunDir;
  uniform vec3 uCamPos;

  in vec2 vUv;
  in float vHeight;
  in vec3 vWorldPos;

  out vec4 fragColor;

  float decodeId(vec2 uv) {
    ivec2 sz = textureSize(uPickMap, 0);
    ivec2 coord = clamp(ivec2(floor(clamp(uv, 0.0, 1.0) * vec2(sz))), ivec2(0), sz - ivec2(1));
    vec4 c = texelFetch(uPickMap, coord, 0);
    if (c.a < 0.5) return 0.0;
    float r = floor(c.r * 255.0 + 0.5);
    float g = floor(c.g * 255.0 + 0.5);
    float b = floor(c.b * 255.0 + 0.5);
    return r * 65536.0 + g * 256.0 + b;
  }

  ivec2 lutCoord(float idx) {
    int i = clamp(int(floor(idx + 0.5)), 0, 8191);
    return ivec2(i & 127, i >> 7);
  }

  bool hasFlag(float flagByte, float bitVal) {
    return mod(floor(flagByte / bitVal + 0.001), 2.0) >= 1.0;
  }

  float decodeOwner(vec4 lutColor, vec4 lutOwner) {
    float lo = floor(lutOwner.a * 255.0 + 0.5);
    float hi = floor(floor(lutColor.a * 255.0 + 0.5) / 64.0 + 0.001);
    return lo + hi * 256.0;
  }

  float decodeOwnerAt(ivec2 coord) {
    return decodeOwner(texelFetch(uColorLUT, coord, 0), texelFetch(uOwnerLUT, coord, 0));
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  vec3 boostSat(vec3 c, float s) {
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    return clamp(mix(vec3(l), c, s), 0.0, 1.0);
  }

  void main() {
    float id = decodeId(vUv);
    vec4 terr = texture(uTerrainTex, vUv);
    float coastDist = terr.a; // 0 = shore, 1 = deep ocean
    vec3 sun = normalize(uSunDir);

    // -----------------------------------------------------------------------
    // OCEAN & INLAND SEAS — Bathymetry, Animated Ripples, NW Sun Glint
    // -----------------------------------------------------------------------
    if (id < 0.5) {
      // Shallow-to-deep turquoise bathymetry gradient
      vec3 cShoal  = vec3(0.365, 0.655, 0.710); // sunlit turquoise shoal
      vec3 cShelf  = vec3(0.185, 0.420, 0.525); // mid cerulean
      vec3 cMid    = vec3(0.110, 0.255, 0.355); // deep ocean blue
      vec3 cAbyss  = vec3(0.068, 0.155, 0.230); // deep Prussian abyss
      vec3 col = mix(cShoal, cShelf, smoothstep(0.0, 0.16, coastDist));
      col = mix(col, cMid, smoothstep(0.14, 0.46, coastDist));
      col = mix(col, cAbyss, smoothstep(0.42, 0.96, coastDist));

      // Subtle continental shelf shadow cast SE from landmasses
      vec2 shUv = vUv + vec2(-0.0022, 0.0044);
      float nwLand = step(0.5, decodeId(shUv));
      float nwLand2 = step(0.5, decodeId(vUv + vec2(-0.0012, 0.0025)));
      col *= (1.0 - nwLand * 0.18 - nwLand2 * 0.12);

      // Animated multi-layered water ripple normal
      vec2 wp = vUv * uMapSize;
      float w1 = sin(wp.x * 0.055 + wp.y * 0.032 + uTime * 0.85);
      float w2 = sin(wp.x * -0.041 + wp.y * 0.068 - uTime * 0.62);
      float w3 = cos(wp.x * 0.115 + wp.y * -0.088 + uTime * 1.15);
      float w4 = sin(wp.x * 0.21 + wp.y * 0.19 - uTime * 1.45);
      vec3 wn = normalize(vec3(
        (w1 * 0.45 + w2 * 0.35 + w3 * 0.2 + w4 * 0.15) * 0.095,
        (w2 * 0.48 - w1 * 0.32 + w3 * 0.22 - w4 * 0.12) * 0.095,
        1.0
      ));
      float rippleShade = 0.96 + 0.08 * (w1 * 0.4 + w2 * 0.35 + w3 * 0.25);
      col *= rippleShade;

      // Soft NW directional sun glint across rippling water
      vec3 viewDir = normalize(uCamPos - vWorldPos);
      vec3 halfVec = normalize(sun + viewDir);
      float spec = pow(max(dot(wn, halfVec), 0.0), 42.0);
      float broad = pow(max(dot(wn, halfVec), 0.0), 8.0);
      col += vec3(0.95, 0.90, 0.74) * (spec * 0.28 + broad * 0.055);

      // Subtle animated shoreline foam sheen
      float foamBand = (1.0 - smoothstep(0.0, 0.038, coastDist));
      float foamWave = 0.55 + 0.45 * sin(coastDist * 190.0 - uTime * 1.6 + wp.x * 0.09 + wp.y * 0.07);
      col = mix(col, vec3(0.76, 0.90, 0.92), foamBand * foamWave * 0.22);

      // Crisp coastal ink contour on water rim
      vec2 stepC = uPickTexel * clamp(0.85 / max(uZoom, 0.28), 0.75, 2.5);
      float landAdj = step(0.5, decodeId(vUv + vec2(stepC.x, 0.0)))
                    + step(0.5, decodeId(vUv - vec2(stepC.x, 0.0)))
                    + step(0.5, decodeId(vUv + vec2(0.0, stepC.y)))
                    + step(0.5, decodeId(vUv - vec2(0.0, stepC.y)));
      if (landAdj > 0.5) {
        col = mix(col, vec3(0.07, 0.05, 0.03), 0.76);
      }

      // Faint vintage nautical parchment grain
      float og = (hash21(floor(wp * 0.75)) - 0.5) * 0.020;
      col += vec3(og);

      // Seamless fade into infinite deep ocean apron near map edges (zero visible seam!)
      float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
      col = mix(cAbyss, col, smoothstep(0.0, 0.038, edgeDist));

      fragColor = vec4(col, 1.0);
      return;
    }

    // -----------------------------------------------------------------------
    // LANDMASSES — Paradox LUT Fills, 3D Hillshading, EU4 Inner Borders
    // -----------------------------------------------------------------------
    ivec2 myLutCoord = lutCoord(id);
    vec4 lut1 = texelFetch(uColorLUT, myLutCoord, 0);
    vec4 lut2 = texelFetch(uOwnerLUT, myLutCoord, 0);
    vec3 fillCol = lut1.rgb;
    float flags = floor(lut1.a * 255.0 + 0.5);
    float myOwner = decodeOwner(lut1, lut2);
    vec3 occCol = lut2.rgb;

    bool isOccupied = hasFlag(flags, 1.0);
    bool isHovered  = hasFlag(flags, 2.0);
    bool isSelected = hasFlag(flags, 4.0);
    bool isPlayer   = hasFlag(flags, 8.0);
    bool isWarEnemy = hasFlag(flags, 16.0);
    bool isHL       = hasFlag(flags, 32.0);

    // Warm parchment base + subtle elevation & alpine snow tint
    float h = terr.b;
    vec3 parchment = vec3(0.905, 0.845, 0.715);
    float grain = (hash21(floor(vUv * uMapSize * 0.85)) - 0.5) * 0.048
                + (hash21(floor(vUv * uMapSize * 0.25)) - 0.5) * 0.032;
    parchment += vec3(grain);
    vec3 landBase = mix(parchment, vec3(0.76, 0.72, 0.65), smoothstep(0.45, 0.85, h));
    landBase = mix(landBase, vec3(0.95, 0.94, 0.92), smoothstep(0.78, 0.98, h) * 0.58);

    // Blend semi-transparent nation fill over parchment base
    float fillAlpha = (uMapMode == 1) ? 0.82 : (uMapMode == 0 ? 0.74 : 0.78);
    if (isHL && uIsCustom == 1) fillAlpha = 0.84;
    vec3 col = mix(landBase, fillCol, fillAlpha);

    // Subtle snow-capped highlight in high Himalayas / Andes / World's Edge peaks
    col = mix(col, vec3(0.96, 0.94, 0.90), smoothstep(0.80, 1.0, h) * (uMapMode == 1 ? 0.55 : 0.28));

    // Real-time directional NW sunlight + normal-mapped hillshading
    float nx = terr.r * 2.0 - 1.0;
    float ny = terr.g * 2.0 - 1.0;
    float nz = sqrt(max(0.06, 1.0 - nx * nx - ny * ny));
    vec3 nrm = normalize(vec3(nx * 1.45, ny * 1.45, nz));
    float ndl = dot(nrm, sun);
    float flatL = dot(vec3(0.0, 0.0, 1.0), sun);
    float relief = (ndl - flatL);
    // Warm sunlit NW crests, cool ink-umber shaded SE valleys
    vec3 shadeTint = relief > 0.0
      ? vec3(1.0, 0.96, 0.86) * relief * 0.48
      : vec3(0.24, 0.19, 0.14) * (-relief) * 0.62;
    col = clamp(col + (relief > 0.0 ? shadeTint : -vec3(-relief * 0.34, -relief * 0.36, -relief * 0.40)), 0.0, 1.0);
    // Ambient crevice darkening inside steep valleys
    col *= (0.94 + h * 0.06);

    // Occupied province diagonal shader hatching (using occupier kingdom color!)
    if (isOccupied && uMapMode == 0) {
      vec2 hp = vUv * uMapSize;
      float stripe = sin((hp.x + hp.y) * 0.62 * clamp(uZoom * 0.55, 0.55, 1.6));
      float hMask = smoothstep(0.15, 0.45, stripe);
      col = mix(col, mix(occCol, vec3(0.12, 0.08, 0.05), 0.22), hMask * 0.58);
    }

    // Zoom-adaptive border sampling offsets (consistent screen-space width!)
    float zScale = clamp(1.0 / max(uZoom, 0.22), 0.68, 2.75);
    vec2 t1 = uPickTexel * (0.95 * zScale);
    vec2 t2 = uPickTexel * (3.4 * zScale);
    vec2 t3 = uPickTexel * (6.8 * zScale);

    // 4-tap hairline check (internal province mesh, international border, coast)
    float nR = decodeId(vUv + vec2(t1.x, 0.0));
    float nL = decodeId(vUv - vec2(t1.x, 0.0));
    float nU = decodeId(vUv + vec2(0.0, t1.y));
    float nD = decodeId(vUv - vec2(0.0, t1.y));

    bool provDiff = (abs(nR - id) > 0.5) || (abs(nL - id) > 0.5) || (abs(nU - id) > 0.5) || (abs(nD - id) > 0.5);
    bool coastDiff = (nR < 0.5) || (nL < 0.5) || (nU < 0.5) || (nD < 0.5);

    float oR = nR >= 0.5 ? decodeOwnerAt(lutCoord(nR)) : -1.0;
    float oL = nL >= 0.5 ? decodeOwnerAt(lutCoord(nL)) : -1.0;
    float oU = nU >= 0.5 ? decodeOwnerAt(lutCoord(nU)) : -1.0;
    float oD = nD >= 0.5 ? decodeOwnerAt(lutCoord(nD)) : -1.0;

    bool ownerDiff = (oR > 0.0 && abs(oR - myOwner) > 0.5)
                  || (oL > 0.0 && abs(oL - myOwner) > 0.5)
                  || (oU > 0.0 && abs(oU - myOwner) > 0.5)
                  || (oD > 0.0 && abs(oD - myOwner) > 0.5);

    // Wider EU4 inner-border glow ribbon (8-tap directional ring at t2 & t3)
    vec2 diag2 = t2 * 0.707;
    float wIds[8];
    wIds[0] = decodeId(vUv + vec2(t2.x, 0.0));
    wIds[1] = decodeId(vUv - vec2(t2.x, 0.0));
    wIds[2] = decodeId(vUv + vec2(0.0, t2.y));
    wIds[3] = decodeId(vUv - vec2(0.0, t2.y));
    wIds[4] = decodeId(vUv + vec2(diag2.x, diag2.y));
    wIds[5] = decodeId(vUv + vec2(-diag2.x, diag2.y));
    wIds[6] = decodeId(vUv + vec2(diag2.x, -diag2.y));
    wIds[7] = decodeId(vUv + vec2(-diag2.x, -diag2.y));

    float intlProx = 0.0;
    float coastProx = 0.0;
    float warProx = 0.0;
    float selProx = 0.0;
    float hovProx = 0.0;

    for (int i = 0; i < 8; i++) {
      float nid = wIds[i];
      if (nid < 0.5) {
        coastProx += 0.14;
      } else if (abs(nid - id) > 0.5) {
        if (isSelected) selProx += 0.25;
        if (isHovered) hovProx += 0.22;
        ivec2 nCoord = lutCoord(nid);
        vec4 nLut1 = texelFetch(uColorLUT, nCoord, 0);
        vec4 nLut2 = texelFetch(uOwnerLUT, nCoord, 0);
        float nOwn = decodeOwner(nLut1, nLut2);
        if (abs(nOwn - myOwner) > 0.5) {
          intlProx += 0.22;
          float nFlags = floor(nLut1.a * 255.0 + 0.5);
          bool nWar = hasFlag(nFlags, 16.0);
          bool nPlr = hasFlag(nFlags, 8.0);
          if ((isPlayer && nWar) || (isWarEnemy && nPlr)) {
            warProx += 0.28;
          }
        }
      }
    }

    // Outer soft ribbon at t3 for lush EU4 border gradient
    float o3R = decodeId(vUv + vec2(t3.x, 0.0));
    float o3L = decodeId(vUv - vec2(t3.x, 0.0));
    float o3U = decodeId(vUv + vec2(0.0, t3.y));
    float o3D = decodeId(vUv - vec2(0.0, t3.y));
    float softIntl = 0.0;
    if (o3R >= 0.5 && abs(decodeOwnerAt(lutCoord(o3R)) - myOwner) > 0.5) softIntl += 0.22;
    if (o3L >= 0.5 && abs(decodeOwnerAt(lutCoord(o3L)) - myOwner) > 0.5) softIntl += 0.22;
    if (o3U >= 0.5 && abs(decodeOwnerAt(lutCoord(o3U)) - myOwner) > 0.5) softIntl += 0.22;
    if (o3D >= 0.5 && abs(decodeOwnerAt(lutCoord(o3D)) - myOwner) > 0.5) softIntl += 0.22;

    float innerGlow = clamp(intlProx + softIntl * 0.65, 0.0, 1.0);
    if (uMapMode != 1) {
      vec3 ribbonCol = boostSat(fillCol, 1.48) * 0.72;
      col = mix(col, ribbonCol, innerGlow * 0.58);
    }
    // Gentle shaded coastline inner edge
    col = mix(col, col * 0.76, clamp(coastProx, 0.0, 1.0) * 0.42);

    // Player gold inner rim (Political & Diplomacy modes; boosted while Wall of Light active)
    if (isPlayer && (uMapMode == 0 || uMapMode == 6) && innerGlow > 0.05) {
      float goldRim = clamp(intlProx * (1.25 + uRealmHighlight * 0.45), 0.0, 1.0);
      float rimPulse = uRealmHighlight > 0.5 ? (0.86 + 0.14 * sin(uTime * 2.8)) : 1.0;
      float rimStrength = mix(0.56, 0.86 * rimPulse, uRealmHighlight);
      col = mix(col, vec3(1.0, 0.89, 0.48), goldRim * rimStrength);
    }
    // Extra golden inner rim on player coastlines while Wall of Light is active
    if (isPlayer && uRealmHighlight > 0.5 && coastProx > 0.05 && (uMapMode == 0 || uMapMode == 6)) {
      float coastRim = clamp(coastProx * 1.45, 0.0, 1.0);
      float rimPulse = 0.86 + 0.14 * sin(uTime * 2.8);
      col = mix(col, vec3(1.0, 0.90, 0.52), coastRim * 0.58 * rimPulse);
    }

    // Animated crimson war-frontier glow ribbon
    if (warProx > 0.01 && (uMapMode == 0 || uMapMode == 6)) {
      float pulse = 0.55 + 0.45 * sin(uTime * 4.2 + (vUv.x * 110.0 + vUv.y * 55.0));
      vec3 warCol = mix(vec3(0.68, 0.08, 0.06), vec3(1.0, 0.34, 0.22), pulse);
      col = mix(col, warCol, clamp(warProx * 1.25, 0.0, 1.0) * 0.85);
    }

    // Delicate interior province mesh hairline (keeps realms unified & readable!)
    if (provDiff && !ownerDiff && !coastDiff) {
      col = mix(col, vec3(0.14, 0.095, 0.055), clamp(0.18 + 0.10 * min(uZoom, 2.0) * 0.35, 0.16, 0.30));
    }

    // Crisp dark ink international border
    if (ownerDiff) {
      col = mix(col, vec3(0.075, 0.045, 0.025), 0.92);
    }

    // Crisp coastline ink border
    if (coastDiff) {
      col = mix(col, vec3(0.055, 0.035, 0.020), 0.92);
    }

    // Peace target / Custom kingdom bright shimmer highlight
    if (isHL) {
      col = mix(col, vec3(0.98, 0.86, 0.48), uIsCustom == 1 ? 0.14 : 0.38);
      if (provDiff) col = mix(col, vec3(1.0, 0.92, 0.62), 0.85);
    }

    // Hover highlight
    if (isHovered) {
      col = mix(col, vec3(1.0, 0.96, 0.82), 0.24);
      if (provDiff || hovProx > 0.15) {
        col = mix(col, vec3(1.0, 0.94, 0.72), 0.65);
      }
    }

    // Selected province pulsing gold perimeter
    if (isSelected) {
      float sp = 0.78 + 0.22 * sin(uTime * 3.2);
      col = mix(col, vec3(1.0, 0.95, 0.74), 0.22);
      if (provDiff || selProx > 0.20) {
        col = mix(col, vec3(1.0, 0.89, 0.52), 0.92 * sp);
      }
    }

    // Subtle atmospheric warm haze on very steep peaks viewed at tilted angle
    float distFade = clamp(length(uCamPos - vWorldPos) / 6800.0, 0.0, 1.0);
    col = mix(col, vec3(0.84, 0.82, 0.78), distFade * 0.08 * smoothstep(0.5, 1.0, h));

    fragColor = vec4(col, 1.0);
  }
`;

const _WALL_VERTEX_SHADER = `
  out vec2 vUv;
  out vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const _WALL_FRAGMENT_SHADER = `
  precision highp float;

  uniform float uTime;
  uniform vec3 uRealmColor;

  in vec2 vUv;
  in vec3 vWorldPos;

  out vec4 fragColor;

  void main() {
    float h = vUv.y; // 0 = terrain base, 1 = top crest
    // Luminous golden seam gripping the exact border & coastline
    float baseLine = exp(-h * 11.0) * 0.92;
    // Tall soft translucent curtain fading smoothly skyward
    float midGlow = pow(max(0.0, 1.0 - h), 1.65) * 0.62;

    // Continuous shimmering vertical pillars & upward-drifting light waves
    float s1 = 0.62 + 0.38 * sin(vUv.x * 2.6 + uTime * 1.9);
    float s2 = 0.70 + 0.30 * sin(vUv.x * -4.3 + uTime * 2.7 + h * 5.2);
    float rise = 0.78 + 0.22 * sin(h * 14.0 - uTime * 3.6 + vUv.x * 1.8);
    float shimmer = s1 * s2 * rise;

    float topFade = smoothstep(1.0, 0.45, h);
    float alpha = clamp((baseLine + midGlow * shimmer) * topFade, 0.0, 0.92);

    vec3 goldCore = vec3(1.0, 0.88, 0.44);
    vec3 realmTint = mix(goldCore, uRealmColor, 0.38);
    vec3 col = mix(goldCore, realmTint, smoothstep(0.0, 0.48, h));

    // Three.js AdditiveBlending uses SRC_ALPHA, ONE -> avoid pre-multiplying alpha
    fragColor = vec4(col, alpha);
  }
`;

export class AtlasRenderer {
  constructor(canvas, mapData) {
    this.canvas = canvas; // WebGL2 canvas (#map-canvas)
    this.mapData = mapData;
    this.dispScale = 26.0; // Subtle 3D relief height in map units

    // Camera in map coordinates (center cx, cy, zoom scale) + smooth glide target
    this.cam = { cx: mapData.w * 0.49, cy: mapData.h * 0.50, zoom: 1.0 };
    this.targetCam = null;
    this.targetZoom = 1.0;

    // Prebuild Path2D objects once for rasterizing pickCanvas & lakes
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
    this.riverLines = Object.values(mapData.rivers || {});

    // Dynamic FX & animation state
    this.pulses = []; // [{ x, y, color, label, t, maxT }]
    this.armyAnim = new Map(); // armyId -> { fx, fy, tx, ty, t }
    this._tradeAnimT = 0;
    this._startTime = performance.now();
    this._lastTime = 0;

    // Minimap cache (instant LUT raster!)
    this.miniBaseCanvas = document.createElement('canvas');
    this.miniBaseCanvas.width = 216;
    this.miniBaseCanvas.height = Math.round(216 * (mapData.h / mapData.w));
    this._miniFillKey = '';

    // 1. Build crisp 1:1 pickCanvas + cleaned pickPixels (used for BOTH GPU uPickMap and O(1) CPU raycast picking!)
    this.pickCanvas = document.createElement('canvas');
    this.pickCanvas.width = mapData.w;
    this.pickCanvas.height = mapData.h;
    this._buildPickCache();
    this._buildMiniPickGrid();

    // 2. Bake procedural heightmap + Sobel normal map + coastal bathymetry distance transform
    this.terrainW = 1800;
    this.terrainH = Math.max(256, Math.round(1800 * (mapData.h / mapData.w)));
    this._heightGrid = new Float32Array(this.terrainW * this.terrainH);
    this._terrainBytes = this._bakeTerrainTexture();

    // 3. Create synced transparent 2D Overlay Canvas layered right above WebGL canvas
    this.overlayCanvas = document.createElement('canvas');
    this.overlayCanvas.id = 'map-overlay';
    this.overlayCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block;';
    if (this.canvas.parentElement) {
      this.canvas.parentElement.appendChild(this.overlayCanvas);
    }
    this.ctx = this.overlayCanvas.getContext('2d');

    // 4. Initialize Three.js WebGL2 Renderer, Scene, Camera, LUT Textures & ShaderMaterial
    this.dpr = Math.min(1.5, window.devicePixelRatio || 1);
    this.width = 800;
    this.height = 600;
    this.wallHeight = 38.0;
    this._wallKey = '';
    this._initThree();

    // Kingdom largest-landmass label cache
    this._realmGeoKey = '';
    this._realmLabelCache = [];
    this._lutKey = '';
    this._overlayKey = '';
    this._forceOverlay = true;
    this._hadOverlayFX = false;
    this._armyBannerRects = [];
    this._moveTargetPts = [];
    this._lastHoverId = -999;
    this._lastSelId = -999;
    this._lastPeaceKey = '';
    this._lastCustomKey = '';
    this._ownerIdxMap = new Map();
    this._colorLUTBytes = new Uint8Array(_LUT_W * _LUT_H * 4);
    this._ownerLUTBytes = new Uint8Array(_LUT_W * _LUT_H * 4);
    this._tempRGB = [0, 0, 0];

    this._kingdomLabelRects = [];
    this._kingdomLabelNames = new Set();

    // Reusable scratch vectors for raycasting / projection
    this._raycaster = new THREE.Raycaster();
    this._ndc = new THREE.Vector2();
    this._hitPt = new THREE.Vector3();
    this._projVec = new THREE.Vector3();
    this._basePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this._tmpPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this._camTarget = new THREE.Vector3();

    this.resize();
    this._syncCamera();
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

  _rasterizePoly(poly, W, H, cbRowSpan) {
    if (!poly || poly.length < 3) return;
    let minY = H, maxY = -1;
    for (let i = 0; i < poly.length; i++) {
      const y = poly[i][1];
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const y0 = Math.max(0, Math.floor(minY));
    const y1 = Math.min(H - 1, Math.ceil(maxY));
    const nodes = [];
    const n = poly.length;
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.5;
      nodes.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = poly[i][1], yj = poly[j][1];
        if ((yi < sy && yj >= sy) || (yj < sy && yi >= sy)) {
          const xi = poly[i][0], xj = poly[j][0];
          nodes.push(xi + (sy - yi) / (yj - yi) * (xj - xi));
        }
      }
      if (nodes.length < 2) continue;
      nodes.sort((a, b) => a - b);
      for (let k = 0; k < nodes.length - 1; k += 2) {
        const xStart = Math.max(0, Math.ceil(nodes[k] - 0.5));
        const xEnd = Math.min(W - 1, Math.floor(nodes[k + 1] - 0.5));
        if (xEnd >= xStart) cbRowSpan(y, xStart, xEnd);
      }
    }
  }

  _buildPickCache() {
    const c = this.pickCanvas;
    const W = c.width, H = c.height;
    const N = W * H;
    // Exact zero-AA scanline rasterization: mathematically impossible to create blended bogus province IDs!
    const landMask = new Uint8Array(N);
    for (const lm of this.landmasses) {
      const tag = (lm.id + 1) & 255;
      this._rasterizePoly(lm.pts, W, H, (y, x0, x1) => {
        landMask.fill(tag, y * W + x0, y * W + x1 + 1);
      });
    }
    // Carve inland seas & lakes out of land mask so hover/click returns water (-1)
    for (const lake of this.lakeEntries) {
      this._rasterizePoly(lake.pts, W, H, (y, x0, x1) => {
        landMask.fill(0, y * W + x0, y * W + x1 + 1);
      });
    }
    const idGrid = new Int32Array(N);
    const provs = this.mapData.provinces;
    for (let i = 0; i < provs.length; i++) {
      const p = provs[i];
      const tag = ((p.lk || 0) + 1) & 255;
      const enc = p.i + 1;
      this._rasterizePoly(p.p, W, H, (y, x0, x1) => {
        const row = y * W;
        for (let x = x0; x <= x1; x++) {
          const idx = row + x;
          if (landMask[idx] === tag) idGrid[idx] = enc;
        }
      });
    }
    // 4-pass seam-safe fill for any sub-pixel coastal rim left uncovered on landMask
    for (let pass = 0; pass < 4; pass++) {
      let filled = 0;
      for (let y = 0; y < H; y++) {
        const row = y * W;
        for (let x = 0; x < W; x++) {
          const idx = row + x;
          if (landMask[idx] === 0 || idGrid[idx] !== 0) continue;
          let rep = 0;
          if (x > 0 && idGrid[idx - 1]) rep = idGrid[idx - 1];
          else if (x < W - 1 && idGrid[idx + 1]) rep = idGrid[idx + 1];
          else if (y > 0 && idGrid[idx - W]) rep = idGrid[idx - W];
          else if (y < H - 1 && idGrid[idx + W]) rep = idGrid[idx + W];
          if (rep) { idGrid[idx] = rep; filled++; }
        }
      }
      if (!filled) break;
    }

    const ctx = c.getContext('2d', { willReadFrequently: true });
    const img = ctx.createImageData(W, H);
    const data = img.data;
    for (let i = 0; i < N; i++) {
      const enc = idGrid[i];
      if (enc === 0) continue;
      const o = i * 4;
      data[o] = (enc >> 16) & 255;
      data[o + 1] = (enc >> 8) & 255;
      data[o + 2] = enc & 255;
      data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    this.pickW = W;
    this.pickH = H;
    this.pickPixels = data;
  }

  _buildMiniPickGrid() {
    const mw = this.miniBaseCanvas.width;
    const mh = this.miniBaseCanvas.height;
    const ids = new Int32Array(mw * mh);
    const pw = this.pickW, ph = this.pickH;
    const data = this.pickPixels;
    for (let y = 0; y < mh; y++) {
      const py = Math.min(ph - 1, Math.floor((y + 0.5) * ph / mh));
      for (let x = 0; x < mw; x++) {
        const px = Math.min(pw - 1, Math.floor((x + 0.5) * pw / mw));
        const off = (py * pw + px) * 4;
        if (data[off + 3] === 0) ids[y * mw + x] = 0;
        else ids[y * mw + x] = (data[off] << 16) | (data[off + 1] << 8) | data[off + 2];
      }
    }
    this._miniPickIds = ids;
  }

  _bakeTerrainTexture() {
    const tw = this.terrainW, th = this.terrainH;
    const N = tw * th;
    const pw = this.pickW, ph = this.pickH;
    const pick = this.pickPixels;
    const provs = this.mapData.provinces;

    const land = new Uint8Array(N);
    const baseH = new Float32Array(N);
    const terrainType = new Uint8Array(N); // 1 = Mountains, 2 = Hills
    const dSea = new Float32Array(N);
    const dLand = new Float32Array(N);
    const INF = 1e6;

    for (let y = 0; y < th; y++) {
      const py = Math.min(ph - 1, Math.floor((y + 0.5) * ph / th));
      const row = y * tw;
      for (let x = 0; x < tw; x++) {
        const px = Math.min(pw - 1, Math.floor((x + 0.5) * pw / tw));
        const off = (py * pw + px) * 4;
        const idx = row + x;
        if (pick[off + 3] > 0) {
          const enc = (pick[off] << 16) | (pick[off + 1] << 8) | pick[off + 2];
          if (enc > 0 && enc <= provs.length) {
            const pr = provs[enc - 1];
            land[idx] = 1;
            baseH[idx] = _TERRAIN_BASE_H[pr.t] ?? 0.14;
            if (pr.t === 'Mountains') terrainType[idx] = 1;
            else if (pr.t === 'Hills') terrainType[idx] = 2;
            dSea[idx] = 0;
            dLand[idx] = INF;
            continue;
          }
        }
        dSea[idx] = INF;
        dLand[idx] = 0;
      }
    }

    // 2-pass Chamfer distance transform (fast O(N) smooth bathymetry & coastal taper!)
    const D1 = 1.0, D2 = 1.4142;
    const chamfer = (arr) => {
      for (let y = 0; y < th; y++) {
        const row = y * tw;
        for (let x = 0; x < tw; x++) {
          const i = row + x;
          let v = arr[i];
          if (v === 0) continue;
          if (x > 0) v = Math.min(v, arr[i - 1] + D1);
          if (y > 0) {
            v = Math.min(v, arr[i - tw] + D1);
            if (x > 0) v = Math.min(v, arr[i - tw - 1] + D2);
            if (x < tw - 1) v = Math.min(v, arr[i - tw + 1] + D2);
          }
          arr[i] = v;
        }
      }
      for (let y = th - 1; y >= 0; y--) {
        const row = y * tw;
        for (let x = tw - 1; x >= 0; x--) {
          const i = row + x;
          let v = arr[i];
          if (v === 0) continue;
          if (x < tw - 1) v = Math.min(v, arr[i + 1] + D1);
          if (y < th - 1) {
            v = Math.min(v, arr[i + tw] + D1);
            if (x < tw - 1) v = Math.min(v, arr[i + tw + 1] + D2);
            if (x > 0) v = Math.min(v, arr[i + tw - 1] + D2);
          }
          arr[i] = v;
        }
      }
    };
    chamfer(dSea);
    chamfer(dLand);

    // 2 fast separable box blurs on baseH so mountain chains blend organically across province borders
    const tmp = new Float32Array(N);
    const blur = (src, dst, r) => {
      for (let y = 0; y < th; y++) {
        const row = y * tw;
        let sum = 0, cnt = 0;
        for (let k = 0; k <= r && k < tw; k++) { sum += src[row + k]; cnt++; }
        for (let x = 0; x < tw; x++) {
          dst[row + x] = sum / cnt;
          const add = x + r + 1;
          if (add < tw) { sum += src[row + add]; cnt++; }
          const rem = x - r;
          if (rem >= 0) { sum -= src[row + rem]; cnt--; }
        }
      }
      for (let x = 0; x < tw; x++) {
        let sum = 0, cnt = 0;
        for (let k = 0; k <= r && k < th; k++) { sum += dst[k * tw + x]; cnt++; }
        for (let y = 0; y < th; y++) {
          src[y * tw + x] = sum / cnt;
          const add = y + r + 1;
          if (add < th) { sum += dst[add * tw + x]; cnt++; }
          const rem = y - r;
          if (rem >= 0) { sum -= dst[rem * tw + x]; cnt--; }
        }
      }
    };
    blur(baseH, tmp, 4);
    blur(baseH, tmp, 2);

    // Carve river valleys along all polylines in mapData.rivers
    const sx = tw / this.mapData.w;
    const sy = th / this.mapData.h;
    const riverCarve = new Float32Array(N);
    for (const pts of this.riverLines) {
      for (let i = 0; i < pts.length - 1; i++) {
        const x1 = pts[i][0] * sx, y1 = pts[i][1] * sy;
        const x2 = pts[i + 1][0] * sx, y2 = pts[i + 1][1] * sy;
        const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1)));
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const cx = Math.round(x1 + (x2 - x1) * t);
          const cy = Math.round(y1 + (y2 - y1) * t);
          for (let dy = -2; dy <= 2; dy++) {
            const yy = cy + dy;
            if (yy < 0 || yy >= th) continue;
            for (let dx = -2; dx <= 2; dx++) {
              const xx = cx + dx;
              if (xx < 0 || xx >= tw) continue;
              const dd = Math.sqrt(dx * dx + dy * dy);
              if (dd <= 2.3) {
                const amt = (1.0 - dd / 2.5) * 0.14;
                const ii = yy * tw + xx;
                if (amt > riverCarve[ii]) riverCarve[ii] = amt;
              }
            }
          }
        }
      }
    }

    // Add multi-octave 2D FBM + ridged multifractal mountain noise
    const hGrid = this._heightGrid;
    for (let y = 0; y < th; y++) {
      const row = y * tw;
      for (let x = 0; x < tw; x++) {
        const i = row + x;
        if (!land[i]) { hGrid[i] = 0; continue; }
        const nFbm = _fbm(x * 0.035, y * 0.035, 4);
        const nRidge = _ridged(x * 0.085, y * 0.085, 3);
        const base = baseH[i];
        const mWeight = Math.min(1, Math.max(0, (base - 0.34) / 0.36));
        let h = base + (nFbm - 0.45) * 0.16 + nRidge * (0.08 + mWeight * 0.36) - riverCarve[i];
        if (terrainType[i] === 1) h += 0.07 * nRidge;
        else if (terrainType[i] === 2) h += 0.04 * (nRidge - 0.3);
        // Smooth coastal taper into sea level
        const shoreTaper = Math.min(1.0, dLand[i] / 2.8);
        h = Math.max(0.015, Math.min(1.0, h * (0.35 + 0.65 * shoreTaper)));
        hGrid[i] = h;
      }
    }

    // Pack RGBA texture: R=nx, G=ny, B=height, A=coastDistNorm
    const out = new Uint8Array(N * 4);
    const nStrength = 9.5;
    for (let y = 0; y < th; y++) {
      const ym = Math.max(0, y - 1) * tw;
      const yp = Math.min(th - 1, y + 1) * tw;
      const row = y * tw;
      for (let x = 0; x < tw; x++) {
        const xm = Math.max(0, x - 1);
        const xp = Math.min(tw - 1, x + 1);
        const i = row + x;
        let nx = 0, ny = 0;
        if (land[i]) {
          // +x = East, +y = North in GLSL UV (image row 0 = North)
          const gx = (hGrid[row + xm] - hGrid[row + xp]) * nStrength;
          const gy = (hGrid[yp + x] - hGrid[ym + x]) * nStrength;
          const len = Math.sqrt(gx * gx + gy * gy + 1.0);
          nx = gx / len;
          ny = gy / len;
        }
        const o = i * 4;
        out[o] = Math.max(0, Math.min(255, Math.round(128 + nx * 127)));
        out[o + 1] = Math.max(0, Math.min(255, Math.round(128 + ny * 127)));
        out[o + 2] = Math.max(0, Math.min(255, Math.round(hGrid[i] * 255)));
        out[o + 3] = Math.max(0, Math.min(255, Math.round(Math.min(1.0, dSea[i] / 26.0) * 255)));
      }
    }
    return out;
  }

  _sampleHeight(mx, my) {
    const u = mx / this.mapData.w;
    const v = my / this.mapData.h;
    if (u < 0 || u > 1 || v < 0 || v > 1) return 0;
    const fx = u * (this.terrainW - 1);
    const fy = v * (this.terrainH - 1);
    const x0 = Math.floor(fx), y0 = Math.floor(fy);
    const x1 = Math.min(this.terrainW - 1, x0 + 1);
    const y1 = Math.min(this.terrainH - 1, y0 + 1);
    const tx = fx - x0, ty = fy - y0;
    const g = this._heightGrid;
    const tw = this.terrainW;
    const h00 = g[y0 * tw + x0];
    const h10 = g[y0 * tw + x1];
    const h01 = g[y1 * tw + x0];
    const h11 = g[y1 * tw + x1];
    const a = h00 + (h10 - h00) * tx;
    const b = h01 + (h11 - h01) * tx;
    return a + (b - a) * ty;
  }

  _initThree() {
    const W = this.mapData.w, H = this.mapData.h;
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    this.renderer.setClearColor(0x11283b, 1);
    this.renderer.setPixelRatio(this.dpr);

    this.scene = new THREE.Scene();
    this.fov = 40;
    this.camera = new THREE.PerspectiveCamera(this.fov, 1.6, 10, 18000);

    // Build uPickMap (scale down only if a GPU caps maxTextureSize < 5400)
    const maxTex = this.renderer.capabilities.maxTextureSize || 4096;
    let pickSource = this.pickCanvas;
    if (W > maxTex || H > maxTex) {
      const sc = Math.min(maxTex / W, maxTex / H);
      const small = document.createElement('canvas');
      small.width = Math.max(1, Math.floor(W * sc));
      small.height = Math.max(1, Math.floor(H * sc));
      const sctx = small.getContext('2d');
      sctx.imageSmoothingEnabled = false;
      sctx.drawImage(this.pickCanvas, 0, 0, small.width, small.height);
      pickSource = small;
    }
    this.pickTex = new THREE.CanvasTexture(pickSource);
    this.pickTex.minFilter = THREE.NearestFilter;
    this.pickTex.magFilter = THREE.NearestFilter;
    this.pickTex.wrapS = THREE.ClampToEdgeWrapping;
    this.pickTex.wrapT = THREE.ClampToEdgeWrapping;
    this.pickTex.generateMipmaps = false;
    this.pickTex.colorSpace = THREE.NoColorSpace;
    this.pickTex.flipY = true;
    this.pickTex.needsUpdate = true;

    this.terrainTex = new THREE.DataTexture(
      this._terrainBytes, this.terrainW, this.terrainH, THREE.RGBAFormat, THREE.UnsignedByteType
    );
    this.terrainTex.minFilter = THREE.LinearFilter;
    this.terrainTex.magFilter = THREE.LinearFilter;
    this.terrainTex.wrapS = THREE.ClampToEdgeWrapping;
    this.terrainTex.wrapT = THREE.ClampToEdgeWrapping;
    this.terrainTex.colorSpace = THREE.NoColorSpace;
    this.terrainTex.flipY = true;
    this.terrainTex.needsUpdate = true;

    this.colorLUTTex = new THREE.DataTexture(
      new Uint8Array(_LUT_W * _LUT_H * 4), _LUT_W, _LUT_H, THREE.RGBAFormat, THREE.UnsignedByteType
    );
    this.colorLUTTex.minFilter = THREE.NearestFilter;
    this.colorLUTTex.magFilter = THREE.NearestFilter;
    this.colorLUTTex.wrapS = THREE.ClampToEdgeWrapping;
    this.colorLUTTex.wrapT = THREE.ClampToEdgeWrapping;
    this.colorLUTTex.generateMipmaps = false;
    this.colorLUTTex.colorSpace = THREE.NoColorSpace;
    this.colorLUTTex.flipY = false;

    this.ownerLUTTex = new THREE.DataTexture(
      new Uint8Array(_LUT_W * _LUT_H * 4), _LUT_W, _LUT_H, THREE.RGBAFormat, THREE.UnsignedByteType
    );
    this.ownerLUTTex.minFilter = THREE.NearestFilter;
    this.ownerLUTTex.magFilter = THREE.NearestFilter;
    this.ownerLUTTex.wrapS = THREE.ClampToEdgeWrapping;
    this.ownerLUTTex.wrapT = THREE.ClampToEdgeWrapping;
    this.ownerLUTTex.generateMipmaps = false;
    this.ownerLUTTex.colorSpace = THREE.NoColorSpace;
    this.ownerLUTTex.flipY = false;

    // Subdivided map mesh (256 x 108 = ~55k tris) for real 3D mountain relief!
    const geo = new THREE.PlaneGeometry(W, H, 256, 108);
    geo.translate(W * 0.5, H * 0.5, 0);

    this.uniforms = {
      uPickMap: { value: this.pickTex },
      uColorLUT: { value: this.colorLUTTex },
      uOwnerLUT: { value: this.ownerLUTTex },
      uTerrainTex: { value: this.terrainTex },
      uMapSize: { value: new THREE.Vector2(W, H) },
      uPickTexel: { value: new THREE.Vector2(1 / W, 1 / H) },
      uTime: { value: 0 },
      uZoom: { value: 1.0 },
      uMapMode: { value: 0 },
      uIsCustom: { value: 0 },
      uRealmHighlight: { value: 0.0 },
      uDispScale: { value: this.dispScale },
      uSunDir: { value: new THREE.Vector3(-0.62, 0.62, 0.48).normalize() },
      uCamPos: { value: new THREE.Vector3(W * 0.5, H * 0.5, 2000) },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: _VERTEX_SHADER,
      fragmentShader: _FRAGMENT_SHADER,
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
    });
    this.mapMesh = new THREE.Mesh(geo, mat);
    this.scene.add(this.mapMesh);

    // 3D "Wall of Light" realm boundary ribbon mesh (rebuilt only on mapVersion / playerId change)
    this.wallUniforms = {
      uTime: this.uniforms.uTime,
      uRealmColor: { value: new THREE.Vector3(0.95, 0.78, 0.34) },
    };
    const wallMat = new THREE.ShaderMaterial({
      uniforms: this.wallUniforms,
      vertexShader: _WALL_VERTEX_SHADER,
      fragmentShader: _WALL_FRAGMENT_SHADER,
      glslVersion: THREE.GLSL3,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.realmWallMesh = new THREE.Mesh(new THREE.BufferGeometry(), wallMat);
    this.realmWallMesh.frustumCulled = false;
    this.realmWallMesh.visible = false;
    this.realmWallMesh.renderOrder = 2;
    this.scene.add(this.realmWallMesh);

    // Subtle ocean apron extending beyond map edges so tilted edges never reveal black void!
    const apronGeo = new THREE.PlaneGeometry(W * 2.4, H * 2.4, 1, 1);
    apronGeo.translate(W * 0.5, H * 0.5, -2.5);
    const apronMat = new THREE.ShaderMaterial({
      vertexShader: `void main(){ gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`,
      fragmentShader: `precision highp float; out vec4 fragColor; void main(){ fragColor = vec4(0.068, 0.155, 0.230, 1.0); }`,
      glslVersion: THREE.GLSL3,
    });
    this.scene.add(new THREE.Mesh(apronGeo, apronMat));
  }

  _getTiltRadians(zoom) {
    // Smooth war-table pitch: 0° flat top-down at full-globe view -> ~28°–31° tilted close-up
    const t = Math.max(0, Math.min(1, (zoom - 0.62) / 1.78));
    const s = t * t * (3 - 2 * t);
    const deg = s * 28.0 + Math.max(0, Math.min(1, (zoom - 2.4) / 3.2)) * 3.5;
    return THREE.MathUtils.degToRad(deg);
  }

  _syncCamera() {
    const H = this.mapData.h;
    const zoom = Math.max(0.18, Math.min(6.0, this.cam.zoom));
    const halfFov = THREE.MathUtils.degToRad(this.fov * 0.5);
    const dist = (this.height / (2.0 * zoom)) / Math.tan(halfFov);
    const tilt = this._getTiltRadians(zoom);

    const tx = this.cam.cx;
    const ty = H - this.cam.cy;
    this._camTarget.set(tx, ty, 0);

    this.camera.aspect = this.width / Math.max(1, this.height);
    this.camera.position.set(
      tx,
      ty - Math.sin(tilt) * dist,
      Math.cos(tilt) * dist
    );
    this.camera.up.set(0, 1, 0);
    this.camera.near = Math.max(4, dist * 0.05);
    this.camera.far = Math.max(12000, dist * 6.0 + 4000);
    this.camera.lookAt(this._camTarget);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();

    this.uniforms.uZoom.value = zoom;
    this.uniforms.uCamPos.value.copy(this.camera.position);
  }

  resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect() || { width: window.innerWidth, height: window.innerHeight };
    this.width = Math.max(300, Math.round(rect.width));
    this.height = Math.max(240, Math.round(rect.height));
    this.dpr = Math.min(1.5, window.devicePixelRatio || 1);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.canvas.style.width = this.width + 'px';
    this.canvas.style.height = this.height + 'px';
    this.overlayCanvas.width = Math.round(this.width * this.dpr);
    this.overlayCanvas.height = Math.round(this.height * this.dpr);
    this.overlayCanvas.style.width = this.width + 'px';
    this.overlayCanvas.style.height = this.height + 'px';
    this._forceOverlay = true;
    this._syncCamera();
  }

  fitToMap(xOffsetRatio = 0) {
    const pad = xOffsetRatio > 0 ? 0.72 : 0.92;
    const sx = (this.width * pad) / this.mapData.w;
    const sy = (this.height * 0.92) / this.mapData.h;
    this.cam.zoom = Math.max(0.18, Math.min(sx, sy));
    this.cam.cx = this.mapData.w * (0.49 - xOffsetRatio);
    this.cam.cy = this.mapData.h * 0.44;
    this.targetCam = null;
    this._syncCamera();
  }

  focusPoint(x, y, minZoom = 1.65, instant = false) {
    const tz = Math.max(this.cam.zoom, minZoom);
    if (instant) {
      this.cam.cx = x;
      this.cam.cy = y;
      this.cam.zoom = tz;
      this.targetCam = null;
      this._syncCamera();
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
    // Gentle continuous animation for ocean ripples, sun glint & animated war frontiers
    return 'slow';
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
      this._syncCamera();
      return false;
    }
    this.cam.cx += dx * k;
    this.cam.cy += dy * k;
    this.cam.zoom += dz * k;
    this._syncCamera();
    return true;
  }

  screenToMap(sx, sy) {
    const H = this.mapData.h;
    this._ndc.set(
      (sx / Math.max(1, this.width)) * 2 - 1,
      -(sy / Math.max(1, this.height)) * 2 + 1
    );
    this._raycaster.setFromCamera(this._ndc, this.camera);
    const ray = this._raycaster.ray;
    if (!ray.intersectPlane(this._basePlane, this._hitPt)) {
      return [this.cam.cx, this.cam.cy];
    }
    let mx = this._hitPt.x;
    let my = H - this._hitPt.y;
    // 4-step parallax height refinement so picking is 100% pixel-exact on tilted 3D mountains!
    for (let i = 0; i < 4; i++) {
      const hz = this._sampleHeight(mx, my) * this.dispScale;
      this._tmpPlane.constant = -hz;
      if (!ray.intersectPlane(this._tmpPlane, this._hitPt)) break;
      mx = this._hitPt.x;
      my = H - this._hitPt.y;
    }
    return [mx, my];
  }

  mapToScreen(mx, my) {
    const H = this.mapData.h;
    const hz = this._sampleHeight(mx, my) * this.dispScale;
    this._projVec.set(mx, H - my, hz).project(this.camera);
    return [
      (this._projVec.x * 0.5 + 0.5) * this.width,
      (-this._projVec.y * 0.5 + 0.5) * this.height,
    ];
  }

  panByScreen(dx, dy) {
    this.targetCam = null;
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const [x0, y0] = this.screenToMap(cx, cy);
    const [x1, y1] = this.screenToMap(cx - dx, cy - dy);
    this.cam.cx += (x1 - x0);
    this.cam.cy += (y1 - y0);
    this.cam.cx = Math.max(-160, Math.min(this.mapData.w + 160, this.cam.cx));
    this.cam.cy = Math.max(-160, Math.min(this.mapData.h + 160, this.cam.cy));
    this._syncCamera();
  }

  zoomAt(sx, sy, factor) {
    this.targetCam = null;
    const [bx, by] = this.screenToMap(sx, sy);
    this.cam.zoom = Math.max(0.18, Math.min(6.0, this.cam.zoom * factor));
    this._syncCamera();
    // 2 quick anchor passes because dynamic tilt shifts slightly with zoom
    for (let i = 0; i < 2; i++) {
      const [ax, ay] = this.screenToMap(sx, sy);
      this.cam.cx += bx - ax;
      this.cam.cy += by - ay;
      this._syncCamera();
    }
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

    // O(1) RGB color-pick from pickPixels (already de-speckled & aligned with uPickMap!)
    const { id, a } = this._decodePickId(ix, iy);
    if (a === 0) return -1;
    if (id >= 0 && id < provinces.length) return id;

    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dx, dy] of dirs) {
      const nb = this._decodePickId(ix + dx, iy + dy);
      if (nb.a === 255 && nb.id >= 0 && nb.id < provinces.length) return nb.id;
    }
    return -1;
  }

  hitTestArmy(sx, sy, ownerId = null) {
    const rects = this._armyBannerRects;
    for (let i = rects.length - 1; i >= 0; i--) {
      const r = rects[i];
      if (ownerId !== null && r.owner !== ownerId) continue;
      if (sx >= r.x0 && sx <= r.x1 && sy >= r.y0 && sy <= r.y1) return r;
    }
    return null;
  }

  hitTestMoveTarget(sx, sy, radius = 12) {
    const pts = this._moveTargetPts;
    let bestId = -1;
    let bestD2 = radius * radius;
    for (let i = 0; i < pts.length; i++) {
      const pt = pts[i];
      const dx = sx - pt.x;
      const dy = sy - pt.y;
      const d2 = dx * dx + dy * dy;
      if (d2 <= bestD2) {
        bestD2 = d2;
        bestId = pt.provId;
      }
    }
    return bestId;
  }

  markOverlayDirty() {
    this._forceOverlay = true;
  }

  resetCaches() {
    this._lutKey = '';
    this._miniFillKey = '';
    this._wallKey = '';
    this._overlayKey = '';
    this._forceOverlay = true;
  }

  _computeFillCacheKey(state, ui) {
    const cCount = (ui.mode === 'custom' && ui.customSelected) ? ui.customSelected.size : -1;
    const cRev = ui.mode === 'custom' ? (ui.customVersion || 0) : 0;
    return `${state.mapVersion || 0}|${state.turn}|${ui.mapmode || 'political'}|${ui.mode}|${state.playerId}|${ui.customColor || ''}|${cCount}|${cRev}`;
  }

  _simplifyClosedLoop(pts, eps) {
    const n = pts.length;
    if (n <= 4) return pts;
    // Remove strictly collinear consecutive points first (collapses unit pixel runs cheaply!)
    const clean = [];
    for (let i = 0; i < n; i++) {
      const prev = pts[(i - 1 + n) % n];
      const cur = pts[i];
      const next = pts[(i + 1) % n];
      const cross = (cur[0] - prev[0]) * (next[1] - cur[1]) - (cur[1] - prev[1]) * (next[0] - cur[0]);
      if (Math.abs(cross) > 1e-6) clean.push(cur);
    }
    if (clean.length <= 4) return clean;

    // Iterative Ramer-Douglas-Peucker on a polyline slice [0..m-1]
    const rdp = (arr) => {
      const m = arr.length;
      if (m <= 2) return arr;
      const keep = new Uint8Array(m);
      keep[0] = 1; keep[m - 1] = 1;
      const stack = [[0, m - 1]];
      const eps2 = eps * eps;
      while (stack.length) {
        const [i0, i1] = stack.pop();
        if (i1 - i0 < 2) continue;
        const ax = arr[i0][0], ay = arr[i0][1];
        const bx = arr[i1][0], by = arr[i1][1];
        const dx = bx - ax, dy = by - ay;
        const len2 = dx * dx + dy * dy;
        let maxD2 = -1, maxIdx = -1;
        for (let i = i0 + 1; i < i1; i++) {
          const px = arr[i][0], py = arr[i][1];
          let d2;
          if (len2 < 1e-8) {
            d2 = (px - ax) * (px - ax) + (py - ay) * (py - ay);
          } else {
            const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
            const fx = ax + dx * t - px;
            const fy = ay + dy * t - py;
            d2 = fx * fx + fy * fy;
          }
          if (d2 > maxD2) { maxD2 = d2; maxIdx = i; }
        }
        if (maxD2 > eps2 && maxIdx > i0) {
          keep[maxIdx] = 1;
          stack.push([i0, maxIdx], [maxIdx, i1]);
        }
      }
      const out = [];
      for (let i = 0; i < m; i++) if (keep[i]) out.push(arr[i]);
      return out;
    };

    // Split closed loop at vertex farthest from vertex 0 for balanced simplification
    let farIdx = 1, farD2 = -1;
    const x0 = clean[0][0], y0 = clean[0][1];
    for (let i = 1; i < clean.length; i++) {
      const dx = clean[i][0] - x0, dy = clean[i][1] - y0;
      const d2 = dx * dx + dy * dy;
      if (d2 > farD2) { farD2 = d2; farIdx = i; }
    }
    const h1 = rdp(clean.slice(0, farIdx + 1));
    const h2 = rdp(clean.slice(farIdx).concat([clean[0]]));
    return h1.slice(0, -1).concat(h2.slice(0, -1));
  }

  _rebuildRealmWall(state) {
    const pid = state.playerId;
    const k = state.kingdoms[pid];
    const rgb = this._tempRGB;
    parseHexRGB(k?.color || '#ffd86b', rgb);
    this.wallUniforms.uRealmColor.value.set(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);

    const provs = state.provinces;
    const provLen = provs.length;
    const ownedMask = new Uint8Array(provLen + 1);
    let minX = this.pickW, minY = this.pickH, maxX = -1, maxY = -1;
    let hasOwned = false;
    for (let i = 0; i < provLen; i++) {
      const p = provs[i];
      if (p.owner !== pid) continue;
      ownedMask[p.id + 1] = 1;
      hasOwned = true;
      const poly = p.poly || this.mapData.provinces[p.id]?.p;
      if (poly && poly.length) {
        for (let j = 0; j < poly.length; j++) {
          const x = poly[j][0], y = poly[j][1];
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      } else {
        if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
      }
    }

    if (!hasOwned) {
      const emptyGeo = new THREE.BufferGeometry();
      const oldGeo = this.realmWallMesh.geometry;
      this.realmWallMesh.geometry = emptyGeo;
      if (oldGeo) oldGeo.dispose();
      return;
    }

    // Trace exact outer boundary directly from rasterized, coast/lake-masked pickPixels!
    const W = this.pickW, H = this.pickH;
    const pick = this.pickPixels;
    const x0 = Math.max(0, Math.floor(minX) - 4);
    const y0 = Math.max(0, Math.floor(minY) - 4);
    const x1 = Math.min(W - 1, Math.ceil(maxX) + 4);
    const y1 = Math.min(H - 1, Math.ceil(maxY) + 4);
    const area = (x1 - x0 + 1) * (y1 - y0 + 1);
    const step = area <= 250000 ? 1 : (area <= 1000000 ? 2 : 3);
    const gw = Math.ceil((x1 - x0 + 1) / step) + 2;
    const gh = Math.ceil((y1 - y0 + 1) / step) + 2;
    const grid = new Uint8Array(gw * gh);

    for (let cy = 1; cy < gh - 1; cy++) {
      const py = y0 + (cy - 1) * step;
      if (py >= H) continue;
      const gRow = cy * gw;
      const pRow = py * W;
      for (let cx = 1; cx < gw - 1; cx++) {
        const px = x0 + (cx - 1) * step;
        if (px >= W) continue;
        const off = (pRow + px) * 4;
        if (pick[off + 3] === 0) continue;
        const enc = (pick[off] << 16) | (pick[off + 1] << 8) | pick[off + 2];
        if (enc > 0 && enc <= provLen && ownedMask[enc]) {
          grid[gRow + cx] = 1;
        }
      }
    }

    // Collect directed dual-grid boundary edges (interior stays on the right side)
    const stride = gw + 1;
    const outEdges = new Map();
    const addEdge = (a, b) => {
      let arr = outEdges.get(a);
      if (!arr) { arr = []; outEdges.set(a, arr); }
      arr.push(b);
    };
    for (let cy = 1; cy < gh - 1; cy++) {
      const row = cy * gw;
      for (let cx = 1; cx < gw - 1; cx++) {
        if (!grid[row + cx]) continue;
        const vTL = cy * stride + cx;
        const vTR = vTL + 1;
        const vBL = vTL + stride;
        const vBR = vBL + 1;
        if (!grid[row - gw + cx]) addEdge(vTL, vTR); // North edge -> East
        if (!grid[row + cx + 1])  addEdge(vTR, vBR); // East edge  -> South
        if (!grid[row + gw + cx]) addEdge(vBR, vBL); // South edge -> West
        if (!grid[row + cx - 1])  addEdge(vBL, vTL); // West edge  -> North
      }
    }

    // Chain directed unit edges into closed polylines
    const loops = [];
    const pickNext = (prevV, curV, opts) => {
      if (opts.length === 1) return opts.pop();
      // Right-hand turn tie-break at checkerboard saddle vertices
      const vx = curV % stride, vy = (curV / stride) | 0;
      const dx = vx - (prevV % stride), dy = vy - ((prevV / stride) | 0);
      const rx = -dy, ry = dx;
      let pickIdx = 0;
      for (let i = 0; i < opts.length; i++) {
        const nx = opts[i] % stride, ny = (opts[i] / stride) | 0;
        if (nx - vx === rx && ny - vy === ry) { pickIdx = i; break; }
      }
      return opts.splice(pickIdx, 1)[0];
    };

    for (const startV of outEdges.keys()) {
      while (true) {
        const list = outEdges.get(startV);
        if (!list || !list.length) break;
        const pts = [];
        let curV = startV;
        let nextV = list.pop();
        let prevV = curV;
        pts.push([x0 + ((curV % stride) - 1) * step, y0 + (((curV / stride) | 0) - 1) * step]);
        let guard = 0;
        while (nextV !== startV && guard++ < 200000) {
          prevV = curV;
          curV = nextV;
          pts.push([x0 + ((curV % stride) - 1) * step, y0 + (((curV / stride) | 0) - 1) * step]);
          const nlist = outEdges.get(curV);
          if (!nlist || !nlist.length) break;
          nextV = pickNext(prevV, curV, nlist);
        }
        if (pts.length >= 4) {
          loops.push(this._simplifyClosedLoop(pts, step === 1 ? 0.9 : step * 0.72));
        }
      }
    }

    // Extrude simplified closed loops into a smooth terrain-hugging vertical ribbon
    const disp = this.dispScale;
    const wallH = this.wallHeight;
    const posArr = [];
    const uvArr = [];
    const maxSegLen = 10.0;
    const uvArcScale = 0.032;

    for (let li = 0; li < loops.length; li++) {
      const loop = loops[li];
      const n = loop.length;
      if (n < 3) continue;
      let arc = 0;
      for (let i = 0; i < n; i++) {
        const a = loop[i];
        const b = loop[(i + 1) % n];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (len < 0.05) continue;
        const steps = Math.max(1, Math.min(8, Math.ceil(len / maxSegLen)));
        const segLen = len / steps;
        let px = a[0], py = a[1];
        let pz = this._sampleHeight(px, py) * disp - 0.5;
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          const qx = a[0] + (b[0] - a[0]) * t;
          const qy = a[1] + (b[1] - a[1]) * t;
          const qz = this._sampleHeight(qx, qy) * disp - 0.5;
          const pwy = H - py;
          const qwy = H - qy;
          const pzt = pz + wallH;
          const qzt = qz + wallH;
          const u0 = arc * uvArcScale;
          arc += segLen;
          const u1 = arc * uvArcScale;
          // Triangle 1: BL -> BR -> TR
          posArr.push(px, pwy, pz, qx, qwy, qz, qx, qwy, qzt);
          uvArr.push(u0, 0, u1, 0, u1, 1);
          // Triangle 2: BL -> TR -> TL
          posArr.push(px, pwy, pz, qx, qwy, qzt, px, pwy, pzt);
          uvArr.push(u0, 0, u1, 1, u0, 1);
          px = qx; py = qy; pz = qz;
        }
      }
    }

    const newGeo = new THREE.BufferGeometry();
    if (posArr.length > 0) {
      newGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(posArr), 3));
      newGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvArr), 2));
    }
    const oldGeo = this.realmWallMesh.geometry;
    this.realmWallMesh.geometry = newGeo;
    if (oldGeo) oldGeo.dispose();
  }

  _updateRealmWall(state, ui) {
    const active = ui.mode === 'play' && !!ui.highlightRealm && !!state.kingdoms[state.playerId];
    this.uniforms.uRealmHighlight.value = active ? 1.0 : 0.0;
    this.realmWallMesh.visible = active;
    if (!active) return;
    const key = `${state.mapVersion || 0}|${state.playerId}`;
    if (key !== this._wallKey) {
      this._wallKey = key;
      this._rebuildRealmWall(state);
    }
  }

  _computeOverlayKey(state, ui) {
    const cName = ui.mode === 'custom' ? (ui.customName || '') : '';
    const cRev = ui.mode === 'custom' ? (ui.customVersion || 0) : 0;
    return `${this.cam.cx.toFixed(2)}|${this.cam.cy.toFixed(2)}|${this.cam.zoom.toFixed(4)}|${this.width}x${this.height}@${this.dpr}|${ui.mode}|${ui.mapmode}|${ui.hoverProvId}|${ui.selectedProvId}|${ui.selectedArmyId ?? -1}|${state.mapVersion || 0}|${state.turn}|${state.seasonIdx}|${state.playerId}|${cName}|${cRev}`;
  }

  _getProvinceColorHex(p, state, ui) {
    const mode = ui.mapmode || 'political';
    if (ui.mode === 'custom' && ui.customSelected?.has(p.id)) {
      return ui.customColor || '#b83227';
    }
    const ownerK = state.kingdoms[p.owner];
    if (mode === 'terrain') return (TERRAIN_INFO[p.terrain] || TERRAIN_INFO.Plains).color;
    if (mode === 'development') {
      const dev = p.tax + p.prod + p.man;
      const t = Math.max(0, Math.min(1, (dev - 4) / 16));
      const r = Math.round(135 + t * 110);
      const g = Math.round(70 + t * 155);
      const b = Math.round(52 + (1 - Math.abs(t - 0.5) * 2) * 20);
      return ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
    }
    if (mode === 'religion') return RELIGION_COLORS[p.rel] || '#9c8c72';
    if (mode === 'culture') return CULTURE_COLORS[p.cul] || '#8f8470';
    if (mode === 'trade') return TRADE_NODES[p.trade]?.color || '#b89f6e';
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
    return ownerK ? ownerK.color : '#8b7b62';
  }

  _updateLUTs(state, ui) {
    const baseKey = this._computeFillCacheKey(state, ui);
    const peaceKey = ui.peaceSelectedProvs?.size ? Array.from(ui.peaceSelectedProvs).join(',') : '';
    const hov = ui.hoverProvId ?? -1;
    const sel = ui.selectedProvId ?? -1;

    this.uniforms.uMapMode.value = _MAPMODE_ID[ui.mapmode || 'political'] ?? 0;
    this.uniforms.uIsCustom.value = ui.mode === 'custom' ? 1 : 0;

    if (baseKey === this._lutKey && hov === this._lastHoverId && sel === this._lastSelId && peaceKey === this._lastPeaceKey) {
      return;
    }

    const baseChanged = baseKey !== this._lutKey;
    const cBytes = this.colorLUTTex.image.data;
    const oBytes = this.ownerLUTTex.image.data;
    const rgb = this._tempRGB;
    const provs = state.provinces;

    if (baseChanged) {
      this._lutKey = baseKey;
      // Assign compact 10-bit owner index (1..1023) only to owners that hold provinces
      // Low 8 bits live in uOwnerLUT.a; high 2 bits live in uColorLUT.a bits 6-7 (flags use bits 0-5)
      this._ownerIdxMap.clear();
      let nextO = 1;
      const pid = state.playerId;
      const warEnemySet = new Set();
      if (ui.mode === 'play') {
        for (const kid of Object.keys(state.kingdoms)) {
          if (kid !== pid && areEnemies(state, pid, kid)) warEnemySet.add(kid);
        }
      }
      const isCustom = ui.mode === 'custom';
      const customSet = isCustom ? ui.customSelected : null;

      cBytes[0] = 0; cBytes[1] = 0; cBytes[2] = 0; cBytes[3] = 0;
      oBytes[0] = 0; oBytes[1] = 0; oBytes[2] = 0; oBytes[3] = 0;

      for (let i = 0; i < provs.length; i++) {
        const p = provs[i];
        const idx = p.id + 1;
        const off = idx * 4;
        const isCSel = !!(customSet && customSet.has(p.id));
        const oKey = isCSel ? '__custom__' : (p.owner || 'none');
        let oIdx = this._ownerIdxMap.get(oKey);
        if (!oIdx) {
          oIdx = nextO;
          nextO = nextO < 1023 ? nextO + 1 : 1;
          this._ownerIdxMap.set(oKey, oIdx);
        }
        parseHexRGB(this._getProvinceColorHex(p, state, ui), rgb);
        cBytes[off] = rgb[0];
        cBytes[off + 1] = rgb[1];
        cBytes[off + 2] = rgb[2];

        let flags = 0;
        const isOcc = p.controller !== p.owner;
        if (isOcc) flags |= 1;
        if (ui.mode === 'play' && p.owner === pid) flags |= 8;
        if (ui.mode === 'play' && warEnemySet.has(p.owner)) flags |= 16;
        if (isCSel || ui.peaceSelectedProvs?.has(p.id)) flags |= 32;
        flags |= ((oIdx >> 8) & 3) << 6;
        cBytes[off + 3] = flags;

        if (isOcc) {
          const capK = p.controller === 'rebels' ? { color: '#451c1c' } : state.kingdoms[p.controller];
          parseHexRGB(capK?.color || '#3c2e28', rgb);
          oBytes[off] = rgb[0];
          oBytes[off + 1] = rgb[1];
          oBytes[off + 2] = rgb[2];
        } else {
          oBytes[off] = 0; oBytes[off + 1] = 0; oBytes[off + 2] = 0;
        }
        oBytes[off + 3] = oIdx & 255;
      }
      this._basePeaceIds = ui.peaceSelectedProvs ? new Set(ui.peaceSelectedProvs) : null;
      // Rebuild cached largest-landmass angled realm labels only when borders change
      this._rebuildRealmLabels(state, ui);
    } else {
      // Ultra-fast incremental flag patch (< 0.02ms!) for hover / selected / peace selection changes
      const patchFlag = (pid, bit, on) => {
        if (pid < 0 || pid >= provs.length) return;
        const off = (pid + 1) * 4 + 3;
        if (on) cBytes[off] |= bit;
        else cBytes[off] &= ~bit;
      };
      if (this._lastHoverId !== hov) {
        patchFlag(this._lastHoverId, 2, false);
        patchFlag(hov, 2, true);
      }
      if (this._lastSelId !== sel) {
        patchFlag(this._lastSelId, 4, false);
        patchFlag(sel, 4, true);
      }
      if (this._lastPeaceKey !== peaceKey && ui.mode !== 'custom') {
        if (this._basePeaceIds) for (const id of this._basePeaceIds) patchFlag(id, 32, false);
        if (ui.peaceSelectedProvs) for (const id of ui.peaceSelectedProvs) patchFlag(id, 32, true);
        this._basePeaceIds = ui.peaceSelectedProvs ? new Set(ui.peaceSelectedProvs) : null;
      }
    }

    // Ensure current hover & selected flags are set even on full rebuild
    if (hov >= 0 && hov < provs.length) cBytes[(hov + 1) * 4 + 3] |= 2;
    if (sel >= 0 && sel < provs.length) cBytes[(sel + 1) * 4 + 3] |= 4;

    this._lastHoverId = hov;
    this._lastSelId = sel;
    this._lastPeaceKey = peaceKey;

    this.colorLUTTex.needsUpdate = true;
    this.ownerLUTTex.needsUpdate = true;
  }

  _rebuildRealmLabels(state, ui) {
    // Group provinces by owner, find each kingdom's largest connected component via BFS,
    // and compute its PCA major axis angle so realm names flow cleanly across their heartland!
    const provs = state.provinces;
    const isCustom = ui.mode === 'custom';
    const customSet = isCustom ? ui.customSelected : null;
    const byOwner = new Map();
    for (let i = 0; i < provs.length; i++) {
      const p = provs[i];
      const gid = (customSet && customSet.has(p.id)) ? '__custom__' : p.owner;
      let list = byOwner.get(gid);
      if (!list) { list = []; byOwner.set(gid, list); }
      list.push(p);
    }

    const labels = [];
    for (const [gid, list] of byOwner.entries()) {
      const isC = gid === '__custom__';
      const k = isC ? { name: ui.customName || 'Your Kingdom' } : state.kingdoms[gid];
      if (!k || !list.length) continue;

      // Largest connected component on same owner
      const member = new Set(list.map(p => p.id));
      const seen = new Set();
      let bestComp = list;
      let bestLen = 0;
      for (const start of list) {
        if (seen.has(start.id)) continue;
        const comp = [];
        const q = [start];
        seen.add(start.id);
        while (q.length) {
          const cur = q.pop();
          comp.push(cur);
          for (const nb of cur.adj) {
            if (member.has(nb) && !seen.has(nb)) {
              seen.add(nb);
              q.push(provs[nb]);
            }
          }
        }
        if (comp.length > bestLen) { bestLen = comp.length; bestComp = comp; }
      }

      let sx = 0, sy = 0, minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (const p of bestComp) {
        sx += p.x; sy += p.y;
        if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
      }
      const n = bestComp.length;
      const cx = sx / n, cy = sy / n;
      // 2D covariance PCA for natural angled typography
      let cxx = 0, cyy = 0, cxy = 0;
      for (const p of bestComp) {
        const dx = p.x - cx, dy = p.y - cy;
        cxx += dx * dx; cyy += dy * dy; cxy += dx * dy;
      }
      let ang = 0;
      const eigDiff = Math.hypot(cxx - cyy, 2 * cxy);
      const l1 = (cxx + cyy + eigDiff) * 0.5;
      const l2 = Math.max(1e-4, (cxx + cyy - eigDiff) * 0.5);
      // Only tilt name when the realm is genuinely elongated (ratio > 1.7)
      if (l1 / l2 > 1.75 && n >= 4) {
        ang = 0.5 * Math.atan2(2 * cxy, cxx - cyy);
        // Clamp upright within [-36°, +36°]
        if (ang > Math.PI * 0.5) ang -= Math.PI;
        if (ang < -Math.PI * 0.5) ang += Math.PI;
        ang = Math.max(-0.62, Math.min(0.62, ang));
      }
      const span = Math.max(maxX - minX, maxY - minY);
      const shortName = k.name
        .replace(' Kingdom', '')
        .replace(' Sultanate', '')
        .replace(' Dynasty', '')
        .replace(' Empire', '')
        .toUpperCase();
      labels.push({ gid, isCustom: isC, name: shortName, cx, cy, ang, span, count: n, total: list.length });
    }
    labels.sort((a, b) => (a.isCustom ? -1 : b.isCustom ? 1 : b.total - a.total));
    this._realmLabelCache = labels;
  }

  render(state, ui, forceOverlay = false) {
    const now = performance.now();
    this.uniforms.uTime.value = (now - this._startTime) * 0.001;

    // 1. Update compact 128×64 GPU LUTs (<0.5ms on changes, 0ms when clean!)
    this._updateLUTs(state, ui);
    this._updateRealmWall(state, ui);
    this._syncCamera();

    // 2. Render WebGL2 3D Topographic Map Shader + optional 3D Wall of Light
    this.renderer.render(this.scene, this.camera);

    // 3. Decoupled 2D Overlay: skip redraw on pure WebGL ocean-ripple / border-shimmer ticks
    const hasFX = this.pulses.length > 0 || this.armyAnim.size > 0 || ui.mapmode === 'trade';
    const overlayKey = this._computeOverlayKey(state, ui);
    const needOverlay = forceOverlay || this._forceOverlay || hasFX || this._hadOverlayFX || overlayKey !== this._overlayKey;
    if (!needOverlay) return false;

    this._forceOverlay = false;
    this._overlayKey = overlayKey;
    this._hadOverlayFX = hasFX;
    this._armyBannerRects = [];
    this._moveTargetPts = [];

    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    const z = this.cam.zoom;
    const invZ = 1 / z;

    this._drawOceanChartOverlay(ctx, z);
    this._drawRiversOverlay(ctx, z);
    this._drawSeaLanes(ctx, state, z);
    if (ui.mapmode === 'trade') this._drawTradeOverlay(ctx, z);

    this._kingdomLabelRects = [];
    this._kingdomLabelNames = new Set();
    if (ui.mapmode === 'political' || ui.mapmode === 'diplomacy' || ui.mode === 'pick' || ui.mode === 'custom') {
      this._drawKingdomLabels(ctx, z);
    }

    this._drawLandmarks(ctx, state, z);

    if (ui.mode === 'play' && ui.selectedArmyId) {
      this._drawArmyMoveTargets(ctx, state, ui, z);
    }
    if (ui.mode === 'play') {
      this._drawArmies(ctx, state, ui, z);
    }
    if (this.pulses.length) {
      this._drawPulses(ctx, invZ);
    }

    this._drawProvinceLabels(ctx, state, ui, z);
    this._drawSeasonAtmosphere(ctx, state, ui);
    this._drawAtlasFrame(ctx);
    return true;
  }

  _drawRiversOverlay(ctx, z) {
    // Crisp anti-aliased water ribbons glued directly onto carved 3D river valleys
    ctx.save();
    ctx.strokeStyle = z < 0.7 ? 'rgba(62,134,174,0.42)' : 'rgba(54,126,168,0.68)';
    ctx.lineWidth = Math.max(0.85, Math.min(2.6, 1.05 * Math.pow(z, 0.52)));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const W = this.width, H = this.height;
    ctx.beginPath();
    for (let r = 0; r < this.riverLines.length; r++) {
      const pts = this.riverLines[r];
      let penDown = false;
      for (let i = 0; i < pts.length; i++) {
        const [sx, sy] = this.mapToScreen(pts[i][0], pts[i][1]);
        if (sx < -240 || sx > W + 240 || sy < -240 || sy > H + 240) { penDown = false; continue; }
        if (!penDown) { ctx.moveTo(sx, sy); penDown = true; }
        else ctx.lineTo(sx, sy);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  _drawOceanChartOverlay(ctx, z) {
    const proj = this.mapData.proj;
    const W = this.width, H = this.height;
    ctx.save();
    // Subtle cartographic lat/lon graticule projected through 3D camera
    ctx.strokeStyle = 'rgba(225,212,178,0.06)';
    ctx.lineWidth = 0.75;
    for (let lat = -45; lat <= 75; lat += 15) {
      ctx.beginPath();
      let started = false;
      for (let lon = -175; lon <= 175; lon += 15) {
        const [gx, gy] = projectLL(lon, lat, proj);
        const [sx, sy] = this.mapToScreen(gx, gy);
        if (!started) { ctx.moveTo(sx, sy); started = true; } else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }
    for (let lon = -150; lon <= 150; lon += 30) {
      ctx.beginPath();
      let started = false;
      for (let lat = -55; lat <= 75; lat += 15) {
        const [gx, gy] = projectLL(lon, lat, proj);
        const [sx, sy] = this.mapToScreen(gx, gy);
        if (!started) { ctx.moveTo(sx, sy); started = true; } else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    // Subtle compass rose medallions (fade slightly when very close)
    if (z < 2.2) {
      const roseLL = [
        { lon: 63.48, lat: 10.49, r: 42 }, { lon: 90.48, lat: 10.49, r: 38 },
        { lon: -68.5, lat: 24.5, r: 40 }, { lon: 2.0, lat: -26.0, r: 42 },
        { lon: -128.0, lat: 16.0, r: 48 }, { lon: 146.0, lat: 16.0, r: 40 },
        { lon: 62.0, lat: -22.0, r: 44 }, { lon: 96.0, lat: -24.0, r: 44 },
      ];
      for (const rose of roseLL) {
        const [rx, ry] = projectLL(rose.lon, rose.lat, proj);
        const [sx, sy] = this.mapToScreen(rx, ry);
        if (sx < -120 || sx > W + 120 || sy < -120 || sy > H + 120) continue;
        const r = rose.r * Math.min(1.6, z);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.strokeStyle = 'rgba(232,208,154,0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, r * 0.80, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          const len = i % 2 === 0 ? r * 0.92 : r * 0.58;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(232,208,154,0.18)' : 'rgba(232,208,154,0.09)';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a - 0.15) * r * 0.2, Math.sin(a - 0.15) * r * 0.2);
          ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
          ctx.lineTo(Math.cos(a + 0.15) * r * 0.2, Math.sin(a + 0.15) * r * 0.2);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
    }

    // Sea labels (screen-space crisp typography projected through Three.js camera)
    const seaLabel = (text, lon, lat, baseSize, rot = 0) => {
      const [gx, gy] = projectLL(lon, lat, proj);
      const [sx, sy] = this.mapToScreen(gx, gy);
      if (sx < -160 || sx > W + 160 || sy < -60 || sy > H + 60) return;
      const sz = Math.max(8, Math.min(26, baseSize * Math.pow(z, 0.58)));
      ctx.font = `italic 600 ${sz.toFixed(1)}px "Palatino Linotype", Georgia, serif`;
      if (rot) {
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot); ctx.fillText(text, 0, 0); ctx.restore();
      } else {
        ctx.fillText(text, sx, sy);
      }
    };
    ctx.fillStyle = 'rgba(222,235,238,0.24)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    seaLabel('ARABIAN SEA', 63.99, 15.78, 16);
    seaLabel('BAY OF BENGAL', 88.98, 15.01, 16);
    seaLabel('SOUTH CHINA SEA', 114.49, 16.01, 15);
    seaLabel('NORTH ATLANTIC', -24.50, 51.50, 15);
    seaLabel('SUNSET SEA', -69.50, 21.50, 11);
    seaLabel('SOUTH ATLANTIC', 2.00, -18.00, 16);
    seaLabel('GULF OF MEXICO', -90.00, 24.80, 11);
    seaLabel('CARIBBEAN SEA', -73.00, 15.00, 11);
    seaLabel('NORTH PACIFIC', -144.00, 24.00, 19);
    seaLabel('SOUTH PACIFIC', -134.50, -42.00, 15);
    seaLabel('INDIAN OCEAN', 78.00, -18.00, 19);
    seaLabel('PACIFIC OCEAN', 143.50, 12.00, 19);
    seaLabel('BLACK SEA', 34.18, 43.30, 12);
    seaLabel('MEDITERRANEAN SEA', 19.47, 34.45, 11);
    seaLabel('NORTH SEA', 3.22, 56.19, 12);
    seaLabel('BALTIC SEA', 19.41, 57.52, 10);
    seaLabel('RED SEA', 38.29, 20.98, 10, 0.96);
    seaLabel('CASPIAN SEA', 50.65, 41.47, 9);
    seaLabel('TASMAN SEA', 162.00, -39.50, 11);
    ctx.restore();
  }

  _drawSeaLanes(ctx, state, z) {
    const lanes = this.mapData.seaLanes || [];
    if (!lanes.length) return;
    ctx.save();
    ctx.globalAlpha = z < 0.62 ? 0.28 : (z < 0.95 ? 0.58 : 0.88);
    const W = this.width, H = this.height;
    for (const [a, b, kind] of lanes) {
      const pa = state.provinces[a];
      const pb = state.provinces[b];
      if (!pa || !pb) continue;
      const [ax, ay] = this.mapToScreen(pa.x, pa.y);
      const [bx, by] = this.mapToScreen(pb.x, pb.y);
      if (kind !== 'wrap') {
        if ((ax < -200 && bx < -200) || (ax > W + 200 && bx > W + 200) ||
            (ay < -200 && by < -200) || (ay > H + 200 && by > H + 200)) continue;
      }
      ctx.beginPath();
      if (kind === 'wrap') {
        const west = pa.x < pb.x ? pa : pb;
        const east = pa.x < pb.x ? pb : pa;
        const stub = z < 0.72 ? 85 : this.mapData.w;
        const [w1x, w1y] = this.mapToScreen(west.x, west.y);
        const [w2x, w2y] = this.mapToScreen(Math.max(0, west.x - stub), west.y);
        const [e1x, e1y] = this.mapToScreen(east.x, east.y);
        const [e2x, e2y] = this.mapToScreen(Math.min(this.mapData.w, east.x + stub), east.y);
        ctx.strokeStyle = 'rgba(168,220,240,0.82)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([5, 4]);
        ctx.moveTo(w1x, w1y); ctx.lineTo(w2x, w2y);
        ctx.moveTo(e1x, e1y); ctx.lineTo(e2x, e2y);
      } else if (kind === 'caravan') {
        ctx.strokeStyle = 'rgba(242,196,100,0.84)';
        ctx.lineWidth = 1.3;
        ctx.setLineDash([5, 3.5]);
        ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
      } else if (kind === 'strait') {
        ctx.strokeStyle = 'rgba(242,223,179,0.80)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 3]);
        ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
      } else {
        const arc = pa.name === 'Hormuz' ? 62 : (pa.name === 'Nagapattinam' ? 88 : 20);
        const [mx, my] = this.mapToScreen((pa.x + pb.x) * 0.5, (pa.y + pb.y) * 0.5 + arc);
        ctx.strokeStyle = 'rgba(242,223,179,0.48)';
        ctx.lineWidth = 1.1;
        ctx.setLineDash([6, 4.5]);
        ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawTradeOverlay(ctx, z) {
    ctx.save();
    this._tradeAnimT = (this._tradeAnimT + 0.008) % 1;
    const proj = this.mapData.proj;
    const nodePos = {};
    for (const [id, node] of Object.entries(TRADE_NODES)) {
      const [wx, wy] = (node.lon !== undefined && node.lat !== undefined)
        ? projectLL(node.lon, node.lat, proj)
        : [node.x, node.y];
      nodePos[id] = { wx, wy, sc: this.mapToScreen(wx, wy) };
    }
    for (const [nid, node] of Object.entries(TRADE_NODES)) {
      const src = nodePos[nid];
      for (const targetId of node.feeds) {
        const dst = nodePos[targetId];
        if (!dst) continue;
        const [nx, ny] = src.sc;
        const [dx, dy] = dst.sc;
        const [mx, my] = this.mapToScreen((src.wx + dst.wx) * 0.5, (src.wy + dst.wy) * 0.5 + 32);
        ctx.strokeStyle = 'rgba(255,232,168,0.68)';
        ctx.lineWidth = Math.max(1.2, 1.8 * Math.min(1.4, z));
        ctx.setLineDash([6, 4.5]);
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.quadraticCurveTo(mx, my, dx, dy);
        ctx.stroke();

        const t = this._tradeAnimT;
        const qx = (1 - t) * (1 - t) * nx + 2 * (1 - t) * t * mx + t * t * dx;
        const qy = (1 - t) * (1 - t) * ny + 2 * (1 - t) * t * my + t * t * dy;
        ctx.setLineDash([]);
        ctx.fillStyle = '#ffe58f';
        ctx.beginPath(); ctx.arc(qx, qy, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.setLineDash([]);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const r = Math.max(7, Math.min(13, 8.5 * Math.pow(z, 0.4)));
    for (const [nid, node] of Object.entries(TRADE_NODES)) {
      const [nx, ny] = nodePos[nid].sc;
      if (nx < -80 || nx > this.width + 80 || ny < -40 || ny > this.height + 40) continue;
      ctx.fillStyle = '#241a11';
      ctx.strokeStyle = '#e8c468';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(nx, ny, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f5e4b8';
      ctx.strokeStyle = 'rgba(18,12,6,0.92)';
      ctx.lineWidth = 2.6;
      ctx.font = `700 ${Math.max(8.5, Math.min(11.5, 9.5 * Math.pow(z, 0.25))).toFixed(1)}px "Palatino Linotype", Georgia, serif`;
      ctx.strokeText(node.name, nx, ny + r + 9);
      ctx.fillText(node.name, nx, ny + r + 9);
    }
    ctx.restore();
  }

  _drawKingdomLabels(ctx, z) {
    if (z >= 1.95) return;
    const kAlpha = z <= 1.05 ? 1.0 : Math.max(0, (1.95 - z) / 0.90);
    const W = this.width, H = this.height;
    ctx.save();
    ctx.globalAlpha = kAlpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const placed = [];

    for (const lbl of this._realmLabelCache) {
      if (!lbl.isCustom && lbl.total <= 6 && z < 1.05) continue;
      if (!lbl.isCustom && lbl.total <= 11 && z < 0.72) continue;
      const [sx, sy] = this.mapToScreen(lbl.cx, lbl.cy);
      if (sx < -140 || sx > W + 140 || sy < -60 || sy > H + 60) continue;

      const fs = Math.max(8.0, Math.min(20, lbl.span * 0.082 * Math.pow(z, 0.78)));
      ctx.font = `700 ${fs.toFixed(1)}px "Palatino Linotype", Georgia, serif`;
      const tw = ctx.measureText(lbl.name).width + 8;
      const th = fs + 5;
      // Slightly inflated axis-aligned box for angled labels to guarantee zero overlap
      const cos = Math.abs(Math.cos(lbl.ang)), sin = Math.abs(Math.sin(lbl.ang));
      const bw = tw * cos + th * sin;
      const bh = tw * sin + th * cos;
      const box = [sx - bw * 0.5, sy - bh * 0.5, sx + bw * 0.5, sy + bh * 0.5];
      if (!lbl.isCustom && placed.some(b => !(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3]))) {
        continue;
      }
      placed.push(box);
      if (kAlpha > 0.25) {
        this._kingdomLabelRects.push([box[0] - 2, box[1] - 1, box[2] + 2, box[3] + 1]);
        this._kingdomLabelNames.add(lbl.name.toLowerCase());
      }

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(lbl.ang);
      ctx.lineWidth = Math.max(2.2, fs * 0.24);
      ctx.strokeStyle = 'rgba(18,11,5,0.88)';
      ctx.fillStyle = lbl.isCustom ? '#ffe89c' : 'rgba(255,246,224,0.94)';
      ctx.strokeText(lbl.name, 0, 0);
      ctx.fillText(lbl.name, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  _drawLandmarks(ctx, state, z) {
    const W = this.width, H = this.height;
    const now = performance.now() * 0.0025;
    ctx.save();
    for (const p of state.provinces) {
      if (!p.isCapital && !(p.sacred && z >= 0.85) && !(p.fort > 0 && z >= 1.15) && !p.siege) continue;
      const [sx, sy] = this.mapToScreen(p.x, p.y);
      if (sx < -40 || sx > W + 40 || sy < -40 || sy > H + 40) continue;

      if (p.isCapital) {
        ctx.fillStyle = '#f5d273';
        ctx.strokeStyle = '#1d130b';
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(sx, sy, z >= 1.2 ? 3.8 : 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (z >= 1.25) {
          const r = 3.6;
          ctx.fillStyle = '#ffe99c';
          ctx.beginPath();
          ctx.moveTo(sx - r, sy - r * 0.75);
          ctx.lineTo(sx - r * 0.45, sy - r * 1.9);
          ctx.lineTo(sx, sy - r * 1.1);
          ctx.lineTo(sx + r * 0.45, sy - r * 1.9);
          ctx.lineTo(sx + r, sy - r * 0.75);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      } else if (p.sacred && z >= 0.85) {
        ctx.strokeStyle = 'rgba(245,205,98,0.68)';
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(sx, sy, 4.6, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#f2c15c';
        ctx.strokeStyle = '#5e211a';
        ctx.beginPath(); ctx.arc(sx, sy, 2.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (p.fort > 0 && z >= 1.15) {
        const s = 3.0;
        ctx.fillStyle = '#e6dcc5';
        ctx.strokeStyle = '#1d130b';
        ctx.lineWidth = 0.9;
        ctx.fillRect(sx - s, sy - s, s * 2, s * 2);
        ctx.strokeRect(sx - s, sy - s, s * 2, s * 2);
        ctx.fillRect(sx - s, sy - s * 1.48, s * 0.65, s * 0.48);
        ctx.fillRect(sx + s * 0.35, sy - s * 1.48, s * 0.65, s * 0.48);
      }

      if (p.siege) {
        const frac = Math.min(1, p.siege.progress / Math.max(1, p.siege.needed));
        const r = 10.5;
        ctx.strokeStyle = 'rgba(20,12,6,0.78)';
        ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#e85b42';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(sx, sy, r, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.stroke();
        // Animated rising siege smoke wisps + glowing ember
        for (let w = 0; w < 2; w++) {
          const ph = (now + p.id * 0.3 + w * 1.4) % 2.4;
          const fade = Math.max(0, 1 - ph / 2.4);
          ctx.fillStyle = `rgba(60,52,48,${(fade * 0.50).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(sx + Math.sin(ph * 2.5 + p.id) * 3.5, sy - 6 - ph * 8.5, 2.5 + ph * 1.8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = 'rgba(245,132,48,0.68)';
        ctx.beginPath(); ctx.arc(sx + 2, sy - 5, 1.9, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawArmyMoveTargets(ctx, state, ui, z) {
    const army = state.armies.find(a => a.id === ui.selectedArmyId);
    if (!army || army.movesLeft < 0.6 || army.owner !== state.playerId) return;
    const cur = state.provinces[army.provId];
    if (!cur) return;
    const [cx, cy] = this.mapToScreen(cur.x, cur.y);
    ctx.save();
    for (const adjId of cur.adj) {
      const np = state.provinces[adjId];
      const allowed = np.owner === army.owner || np.controller === army.owner ||
        state.kingdoms[np.owner]?.vassalOf === army.owner ||
        state.kingdoms[army.owner]?.allies?.[np.owner] ||
        areEnemies(state, army.owner, np.owner) || np.owner === 'rebels';
      if (!allowed) continue;
      const isFoe = areEnemies(state, army.owner, np.controller) || np.owner === 'rebels';
      const [nx, ny] = this.mapToScreen(np.x, np.y);
      ctx.strokeStyle = isFoe ? '#ff6a4f' : '#ffe38c';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nx, ny); ctx.stroke();

      ctx.fillStyle = isFoe ? 'rgba(235,74,50,0.45)' : 'rgba(255,227,140,0.45)';
      ctx.beginPath(); ctx.arc(nx, ny, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      this._moveTargetPts.push({ provId: adjId, x: nx, y: ny });

      if (ui.hoverProvId === adjId) {
        const tInfo = TERRAIN_INFO[np.terrain] || TERRAIN_INFO.Plains;
        const seasonPen = state.turnsPerYear === 4 && state.seasonIdx === 1 ? 0.35 : 0;
        const mc = Math.max(0.6, tInfo.moveCost + seasonPen).toFixed(1);
        const mx = (cx + nx) * 0.5, my = (cy + ny) * 0.5;
        ctx.font = '700 10px system-ui, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(20,14,10,0.92)';
        ctx.fillRect(mx - 18, my - 8, 36, 16);
        ctx.fillStyle = isFoe ? '#ff9985' : '#ffe89c';
        ctx.fillText(`${mc} mv`, mx, my);
      }
    }
    ctx.restore();
  }

  _drawArmies(ctx, state, ui, z) {
    const showAllBanners = z >= 0.62;
    const W = this.width, H = this.height;
    const byProv = new Map();
    for (const a of state.armies) {
      let arr = byProv.get(a.provId);
      if (!arr) { arr = []; byProv.set(a.provId, arr); }
      arr.push(a);
    }
    ctx.save();
    for (const [pid, list] of byProv.entries()) {
      const p = state.provinces[pid];
      if (!p) continue;
      list.forEach((a, idx) => {
        const isPlayer = a.owner === state.playerId;
        const k = a.owner === 'rebels' ? { color: '#5c1f1f' } : state.kingdoms[a.owner];
        let wx = p.x, wy = p.y;
        const anim = this.armyAnim.get(a.id);
        let jumpArc = 0;
        if (anim) {
          anim.t += 0.085;
          if (anim.t >= 1) {
            this.armyAnim.delete(a.id);
          } else {
            const ease = 1 - Math.pow(1 - anim.t, 3);
            wx = anim.fx + (anim.tx - anim.fx) * ease;
            wy = anim.fy + (anim.ty - anim.fy) * ease;
            jumpArc = Math.sin(anim.t * Math.PI) * 18;
          }
        }
        const [sx, sy0] = this.mapToScreen(wx, wy);
        if (sx < -60 || sx > W + 60 || sy0 < -60 || sy0 > H + 60) return;

        if (!showAllBanners && !isPlayer) {
          if (z < 0.34) return;
          ctx.fillStyle = k?.color || '#4a3d31';
          ctx.strokeStyle = '#18100a';
          ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.arc(sx, sy0, 3.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          return;
        }

        const sy = sy0 - 12 - jumpArc - idx * 14;
        const bx = sx + idx * 12;
        const men = totalSoldiers(a.units);
        const label = men >= 1000 ? `${(men / 1000).toFixed(1)}k` : String(men);
        const isSel = a.id === ui.selectedArmyId;
        const w = 36, h = 15;

        // Pole & shadow
        ctx.strokeStyle = 'rgba(20,12,6,0.75)';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(sx, sy0); ctx.lineTo(bx - w * 0.5 + 3, sy); ctx.stroke();

        // Heraldic shield-pennant body (rounded left shield + crisp banner tail)
        const lx = bx - w * 0.5, ly = sy - h * 0.5;
        ctx.fillStyle = 'rgba(0,0,0,0.48)';
        ctx.beginPath();
        ctx.moveTo(lx + 1.5, ly + 2);
        ctx.lineTo(lx + w + 5.5, ly + 2);
        ctx.lineTo(lx + w + 1.5, sy + 2);
        ctx.lineTo(lx + w + 5.5, ly + h + 2);
        ctx.lineTo(lx + 1.5, ly + h + 2);
        ctx.closePath(); ctx.fill();

        ctx.fillStyle = isSel ? '#f5e1a4' : (k?.color || '#4a3d31');
        ctx.strokeStyle = isSel ? '#ffffff' : (isPlayer ? '#f7d779' : (a.owner === 'rebels' ? '#e65545' : '#1a110a'));
        ctx.lineWidth = isSel ? 2.2 : 1.4;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + w + 4, ly);
        ctx.lineTo(lx + w, sy);
        ctx.lineTo(lx + w + 4, ly + h);
        ctx.lineTo(lx, ly + h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Stance / movement pip
        if (isPlayer) {
          ctx.fillStyle = a.stance === 'fortify' ? '#7ce8ff' : (a.stance === 'raid' ? '#ff9248' : (a.movesLeft >= 0.6 ? '#5ee88c' : '#8b7b6b'));
          ctx.beginPath(); ctx.arc(lx + 5, sy, 2.5, 0, Math.PI * 2); ctx.fill();
        }

        ctx.font = '700 9.5px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isSel ? '#1a120a' : '#fff8ea';
        ctx.fillText(label, bx + (isPlayer ? 2.5 : -0.5), sy + 0.5);

        // Morale bar underneath
        const mf = Math.max(0, Math.min(1, a.morale / 100));
        ctx.fillStyle = 'rgba(0,0,0,0.62)';
        ctx.fillRect(lx, ly + h + 1.5, w, 2.5);
        ctx.fillStyle = mf > 0.6 ? '#54c96b' : (mf > 0.35 ? '#e0b03b' : '#db4b3b');
        ctx.fillRect(lx, ly + h + 1.5, w * mf, 2.5);

        this._armyBannerRects.push({
          armyId: a.id,
          provId: p.id,
          owner: a.owner,
          x0: lx - 3,
          y0: ly - 3,
          x1: lx + w + 7,
          y1: ly + h + 2,
        });
      });
    }
    ctx.restore();
  }

  _drawPulses(ctx) {
    const keep = [];
    ctx.save();
    for (const pl of this.pulses) {
      const p = pl.t / pl.maxT;
      const [sx, sy] = this.mapToScreen(pl.x, pl.y);
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.strokeStyle = pl.color;
      ctx.lineWidth = Math.max(1.5, 3.0 * (1 - p * 0.5));
      ctx.beginPath(); ctx.arc(sx, sy, 8 + p * 38, 0, Math.PI * 2); ctx.stroke();
      if (pl.label) {
        ctx.font = '700 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = pl.color;
        ctx.strokeStyle = 'rgba(18,12,6,0.92)';
        ctx.lineWidth = 2.8;
        const ly = sy - 16 - p * 26;
        ctx.strokeText(pl.label, sx, ly);
        ctx.fillText(pl.label, sx, ly);
      }
      pl.t++;
      if (pl.t < pl.maxT) keep.push(pl);
    }
    this.pulses = keep;
    ctx.restore();
  }

  _drawProvinceLabels(ctx, state, ui, z) {
    const showCapitals = z >= 0.72;
    const showSacred = z >= 1.15;
    const showAll = z >= 1.85;
    const hoverId = ui.hoverProvId;
    const selId = ui.selectedProvId;
    if (!showCapitals && hoverId < 0 && selId < 0) return;

    const W = this.width, H = this.height;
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
      if (prio === 2 && this._kingdomLabelNames.has(p.name.toLowerCase())) continue;

      const [sx, sy] = this.mapToScreen(p.x, p.y);
      if (sx < -60 || sx > W + 60 || sy < -24 || sy > H + 24) continue;
      candidates.push({ p, sx, sy, prio, dev: (p.tax || 0) + (p.prod || 0) + (p.man || 0) });
    }
    if (!candidates.length) return;
    candidates.sort((a, b) => (b.prio - a.prio) || (b.dev - a.dev) || (a.p.id - b.p.id));

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    const placed = [];
    for (const kr of this._kingdomLabelRects) placed.push(kr);
    if (ui.mode === 'play') {
      const seenProv = new Set();
      for (const a of state.armies) {
        if (seenProv.has(a.provId)) continue;
        seenProv.add(a.provId);
        const ap = state.provinces[a.provId];
        if (!ap) continue;
        const [asx, asy] = this.mapToScreen(ap.x, ap.y);
        if (asx < -50 || asx > W + 50 || asy < -30 || asy > H + 30) continue;
        placed.push([asx - 21, asy - 21, asx + 23, asy - 2]);
      }
    }

    const toDraw = [];
    for (const c of candidates) {
      const { p, sx, sy, prio } = c;
      const isTop = prio >= 3;
      const fontSize = isTop ? 10.5 : (prio === 2 ? 10 : 9.5);
      const fontWeight = (prio >= 2) ? '700' : (prio === 1 ? '600' : '500');
      const font = `${fontWeight} ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.font = font;
      const textW = ctx.measureText(p.name).width;
      const padX = isTop ? 5 : 4, padY = 2;
      const offY = prio === 2 ? 11 : (isTop ? 13 : 9);
      let lx = sx, ly = sy + offY;
      if (isTop) {
        const hw = textW * 0.5 + padX + 2, hh = fontSize * 0.5 + padY + 2;
        lx = Math.max(hw, Math.min(W - hw, lx));
        ly = Math.max(hh, Math.min(H - hh, ly));
      }
      const box = [lx - textW * 0.5 - padX, ly - fontSize * 0.5 - padY, lx + textW * 0.5 + padX, ly + fontSize * 0.5 + padY];
      if (!isTop) {
        if (box[0] < 2 || box[2] > W - 2 || box[1] < 2 || box[3] > H - 2) continue;
        let hit = false;
        for (let i = 0; i < placed.length; i++) {
          const b = placed[i];
          if (!(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3])) { hit = true; break; }
        }
        if (hit) continue;
      }
      placed.push(box);
      toDraw.push({ p, lx, ly, prio, font, box });
    }

    for (let i = toDraw.length - 1; i >= 0; i--) {
      const { p, lx, ly, prio, font, box } = toDraw[i];
      ctx.font = font;
      if (prio >= 3) {
        ctx.fillStyle = prio === 4 ? 'rgba(20,14,10,0.92)' : 'rgba(26,18,12,0.86)';
        ctx.strokeStyle = prio === 4 ? 'rgba(240,207,125,0.92)' : 'rgba(220,185,105,0.75)';
        ctx.lineWidth = 1;
        ctx.fillRect(box[0], box[1], box[2] - box[0], box[3] - box[1]);
        ctx.strokeRect(box[0], box[1], box[2] - box[0], box[3] - box[1]);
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

  _drawSeasonAtmosphere(ctx, state, ui) {
    if (ui.mode !== 'play') return;
    const W = this.width, H = this.height;
    ctx.save();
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
        ctx.moveTo(rx, ry); ctx.lineTo(rx - 14, ry + 34);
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

  _drawAtlasFrame(ctx) {
    const W = this.width, H = this.height;
    ctx.save();
    ctx.strokeStyle = 'rgba(240,207,125,0.22)';
    ctx.lineWidth = 1;
    const b = 18;
    ctx.beginPath();
    ctx.moveTo(6, H - 6 - b); ctx.lineTo(6, H - 6); ctx.lineTo(6 + b, H - 6);
    ctx.moveTo(W - 6, H - 6 - b); ctx.lineTo(W - 6, H - 6); ctx.lineTo(W - 6 - b, H - 6);
    ctx.stroke();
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
    if (!this._lutKey) this._updateLUTs(state, ui);
    if (this._lutKey !== this._miniFillKey) {
      this._miniFillKey = this._lutKey;
      const bctx = this.miniBaseCanvas.getContext('2d');
      const img = bctx.createImageData(mw, mh);
      const out = img.data;
      const ids = this._miniPickIds;
      const cBytes = this.colorLUTTex.image.data;
      for (let i = 0; i < ids.length; i++) {
        const enc = ids[i];
        const o = i * 4;
        if (enc === 0) {
          out[o] = 20; out[o + 1] = 41; out[o + 2] = 56; out[o + 3] = 255;
        } else {
          const lo = enc * 4;
          out[o] = cBytes[lo]; out[o + 1] = cBytes[lo + 1]; out[o + 2] = cBytes[lo + 2]; out[o + 3] = 255;
        }
      }
      bctx.putImageData(img, 0, 0);
      bctx.strokeStyle = 'rgba(240,207,125,0.28)';
      bctx.lineWidth = 1;
      bctx.strokeRect(0.5, 0.5, mw - 1, mh - 1);
    }
    const ctx = miniCanvas.getContext('2d');
    ctx.drawImage(this.miniBaseCanvas, 0, 0);

    // Draw exact tilted camera trapezoid projected from all 4 viewport corners!
    const sx = mw / this.mapData.w;
    const sy = mh / this.mapData.h;
    const cTL = this.screenToMap(0, 0);
    const cTR = this.screenToMap(this.width, 0);
    const cBR = this.screenToMap(this.width, this.height);
    const cBL = this.screenToMap(0, this.height);
    ctx.strokeStyle = '#ffe59c';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(Math.max(1, Math.min(mw - 1, cTL[0] * sx)), Math.max(1, Math.min(mh - 1, cTL[1] * sy)));
    ctx.lineTo(Math.max(1, Math.min(mw - 1, cTR[0] * sx)), Math.max(1, Math.min(mh - 1, cTR[1] * sy)));
    ctx.lineTo(Math.max(1, Math.min(mw - 1, cBR[0] * sx)), Math.max(1, Math.min(mh - 1, cBR[1] * sy)));
    ctx.lineTo(Math.max(1, Math.min(mw - 1, cBL[0] * sx)), Math.max(1, Math.min(mh - 1, cBL[1] * sy)));
    ctx.closePath();
    ctx.stroke();

    if (ui.mode === 'play' && state.kingdoms[state.playerId]) {
      const cap = state.provinces[state.kingdoms[state.playerId].capital];
      if (cap) {
        ctx.fillStyle = '#fff3b8';
        ctx.beginPath(); ctx.arc(cap.x * sx, cap.y * sy, 2.3, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}
