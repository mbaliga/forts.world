// Curation for Konda Reddy Fort (Kondareddy Buruju), Kurnool, Andhra Pradesh. Evidence: docs/research/konda-reddy-fort-q17986877-pass.md.
// Tier T1 on the documented layer (OSM outline, terrain). The constructed layer is a plain rampart on the mapped outline, three storeys at an assumed height.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Konda Reddy Fort (Kondareddy Buruju), Kurnool, Andhra Pradesh. Auto-T1 trace with light curation, tier T1; T2 is blocked on a plan.',
  'Base: data/traces/konda-reddy-fort-q17986877.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are not resolved).',
  'The outline is OSM way 617360757 (historic=castle, Q17986877), about 50 x 35 m: it matches the ledger point within ~10 m and is the surviving semi-circular bastion/citadel, not the lost city fortification. The Tungabhadra water body and waterway lie 700 m or more outside the +-200 m grid and are dropped (hanging).',
  'Constructed layer (eras 1542, 17th c. and today, tinted): the outline as a three-storey rampart mass at an assumed height. Gateways, the city wall, tunnels and Erra Buruju are not drawn (no position in any source read).',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Konda Reddy Fort · mapped (OSM way 617360757)';
  const PO = h.byId('building-3');
  if (PO) { PO.unreachableOk = true; PO.unreachableNote = 'outside the closed schematic rampart: no gate is drawn (none is documented), so the walker cannot leave the enclosure to reach it.'; }
  h.remove('water-1'); h.remove('waterway-2');

  const ALL = ['1542', '17c', 'today'];
  const SRC = 'Wikipedia "Konda Reddy Fort", AP Tourism "Konda Reddy Buruju" and Incredible India (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 9, src: 'inferred', note: 'no height is given in any source read; Wikipedia says three levels, so 9 m = 3 storeys x 3 m assumed (the same 3.2 m per level the base trace uses for OSM buildings, rounded down); not a measurement' },
      name: 'Bastion rampart on the mapped outline · schematic, 9 m assumed',
      basis: `${SRC}: a semi-circular bastion topped by a tower, three levels, stone and mud, the only extant remains of the old fortification of Kurnool. The OSM castle outline is the only mapped extent, so the mass is drawn on it; interior floors are not drawn.` },
  ];

  carryOver(T, '1542', ['outline'], { note: 'present mapped outline assumed unchanged since the Vijayanagara building of 1530-1542; no earlier plan was found' });
  carryOver(T, '17c', ['outline'], { note: 'present mapped outline assumed unchanged in the 17th century; no plan of the gateways was found' });

  T.eras = [
    { id: '1542', year: '1530-1542', label: 'Vijayanagara building', short: '1530-42', lens: 'none',
      summary: 'The fort built under the Vijayanagara rulers between 1530 and 1542 (Achyuta Raya; Wikipedia adds Devaraya II), on a Tungabhadra crossing already used from the 12th century: a semi-circular stone-and-mud bastion with a tower.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: a rampart mass on that outline from the written description.',
      conjecture: 'No plan, survey or early view was read. Height is an assumption. Not drawn: the old city fortification (lost), gateways, the Erra Buruju watchtower, the tunnel, enclosures and portico on the first level, because none has a position in any source read.',
      sources: [], facts: [`${SRC}: built 1530-1542 under Vijayanagara rule; the site was a river-crossing base from the 12th century (Wikipedia).`] },
    { id: '17c', year: '17th c.', label: 'Gateways, Konda Reddy imprisoned', short: '17th c.', lens: 'none',
      summary: 'Wikipedia dates gateways to the 17th century (Gopala Raja, grandson of Rama Raya) and the fort served as a watch tower in the 17th and 18th centuries; Konda Reddy, last ruler of Alampur, is said to have been imprisoned here (sources differ between the 16th and 17th centuries).',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: the same rampart mass.',
      conjecture: 'The gateways are dated but not located or described, so none is drawn. The tunnel legend (to Alampur, 25-28 km) is folklore and is not drawn.',
      sources: [], facts: [`${SRC}: gateways added in the 17th century; watch tower in the 17th and 18th centuries; named after Konda Reddy.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: one castle outline in the city. The citadel has been restored; the ground level is closed to visitors and the tunnels are locked.',
      basis: 'OSM way 617360757; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan of the three levels, gateways and the surrounding wall line; heights.',
      sources: [], facts: [`${SRC}: restored in recent years; the first and second floors are open to visitors (Wikipedia).`] },
  ];
}
