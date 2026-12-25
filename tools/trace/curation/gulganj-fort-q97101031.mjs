// Curation for Gulganj Fort (garhi), Gulganj, Chhatarpur district, Madhya Pradesh. Evidence: docs/research/gulganj-fort-q97101031-pass.md.
// Tier T1 on the documented layer (OSM outline, terrain). The constructed layer is a low schematic rampart on the outline: sources call it a small hilltop garhi with huge gates and ramps but give no plan.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Gulganj Fort (garhi), Gulganj, Chhatarpur district, Madhya Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/gulganj-fort-q97101031.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). Checked: the outline is OSM way 805215749 (historic=fort, Q97101031), about 55 x 60 m, centred 30 m from the ledger point; right place.',
  'Dropped: the trunk road, whose mapped path lies outside the 400 m grid.',
  'Constructed layer (eras 1750 and today, tinted): a 5 m parapet on the outline, assumed. The WMF text names huge gates and ramps but gives no position, so none is drawn and the ring is seen from outside.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 805215749)';
  for (const id of ['road-1']) { try { h.remove(id); } catch (e) { /* absent */ } }

  const ALL = ['1750', 'today'];
  const SRC = 'Wikipedia "Gulganj Fort" and the World Monuments Fund essay "Conserving the Ordinary: The Case of Gulganj Fort" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic ring on the site outline; the gates and ramps the sources mention have no position, so none is cut and it is seen from outside.',
      h: { v: 5, src: 'inferred', note: 'no height is given; a small hilltop garhi is assumed to have a rampart of about 5 m, a guess and not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 5 m assumed',
      basis: `${SRC}: an eighteenth-century Bundeli garhi on a hill, a residence and defensive structure with huge gates, ramps, painted chambers and timber roofs. No wall line is mapped, so a plain rampart is drawn on the OSM outline, a site boundary and not a survey.` },
  ];

  carryOver(T, '1750', ['outline'], { note: 'the present mapped outline assumed unchanged since the eighteenth century; no plan was found' });

  T.eras = [
    { id: '1750', year: '18th c.', label: 'Garhi of the Bijawar line', short: '18th c.', lens: 'none',
      summary: 'A small Bundeli hilltop garhi built in the eighteenth century, by local tradition for Gulbai by Raja Sawant Singh, used as a residence and refuge.',
      basis: 'Documented layer: the mapped outline, carried back (inferred). Constructed layer: a plain rampart from written descriptions.',
      conjecture: 'No plan, survey or early view was read (the WMF essay says no archival records exist). Not drawn: gates, ramps, painted chambers, timber roofs, bastions, any rooms, because none has a position or size in a source read. Wall line and height are assumptions; the builder is folklore.',
      sources: [], facts: [`${SRC}: built in the eighteenth century in Bundeli style; tradition names Raja Sawant Singh and Gulbai; a garhi near a water source, partly hidden from the road.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it: a small outline on Terrarium terrain. The fort is overgrown, its roofs lost, but largely intact.',
      basis: 'OSM way inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown. Missing: a plan with gates, walls and rooms; wall heights.',
      sources: [], facts: [`${SRC}: tehsil headquarters until 1947, then neglected and looted; roofs missing as the beams were stolen; recorded by architects from October 2013 to June 2014.`] },
  ];
}
