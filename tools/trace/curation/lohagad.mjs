// Curation for Lohagad (near Lonavala, Pune district), Maharashtra. Evidence: docs/research/lohagad-pass.md.
// Tier T1 on the documented layer (OSM marker, Hatti Talav, Dargah, approach paths, cliff line, terrain); a labelled constructed layer is drawn from written descriptions only.
// The base-trace "outline" is OSM way 78500506, a small ruined Dargah compound (about 30 x 15 m), NOT the fort: no fort wall or outline is mapped.
import { levelInlandWaters, carryOver, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Lohagad (Lonavala, Pune district), Maharashtra. Auto-T1 trace with light curation, tier T1 (no fort outline or wall mapped); T2 is blocked on a plan.',
  'Base: data/traces/lohagad.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed). The 400 x 400 m window covers the summit plateau (about 1020-1035 m) only; the Vinchu Kata spur lies mostly outside it.',
  'The "outline" is the OSM Dargah compound (way 78500506), kept and named as such. Mapped: fort marker node, Hatti Talav, small tanks, Dargah building, approach paths and steps, a cliff line.',
  'Constructed layer (eras 1670, 1789, today, tinted): the four named gates as short wall-and-tower pairs strung along the mapped steep approach path (order from the gazetteer, spacing assumed), and a domed Dargah on its mapped footprint. Heights are assumptions with their rule stated.',
];

const pathAt = (path, y) => { // first point on the path where it crosses northing y, with unit tangent
  for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { const t = (y - a[1]) / (b[1] - a[1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], tan: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; } }
  return null;
};

