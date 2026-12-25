// Procedural surface textures for the first-person walk (src/walk).
// Each texture is painted in a canvas at load time: no image files, so nothing to license and nothing to host.
// A set is {map, normalMap, roughMap, size} where `size` is the real-world width of one tile in metres.
// These are stand-ins: the plan is to swap them for CC0 photo-scanned sets (Poly Haven) fetched by a GitHub Action.
import * as THREE from 'three';

// ---------------------------------------------------------------- noise
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function makeNoise(seed) {
  const r = rng(seed), P = new Uint8Array(512), G = new Float32Array(256);
  for (let i = 0; i < 256; i++) { P[i] = i; G[i] = r() * 2 - 1; }
  for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; const t = P[i]; P[i] = P[j]; P[j] = t; }
  for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  // tileable value noise on a period of `per` cells
  return (x, y, per) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const m = (a) => ((a % per) + per) % per;
    const h = (a, b) => G[P[P[m(a) & 255] + (m(b) & 255)]];
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
// fractal noise, tileable over the unit square: x, y in 0..1
function fbm(n, x, y, base, oct, gain = 0.5) {
  let s = 0, a = 1, f = base, t = 0;
  for (let o = 0; o < oct; o++) { s += a * n(x * f, y * f, f); t += a; a *= gain; f *= 2; }
  return s / t;
}

