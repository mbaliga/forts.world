// Curation for Hinglajgarh Fort, Mandsaur district, Madhya Pradesh. Evidence: docs/research/hingalajgadh-durg-q97101204-pass.md.
// Tier T1 on the documented layer (OSM outline, terrain). Constructed layer: one low schematic rampart on the outline; gates are named in sources but have no position.
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Hinglajgarh Fort, Mandsaur district, Madhya Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/hingalajgadh-durg-q97101204.trace.json (OSM ODbL; Terrarium, ~30 m terrain). Checked: the outline is OSM way 799726393 (historic=fort), about 565 x 527 m, centred 153 m from the ledger point: the right place. It is the only element.',
  'Constructed layer (era 1773 and today, tinted): a 4 m rampart on the outline, assumed. Four gates (Patanpol, Surajpol, Katrapol east; Mandleshwaripol west) and the quarters are named but have no position, so none is drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 799726393)';
  const ALL = ['1773', 'today'];
  const SRC = 'Wikipedia "Hinglajgarh" and World Monuments Fund "Hinglajgarh: Mysteries of a Medieval Fort" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2.5, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic rampart ring on the site outline with no gate (gate positions are not sourced), so it is seen from outside.',
      h: { v: 4, src: 'inferred', note: 'no wall height is given in any source read; a low 4 m rampart is assumed, a guess and not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 4 m assumed',
      basis: `${SRC}: a fortified hilltop with four gates and four enclosed quarters, rebuilt in phases (surviving works 17th-18th century). No wall line is mapped, so a low rampart is drawn on the OSM site outline, a boundary and not a survey.` },
  ];
  T.diffs ||= {};
  T.eras = [
    { id: '1773', year: '1773', label: 'Holkar capture', short: '1773', lens: 'none',
      summary: 'The Chandrawat fort of Rampura when Ahilya Bai Holkar took it in 1773: four gates and four enclosed quarters on a plateau.',
      basis: 'Documented layer: the mapped outline carried back (inferred). Constructed layer: a plain rampart from written descriptions.',
      conjecture: 'No plan or survey was read. Not drawn: the four gates, the enclosure divisions, Surajkund, Rani Mahal, Darbar Kaksha, Fateh Burj, the signal posts and the temples, because none has a position in any source read. Wall line and height are assumptions.',
      sources: [], facts: [`${SRC}: the fort came under the Holkars in 1773 when Ahilya Bai defeated Laxman Singh Chandrawat; the Paramaras had renovated it earlier and Hada Halu held it in 1281.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it: one outline on Terrarium terrain. Four gates are described but not mapped.',
      basis: 'OSM way 799726393; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown. The DEM (~30 m) cannot show scarps or terraces. Missing: a plan with gates, walls, quarters and buildings; wall heights.',
      sources: [], facts: [`${SRC}: four gates (Patanpol, Surajpol and Katrapol face east, Mandleshwaripol west); several temples, a reservoir (Surajkund) and a watchtower (Fateh Burj) survive.`] },
  ];
  // 1773: mapped outline carried back as inferred
  T.diffs['1773'] = { remove: [], add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since 1773; no earlier plan was found' } } };
}
