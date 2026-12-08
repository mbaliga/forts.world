// A fort's plan as its own model holds it, reduced to compact SVG path data for the plates on the front page and the register.
// Nothing is drawn that the trace does not contain: the outline, walls, buildings, water, roads, cliffs and coast, in metres,
// north up. planPlate(trace) -> { b:[x0,y0,x1,y1], o, w, bd, wa, rd, cl } where each layer is one SVG path string (y points down).
const r = (n) => Math.round(n);
function simplify(pts, tol) { // Ramer-Douglas-Peucker
  if (pts.length < 3) return pts; const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let mx = 0, mi = -1; const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / L; if (d > mx) { mx = d; mi = i; } }
    if (mx > tol && mi > 0) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  return pts.filter((_, i) => keep[i]);
}
export function planPlate(T) {
  const els = T.elements || []; if (!els.length) return null;
  const ol = els.find((e) => e.kind === 'outline' && e.poly?.length > 2);
  const all = []; for (const e of els) if (['outline', 'wall', 'building', 'coastline'].includes(e.kind)) for (const p of e.poly || e.path || []) all.push(p);
  const src = ol ? ol.poly : all; if (src.length < 3) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [x, y] of src) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const m = Math.max(x1 - x0, y1 - y0) * 0.12; x0 -= m; y0 -= m; x1 += m; y1 += m; const size = Math.max(x1 - x0, y1 - y0), tol = Math.max(0.6, size / 900);
  const inside = (pts) => pts.some(([x, y]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
  const d = (pts, close) => { const s = simplify(pts, tol); if (s.length < 2) return ''; return 'M' + s.map(([x, y]) => `${r(x)} ${r(-y)}`).join('L') + (close ? 'Z' : ''); };
  const L = { o: '', w: '', bd: '', wa: '', rd: '', cl: '' };
  for (const e of els) { const pts = e.poly || e.path; if (!pts || pts.length < 2 || !inside(pts)) continue;
    if (e.kind === 'outline') L.o += d(pts, true); else if (e.kind === 'wall' || e.kind === 'retaining-wall') L.w += d(pts, !!e.closed);
    else if (e.kind === 'building') L.bd += d(pts, true); else if (e.kind === 'water') L.wa += d(pts, true);
    else if (e.kind === 'road' || e.kind === 'waterway') L.rd += d(pts, false); else if (e.kind === 'cliff' || e.kind === 'coastline') L.cl += d(pts, false); }
  const out = { b: [r(x0), r(-y1), r(x1), r(-y0)] }; for (const [k, v] of Object.entries(L)) if (v) out[k] = v;
  return out.o || out.w || out.bd ? out : null;
}
