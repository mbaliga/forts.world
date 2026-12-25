# Amer (Amber) Fort: research pass

Daily run 2026-12-05. Site id `amer` (OSM relation 2591473, Q456817). Tier reached **T1** (status `needs-plan`) plus a schematic constructed layer. Curation: `tools/trace/curation/amer.mjs`; trace: `src/levels/amer.trace.js`; level: `src/levels/amer-t1.js`; earlier generated scene kept as `src/levels/amer-hand.js` (re-exports `amer` from `amber-jaigarh.js`, id `amer-hand`).

## Earlier passes
This note replaces research pass 1 (batch 18, no web sources read). Pass 1 pointed to `docs/research/amer-maota-kund-mapping.md` (Maota Lake relation 15961875, Kesar Kyari island way 192118827, Panna Meena ka Kund way 410063780, Jaleb Chowk way 521281126, Old Amer houses; not in this trace, which is clipped to the 1,800 m-radius OSM fetch's palace window) and `amer-diwan-aam-form-registration.md`, plus TTU Archimage item 18429 (not opened).

## Mapped (OSM and terrain)
Palace-fort outline (relation 2591473, about 250 x 250 m extent along a NE-SW ridge), about 30 wall ways on the ridges (some run hundreds of metres beyond the terrain grid and were clipped to it), nodes Sheesh Mahal, Sun Gate (inscription "Suraj Pol"), Moon Gate ("Chand Pol"), Ganesh Pol, two cannons and a shrine, the Baradari and Bhairav Gate footprints, the Kesar Kyari wall, the Sri Jagat Siromaniji temple, and the road to Jaigarh Fort. Terrain: Terrarium z15 (~30 m, smoothed), so scarps and the Maota Lake basin are not resolved. No water body is mapped in the window.

## Written sources read
- Wikipedia, "Amer Fort", https://en.wikipedia.org/wiki/Amer_Fort (secondary).
- Wikipedia, "Hill Forts of Rajasthan", https://en.wikipedia.org/wiki/Hill_Forts_of_Rajasthan (secondary).
- Britannica, "Amer", https://www.britannica.com/place/Amer-India.
- History Hit, "Amer Fort", https://www.historyhit.com/locations/amer-fort/ (popular).
- Not read: UNESCO page whc.unesco.org/en/list/0247 (fetch failed, client error).

## Documented facts (paraphrased)
- Wikipedia: construction from 1592 by Man Singh I; his palace completed in 1599 after about 25 years; Jai Singh I expanded it in the early 1600s; later rulers added over about 150 years; capital moved to Jaipur under Sawai Jai Singh II in 1727. Britannica gives palace work from about 1600 and residence until 1728.
- Large ramparts, a series of gates, cobbled paths above Maota Lake (the main water source); a subterranean passage to Jaigarh Fort is reported. No wall length or height is given in any page read.
- Suraj Pol: main entrance, faces east, processions. Ganesh Pol: three levels, frescoed, with the Suhag Mandir above, ordered by Mirza Raja Jai Singh (1621-27). Lion Gate (zigzag) and Jaleb Chowk by Sawai Jai Singh (1699-1743). Diwan-i-Aam with 27 colonnades. Sheesh Mahal: glass-inlaid mirror palace, with conflicting dates on the page. Sukh Niwas with a water channel. Kesar Kyari garden beside the lake (Mirza Raja Jai Singh, 1623-68).
- UNESCO inscription 2013 (Hill Forts of Rajasthan, ref. 247).

## Inferred
Historic eras 1599 and 1727 carry only the mapped outline, wall lines and gate/monument nodes back (ev inferred): no earlier plan was read. Chand Pol appears only as an OSM node; none of the pages read describes it.

## Plans and images found
`data/plans/search/amer.json` (Commons search) holds no usable plan of Amer: results are unrelated PDFs or photographs. Photographs considered and not used (no pixels shipped, no registration possible): "Amber Palace-Kesar Kyari Garden VJC-20131017.jpg" (D. Villafruela, CC BY-SA 3.0), "Amer Fort - Ganesh Pol (2022)" img 01-03 (Chainwit., CC BY 4.0), "Amer Fort Garden.jpg" (CC0), "AMER FORT JAIPUR, RAJASTHAN (INDIA).jpg" (Suresh Maharshi, CC0), "Amber Fort, Le fort d'Amber (Rajasthan) India 2012.jpg" (J.-P. Dalbera, CC BY 2.0), many CC BY-SA 4.0 photos (Jakub Halun, Virusism, Sourabh.biswas003; not usable). "The Jaypur-Amber family and state" (Stratton, public domain) and ASI reports (Cunningham, public domain) exist on Commons as PDFs but were not read for a plan. No plan was downloaded, so no registration was attempted: T1.

## Constructed layer basis
Rampart on the OSM outline (9 m assumed: no source gives a height) and ridge walls on the mapped wall lines (5 m assumed); Suraj Pol opening with a tower pair at its OSM node (12 m, kiosks, schematic); Ganesh Pol block (12 m = 3 levels x 4 m assumed) and Sheesh Mahal block (10 m assumed) at their OSM nodes, in the 1727 era only. Block sizes and rotations are assumptions.

## Not drawn and why
Bastions (no written description read), Chand Pol towers, Lion Gate, Tripolia Gate, Jaleb Chowk, Diwan-i-Aam, Sukh Niwas, Man Singh Palace courts, temples, Maota Lake and Kesar Kyari garden, the Jaigarh passage: no source position tied to a mapped feature.

## Missing evidence for T2
A registered plan of the palace courts and gates (ASI or Archnet drawing, public domain or CC BY), measured wall heights, Maota Lake level and survey line of the ramparts.

## Sources
OpenStreetMap contributors (ODbL); Terrarium terrain tiles (AWS Open Data); the four pages above.
