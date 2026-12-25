# Bardi Fort (Q97101432, Singrauli district, Madhya Pradesh): research pass, 2026-12-07

Status: BLOCKED. No curation file or level written.

## Site check
Base trace `data/traces/bardi-fort-q97101432.trace.json` (auto-T1, location-only; build report: "no closed historic=* way/relation found"). Ledger point 24.543889, 82.373889 (the trace origin). Grid is 400 x 400 m (x,y -200..200, 5 m stride, Terrarium ~30 m).
Contents: 20 small OSM buildings (all inside the grid, 4 to 10 nodes each, no names or tags beyond use/amenity) forming a village cluster; two huge water polygons and a waterway "Gopat" whose coordinates are 4 to 110 km away; one road starting 4 km away. No outline, no wall, no fort element. The buildings are ordinary village houses, so nothing identifies the fort, and the ledger point may be a village centroid rather than the fort.

## Written sources searched
Two WebSearch queries (Bardi fort Singrauli; Bardi Chitrangi Wikidata Q97101432). Results: villageinfo.in and villagemaps.in pages for Bardi village, Chitrangi (Wikipedia), and unrelated MP forts (Agori, Singorgarh, Nai Garhi, Kalinjar, Chunar). No page describing a fort at Bardi was returned, so nothing was fetched or read. Documented facts about the fort: none.

## Documented vs inferred
Documented: only the location point (from Wikidata via the ledger) and the village buildings. Inferred: nothing. No constructed layer drawn: there is no outline, wall line, plan or description to support even a schematic rampart.

## Leads for later
- Wikidata Q97101432 item page (statements, coordinates precision, any ASI/heritage ID) and any Commons category; not reachable from the sandbox.
- ASI Bhopal circle / MP state archaeology list of protected monuments for Singrauli; district gazetteer (Sidhi/Singrauli) on archive.org.
- Satellite imagery check by a human of the point to see whether a mound or ruin exists.

## Needed to unblock
A confirmed fort location or outline. If the point is right, a fetch of radius about 600 m around 24.543889, 82.373889 (to catch a mapped ruin/earthwork beyond the current 200 m grid) would let the pipeline look for a historic=* way; if the fort is elsewhere, the correct centre is needed first.
