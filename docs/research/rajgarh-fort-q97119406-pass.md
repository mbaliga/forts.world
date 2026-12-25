# Rajgarh Fort (Alwar district) - pass note, 2026-12-07

Status: BLOCKED. The auto-T1 trace is centred on the wrong object. No curation file, level or trace.js was written.

## Trace check
- `data/traces/rajgarh-fort-q97119406.trace.json`: origin 27.2299, 76.6244 (moved 1032 m from the ledger point 27.2343, 76.6152 to the centroid of OSM way 561697644).
- That way is an unnamed `historic=castle` polygon of 8 nodes, about 30 x 77 m, with no name, wikidata or heritage tags. It is not a 10 ha fort.
- The grid is +-200 m around that origin. The ledger point lies about 910 m west and 490 m north of the origin, so the fort itself is outside the grid.
- The walls kept are OSM wall ways 561697639-43. wall-6 runs west to about x=-500, outside the grid. Those lines are probably parts of the real fort's walls, but the DEM does not cover them.
- Nothing in the grid represents the documented fort.

## Sources read
- Wikipedia "Rajgarh Fort" (https://en.wikipedia.org/wiki/Rajgarh_Fort, CC BY-SA, facts only, no pixels): fort at Rajgarh town in the Aravallis, about 27 14 N 76 37 E, elevation 479 m, built about 1730-1740 by Sawai Jai Singh of Jaipur (one account credits Surajmal), about 10 ha, in ruins, a Naruka summer residence later. It gives no description of walls, gates or buildings.
- WebSearch also returned the Incredible India Alwar pages, the Wikipedia "Rajgarh, Alwar" town page and travel blogs. They were not fetched.

## Documented vs inferred
- Documented: the facts above, from a secondary source. The Wikipedia coordinates agree with the ledger point.
- Nothing can be drawn at the fort: there is no outline or DEM there and no plan or description with positions.

## Needed to unblock
- Re-fetch the trace centred on the ledger point 27.2343, 76.6152 (the Wikipedia point agrees to about 0.5 km). Use a radius of at least 700 m so that the wall-6 line, the ridge and the 10 ha enclosure are inside the grid.
- Re-check which OSM ways form the enclosure, since way 561697644 is a small separate polygon.
- Plan and photo leads for a later T2: none found. Candidates are ASI or Rajasthan state heritage pages, Commons category "Rajgarh Fort" (licence to be checked), and archive.org Alwar Gazetteer (Powlett, 1878).