export default function curate(T, h) {
  T.name = 'Lohagad'; // the base trace took the Dargah's name from the only mapped site polygon
  const O = h.byId('outline');
  O.name = 'Dargah compound · mapped (OSM way 78500506, historic=ruins)';
  O.note = 'This is the only mapped area; it is a ruined Dargah, not the fort. No fort wall or fort outline is mapped.';
  try { levelInlandWaters(T, h); } catch (e) { console.error('lohagad: levelInlandWaters skipped', e.message); }
  const M = h.byId('marker-1'); if (M) M.name = 'Lohagad Fort · mapped point (OSM node 9197072319)';
  const W = h.byId('water-7'); if (W) W.name = 'Hatti Talav · mapped tank (OSM way 78499503)';

  const ALL = ['1670', '1789', 'today'], NANA = ['1789', 'today'];
  const SRC = 'Wikipedia "Lohagad" and the Poona District Gazetteer as summarised by a heritage guide (secondary)';
  const road = T.elements.find((e) => e.id === 'road-16');
  // gate order lowest to highest per the gazetteer summary: Ganesh, Narayan, Hanumant, Maha. Spaced along the steep mapped stretch of the approach path (990 m to 1032 m); spacing is an assumption.
  const G = [
    { id: 'ganesh', name: 'Ganesh Darwaza', y: -53, eras: NANA, who: 'lowest of the four; built in Nana Phadnavis\'s time (teak doors with iron spikes against elephants)' },
    { id: 'narayan', name: 'Narayan Darwaza', y: -37, eras: NANA, who: 'second gate, Nana Phadnavis\'s time' },
    { id: 'hanumant', name: 'Hanumant Darwaza', y: -20, eras: ALL, who: 'the original gate, probably of the Ahmadnagar kings' },
    { id: 'maha', name: 'Maha Darwaza', y: 0, eras: NANA, who: 'the Great Gate, a plain wooden door in an arch, from Nana\'s rebuilding' },
  ];
  T.constructed = [];
  for (const g of G) {
    const p = pathAt(road.path, g.y); if (!p) continue;
    const n = [-p.tan[1], p.tan[0]], at = [+p.at[0].toFixed(1), +p.at[1].toFixed(1)], half = 11;
    const wp = [[+(at[0] - n[0] * half).toFixed(1), +(at[1] - n[1] * half).toFixed(1)], [+(at[0] + n[0] * half).toFixed(1), +(at[1] + n[1] * half).toFixed(1)]];
    const wallId = `c-wall-${g.id}`;
    T.constructed.push({ id: wallId, kind: 'wall', path: wp, closed: false, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: g.eras, h: { v: 5, src: 'inferred', note: 'no height is given for the gate walls; 5 m is a plain assumption for a hill-fort gate wall' },
      name: `${g.name} wall · schematic, 5 m assumed`, basis: `${SRC}: four successive gates, ${g.name} ${g.who}. Wall width and height are assumed; it is drawn across the mapped approach path (OSM way 1150980200).` });
    T.constructed.push({ id: `c-gate-${g.id}`, kind: 'gate', wall: wallId, at, w: 3.5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: g.eras, name: `${g.name} · schematic opening`, basis: `${SRC}: ${g.name} is one of four named gates. The opening is placed where the mapped approach path (OSM) climbs; the true gate position is not documented.` });
    T.constructed.push(...gateTowers({ wallPath: wp, gateAt: at, id: `c-gtower-${g.id}`, r: 2.5, h: 8, hNote: 'assumed a little above the 5 m gate wall', top: 'flat', gap: 5, eras: g.eras,
      basis: `${SRC}: ${g.name} is drawn as a gate flanked by two towers; the written sources give no tower form, so this is a generic pair.` }));
  }
  // Dargah on its mapped footprint (OSM way 78500507): the gazetteer names a saint's tomb (Shaikh Umar) on the hilltop; a domed form is assumed
  const D = h.byId('building-10');
  if (D) {
    const cx = D.poly.reduce((s, p) => s + p[0], 0) / D.poly.length, cy = D.poly.reduce((s, p) => s + p[1], 0) / D.poly.length;
    T.constructed.push({ id: 'c-dargah', kind: 'building', poly: D.poly, roof: 'flat', domes: [[+cx.toFixed(1), +cy.toFixed(1), 2.2]], merlon: false, h: { v: 4, src: 'inferred', note: 'no height is given; 4 m assumed for a small tomb chamber (domes extra)' }, src: 'osm:way/78500507', ev: 'schematic', conf: 0.2, eras: ['today'],
      name: 'Dargah of Shaikh Umar (assumed) · schematic domed tomb', basis: `${SRC}: a tomb of the saint Shaikh Umar stands on the hilltop. The mapped OSM building named "Dargah" is taken to be it; the form (small cube with a dome) is assumed.`, unreachableOk: true, unreachableNote: 'a 4 x 6 m solid schematic tomb with no door drawn.' });
  }

  // historic eras: only the mapped fort-side lines carried back (inferred)
  T.diffs ||= {};
  carryOver(T, '1670', ['marker-1', 'cliff-13'], { note: 'present mapped line assumed unchanged since 1670; no earlier plan was found' });
  carryOver(T, '1789', ['marker-1', 'cliff-13', 'water-7'], { note: 'present mapped line assumed unchanged since 1789; no earlier plan was found' });

  T.eras = [
    { id: '1670', year: '1670', label: 'Retaken by Shivaji', short: 'Retaken 1670', lens: 'none',
      summary: 'Shivaji retook Lohagad in 1670 after ceding it to the Mughals in 1665 and used it to store treasure. Only the old Hanumant gate is drawn.',
      basis: 'Documented layer: the mapped fort marker and cliff line, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. The summit walls, the Vinchu Kata spur, buildings and tanks of 1670 are not drawn: none has a source position. Hanumant gate is placed on the mapped approach path as an assumption.',
      sources: [], facts: [`${SRC}: Shivaji took the fort in 1648, ceded it to the Mughals at Purandar in 1665 and retook it in 1670.`] },
    { id: '1789', year: 'c. 1789', label: "Nana Phadnavis's works", short: 'Nana c.1789', lens: 'none',
      summary: 'Nana Phadnavis (Peshwa minister) rebuilt the gate sequence and made a stepped pond (a Marathi inscription dated 1789): four gates climb to the summit.',
      basis: 'Documented layer: marker, cliff and Hatti Talav carried back (inferred). Constructed layer: the four gates from the gazetteer summary.',
      conjecture: 'Gate positions along the path, wall and tower forms and heights are assumptions. Not drawn: the 1789 stepped pond (no mapped position), the treasury cave, the Shiva temple ruin, the Vinchu Kata spur.',
      sources: [], facts: [`${SRC}: gates and a stepped pond inscribed 1789 for Balaji Janardan Bhanu (Nana Phadnavis); Nana died in 1800.`, 'Wikipedia "Lohagad": Nana Phadnavis built a large tank and a step-well in the fort.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The summit as OpenStreetMap maps it now on Terrarium terrain: the fort marker, Hatti Talav, small tanks, the Dargah and the approach paths. Lohagad became part of the UNESCO Maratha Military Landscapes of India in 2025.',
      basis: 'OSM ways and nodes inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a measured plan with the walls, gate positions, the Vinchu Kata course (about 1,500 yards long, mostly outside this 400 m window), the step-well, the treasury cave and the Shiva temple ruin.',
      sources: [], facts: [`${SRC}: the fort stands at about 1,033 m; four gates survive in fair condition; the Vinchu Kata spur runs north-west about 1,500 yards long and 20 to 40 yards broad.`, 'Wikipedia "Lohagad": inscribed in 2025 as part of the Maratha Military Landscapes of India.'] },
  ];
}
