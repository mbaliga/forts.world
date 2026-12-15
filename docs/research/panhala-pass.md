# Panhala Fort: research pass

Batch-0 run, 2026-11-15 (scheduled run). Site id `panhala`. Tier reached **T1** (status `needs-plan`). Curation: `tools/trace/curation/panhala.mjs`; trace: `src/levels/panhala.trace.js`; level: `src/levels/panhala-t1.js`. Standing rules: no invented heights, no invented gates, no constructed layer. The level is registered in `src/levels/alpha-x0.js`.

## Mapped (OpenStreetMap and terrain)
Outline is OSM way 120880303 (36 vertices, Q7131008); a second way, Pavangad (120880304), lies beside it and was not drawn. No wall line is mapped. Drawn: 5 markers (Teen Darwaza, Sajja Kothi, North Gate and two ruins), 31 paths, 6 buildings, 1 water body.

Terrain is Terrarium z15 (about 30 m SRTM-derived, smoothed), so scarps, ditches and terraces are not resolved. Only one era, "today", is drawn: no earlier era was carried back because no dated source was read.

## Plans and images found
Commons search returned Bombay Presidency gazetteers and gate photos; no plan.

## Not done in this run
Written history (builders, sieges, dates) was not researched or cited: the sandbox web fetch was refused for unattended runs, and search returned links only. None of it is in the scene. No image was downloaded or used as a texture.

## Missing evidence for T2
A plan with the wall circuit, Teen Darwaza, Char Darwaza, granaries and the Pavangad outwork; wall heights.

## Sources
- OpenStreetMap contributors (ODbL), fetched by the fetch-geometry Action.
- Terrarium terrain tiles per AWS Open Data.
- Wikimedia Commons search results in `data/plans/search/panhala.json` (candidates only; licences not yet verified).


## Addendum 2026-12-10 (evidence attempt, no constructed layer)
Wikipedia could not be fetched this run (permission not granted to the unattended fetch); the Maharashtra Tourism page was read only through a model-extracted summary, so its facts are unverified. It gives: a 12th-century Shilahara foundation, later Yadava, Bahmani, Adil Shahi (bastions, underground water) and Maratha use, a circumference of 14 km, and names Teen Darwaza, Sajja Kothi, Andhar Bavadi (a three-storey well) and Ambarkhana. No wall height, thickness, gate or bastion position was found. A constructed layer would be invention, so none is drawn. Missing: ASI or survey plan, wall heights, gate and bastion positions, a verbatim Wikipedia or Gazetteer text.

## Addendum 2026-12-16 (constructed layer)
Source: Wikipedia "Panhala Fort" (secondary, read via fetch agent): perimeter 14 km, 110 lookout posts, >7 km tatabandi, remaining ramparts 5-9 m without parapet strengthened by round bastions, long sections protected by escarpments; Teen Darwaza double gate with court; inscription 954 AH (1534 CE); British breach 1 Dec 1844. Conflict: 14 km quoted vs ~6.2 km mapped outline. indiawaterportal and livehistoryindia add no dimensions. Inferred: 7 m height, 3 m thickness, gate towers. Missing: plan with wall circuit, bastion and gate positions.
