# Kalinjar Fort: research pass (2026-12-05, daily run)

Tier reached: T1 + constructed (schematic). Curation: `tools/trace/curation/kalinjar.mjs`; trace `src/levels/kalinjar.trace.js`; level `src/levels/kalinjar-t1.js`; older scene kept as `src/levels/kalinjar-hand.js`.

## Mapped (OSM / terrain)
- Outline: OSM way 364730591 (historic=castle, Wikidata Q3630997), about 1.8 x 1.6 km, a site boundary rather than a surveyed wall.
- Nine mapped wall lines (ways 483519582, 483520144, 483520145, 483523431, 483523546, 483523719, 483523720, 483523824, 483524864); the Kalinjar Fort Hill Road (way 364730213); about 15 unnamed footways and paths; two unnamed ponds (ways 483522209, 483522754); ten "ruins" zones; about ten unnamed buildings. None of the ruins or buildings has a name tag, so none is matched to a named monument.
- Terrain: Terrarium z15 grid, +-450 m only. The outline and most walls and roads lie outside it and are clipped to it (clip edges at +-450 m are not wall). Only one run of the outline (north-east of the grid) and no gate lie inside. Suggested base-trace radius for the whole hill: about 1.1 km from the origin (outline extends x -770 to +1066 m, y -855 to +765 m).
- Data defect found: the base grid has one corrupt row (y = -30 m, all 91 cells = -3 m, on a plateau at about 410 m). The curation interpolates it from the neighbouring rows; without the fix the build digs a 400 m trench. The base file is untouched.
- Plateau about 405-420 m in the DEM; Wikipedia gives 367 m (and notes 408 m elsewhere), Puratattva 408 m. The DEM is used as is.

## Written sources read
- Wikipedia, "Kalinjar Fort" (https://en.wikipedia.org/wiki/Kalinjar_Fort): hill 367 m, 244 m above the plain; seven northern gates; Nilakantha temple; tanks; Bundela palaces; dated sieges 1203, 1530, 1545, 1569, 1812, 1858.
- kalinjarfort.com, "Kalinjar Fort Research - Short History ... Sir Alexander Cunningham" (https://www.kalinjarfort.com/history/kalinjar-fort-history-sir-alexander-cunningham): Cunningham's description: oblong hilltop nearly 1 mile by half a mile, parapets nearly 4 miles, north spur, triangular south projection, seven numbered gates with inscription dates, tanks. No wall heights, no palaces.
- Hidden Routes, "Kalinjar Fort: Chandela Tableland Citadel..." (https://hiddenroutes.in/forts/kalinjar-fort): gate order, 7.5 km rim circuit claim (the page contradicts itself on perimeter and temple side; treated as weak).
- Puratattva, "Kalinjar" (https://puratattva.in/kalinjar-nilakantha-temple/): two entrances (north, south-east), Parmal Gate and Aman Singh Gate near the Nilakantha complex, octagonal mandapa dated by an inscription of 1090 and consecration under Paramardi (1201).
- Refused or empty: Indian Culture portal (https://indianculture.gov.in/node/2801276) returned only a JavaScript shell, no text.
- Not read: Britannica, ASI pages (search did not return them).

## Documented facts used (all secondary)
- Hill oblong E-W, about a mile by half a mile; parapets nearly 4 miles (Cunningham).
- Seven gates from the base: Alam (AH 1084 / AD 1673), Ganesh, Chandi (Chau-burji), Budh-bhadr, Hanuman, Lal, Bara Darwaza (Samvat 1691 / AD 1634); under Hindu rule only six (Cunningham).
- Chandela capital from about 998; Aibak's siege 1202-03; British took the fort in 1812 and 4 May 1858 (Wikipedia).

## Inferred
- Era outlines for 1201 and 1673 are the present OSM outline carried back (ev inferred). Nothing dates the mapped walls, so they are left out of the historic eras.

## Plans and images found
- Commons search (data/plans/search/kalinjar.json) lists "File:Panorama of the Fort, Kalinjar. Temple in foreground with sketch of plan..jpg" (public domain per the search record). LEAD ONLY: not downloaded, not read, not registered. If its sketch plan has three common points with the OSM geometry it could earn T2 (partial).
- Also listed, not used: Imperial Gazetteer of India vol. 14 (Hunter, public domain), Gazetteer of Territories under the East India Company vol. 3 (Thornton, public domain), Historical atlas of India (Joppen, public domain): gazetteer text only, no plan found in them. About 40 Commons photographs of Neelkanth temple, Venkat Bihari temple, Patthar Mahal mosque, Chaubey Mahal, Koti Tirth, Bada Darwaza (licences per the search file; not used, no pixels shipped).

## Constructed layer basis
- Rampart runs on the mapped outline inside the grid, 6 m high, 4 m thick, merlons. Basis: Cunningham's parapet circuit (nearly 4 miles) and the cliff-ringed hilltop. Height is an assumption: no source read gives a wall height.
- Three eras (c. 1201, 1673, today); constructed layer shown with the first two and today.

## Not drawn and why
- The seven gates, Parmal and Aman Singh gates: the ascent and the outline run beyond the +-450 m grid and no gate is mapped; the Hill Road only meets the outline outside the grid.
- Nilakantha cave temple and octagonal mandapa, Koti Tirth and the other tanks, Raja Aman Singh Palace, Rani Mahal, Rang Mahal, Islam Shah mosque, Kal Bhairava: described, but no source position can be tied to the grid or to a named OSM feature. The mapped ponds and ruins are unnamed, so no name is assigned.
- Bastions: no source read describes bastions; none invented.

## Missing evidence for T2
A plan (the Commons panorama sketch, an ASI plan or a Cunningham survey plate) with at least three points matching OSM; terrain covering the whole hill; names for the mapped ruins, ponds and buildings; wall heights; gate positions.

## Sources
See "Written sources read" above; OSM ways cited by id; Terrarium DEM.

## Earlier passes
None for this id. The earlier generated scene (makeFort, bundelkhand.js, "Hill fort, inferred prototype", based on Banda district pages) is preserved as `kalinjar-hand`.