// ---------------------------------------------------------------- canvas helpers
function canvas(N) { const c = document.createElement('canvas'); c.width = c.height = N; return c; }
function toTex(c, srgb) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// height field (Float32Array N*N, 0..1) -> tangent-space normal map
function normalsFrom(H, N, strength) {
  const c = canvas(N), g = c.getContext('2d'), img = g.createImageData(N, N), d = img.data;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const l = H[y * N + ((x - 1 + N) % N)], r = H[y * N + ((x + 1) % N)];
    const u = H[((y - 1 + N) % N) * N + x], b = H[((y + 1) % N) * N + x];
    let nx = (l - r) * strength, ny = (b - u) * strength, nz = 1;
    const k = 1 / Math.hypot(nx, ny, nz); nx *= k; ny *= k; nz *= k;
    const i = (y * N + x) * 4; d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); return toTex(c, false);
}
function paint(N, fn) {
  const c = canvas(N), g = c.getContext('2d'), img = g.createImageData(N, N), d = img.data;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, v = fn(x, y, i / 4);
    d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const sm = (a, b, t) => { const k = clamp01((t - a) / (b - a)); return k * k * (3 - 2 * k); };

// ---------------------------------------------------------------- block layouts
// Coursed masonry: rows of `rowH` (fraction of the tile), block lengths jittered. Returns per-pixel block id and
// distance to the nearest joint (in tile fraction), computed on a grid of N pixels.
function coursed(N, rows, minLen, maxLen, seed) {
  const r = rng(seed), id = new Int32Array(N * N), dj = new Float32Array(N * N), rowH = 1 / rows;
  const rowsDef = [];
  for (let k = 0; k < rows; k++) {
    // block edges along x for this row, tileable: last edge at 1 + first edge
    const edges = []; let x = r() * maxLen;
    const start = x; edges.push(x);
    while (x < 1 + start - minLen) { x += minLen + r() * (maxLen - minLen); if (x > 1 + start - minLen * 0.6) break; edges.push(x); }
    edges.push(1 + start);
    rowsDef.push(edges);
  }
  for (let py = 0; py < N; py++) {
    const fy = (py + 0.5) / N, k = Math.min(rows - 1, Math.floor(fy / rowH)), ly = fy - k * rowH;
    const edges = rowsDef[k], dy = Math.min(ly, rowH - ly);
    for (let px = 0; px < N; px++) {
      let fx = (px + 0.5) / N; if (fx < edges[0]) fx += 1;
      let j = 0; while (j < edges.length - 2 && fx >= edges[j + 1]) j++;
      const dx = Math.min(fx - edges[j], edges[j + 1] - fx);
      id[py * N + px] = k * 64 + j; dj[py * N + px] = Math.min(dx, dy);
    }
  }
  return { id, dj };
}
// Random slabs (floor paving): a jittered grid of rectangles.
function slabs(N, cells, seed) {
  const r = rng(seed), id = new Int32Array(N * N), dj = new Float32Array(N * N);
  const cx = [0], cy = [0];
  for (let i = 1; i < cells; i++) { cx.push(i / cells + (r() - 0.5) * 0.3 / cells); cy.push(i / cells + (r() - 0.5) * 0.3 / cells); }
  cx.push(1); cy.push(1);
  // each row of slabs is offset by a random shift so joints do not line up
  const shift = []; for (let k = 0; k < cells; k++) shift.push(r() * 0.5 / cells);
  for (let py = 0; py < N; py++) {
    const fy = (py + 0.5) / N; let k = 0; while (k < cells - 1 && fy >= cy[k + 1]) k++;
    const dy = Math.min(fy - cy[k], cy[k + 1] - fy);
    for (let px = 0; px < N; px++) {
      const fx = ((px + 0.5) / N + shift[k]) % 1; let j = 0; while (j < cells - 1 && fx >= cx[j + 1]) j++;
      const dx = Math.min(fx - cx[j], cx[j + 1] - fx);
      id[py * N + px] = k * 64 + j; dj[py * N + px] = Math.min(dx, dy);
    }
  }
  return { id, dj };
}
const hash = (n) => { let x = (n * 374761393) >>> 0; x = ((x ^ (x >>> 13)) * 1274126177) >>> 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };

// ---------------------------------------------------------------- materials
// Dark basalt ashlar laid in lime mortar (the fort's walls and bastions). Tile: 4 m.
export function basaltAshlar(N, seed = 11) {
  const n = makeNoise(seed), L = coursed(N, 9, 0.12, 0.30, seed + 1), H = new Float32Array(N * N);
  const c = paint(N, (x, y, i) => {
    const u = x / N, v = y / N, b = L.id[i], dj = L.dj[i];
    const joint = 1 - sm(0.0012, 0.0042, dj);                         // ~1 cm joint, recessed
    const tint = hash(b * 7 + 3), tint2 = hash(b * 13 + 5), tilt = hash(b * 17 + 9) - 0.5;
    const grain = fbm(n, u, v, 40, 4), big = fbm(n, u, v, 4, 3), mid = fbm(n, u + 0.37, v, 12, 4), pits = fbm(n, u, v, 110, 2);
    // basalt weathers from near-black to a warm mid grey; each block differs, and faces are mottled
    let s = 0.12 + 0.09 * tint + 0.035 * grain + 0.05 * mid + 0.03 * tilt * (u * 9 % 1);
    const weather = sm(-0.2, 0.7, mid + 0.25 * big) * 0.09;            // pale, lichen-grey weathered patches
    const streak = sm(0.15, 0.55, fbm(n, u * 3, v * 0.25, 6, 3)) * 0.06; // dark rain streaks running down
    let rr = s * 1.06 + weather * 1.0 + 0.01 * tint2, gg = s * 1.0 + weather * 0.99, bb = s * 0.9 + weather * 0.92;
    rr -= streak; gg -= streak; bb -= streak * 0.9;
    const edge = 1 - sm(0.004, 0.02, dj);                             // dirt collects at the arrises
    rr -= edge * 0.035; gg -= edge * 0.035; bb -= edge * 0.03;
    if (pits > 0.48) { rr *= 0.86; gg *= 0.86; bb *= 0.86; }
    const m = 0.2 + 0.05 * grain;                                     // old lime mortar, darkened with grime
    rr = rr * (1 - joint) + m * 1.02 * joint; gg = gg * (1 - joint) + m * 0.98 * joint; bb = bb * (1 - joint) + m * 0.9 * joint;
    const chip = sm(0.0, 0.025, dj);
    H[i] = (1 - joint) * (0.55 + 0.25 * big + 0.12 * mid + 0.06 * grain) * (0.7 + 0.3 * chip) + (pits > 0.48 ? -0.03 : 0);
    return [Math.max(0, rr) * 255, Math.max(0, gg) * 255, Math.max(0, bb) * 255];
  });
  const rough = paint(N, (x, y, i) => { const v = (0.74 + 0.22 * (1 - H[i])) * 255; return [v, v, v]; });
  return { map: toTex(c, true), normalMap: normalsFrom(H, N, 7), roughMap: toTex(rough, false), size: 4 };
}

// Buff sandstone ashlar (Gwalior and much of north and central India), sooted and stained. Tile: 4 m.
export function sandstone(N, seed = 91) {
  const n = makeNoise(seed), L = coursed(N, 10, 0.1, 0.32, seed + 1), H = new Float32Array(N * N);
  const c = paint(N, (x, y, i) => {
    const u = x / N, v = y / N, b = L.id[i], dj = L.dj[i];
    const joint = 1 - sm(0.0012, 0.004, dj);
    const tint = hash(b * 7 + 3), grain = fbm(n, u, v, 48, 4), big = fbm(n, u, v, 4, 3), mid = fbm(n, u + 0.37, v, 12, 4);
    let s = 0.5 + 0.08 * tint + 0.03 * grain + 0.04 * mid;
    const soot = sm(-0.1, 0.7, mid + 0.3 * big) * 0.16 + sm(0.2, 0.6, fbm(n, u * 3, v * 0.25, 6, 3)) * 0.08;   // dark weathering and rain streaks
    let rr = s * 1.08 - soot, gg = s * 0.9 - soot * 0.95, bb = s * 0.66 - soot * 0.85;
    const edge = 1 - sm(0.004, 0.02, dj); rr -= edge * 0.05; gg -= edge * 0.05; bb -= edge * 0.04;
    const m = 0.42 + 0.05 * grain;
    rr = rr * (1 - joint) + m * joint; gg = gg * (1 - joint) + m * 0.94 * joint; bb = bb * (1 - joint) + m * 0.82 * joint;
    H[i] = (1 - joint) * (0.6 + 0.2 * big + 0.1 * mid + 0.08 * grain);
    return [Math.max(0, rr) * 255, Math.max(0, gg) * 255, Math.max(0, bb) * 255];
  });
  const rough = paint(N, (x, y, i) => { const v = (0.78 + 0.18 * (1 - H[i])) * 255; return [v, v, v]; });
  return { map: toTex(c, true), normalMap: normalsFrom(H, N, 6), roughMap: toTex(rough, false), size: 4 };
}

// Glazed tile panels as on Man Mandir's walls: turquoise ground, yellow and green bands, a running motif. Tile: 1.6 m.
export function tilework(N, seed = 97) {
  const n = makeNoise(seed), H = new Float32Array(N * N), cells = 8;
  const c = paint(N, (x, y, i) => {
    const u = x / N, v = y / N, cu = u * cells, cv = v * cells, fu = cu - Math.floor(cu), fv = cv - Math.floor(cv);
    const grout = Math.max(1 - sm(0.0, 0.05, fu) * sm(0.0, 0.05, 1 - fu), 1 - sm(0.0, 0.05, fv) * sm(0.0, 0.05, 1 - fv));
    const band = Math.floor(cv) % 4;
    let col;
    if (band === 0) col = [0.86, 0.68, 0.18];                                   // yellow
    else if (band === 2) col = [0.22, 0.48, 0.28];                              // green
    else {
      const dx = fu - 0.5, dy = fv - 0.5, motif = sm(0.18, 0.12, Math.abs(Math.abs(dx) + Math.abs(dy) - 0.25));   // a lozenge on turquoise
      col = [0.12 + 0.75 * motif, 0.52 + 0.2 * motif, 0.62 - 0.4 * motif];
    }
    const wear = sm(0.2, 0.7, fbm(n, u, v, 6, 4)) * 0.35 + 0.08 * fbm(n, u, v, 60, 2);
    const k = 1 - wear * 0.6;
    H[i] = 1 - grout;
    return [(col[0] * k * (1 - grout) + 0.5 * grout) * 255, (col[1] * k * (1 - grout) + 0.47 * grout) * 255, (col[2] * k * (1 - grout) + 0.4 * grout) * 255];
  });
  const rough = paint(N, (x, y, i) => { const v = (0.25 + 0.6 * (1 - H[i])) * 255; return [v, v, v]; });
  return { map: toTex(c, true), normalMap: normalsFrom(H, N, 3), roughMap: toTex(rough, false), size: 1.6 };
}

// Laterite / trap rubble with lime render worn away (palace and buildings). Tile: 3 m.
export function limePlaster(N, seed = 21) {
  const n = makeNoise(seed), H = new Float32Array(N * N);
  const L = coursed(N, 12, 0.08, 0.2, seed + 3);
  const c = paint(N, (x, y, i) => {
    const u = x / N, v = y / N;
    const wear = fbm(n, u, v, 4, 5), fine = fbm(n, u, v, 64, 3), stain = fbm(n, u, v * 0.5, 6, 4);
    const exposed = sm(0.56, 0.66, wear + 0.08 * fine + 0.12 * stain) * 0.55;                              // render fallen off: rubble shows
    const joint = 1 - sm(0.003, 0.009, L.dj[i]);
    const st = 0.2 + 0.05 * hash(L.id[i]) + 0.04 * fine;
    let pr = 0.58 + 0.025 * fine + 0.03 * wear, pg = 0.555 + 0.025 * fine + 0.03 * wear, pb = 0.5 + 0.02 * fine + 0.025 * wear;   // aged lime render, grey with salt and soot
    const dirt = sm(-0.2, 0.6, stain) * 0.09 + sm(0.55, 1, fbm(n, u * 4, v * 0.3, 5, 3) + 0.4) * 0.03;
    pr -= dirt; pg -= dirt * 1.05; pb -= dirt * 1.1;
    const sr = st * 1.05 * (1 - joint) + 0.45 * joint, sg = st * 0.98 * (1 - joint) + 0.43 * joint, sb = st * 0.9 * (1 - joint) + 0.38 * joint;
    H[i] = (1 - exposed) * (0.8 + 0.05 * fine) + exposed * ((1 - joint) * 0.45 + 0.1 * fine);
    return [(pr * (1 - exposed) + sr * exposed) * 255, (pg * (1 - exposed) + sg * exposed) * 255, (pb * (1 - exposed) + sb * exposed) * 255];
  });
  const rough = paint(N, (x, y, i) => { const v = 235 - H[i] * 20; return [v, v, v]; });
  return { map: toTex(c, true), normalMap: normalsFrom(H, N, 5), roughMap: toTex(rough, false), size: 3 };
}

// Stone paving slabs (wall-walks, courtyards, floors). Tile: 4 m.
export function paving(N, seed = 31) {
  const n = makeNoise(seed), L = slabs(N, 6, seed + 1), H = new Float32Array(N * N);
  const c = paint(N, (x, y, i) => {
    const u = x / N, v = y / N, b = L.id[i];
    const joint = 1 - sm(0.0012, 0.0045, L.dj[i]);
    const t = hash(b * 3 + 1), grain = fbm(n, u, v, 48, 3), worn = fbm(n, u, v, 6, 4);
    let s = 0.33 + 0.07 * t + 0.04 * grain + 0.06 * worn;
    let rr = s * 1.08, gg = s * 1.0, bb = s * 0.86;
    const grit = 0.14 + 0.04 * grain;
    rr = rr * (1 - joint) + grit * 0.95 * joint; gg = gg * (1 - joint) + grit * 0.9 * joint; bb = bb * (1 - joint) + grit * 0.75 * joint;
    H[i] = (1 - joint) * (0.7 + 0.15 * worn + 0.1 * grain);
    return [rr * 255, gg * 255, bb * 255];
  });
  const rough = paint(N, (x, y, i) => { const v = (0.72 + 0.2 * (1 - H[i])) * 255; return [v, v, v]; });
  return { map: toTex(c, true), normalMap: normalsFrom(H, N, 6), roughMap: toTex(rough, false), size: 4 };
}

// Dry ground: sandy earth, rock and sparse grass (island interior). Tile: 10 m.
export function ground(N, seed = 41) {
  const n = makeNoise(seed), H = new Float32Array(N * N);
  const c = paint(N, (x, y, i) => {
    const u = x / N, v = y / N;
    const g = fbm(n, u, v, 6, 5), f = fbm(n, u, v, 80, 3), ff = fbm(n, u, v, 200, 2), rock = sm(0.32, 0.45, fbm(n, u + 0.3, v, 5, 4));
    const grass = sm(-0.25, 0.2, g) * (1 - rock), green = sm(0.0, 0.5, fbm(n, u + 0.7, v, 3, 4));
    // dry season: golden grass over laterite earth, greener in hollows, a little exposed rock
    let r = 0.47 + 0.06 * f, gg = 0.39 + 0.05 * f, b = 0.28 + 0.04 * f;
    const gr = 0.46 * (1 - green) + 0.29 * green + 0.08 * ff, gG = 0.41 * (1 - green) + 0.34 * green + 0.08 * ff, gB = 0.24 * (1 - green) + 0.17 * green + 0.04 * ff;
    r = r * (1 - grass) + gr * grass; gg = gg * (1 - grass) + gG * grass; b = b * (1 - grass) + gB * grass;
    const rc = 0.38 + 0.07 * f; r = r * (1 - rock) + rc * rock; gg = gg * (1 - rock) + rc * 0.97 * rock; b = b * (1 - rock) + rc * 0.92 * rock;
    H[i] = 0.4 + 0.25 * rock + 0.1 * f + 0.15 * grass * ff;
    return [r * 255, gg * 255, b * 255];
  });
  const rough = paint(N, () => [240, 240, 240]);
  return { map: toTex(c, true), normalMap: normalsFrom(H, N, 5), roughMap: toTex(rough, false), size: 10 };
}

// Mangalore-pattern clay roof tiles, weathered dark and patched with moss (Konkan houses). Tile: 2 m, rows run along x.
export function roofTiles(N, seed = 81) {
  const n = makeNoise(seed), H = new Float32Array(N * N), rows = 10, cols = 8;
  const c = paint(N, (x, y, i) => {
    const u = x / N, v = y / N, rv = v * rows, r = Math.floor(rv), fv = rv - r, cu = u * cols + (r % 2) * 0.5, k = Math.floor(cu), fu = cu - k;
    const ridge = Math.sin(fu * Math.PI * 2) * 0.5 + 0.5;                 // two shallow channels per tile
    const lap = sm(0.82, 0.97, fv);                                        // the lower edge of each course casts a step
    const t = hash(r * 31 + k * 7 + 1), dirt = fbm(n, u, v, 5, 4), mossy = sm(0.25, 0.6, fbm(n, u + 0.4, v, 4, 4)) * 0.6;
    let rr = 0.55 + 0.12 * t, gg = 0.3 + 0.06 * t, bb = 0.22 + 0.04 * t;
    const age = 0.62 + 0.25 * dirt; rr *= age; gg *= age; bb *= age;
    rr = rr * (1 - mossy) + 0.2 * mossy; gg = gg * (1 - mossy) + 0.22 * mossy; bb = bb * (1 - mossy) + 0.13 * mossy;
    const sh = 1 - 0.45 * lap - 0.15 * (1 - ridge);
    H[i] = 0.5 * ridge + 0.5 * (1 - lap);
    return [rr * sh * 255, gg * sh * 255, bb * sh * 255];
  });
  const rough = paint(N, (x, y, i) => { const v = 200 + 40 * (1 - H[i]); return [v, v, v]; });
  return { map: toTex(c, true), normalMap: normalsFrom(H, N, 6), roughMap: toTex(rough, false), size: 2 };
}

// Teak planks (doors, beams, upper floors). Tile: 2 m.
export function wood(N, seed = 51) {
  const n = makeNoise(seed), H = new Float32Array(N * N), boards = 8;
  const c = paint(N, (x, y, i) => {
    const u = x / N, v = y / N, k = Math.floor(v * boards), lv = v * boards - k;
    const t = hash(k + 7), ring = Math.sin((u * 30 + fbm(n, u, v, 8, 3) * 6 + t * 10) * Math.PI) * 0.5 + 0.5;
    const joint = 1 - sm(0.0, 0.05, Math.min(lv, 1 - lv));
    let s = 0.30 + 0.06 * t + 0.05 * ring + 0.03 * fbm(n, u, v, 64, 2);
    H[i] = (1 - joint) * (0.7 + 0.1 * ring);
    const gw = sm(0.0, 0.6, fbm(n, u * 0.5, v * 3, 4, 3)) * 0.5;                // sun-greyed teak
    const k2 = 255 * (1 - joint * 0.6);
    return [(s * 1.02 * (1 - gw) + 0.3 * gw) * k2, (s * 0.84 * (1 - gw) + 0.28 * gw) * k2, (s * 0.66 * (1 - gw) + 0.25 * gw) * k2];
  });
  const rough = paint(N, (x, y, i) => { const v = (0.6 + 0.3 * (1 - H[i])) * 255; return [v, v, v]; });
  return { map: toTex(c, true), normalMap: normalsFrom(H, N, 3), roughMap: toTex(rough, false), size: 2 };
}

// Low-frequency variation map (sampled at a large scale) to break up tiling. Single channel in r.
export function macro(N, seed = 61) {
  const n = makeNoise(seed);
  const c = paint(N, (x, y) => { const u = x / N, v = y / N; const a = fbm(n, u, v, 4, 5) * 0.5 + 0.5, b = fbm(n, u + 0.5, v, 8, 4) * 0.5 + 0.5; return [a * 255, b * 255, 128]; });
  return toTex(c, false);
}

// Sea normal map: tileable ripples, for the water shader.
export function waterNormals(N, seed = 71) {
  const n = makeNoise(seed), H = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N;
    H[y * N + x] = fbm(n, u, v, 8, 5, 0.55) * 0.6 + fbm(n, u * 1, v, 32, 3) * 0.25;
  }
  return normalsFrom(H, N, 14);
}
