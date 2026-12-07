// Curation for Shergarh Fort (Dholpur district, Rajasthan; NOT shergarh-fort-q97119184 in Rohtas, Bihar). Evidence: docs/research/shergarh-fort-q97119488-pass.md.
// Tier T1 (location-only): the only fort-like mapped feature is a small closed wall loop (OSM way 562497777) about 200 m north of the ledger point. No plan found.
// Constructed layer: one schematic rampart on that loop, from a one-line written description; nothing else is drawn.
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Shergarh Fort, Dholpur district, Rajasthan. Auto-T1 trace (location-only), tier T1; T2 is blocked on a plan.',
  'Base: data/traces/shergarh-fort-q97119488.trace.json (OSM ODbL; Terrarium ~30 m terrain). The mapped wall loop is OSM way 562497777 (about 40 x 60 m): it is not confirmed to be the fort.',
  'Constructed layer (eras 1540 and today, tinted): one schematic rampart on the mapped wall loop. No gate, bastion or moat is drawn: no source gives a position.',
];

export default function curate(T, h) {
  const W = h.byId('wall-2');
  W.name = 'Wall loop · mapped (OSM way 562497777), height unknown; not confirmed as the fort circuit';
  const ALL = ['1540', 'today'];
  const SRC = 'The Islamic Heritage "Shergarh Fort (Dholpur)": built by Raja Maldeo of Jodhpur, rebuilt 1540 by Sher Shah Suri; robust walls still standing; once surrounded by a moat';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: W.path.slice(0, -1), closed: true, thick: 2.5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'assumed 6 m for a standing masonry rampart; the source gives no height. Rule: round assumed value, flagged low confidence' },
      name: 'Rampart on the mapped wall loop · schematic, 6 m assumed',
      basis: `${SRC}. The source says the walls stand tall but gives no plan or dimensions; the rampart follows the OSM wall loop, whose identity as the fort is unconfirmed.` },
  ];
  T.eras = [
    { id: '1540', year: '1540', label: 'Sher Shah rebuilding', short: 'Sher Shah 1540', lens: 'none',
      summary: 'Fort at Dholpur said to be raised by Raja Maldeo of Jodhpur and rebuilt in 1540 by Sher Shah Suri, who renamed it after himself.',
      basis: 'One secondary web page (dates conflict inside it: 1540 and 1650). Constructed layer: one rampart on the mapped wall loop.',
      conjecture: 'Not drawn: gates, bastions, moat, carvings, interior buildings, the true circuit. No plan, survey or photograph was found; the mapped loop is far smaller than a fort of this repute and may be a later or partial feature. Wall height is assumed.',
      sources: [], facts: [`${SRC}.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it on Terrarium terrain: a small wall loop and service roads. The Chambal lies outside the 200 m window.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written description only.',
      conjecture: 'Heights unknown (kerb-high) on the documented layer. Missing: a plan, the real outline, gates, moat line, wall heights, condition.',
      sources: [], facts: ['The Islamic Heritage page: south of Dholpur, owned by the Government of Rajasthan.'] },
  ];
}
