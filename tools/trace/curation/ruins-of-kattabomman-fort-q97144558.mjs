// Curation for the ruins of Kattabomman Fort, Panchalankurichi, Thoothukudi, Tamil Nadu. Evidence: docs/research/ruins-of-kattabomman-fort-q97144558-pass.md.
// Tier T1 (OSM outline, terrain); no plan found. Constructed layer: one schematic palace block only; no wall, bastion or gate is described in the sources read.
import { rectAt, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Ruins of Kattabomman Fort, Panchalankurichi, Thoothukudi. Auto-T1 trace with light curation, tier T1 (outline only); T2 blocked on a plan.',
  'Base: data/traces/ruins-of-kattabomman-fort-q97144558.trace.json (OSM ODbL way 1309197377; Terrarium ~30 m terrain).',
  'Constructed layer: one schematic palace block from the TN Archaeology Dept description; no walls, bastions or gates (none described).',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 1309197377); smaller than the 35-36 acre fenced site';
  const cx = O.poly.reduce((s, p) => s + p[0], 0) / O.poly.length, cy = O.poly.reduce((s, p) => s + p[1], 0) / O.poly.length;
  const ALL = ['1790s', 'today'];
  const SRC = 'TN Archaeology Dept "Panchalankurichi" (excavated main palace, entrance facing east at the southern end, three rooms each side)';
  T.constructed = [
    { id: 'c-palace', kind: 'building', poly: rectAt([+cx.toFixed(1), +cy.toFixed(1)], 24, 14, 0), roof: 'flat', merlon: false, unreachableOk: true,
      unreachableNote: 'a solid schematic block with no door cut; the east entrance is not drawn.',
      src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 4, src: 'inferred', note: 'assumed single-storey 4 m; no height is given by any source read' },
      name: 'Main palace block · schematic, position and 24 x 14 m size assumed, 4 m assumed',
      basis: `${SRC}. Footprint, position (outline centroid) and height are assumptions: no plan was read.` },
  ];
  carryOver(T, '1790s', ['outline'], { note: 'the present mapped outline assumed to mark the fort of the 1790s; no earlier plan was found' });
  T.eras = [
    { id: '1790s', year: '1790s', label: "Kattabomman's capital", short: '1790s', lens: 'none',
      summary: 'Capital of the polygar Veerapandiya Kattabomman; demolished 1786, rebuilt, pulled down 1799, rebuilt by Umaithurai, destroyed 1801.',
      basis: 'Documented layer: mapped outline carried back (inferred). Constructed layer: one palace block from a written description.',
      conjecture: 'Not drawn: ramparts, bastions, gates, ditch (no source describes them); audience hall and platform, kalyana and durbar mandapams, kitchen, anthapuram, grain pit (no positions); the full 35-36 acre extent; the 1974 memorial fort.',
      sources: [], facts: ['Deccan Herald: demolished 1786 by Col Bullorton, 1799 by Col Bannerman, finally 1801 by Col Macaulay.', 'Kattabomman hanged 16 October 1799 (Wikipedia).'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'Excavated ruins fenced as a protected site; a smaller memorial fort (1974) stands nearby.',
      basis: 'OSM way and Terrarium DEM. Constructed view: written description only.',
      conjecture: 'DEM cannot show the excavated foundations. Missing: any plan, wall line, heights.',
      sources: [], facts: ['TN Archaeology Dept: excavations found the main palace and audience hall.'] },
  ];
}
