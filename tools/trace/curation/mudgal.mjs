// Curation for Mudgal Fort, Raichur district, Karnataka. Evidence: docs/research/junagarh-bikaner-mirjan-mudgal-pass.md.
// Tier T1 on the documented layer (OSM outline, mapped walls, one mapped bastion point, terrain). Constructed layer: a rampart on the outline and one bastion at the mapped bastion point; gates, moat and inner works are written but not located.
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Mudgal Fort, Raichur district, Karnataka. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/mudgal.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain). The outline (OSM "Mudagal Fort", about 3.4 km round) encloses roughly the "half a square mile" of outer fortification the Wikipedia article gives.',
  'Constructed layer (eras 1400 and today, tinted): rampart on the outline, assumed 9 m, and one schematic bastion at the one mapped OSM bastion point. Fateh Darwaza (north), the western and third gateways, the 50-yard moat, the Bala Hisar and the concentric inner walls are written but not located: not drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM, "Mudagal Fort")';
  const M = h.byId('marker-1');
  M.unreachableOk = true; M.unreachableNote = 'the constructed bastion is drawn on this mapped point, so the marker lies inside its solid mass in the built view.';
  const ALL = ['1400', 'today'];
  const SRC = 'Wikipedia "Mudgal" and the Raichur district site (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic rampart ring with no gate (Fateh Darwaza has no mapped position), seen from outside.',
      h: { v: 9, src: 'inferred', note: 'no wall height is given in any source read; 9 m is an assumed height for a Deccan hill-and-plain fort wall, a guess and not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 9 m assumed', basis: `${SRC}: the outer fortifications cover about half a square mile, with a scarp and a row of bastions, a counterscarp with very massive bastions, and a wide water-filled moat. The ring is the OSM outline, a mapped boundary and not a survey.` },
    { id: 'c-bastion-1', kind: 'bastion', at: M.at, r: 8, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.25, eras: ALL, h: { v: 11, src: 'inferred', note: 'assumed 2 m above the 9 m rampart; no height is written' },
      name: 'Bastion at the mapped OSM bastion point · schematic, 11 m assumed', basis: `${SRC}: the fort has a row of massive bastions. OpenStreetMap maps one point as "Bastion"; the drawing puts one round bastion there. The others are not mapped and not drawn.` },
  ];
  { T.diffs ||= {}; T.diffs['1400'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged; no early plan was read' } } }; }
  T.eras = [
    { id: '1400', year: '14th c.', label: 'Bahmani fort', short: 'c.1400', lens: 'none',
      summary: 'The fortress the Raichur district site dates to the 14th century under the Bahmani sultanate, later held by Vijayanagara and the Adil Shahis; Wikipedia says it was rebuilt after guns came in.',
      basis: 'Documented layer: the mapped outline carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The 14th-century date comes from one page and Wikipedia gives no date, so the era is a label, not a dated reading of the drawing. No plan was read. Not drawn: Fateh Darwaza and its barbican, the western gateway and the more massive third gateway, the moat (up to 50 yards wide), the concentric inner walls, the Bala Hisar, mosque and magazine. Wall height and thickness are assumptions.',
      sources: [], facts: [`${SRC}: the entrance is called the Delhi Gate on the district page; Fateh Darwaza faces north on Wikipedia; Ala-ud-din Bahman Shah is said to have taken Mudgal with Raichur.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan of the walls and gates; wall heights; hill height.',
      sources: [], facts: [`${SRC}: the outer fort is about half a square mile.`] },
  ];
}
