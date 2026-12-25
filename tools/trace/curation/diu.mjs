// Curation for Diu Fort (Diu island), Dadra and Nagar Haveli and Daman and Diu. Evidence and conflicts: docs/research/diu-pass.md.
// Tier T1 on the documented layer (three OSM wall ways, chapel and church footprints, coast, terrain); a labelled constructed layer is drawn from written descriptions only.
import { carryOver, levelInlandWaters, bastionRing, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Diu Fort (Diu island). Auto-T1 trace with light curation, tier T1 (OSM-mapped; no plan or survey was read, so T2 is blocked).',
  'Base: data/traces/diu.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain, so the coast and the rock ditch are not resolved).',
  'Wall lines are OSM ways 59966738, 240503305 and 240503306; they cover only part of the circuit. No outline is mapped.',
  'Constructed layer (eras 1546 and today, tinted): rampart and ten bastions on the mapped lines. Gates, moats, lighthouse and bridges have no sourced position and are not drawn.',
];

export default function curate(T, h) {
  const W = [['wall-3', 59966738], ['wall-17', 240503305], ['wall-18', 240503306]];
  for (const [id, way] of W) h.byId(id).name = `Fort wall line · mapped (OSM way ${way}), height unknown`;
  try { levelInlandWaters(T, h); } catch (e) { console.error('diu: levelInlandWaters skipped', e.message); }

  const ALL = ['1546', 'today'];
  const SRC = 'diu.gov.in "Forts" (official, secondary), Wikipedia "Diu Fortress" and ancient-history-sites "Diu Fortress"';
  const lens = W.map(([id]) => pathLength(h.byId(id).path));
  const mappedLen = lens.reduce((a, b) => a + b, 0);
  const longest = 0; // wall-3 is the long line; bastions are spread over the two long lines only
  const bastionLines = [0, 2];
  const bLen = bastionLines.reduce((a, i) => a + lens[i], 0);
  const spacing = Math.round(bLen / 10); // ten named bastions spread evenly over the mapped lines: positions are not evidence
  T.constructed = [
    ...W.map(([id, way], i) => ({ id: `c-wall-${i + 1}`, kind: 'wall', path: h.byId(id).path, closed: false, thick: 4, merlon: true, src: `osm:way/${way}`, ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 9, src: 'inferred', note: 'no source gives a wall height; 9 m is an assumed value for a 16th-century Portuguese sea-fort curtain, not a measurement' },
      name: `Fort rampart on mapped wall line ${i + 1} · schematic, 9 m assumed`,
      basis: `${SRC}: a double wall with a double moat (the outer one tidal) between outer and inner walls, the outer wall following the coast, guns on bastions on the inner side. Drawn on the mapped line (OSM way ${way}, ${Math.round(lens[i])} m); the line is a map trace, not a survey.` })),
    ...bastionLines.flatMap((li) => bastionRing({ path: h.byId(W[li][0]).path, closed: false, spacing, r: 6, h: 11, hNote: 'a little above the assumed 9 m rampart; no source gives bastion heights', eras: ALL, idPrefix: `c-bastion-w${li + 1}`,
      basis: `${SRC}: ten named bastions (St Domingos, St Nicolau, St Philip, Couraca, Cavaleiro, St James, Chato, St George, St Tereza, St Lucy). Spacing is the mapped length of two lines divided by ten (about ${spacing} m); the real positions and the names of the individual bastions are not placed.` })),
  ];
  const nb = T.constructed.filter((e) => e.kind === 'bastion').length;
  console.error(`diu: mapped wall ${Math.round(mappedLen)} m; ${nb} schematic bastions drawn of 10 written`);

  for (const id of ['building-31', 'sea-1']) { const e = T.elements.find((x) => x.id === id); if (e) { e.unreachableOk = true; e.unreachableNote = id === 'sea-1' ? 'open sea beside the fort; not a place to walk to.' : 'The Fort House footprint (OSM) sits on the far side of the mapped walls from the spawn; no gate is mapped.'; } }
  const keep = [...W.map(([id]) => id), 'building-9', 'building-13'].filter((id) => T.elements.some((e) => e.id === id));
  carryOver(T, '1546', keep, { note: 'the present mapped wall lines are assumed to follow the fort as strengthened in 1546; no plan of that date was read' });

  T.eras = [
    { id: '1546', year: '1546', label: 'Portuguese fort after the rebuilding', short: '1546', lens: 'none',
      summary: 'The Portuguese fort as strengthened in 1546, shown as the mapped wall lines carried back, with a schematic rampart and ten bastions on those lines.',
      basis: `${SRC}: begun 1535 under Nuno da Cunha (ancient-history-sites gives completion in 1536), strengthened to 1546 (diu.gov.in: rebuilt 1546 under Joao de Castro); 5.6 ha; three gates; ten named bastions; double moat, the outer one tidal; sea on three sides.`,
      conjecture: `Constructed view: rampart (9 m assumed) on the mapped lines (${Math.round(mappedLen)} m) and ${nb} bastions evenly spread on two of them. Not drawn: the three gates (only the main gate with five windows and a Portuguese inscription is described, and no position is given), the double moat and sea ditch, the two bridges, the lighthouse, the churches inside, the sea-facing outer wall and the rest of the circuit. Sources disagree on the completion year, and none gives a wall height, a length or a plan; the Wikipedia caption "Map of Diu, 1729" is a map of the island, not a fort plan.`,
      sources: [], facts: [`${SRC}: fort area 5.6 hectares, 26.4 m above sea level (diu.gov.in).`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it now on Terrarium terrain: three wall lines, a chapel, the church, houses, tidal water and the coast.',
      basis: 'OSM ways inside the window; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gate and bastion positions, the moat and wall heights.',
      sources: [], facts: [] },
  ];
}
