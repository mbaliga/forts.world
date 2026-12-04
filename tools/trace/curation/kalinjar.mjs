// Curation for Kalinjar Fort (Banda district, Uttar Pradesh, Bundelkhand). Evidence and gaps: docs/research/kalinjar-pass.md.
// Tier T1 on the documented layer: the OSM fort outline (way 364730591), the mapped wall fragments, the Kalinjar Fort Hill Road, footways, two ponds, ruin zones and small buildings, Terrarium terrain.
// No plan was registered (a Commons panorama with a sketch plan is listed but was not downloaded). A labelled constructed layer (eras 1201, 1673, today) draws only the rampart on the mapped outline.
import { carryOver, levelInlandWaters } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Kalinjar Fort, Banda district, Uttar Pradesh. Auto-T1 trace with light curation, tier T1 (outline, mapped wall fragments, ponds, ruin zones); T2 is blocked on a plan.',
  'Base: data/traces/kalinjar.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The terrain grid is only 900 x 900 m (+-450 m) while the fort outline (OSM way 364730591) is about 1.8 x 1.6 km: every mapped line is clipped to the grid, and edges at +-450 m are clip edges, not wall.',
  'The base grid had one corrupt row (y = -30 m, every cell -3 m); it is replaced here by interpolation of the rows either side, otherwise the build digs a 400 m trench across the plateau.',
  'Constructed layer (eras 1201, 1673 and today, tinted): rampart on the mapped outline where it lies inside the grid. No gate, bastion or building is drawn: no source position can be tied to the grid. Heights are assumptions with their rule stated.',
];

const B = 450;
function clipSeg(a, b) {
  let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] + B], [dx, B - a[0]], [-dy, a[1] + B], [dy, B - a[1]]]) {
    if (p === 0) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } }
  }
  return [[+(a[0] + t0 * dx).toFixed(2), +(a[1] + t0 * dy).toFixed(2)], [+(a[0] + t1 * dx).toFixed(2), +(a[1] + t1 * dy).toFixed(2)]];
}
function runs(path, closed) {
  let P = closed ? [...path] : path;
  if (closed) { const k = P.findIndex((p) => Math.abs(p[0]) > B || Math.abs(p[1]) > B); if (k > 0) P = [...P.slice(k), ...P.slice(0, k)]; P = [...P, P[0]]; }
  const out = []; let cur = null;
  for (let i = 1; i < P.length; i++) {
    const s = clipSeg(P[i - 1], P[i]);
    if (!s) { cur = null; continue; }
    const startsAtA = s[0][0] === P[i - 1][0] && s[0][1] === P[i - 1][1];
    if (!cur || !startsAtA) { cur = [s[0]]; out.push(cur); }
    cur.push(s[1]);
    const endsAtB = s[1][0] === P[i][0] && s[1][1] === P[i][1];
    if (!endsAtB) cur = null;
  }
  return out.filter((r) => r.length >= 2);
}
function clipPoly(poly) {
  let out = poly;
  for (const [ax, sgn] of [[0, 1], [0, -1], [1, 1], [1, -1]]) {
    const inside = (p) => sgn * p[ax] <= B, inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const c = inp[i], d = inp[(i + 1) % inp.length], ci = inside(c), di = inside(d);
      if (ci) out.push(c);
      if (ci !== di) { const t = (sgn * B - c[ax]) / (d[ax] - c[ax]), o = 1 - ax; const q = [0, 0]; q[ax] = sgn * B; q[o] = c[o] + t * (d[o] - c[o]); out.push([+q[0].toFixed(2), +q[1].toFixed(2)]); }
    }
    if (!out.length) return [];
  }
  return out;
}
const plen = (r) => r.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - r[i - 1][0], p[1] - r[i - 1][1]) : 0), 0);

