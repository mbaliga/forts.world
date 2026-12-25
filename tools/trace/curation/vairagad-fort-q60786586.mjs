// Curation for Vairagad Fort (Wairagarh), Armori taluka, Gadchiroli district, Maharashtra. Evidence: docs/research/vairagad-fort-q60786586-pass.md.
// Tier T1 on the documented layer (OSM outline, terrain). The constructed layer is a plain rampart on the outline: the written sources give no plan, wall height, gate position or bastion position.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Vairagad Fort (Wairagarh), Armori taluka, Gadchiroli district, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/vairagad-fort-q60786586.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps and the moat are not resolved).',
  'The outline is OSM way 626731282 (historic=archaeological_site, Q97148033, about 4.6 ha); no wall, gate, well or temple is mapped. The OSM waterway (Satti Nadi) is a long line that runs from far outside the terrain grid and is dropped (hanging).',
  'Constructed layer (eras 1422, 1818 and today, tinted): a plain rampart on the mapped outline. Height is an assumption with its rule stated; gates, bastions, wells and the moat are not drawn (no position in any source read).',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 626731282)';
  h.remove('waterway-1');

  const ALL = ['1422', '1818', 'today'];
  const SRC = 'Wikipedia "Vairagad Fort" and Hitavada "Vairagad Fort: a story of neglect" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 5, src: 'inferred', note: 'no wall height is given in any source read; 5 m is a round figure on the order of the 5-6 m moat depth Wikipedia states, a guess for a laterite-block wall, not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 5 m assumed',
      basis: `${SRC}: a laterite-stone fort of about 10 acres with a wall (now largely hidden by vegetation) and a river moat. No wall line is mapped, so the rampart is drawn on the OSM site outline, which is a boundary and not a survey.` },
  ];

  carryOver(T, '1422', ['outline'], { note: 'the present mapped outline assumed unchanged since the 15th century; no earlier plan was found' });
  carryOver(T, '1818', ['outline'], { note: 'the present mapped outline assumed unchanged; the fort was demolished in 1818 (extent not stated)' });

  T.eras = [
    { id: '1422', year: '1422', label: 'Gond fort, Bahmani raid', short: 'c.1422', lens: 'none',
      summary: 'The Gond-held fort at the Khobragadi confluence when Ahmad Shah Bahmani raided it about 1422: a laterite-walled enclosure of about 10 acres with a river moat and three gates.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: a plain rampart from written descriptions.',
      conjecture: 'No plan, survey or early view was read. Wall line, wall height and phasing are assumptions. Not drawn: the three gates, the moat, the wells and step well, the tilted minarets, the Idgah and tombs, because none has a position in any source read.',
      sources: [], facts: [`${SRC}: Ahmad Shah I Wali of the Bahmani Sultanate raided Vairagad around 1422; about 108 tombs nearby are believed to be of soldiers killed then. The Gonds held the fort with Garbori and Rajgad from about the 9th century.`] },
    { id: '1818', year: '1818', label: 'Demolished, British garrison', short: '1818', lens: 'none',
      summary: 'The fort was demolished in 1818 and a British garrison held the place 1818 to 1830. The rampart view is the unbroken schematic ring: what was pulled down is not documented.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: the same plain rampart.',
      conjecture: 'The sources say the fort was demolished but not which parts; the schematic rampart is drawn whole and so over-states the surviving wall. No British-era plan was found.',
      sources: [], facts: [`${SRC}: demolished in 1818; a British garrison was present 1818 to 1830; declared a protected monument in 1925.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: one archaeological-site outline. The ruin is overgrown; the main entrance is being reconstructed by the Archaeology Department.',
      basis: 'OSM way 626731282; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates, wells and moat; wall heights.',
      sources: [], facts: [`${SRC}: ruins in laterite; many wells inside, one a step well with two arches; the entrance gateway is in fair condition; a tilted minaret is at risk (Hitavada).`] },
  ];
}
