// Curation for Fatehgarh Fort, Ajmer district, Rajasthan. Evidence: docs/research/fatehgarh-fort-q24943841-pass.md.
// Tier T1 on the documented layer (OSM outline of about 150 m, three roads clipped to the grid, terrain). The constructed layer is a plain low rampart on the outline: no source read describes this fort's walls, date or gates.
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Fatehgarh Fort, Ajmer district, Rajasthan. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan or description.',
  'Base: data/traces/fatehgarh-fort-q24943841.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). Checked: the outline is OSM way 562442047 (historic=castle, no name tag), about 27 m from the ledger point; it matches the Rajasthan State Protected Monument entry S-RJ-17 "Fort, Fatehgarh, Ajmer" (26.1319 N, 75.0269 E, Wikipedia list). Right place.',
  'Kept: the outline and the four OSM roads, each clipped to the terrain grid so none hangs in the air.',
  'Constructed layer (era today, tinted): a low plain rampart on the mapped outline, assumed. No gate, bastion or building is drawn: no source read names or places one.',
];

// clip an open polyline to the square |x|,|y| <= L, returning the longest run inside (segments cut at the border)
function clipPath(path, L) {
  const inside = (p) => Math.abs(p[0]) <= L && Math.abs(p[1]) <= L;
  const cut = (a, b) => { // point where segment a->b crosses the border, a inside, b outside
    let t = 1; for (const [k, s] of [[0, 1], [0, -1], [1, 1], [1, -1]]) { const d = b[k] - a[k]; if (d * s > 0) t = Math.min(t, (s * L - a[k]) / d); }
    return [+(a[0] + (b[0] - a[0]) * t).toFixed(1), +(a[1] + (b[1] - a[1]) * t).toFixed(1)];
  };
  const runs = []; let cur = [];
  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    if (inside(p)) { if (!cur.length && i > 0) cur.push(cut(p, path[i - 1])); cur.push(p); }
    else { if (cur.length) { cur.push(cut(path[i - 1], p)); runs.push(cur); cur = []; } }
  }
  if (cur.length) runs.push(cur);
  runs.sort((a, b) => b.length - a.length);
  return runs[0] && runs[0].length >= 2 ? runs[0] : null;
}

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 562442047)';
  const L = 224;
  for (const r of T.elements.filter((e) => e.kind === 'road')) {
    const k = r.path ? 'path' : 'poly';
    const c = clipPath(r[k], L);
    if (!c) { h.remove(r.id); continue; }
    r[k] = c;
  }

  const ALL = ['today'];
  const SRC = 'Rajasthan State Protected Monuments list S-RJ-17 (Wikipedia), a promotional page (indiaroyalfamilies.com) and the OSM site outline';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic rampart ring on the site outline; it has no gate (none has a source position), so it is seen from outside.',
      h: { v: 5, src: 'inferred', note: 'no wall height is given for this fort; a promotional page says "high walls" for a Rajasthan Fatehgarh Fort of unstated district, so a modest 5 m is assumed, a guess and not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 5 m assumed',
      basis: `${SRC}: the site is a protected "Fort" of about 150 m across, and a promotional page (district and builder unstated, so possibly a different fort) mentions massive bastions and high walls. No wall line is mapped, so one plain rampart is drawn on the OSM outline, a boundary and not a survey. Bastions and gates are not drawn: none has a position or count.` },
  ];

  T.eras = [
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it on Terrarium terrain: a quadrilateral outline of about 150 m and the roads around it. The tinted view adds one plain rampart on that outline.',
      basis: 'OSM way and roads inside the grid; Terrarium DEM. Constructed view: the outline plus a single generic written remark.',
      conjecture: 'No founder, date, plan, survey or photograph was found, so no founding or rebuilding era is drawn. Not drawn: bastions, gates, towers, buildings, wells, because no source read gives any with a position. Wall line and height (5 m) are assumptions. Heights on the documented layer are unknown (kerb-high). The DEM is ~30 m resolution and cannot show a mound or ditch.',
      sources: [], facts: ['Rajasthan State Protected Monuments list (Wikipedia): entry S-RJ-17, "Fort", Fatehgarh, Ajmer district, at 26.1319 N 75.0269 E.', 'A promotional page (indiaroyalfamilies.com, Rajasthan, district not stated) describes a Fatehgarh Fort with massive bastions and high walls; not verified to be this fort.'] },
  ];
}