export default function curate(T, h) {
  // ---- repair the corrupt terrain row (all cells -3 m at y = -30) ----
  { const G = T.heights, buf = Buffer.from(G.data, 'base64'); const rd = (i, j) => buf.readInt16LE((j * G.nx + i) * 2);
    let fixed = 0;
    for (let j = 1; j < G.ny - 1; j++) { if (Array.from({ length: G.nx }, (_, i) => rd(i, j)).every((v) => v < 0 && v !== -32768) && rd(0, j - 1) > 0 && rd(0, j + 1) > 0) { for (let i = 0; i < G.nx; i++) buf.writeInt16LE(Math.round((rd(i, j - 1) + rd(i, j + 1)) / 2), (j * G.nx + i) * 2); fixed++; } }
    G.data = buf.toString('base64'); T.__fixedRows = fixed; }

  const O = h.byId('outline');
  const ring = O.poly;
  O.poly = clipPoly(ring);
  O.name = 'Kalinjar Fort outline · mapped (OSM way 364730591), clipped to the terrain grid';
  O.note = 'The OSM outline is about 1.8 x 1.6 km; the terrain grid covers +-450 m, so the polygon is clipped to it. Edges lying on +-450 m are clip edges, not wall. The grid also had one corrupt row (y = -30 m) that was interpolated.';

  // ---- clip everything else to the grid ----
  for (const w of h.all('water')) { w.poly = clipPoly(w.poly); }
  for (const e of [...h.all('zone'), ...h.all('building')]) { const c = clipPoly(e.poly); if (c.length < 3) h.remove(e.id); else e.poly = c; }
  for (const r of h.all('road')) {
    const rs = runs(r.path, false);
    if (!rs.length) { h.remove(r.id); continue; }
    r.path = rs.sort((a, b) => plen(b) - plen(a))[0];
    if (rs.length > 1) r.note = 'Clipped to the terrain grid (longest run kept).';
  }
  for (const w of h.all('wall')) {
    const rs = runs(w.path, !!w.closed && false);
    if (!rs.length) { h.remove(w.id); continue; }
    rs.sort((a, b) => plen(b) - plen(a));
    w.path = rs[0]; w.closed = false;
    w.name = `Wall fragment · mapped (OSM ${w.src.replace('osm:', '')}), clipped to the grid`;
    if (rs.length > 1) { w.note = `Clipped to the terrain grid; ${rs.length - 1} shorter run(s) of the same way dropped.`; }
    if (plen(rs[0]) < 6) h.remove(w.id);
  }
  for (const e of h.all('road')) if (!e.name) e.name = `Mapped ${e.highway || 'path'} (OSM ${e.src.replace('osm:', '')})`;
  for (const e of h.all('building')) e.name = `Unnamed mapped building (OSM ${e.src.replace('osm:', '')})`;
  { const b = h.byId('building-43'); b.unreachableOk = true; b.unreachableNote = 'stands on the rim beside the outline; the schematic rampart closes the way to it in the constructed view'; }
  for (const e of h.all('zone')) e.name = `Mapped ruins area (OSM ${e.src.replace('osm:', '')}), unnamed`;
  for (const e of h.all('water')) e.name = `Mapped pond (OSM ${e.src.replace('osm:', '')}), unnamed`;
  return finish(T, h, ring);
}

