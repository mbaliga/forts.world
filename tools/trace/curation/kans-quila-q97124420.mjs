// Curation for Kans Quila (Kans Fort), Mathura, Uttar Pradesh. Evidence: docs/research/kans-quila-q97124420-pass.md.
// Tier T1 on the documented layer (OSM outline, Yamuna line, ghat path, two mapped water bodies, streets). The constructed layer is one low schematic wall on the mapped outline: sources say a long wall enclosed a large area and has largely crumbled, and give no positions, heights or gates.
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Kans Quila (Kans Fort), Mathura, Uttar Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan or survey.',
  'Base: data/traces/kans-quila-q97124420.trace.json (OSM ODbL; Terrarium ~30 m SRTM-derived terrain, so ghat and bank detail is smoothed). Checked: the outline is OSM way 671782859 (historic=castle, 24 m from the ledger point), about 150 x 165 m, on the north bank of the Yamuna beside the ghats. Right place.',
  'Kept: outline, Yamuna line, ghat path, two mapped water bodies, streets, all clipped to the terrain grid (+-232 m). Dropped: nothing else; lines that left the grid are cut at its edge.',
  'Constructed layer (era c. 1600, tinted): a 4 m schematic wall on the outline, assumed. The Yamuna-facing gateway (now blocked) is named in one source but has no position, so no gate is drawn.',
];

const B = 232;
// Liang-Barsky clip of an open path to the square |x|,|y| <= B; keeps the longest contiguous run.
function clipPath(path) {
  const runs = []; let cur = [];
  const push = (p) => { const q = [+p[0].toFixed(1), +p[1].toFixed(1)]; const l = cur[cur.length - 1]; if (!l || l[0] !== q[0] || l[1] !== q[1]) cur.push(q); };
  const end = () => { if (cur.length > 1) runs.push(cur); cur = []; };
  for (let i = 1; i < path.length; i++) {
    const [x0, y0] = path[i - 1], dx = path[i][0] - x0, dy = path[i][1] - y0;
    let t0 = 0, t1 = 1, ok = true;
    for (const [p, q] of [[-dx, x0 + B], [dx, B - x0], [-dy, y0 + B], [dy, B - y0]]) {
      if (p === 0) { if (q < 0) ok = false; } else { const r = q / p; if (p < 0) { if (r > t1) ok = false; else if (r > t0) t0 = r; } else { if (r < t0) ok = false; else if (r < t1) t1 = r; } }
    }
    if (!ok) { end(); continue; }
    if (t0 > 0) end();
    push([x0 + dx * t0, y0 + dy * t0]); push([x0 + dx * t1, y0 + dy * t1]);
    if (t1 < 1) end();
  }
  end();
  return runs.sort((a, b) => b.length - a.length)[0] || null;
}

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 671782859)';
  for (const e of [...T.elements]) {
    if (!e.path) continue;
    const c = clipPath(e.path);
    if (!c) { h.remove(e.id); continue; }
    e.path = c;
  }

  const SRC = 'Wikipedia "Kans Quila" and Rana Safvi "Kans Qila Mathura" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2.5, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ['1600'], unreachableOk: true, unreachableNote: 'a solid schematic wall ring on the site outline; no gate has a source position, so it is seen from outside.',
      h: { v: 4, src: 'inferred', note: 'no wall height is given by any source read; a plain 4 m brick curtain is assumed, a guess and not a measurement' },
      name: 'Wall on the mapped outline · schematic, 4 m assumed',
      basis: `${SRC}: the fort (rebuilt in the 16th century by Man Singh I of Amber) covered a large area enclosed by a long wall of brick and mortar on the Yamuna bank, since largely crumbled. No wall line is mapped, so a plain wall is drawn on the OSM site outline, which is a boundary and not a survey.` },
  ];

  T.eras = [
    { id: '1600', year: 'c. 1600', label: 'Man Singh rebuilding', short: 'c. 1600', lens: 'none',
      summary: 'The brick fort on the Yamuna bank as rebuilt in the 16th century under Man Singh I of Amber, enclosed by a long wall, with a Yamuna-facing gateway and an audience hall of red sandstone pillars.',
      basis: 'Constructed layer only: one wall on the mapped outline from written descriptions. The documented layer is the present map.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the Yamuna gateway (no position), the audience hall (Diwan-e-Aam, no footprint), the private mandir, bastions, any gate, and Sawai Jai Singh\'s observatory (reported, demolished, no position). Wall line, thickness and height are assumptions.',
      sources: [], facts: [`${SRC}: current structure attributed to Man Singh I; traditionally linked to Kansa of the Mahabharata (not evidenced); an observatory added by Sawai Jai Singh (1699-1743) is gone.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the outline, the Yamuna, a ghat path, two small water bodies and the streets of the old town built over the fort.',
      basis: 'OSM ways inside the grid; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high). The walls have largely crumbled and the site is encroached, so no wall is shown in this era. Missing: a plan with walls, gates and buildings.',
      sources: [], facts: [`${SRC}: walls largely crumbled, site encroached; before 1857 the fort was sold to a contractor who quarried it, and later a school stood on it.`] },
  ];
}
