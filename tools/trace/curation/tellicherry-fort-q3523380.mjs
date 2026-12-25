// Curation for Tellicherry (Thalassery) Fort, Kannur district, Kerala. Evidence: docs/research/tellicherry-fort-q3523380-pass.md.
// Tier T1 on the documented layer (OSM outline, named mapped features, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 383475134 (historic=castle, "Tellicherry Fort", about 7,200 m2). It is a mapped fort boundary, not a surveyed wall line.
import { levelInlandWaters, bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Tellicherry (Thalassery) Fort, Kannur, Kerala. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/tellicherry-fort-q3523380.trace.json (OSM ODbL; Terrarium ~30 m SRTM-derived terrain, so the low hill and scarps are smoothed).',
  'The outline is OSM way 383475134 (historic=castle), about 7,200 m2; no wall line is mapped. The Tomb of Edward Brennen (OSM node 3867567410) is kept as a mapped point.',
  'Constructed layer (eras 1708, 1781, today; tinted): 10 m laterite/brick rampart on the mapped outline, round flanking bastions, one entrance with a gate-tower pair where the mapped Thalassery Fort Road meets the outline. Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 383475134)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('tellicherry: levelInlandWaters skipped', e.message); }

  // entrance: the mapped Thalassery Fort Road (OSM way 383480377's neighbour, road-17) ends 16 m from the outline at its vertex [-19.24, 60.84]
  const road = T.elements.find((e) => e.id === 'road-17');
  const GATE = [-24.4, 56.1]; // on the outline segment next to the road end

  const ALL = ['1708', '1781', 'today'];
  const SRC = 'Wikipedia "Tellicherry Fort", Kerala Tourism "Thalassery Fort" and Onmanorama "Thalassery fort has a tale to tell" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 10, src: 'inferred', note: 'about 10 m per Wikipedia and Onmanorama (the entrance wall; applied to the whole circuit as an assumption)' },
      name: 'Rampart on the mapped outline · schematic, 10 m assumed', basis: `${SRC}: a square-plan fort of laterite or brick with massive high walls, about 10 m at the entrance. No wall line is mapped, so the rampart is drawn on the OSM outline (a boundary, not a survey); thickness 4 m is an assumption.` },
    ...bastionRing({ path: O.poly, spacing: 42, r: 5, h: 11, hNote: 'assumed a little above the 10 m rampart', eras: ALL, avoid: [[GATE[0], GATE[1], 22]],
      basis: `${SRC}: strong flanking bastions that once held artillery. Count, spacing and shape are not described; round bastions at regular spacing are a reading of the map, not evidence.` }),
    { id: 'c-gate-1', kind: 'gate', wall: 'c-wall', at: GATE, w: 5, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, name: 'Entrance (Thalassery Fort Road end) · schematic opening',
      basis: `${SRC}: the entrance lies on a massive wall about 10 m high, reached by steps, with an arched sentry area just inside. A 5 m opening is cut where the mapped Thalassery Fort Road (OSM way 383480376) ends at the outline; the true gate position is not documented.` },
    ...gateTowers({ wallPath: [...O.poly, O.poly[0]], gateAt: GATE, id: 'c-gtower-1', r: 4, h: 12, hNote: 'assumed a little above the rampart', gap: 7, eras: ALL,
      basis: `${SRC}: a massive entrance wall with an arched sentry area. The paired towers are a schematic device marking the entrance, not a described feature.` }),
  ];
  void road;

  // historic eras: only the mapped outline (carried back) and the sea; everything else is modern or undated
  const keepSea = ['outline', 'sea-0', 'coastline-112'].filter((id) => T.elements.some((e) => e.id === id));
  T.diffs ||= {};
  for (const era of ['1708', '1781']) {
    T.diffs[era] = { remove: T.elements.filter((x) => !keepSea.includes(x.id)).map((x) => x.id), add: [],
      modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: `the present mapped outline assumed unchanged since ${era}; no earlier plan was found` } } };
  }

  T.eras = [
    { id: '1708', year: '1708', label: 'Fortified factory', short: 'Founded 1708', lens: 'none',
      summary: 'The English East India Company, trading at Tellicherry since 1683, fortifies its factory in 1708 on the low hills above the sea, as a spice warehouse (pepper, cardamom).',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. The 1708 extent is unknown; the present outline is assumed. Wall circuit, heights, bastion count and the gate position are assumptions. Not drawn: the two underground chambers, the tunnel to the beach, the rear sea gate, the lighthouse (it marks an old redoubt) and the outlying redoubts, because none has a source position.',
      sources: [], facts: [`${SRC}: the factory was fortified in 1708; the English first traded in Malabar in 1683; the Company obtained the site from the Kolathunad ruler's side.`] },
    { id: '1781', year: '1781', label: 'Garrison fort', short: 'Hyder Ali 1781', lens: 'none',
      summary: 'After the French took Mahe (1725) the defences were strengthened; the fort became the Company administrative centre in 1776 and withstood Hyder Ali in 1781.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: the same schematic rampart and bastions.',
      conjecture: 'What was added after 1708 is not described in the sources read, so the constructed layer is identical to 1708. Not drawn: any later works, the mint chambers, redoubts, and the interior buildings.',
      sources: [], facts: [`${SRC}: strengthened after the French occupied Mahe in 1725; strong military presence 1776 to 1784; Hyder Ali attempted and failed to take it in 1781; the fort resisted several French attacks.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain, with the mapped Tomb of Edward Brennen and the church yards beside the fort. The fort is a centrally protected monument.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gate, bastions, underground chambers and tunnel; wall heights.',
      sources: [], facts: [`${SRC}: protected by the Archaeological Survey of India (Wikipedia gives 1921; Kerala Tourism says the department took it over in 1999, a conflict left open); a lighthouse stands at the old redoubt; later used for government offices and storage rooms became cells; pagoda coins were minted in the underground chambers 1799 to 1805.`] },
  ];
}