function finish(T, h, ring) {
  try { levelInlandWaters(T, h); } catch (e) { console.error('kalinjar: levelInlandWaters skipped', e.message); }
  const SRC = 'Cunningham via kalinjarfort.com, Wikipedia "Kalinjar Fort", and Hidden Routes (secondary)';
  const ALL = ['1201', '1673', 'today'];
  const wallRuns = runs(ring, true);
  T.constructed = wallRuns.map((r, k) => ({
    id: `c-wall-${k + 1}`, kind: 'wall', path: r, closed: false, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
    ...(plen(r) < 250 ? { unreachableOk: true, unreachableNote: 'a short rampart run cut off by the terrain-grid edge, with no mapped way to it' } : {}),
    h: { v: 6, src: 'inferred', note: 'no wall height is given in any source read; Cunningham says the parapets total nearly 4 miles and the hill is ringed by scarp, so a modest 6 m parapet wall on the rim is assumed' },
    name: `Rampart run ${k + 1} on the mapped outline · schematic, 6 m assumed`,
    basis: `${SRC}: parapet walls of nearly 4 miles round an oblong hilltop about a mile long and half a mile broad, with sheer cliffs so that walls were needed mainly along the upper rim. It is drawn on the OSM outline (a site boundary, not a surveyed wall) only where that lies inside the terrain grid.` }));

  carryOver(T, '1201', ['outline'], { note: 'the present mapped outline assumed to follow the Chandela-period rim; no earlier plan was found' });
  carryOver(T, '1673', ['outline'], { note: 'the present mapped outline assumed unchanged since 1673; no earlier plan was found' });

  T.eras = [
    { id: '1201', year: 'c. 1201', label: 'Chandela hill fort', short: 'Chandela 1201', lens: 'none',
      summary: 'Kalinjar as a Chandela stronghold under Paramardi, shortly before the 1202-03 siege by Qutb ud-Din Aibak: a flat-topped hill ringed by cliffs, with a rampart along the rim and six gates on the northern ascent (the seventh, Alam Gate, came later).',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: a rampart on that outline from written descriptions only.',
      conjecture: 'No plan or early view was read. Rampart line (the mapped outline), height and thickness are assumptions. Not drawn: the six gates, the Nilakantha cave temple and its octagonal mandapa, Koti Tirth and the other tanks, because their positions cannot be tied to the +-450 m terrain grid (the fort is about 1.8 x 1.6 km) and no gate is mapped.',
      sources: [], facts: [`${SRC}: the fort was a Chandela capital from about 998 (Dhanga); the last additions to the Nilakantha temple date to an inscription of 1201 under Paramardi; Aibak besieged it in 1202-03 and the garrison surrendered on 27 April 1203.`, 'Cunningham (kalinjarfort.com): under Hindu rule only six gates stood; the Alam Gate was added under Aurangzeb.'] },
    { id: '1673', year: '1673', label: 'Seven gates, Mughal period', short: 'Alamgir 1673', lens: 'none',
      summary: 'The Mughal-period fort after the Alam (Alamgiri) Gate was added on the northern ascent in AH 1084 / 1673 CE under Aurangzeb, bringing the numbered gates to seven.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: the same rampart as 1201, from written descriptions only.',
      conjecture: 'The Alam Gate and the six gates above it are not drawn: the ascent lies outside the terrain grid and no gate position is mapped or planned. Later Bundela buildings (Raja Aman Singh Palace, Rani Mahal, Rang Mahal) are described but not drawn for lack of a source position.',
      sources: [], facts: ['Cunningham (kalinjarfort.com): the Alam Gate carries an inscription dated AH 1084 (AD 1673); the Bara Darwaza is dated Samvat 1691 (AD 1634).', `${SRC}: the seven gates, from the base, are Alam, Ganesh, Chandi (Chauburji), Budh-bhadr, Hanuman, Lal and Bara Darwaza.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The ruined fort as OpenStreetMap maps it now: the outline, a few wall fragments, footways, two ponds, ruin zones and small buildings on Terrarium terrain clipped to a 900 m square. Protected by the ASI.',
      basis: 'OSM ways inside the grid; Terrarium DEM. Constructed view: the rampart on the outline, from written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with gates, tanks, temples and palaces; a terrain grid covering the whole hill (radius about 1.1 km from the origin); names for the mapped ponds, ruins and buildings; wall heights.',
      sources: [], facts: [`${SRC}: the British took the fort in 1812 and again on 4 May 1858 after a siege led by Major Hugh Rose, and its buildings were then demolished; the hill rises about 800 ft (244 m) above the plain.`] },
  ];
}
