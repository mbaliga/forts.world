# Mahur Fort (Nanded district, Maharashtra): research pass, 2026-12-07. Status: BLOCKED

## Site check (why nothing was built)
Base trace `data/traces/mahur-fort-q96391538.trace.json`: 400 x 400 m window (bounds -200..200, 5 m terrain stride), centred on the ledger point 19.835972, 77.925694, which is the coordinate Wikipedia gives for the fort. Elements: five roads only (road-0 runs about 3 km south and leaves the window; road-1 to road-4 are short). There is no outline, no wall, no building, no marker, no site polygon, and `site` is null. Nothing in the trace is fort geometry, so a constructed layer would have no mapped basis and the whole fort would be invented.

The window is also far too small. Wikipedia (below) gives a circumference of six miles (about 9.7 km) over two adjacent hills; the fort is on the order of 2-3 km across. The tracer's fetch radius must be roughly 2.5 km to cover it. The centre is also uncertain: durgbharari.in puts the fort about 8 km from Mahur village, while Wikipedia's point is near the village. The centre must be checked against a mapped fort outline or the hill before the next fetch.

## Fetch request needed
- Centre: confirm first (fort hill versus village); start from 19.835972, 77.925694 and look for an OSM historic=fort / castle way or relation in that area.
- Radius: at least 2.5 km (terrain grid and OSM features), to include both hills and the Injala tank between them.
- If OSM has no outline, the fort needs a plan or survey before any T1 is meaningful.

## Written sources read
- Wikipedia "Mahur Fort" https://en.wikipedia.org/wiki/Mahur_Fort (CC BY-SA; facts paraphrased only; the fetch returned a stored copy, retrieved 2026-09-04).
- Durg Bharari "Mahurgad" https://durgbharari.in/mahurgad/ (secondary trekking site; copyright not stated; facts paraphrased only; stored copy retrieved 2026-11-17; it contradicts itself on height, 1880/2600/2650 ft, so treat details with caution).
- Search results only (not fetched): nanded.gov.in tourist page, maharashtratourism.gov.in, Outlook Traveller "Mahurgad" article.

## Documented (secondary sources, no positions)
- Hill fort over two adjacent hills, circumference about six miles, the Painganga river flowing around the hill; height listed about 2,650 ft (Wikipedia).
- Main entrance Hathi (Hatti) Darwaza, a lofty gate wide enough for a rider on an elephant, facing north; other gates face west, north and east; two main entrances (north and west). Massive bastions: 19 are claimed (Durg Bharari).
- Double ramparts on the north and west sides, limestone and brick of different periods (Durg Bharari).
- Mahakali bastion (highest point, about 40 ft, double ramparts); Nishan bastion (about 60 ft, upper part fallen) with a ruined mosque; Hawa Mahal and Rani Mahal ruins; a 12 ft palace or ammunition store with twelve arches; Chini Mahal, granaries, cisterns, causeways; Injala or Brahmatirth tank between the hills; Dukkar Fort (Machi) with two mosques; Mahakali temple near the entrance; the Renukadevi temple on a hillock about 2 km away (Wikipedia and Durg Bharari).
- Dates are inconsistent between the two sources (Wikipedia: Bahmani 1358, 1428, Ahmadnagar 1527, Mughals 1617, Nizam from 1724 to 1948; Durg Bharari: Bahmani attack 1350, capture 1422, Akbar 1529, Nizam until independence). Do not draw eras from them without a better source.

## Inferred
Nothing. No element was written.

## Plan and photo leads for a later T2
None found. Lead only: ASI / Maharashtra State Archaeology Department listings and the Hyderabad State gazetteer (archive.org); search Commons for "Mahur Fort" or "Mahurgad" plan and photos (not reachable from the sandbox, so licences unchecked).

## Missing
Mapped outline or wall line, a plan with the bastion and gate positions, wall heights, a verified fort centre, and consistent dates.

## Sources
Wikipedia and Durg Bharari pages above; OSM / Terrarium via the base trace (five roads only).
