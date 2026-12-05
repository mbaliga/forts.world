// Curation for Asirgarh Fort, about 20 km north of Burhanpur, Madhya Pradesh. Evidence: docs/research/asirgarh-pass.md.
// Tier T1 on the documented layer (OSM outline, ponds, footways, one building, terrain). The constructed layer is a plain rampart on the mapped outline:
// the written sources give no plan, no gate or bastion position and no sourced wall height for the wall itself.
import { levelInlandWaters } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Asirgarh Fort, Burhanpur district, Madhya Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/asirgarh.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the cliff scarps are smoothed). The sub-site traces asirgarh-sn1328 and asirgarh-sn747 are separate and untouched.',
  'The outline is OSM way 379876762 (historic=castle, Q3630501, about 960 x 700 m, partly beyond the 900 m terrain grid on the east and west ends); no wall, gate, mosque or temple is mapped. Roads and the far trunk road are clipped to the grid or dropped; the three mapped ponds are kept with a derived level.',
  'Constructed layer (eras 1601, 1819 and today, tinted): a plain rampart on the mapped outline, clipped to the terrain grid. Height is an assumption with its rule stated; the seven gateways, Jama Masjid, temple, ponds and the three tiers are not drawn (no position in any source read).',
];

const GR = 445;
const inGrid = (p) => Math.abs(p[0]) < GR && Math.abs(p[1]) < GR;
const clipRuns = (path) => { const runs = []; let cur = []; for (const p of path) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 379876762)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('asirgarh: levelInlandWaters skipped', e.message); }
  for (const e of [...T.elements]) {
    if (e.kind === 'road' && e.path && !e.path.every(inGrid)) {
      const runs = clipRuns(e.path);
      if (!runs.length) { h.remove(e.id); continue; }
      e.path = runs.sort((a, b) => b.length - a.length)[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`;
    }
    if (e.poly && e.kind !== 'outline' && !e.poly.every(inGrid)) h.remove(e.id);
  }

  // rampart runs: the outline ring cut where it leaves the grid (start the walk at a vertex that is outside so no run wraps)
  const P = O.poly; let s = P.findIndex((p) => !inGrid(p)); if (s < 0) s = 0;
  const ring = [...P.slice(s), ...P.slice(0, s)];
  const runs = clipRuns(ring);

  const ALL = ['1601', '1819', 'today'];
  const SRC = 'Wikipedia "Asirgarh Fort", Outlook Traveller "Asirgarh doorway to the Deccan", Deccan Herald "The impregnable Asirgarh Fort", ancient-history-sites.com (secondary)';
  T.constructed = runs.map((r, i) => ({ id: `c-wall-${i + 1}`, kind: 'wall', path: r, closed: false, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
    h: { v: 8, src: 'inferred', note: 'no wall height separate from the rock is given: Outlook and Deccan Herald quote edge walls of about 120 ft (37 m) / 80-120 ft, which mixes the plateau cliff with masonry. 8 m is an assumed masonry rampart on the scarp edge, a round figure, not a measurement' },
    name: `Rampart on the mapped outline, run ${i + 1} · schematic, 8 m assumed`,
    basis: `${SRC}: a hill fort of about 60 acres on a rocky plateau with three concentric defensive walls (largely Mughal-period visible work) and a seven-gateway ascent. No wall line is mapped, so the rampart is drawn on the OSM site outline (a boundary, not a survey), only where it lies inside the terrain grid.` }));

  const w = (id, note) => ({ note });
  const carry = (era, note) => {
    const keep = T.elements.filter((e) => e.id === 'outline').map((e) => e.id);
    const remove = T.elements.filter((e) => !keep.includes(e.id)).map((e) => e.id);
    T.diffs[era] = { remove, add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: `${O.note ? O.note + '; ' : ''}${note}` } } };
  };
  carry('1601', 'the present mapped outline assumed unchanged since the Faruqi and Mughal fort; no earlier plan was found');
  carry('1819', 'the present mapped outline assumed unchanged; no British-era plan was found');

  T.eras = [
    { id: '1601', year: '1601', label: 'Faruqi fort taken by Akbar', short: '1601', lens: 'none',
      summary: 'The fort Akbar besieged from 1599-1600 and took on 17 January 1601 (Wikipedia; another source gives 5 January for the prayer in the Jama Masjid): a Faruqi-held plateau fort of about 60 acres.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: a plain rampart from written descriptions.',
      conjecture: 'No plan or early view was read. Wall line, height and phasing are assumptions. Not drawn: the seven gateways, Jama Masjid, the three ponds cut in rock, the three tiers (Malaygarh, Kamargarh, Asirgarh) and the three concentric walls, because none has a position in any source read.',
      sources: [], facts: [`${SRC}: Nasir Khan of the Faruqi dynasty held the fort from the early 15th century (traditionally taken from Asa Ahir); Akbar occupied Burhanpur in 1599 and took the fort on 17 January 1601 by treachery after a long siege.`] },
    { id: '1819', year: '1819', label: 'British siege', short: '1819', lens: 'none',
      summary: 'The fort fell to the British on 9 April 1819 after a siege of the Maratha garrison of about 1,200 men; the pettah had already been taken in October 1803.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: the same plain rampart.',
      conjecture: 'No battery, breach or barracks position was found. British barracks, prison, church, graves and gallows are noted in sources but not drawn.',
      sources: [], facts: [`${SRC}: 18 October 1803 Company forces took the pettah and the garrison surrendered on the 21st; March 1819 a British siege of about 1,200 men under qiladar Jeswant Rao Lar ended on 9 April 1819.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the castle outline, three ponds, a few footways and one building. The fort is a government-owned ruin open to the public.',
      basis: 'OSM way 379876762 and its neighbours; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the three wall circuits, gateways, mosque and temple positions, and wall heights.',
      sources: [], facts: [`${SRC}: ruined Faruqi-period Asir Masjid and Jama Masjid with two minarets, the Gupteshwar / Asireshwar Mahadev temple, three man-made ponds, British graves and barracks ruins.`] },
  ];
}
