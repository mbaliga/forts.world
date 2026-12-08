// Curation for Mehrangarh Fort, Jodhpur, Rajasthan (batch-0 run, 2026-11-15). Evidence: docs/research/mehrangarh-pass.md.
// Tier T1 (outline); no plan or survey was read in this run, so nothing is placed that OSM does not map. The outline is OSM way 31725311. Walls, roads, tanks and the 69 building footprints in the 40 m band are kept; the city below is cut off.
import { levelInlandWaters } from './_common.mjs';
// Constructed layer added 2026-12-09 from written descriptions only (docs/research/mehrangarh-pass.md): a rampart on the mapped outline, nothing else.

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Mehrangarh Fort, Jodhpur, Rajasthan. Auto-T1 trace with light curation, tier T1 (outline); T2 is blocked on a plan.',
  'Base: data/traces/mehrangarh.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The outline is OSM way 31725311. Walls, roads, tanks and the 69 building footprints in the 40 m band are kept; the city below is cut off.',
];

export default function curate(T, h) {
  h.byId('outline').name = 'Fort outline · mapped (OSM way 31725311)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('mehrangarh: levelInlandWaters skipped', e.message); }
  const O = h.byId('outline');
  const ALL = ['1678', 'today'];
  const SRC = 'Wikipedia "Mehrangarh" and Optima Travels fort page (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 6, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 21, src: 'inferred', note: 'sources give walls "20 feet to nearly 120 feet" (about 6 to 36 m, Optima Travels) and "up to 36 m"; 21 m is the midpoint of that range, one value for the whole circuit, not a survey' },
      name: 'Rampart on the mapped outline · schematic, 21 m assumed (range 6-36 m)',
      basis: `${SRC}: the fort stands on a hill about 122 m above the plain, with walls described as up to 36 m high; most of the existing fort dates from Maharaja Jaswant Singh (1638-78). The wall line follows the OSM outline (way 31725311), a site boundary and not a surveyed wall. Thickness 6 m is an assumption: the 21 m "wide" figure in the sources is a maximum and is not drawn.` },
  ];
  T.diffs ||= {};
  T.diffs['1678'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since the Jaswant Singh period; no plan was read' } } };
  T.eras = [
    { id: '1678', year: '1678', label: "Jaswant Singh's fort", short: 'Jaswant Singh', lens: 'none',
      summary: 'The fort as the sources say most of it stood by the end of Maharaja Jaswant Singh (1638-78), after Rao Jodha founded it on 12 May 1459: a high rampart on the hill above Jodhpur.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Not drawn, because no source gives a position: the seven gates in order of ascent (Jai Pol 1806 and Fateh Pol 1707 are later than this era; Gopal Pol, Dedh Kangra Pol, Amruti Pol, Loha Pol, Suraj Pol), bastions, and the palace courts (Moti Mahal, Phool Mahal, Sheesh Mahal, Daulat Khana Chowk). The 1459 Rao Jodha core is not separated: no source dates which part is his. Wall height is one assumed value for a range of 6-36 m.',
      sources: [], facts: [`${SRC}: foundation laid 12 May 1459 by Rao Jodha; most of the present fort dates from Jaswant Singh (1638-78); hill about 122 m above the plain.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain.',
      basis: 'OSM ways and relations inside the window; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high). Missing: A plan of the gate sequence (Jayapol, Fatehpol, Lohapol, Dedh Kamgra), palace courts (Moti Mahal, Phool Mahal) and the Rao Jodha construction phase; wall heights; the hand-built scene already in the repo is kept beside this one.',
      sources: [],
      facts: [] },
  ];
}
