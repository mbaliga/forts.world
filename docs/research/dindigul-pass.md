# Dindigul Rock Fort (Malaikottai, Tamil Nadu) - research pass 2

Site id `dindigul`, 10.361 N 77.962 E. Tier reached: T1 (outline + mapped wall line) with a schematic constructed layer. Curation: `tools/trace/curation/dindigul.mjs`; level `src/levels/dindigul-t1.js`; the earlier generated scene is kept as `src/levels/dindigul-hand.js`.

## Mapped (OSM / terrain)
- Outline OSM way 555498571 (historic=castle, Wikidata Q3534110), 16 points, about 390 x 410 m.
- One 66-point wall line, OSM way 823696557, along the north and west edge of the rock (about 600 m); two cliff lines; two cannon nodes (11294844218, 11294844219) near the north-east; three small buildings, several tanks/water polygons and unnamed zones. None of these is named or tagged with a date.
- Terrarium DEM: 262.6 to 362 m over the 706 m window, so the rock stands about 85 m (280 ft) above the plain, which fits the TN Urban Tree figure, not the 900 ft of Wikipedia. The window (353 m radius) covers the whole outline; the foot fort is not in it.

## Written sources read this session
- Wikipedia, "Dindigul Fort", https://en.wikipedia.org/wiki/Dindigul_Fort
- TN Urban Tree, "Places of Interest" (Dindigul), https://www.tnurbantree.tn.gov.in/dindigul/places-of-interest/
- Dindigul district site, "History", https://dindigul.nic.in/history/
- ASI Chennai Circle, "Trichy sub-circle monuments sites" (PDF), https://www.asichennai.gov.in/downloads/trichy-sub-circle-monuments-sites.pdf : lists only "Fort on rock (Dindigul Fort)", Pallapatti, Dindigul; no description.
- Search also returned (not read): Military Wiki, Wikiwand, indianetzone, ancient-history-sites.com, an inkl.com article, a tamilnadu-favtourism blog.

## Documented facts
- Hill fort built 1605 by Muthu Krishnappa Nayak (ruled from 1602), with another fort at the foot (Wikipedia, district site). TN Urban Tree: begun 1605, completed 1623-1659 under Thirumalai Nayak.
- Walls: cemented double walls against heavy artillery; cannons at vantage points; arms store with vent holes and a sloping roof; rainwater reservoirs using the slope; 48 rooms used as cells; a kitchen, a stable, a commanders' hall; an abandoned temple at the peak (Wikipedia).
- Mysore took Dindigul 1742; Hyder Ali 1755; Purshana Mirsaheb strengthened it in 1777; in 1784 Tipu's commandant Syed Ibrahim added rooms and repaired the walls (TN Urban Tree). Tipu crowned 1788 (Wikipedia, district site) or ruler 1784-1790 (TN Urban Tree).
- British: James Stewart 1790; cession 1792; in 1798 cannons and sentinel rooms at each corner; army garrison 1798-1859. ASI fenced and refurbished it in 2005.

## Inferred
- Wall height 8 m and thickness 4 m on the constructed rampart (rule of thumb, no source). Corner positions of the 1798 sentinel rooms (four outline vertices stand in). Historic eras carry the mapped lines back unchanged.

## Plans and images found (Commons search, `data/plans/search/dindigul.json`; nothing downloaded)
- "Historical Records of the Survey of India Vol.-3.pdf", Col R H Phillimore, CC BY-SA 4.0: not usable (SA).
- "Selective views in Mysore, the country of Tippoo Sultan" (Home / Bowyer), public domain: a book scan, not opened; it may hold a view of Dindigul (unverified).
- Public-domain book scans (Hamilton East-India Gazetteer, Rennell Memoir, Wilks Historical Sketches, Welsh Military Reminiscences, Mackenzie Sketch of the War with Tippoo, Madras medical topography reports): text sources, not read; any plan inside is unchecked.
- Photos "Dindigul fort with city in background.jpg", "Dindigul fort view from back.jpg" (Nandhakumar790, CC BY 4.0) and "Dindigul fort.jpg" (Rkarthick937, CC BY-SA 4.0, not to be used for pixels): not downloaded or read.
- No plan was downloaded, so none was registered; no plan-labelled element is on the documented layer. Tier stays T1.

## Constructed layer basis
- Rampart (c-wall) on the mapped wall line, eras 1605 to today, schematic, 8 m assumed; replaces the mapped wall in the built view. Basis: double walls built 1605 and repaired 1784.
- Four sentinel rooms (c-sentinel-1..4), eras 1798 and today, 5 m assumed, at outline vertices. Basis: British sentinel rooms at each corner, 1798.
- Eras: 1605, 1784, 1798, today.

## Not drawn and why
- Gates (no source names or places one), bastions (none described), the foot fort (no outline), arms store, reservoirs, stable, 48 rooms, commanders' hall, summit temple, Abirami Amman Kalaheswarar temple, Begambur tomb (no positions). Cannons stay as the two mapped markers only.

## Missing evidence for T2
- An ASI or British-era plan of the rock and the foot fort with gate and building labels, or dated views (British Library, the Home/Bowyer Mysore views volume to check), plus a spot-height or wall-height source. The conflicts in pass 1 (rock height 900 vs 280 ft; British takeover 1790/1792/1799; Tipu's reign) stand; the DEM supports about 280 ft.

## Earlier passes

### Pass 1 (research only, before any geometry)

Site id `dindigul`, ledger batch 19, alpha-D batch #1, 10.361 N 77.962 E. Status: research pass only. No geometry, plan or photo has been fetched, so nothing is traced and the tier is still below T1.

## Documented (secondary sources, not drawings)

Sources: [Wikipedia, Dindigul Fort](https://en.wikipedia.org/wiki/Dindigul_Fort); [TN Urban Tree, Dindigul places of interest](https://www.tnurbantree.tn.gov.in/dindigul/places-of-interest/).

- Granite rock fort ("Malaikottai"). Wikipedia gives circumference 2.75 km and says the walls are cemented double walls built against heavy artillery. Wikipedia places the rock at 900 ft (270 m); see conflict 1.
- Madurai Nayak foundation: Muthu Krishnappa Nayak, 1605, with a second fort at the foot of the hill. TN Urban Tree says completed 1623-1659 under Thirumalai Nayak.
- Mysore period: Mysore took Dindigul in 1742; Hyder Ali sent in 1755; governor Purshana Mirsaheb strengthened the fort in 1777; TN Urban Tree says Tipu's commandant Syed Ibrahim added rooms and strengthened walls in 1784. Tipu's rule is dated 1784-1790 (TN Urban Tree) or crowned 1788 (Wikipedia).
- British: Wikipedia gives control from 1790 (James Stewart), 1792 (Tipu's cession) and 1799 in different places. The army garrisoned it 1798-1859; sentinel rooms at each corner in 1798.
- Interior features named by Wikipedia: arms and ammunition godown with vent holes and a sloping roof, rainwater reservoirs using the slope, 48 rooms formerly used as cells, a kitchen, a horse stable, a commanders' meeting hall, cannons at vantage points, and a ruined temple on the summit. The tomb of Ameer-um-Nisha Begam (Begambur) is also named.
- ASI-protected; fenced and refurbished in 2005; currently under renovation per Wikipedia.

## Conflicts

1. Rock height: 900 ft / 270 m (Wikipedia) versus 280 ft (TN Urban Tree). A factor of about 3.2. The 280 ft figure is more plausible for a rock rising above the town plain, but neither is a survey figure, so no elevation is drawn from either. Use the DEM and a spot-height source.
2. Foundation: "16th century" in Wikipedia's lead versus 1605 in its body and infobox. Treat 1605 as the working date.
3. British takeover: 1790, 1792 or 1799. Era boundaries for T3 need a dated primary source before they are fixed.
4. Tipu's reign: crowned 1788 (Wikipedia) versus 1784-1790 (TN Urban Tree).
5. Wikipedia calls the fort "also the Abirami Amman Kalaheswarar Temple". That is a temple name, not the fort; the relation of the temple to the walls is not documented here.

## Not found

- No site plan, ASI drawing or orthophoto located. No wall height, bastion count or gate positions from any source. Per standing rules no gate is placed and no wall elevation is invented until a plan gives them.
- The positions of the magazine, reservoirs, stable and the 48 rooms on the rock are not documented.
- The lower (foot) fort is mentioned but its outline is not documented.

## Needed for T1 / T2

- T1: OSM outline and Terrarium DEM. The sandbox cannot reach Overpass, so `dindigul:1000` is on the `fetch-geometry` request at the head of `data/geometry/REQUEST.txt`.
- T2: ASI Chennai Circle plan or conservation drawing, or dated photographs (British Library 19th-century views of Dindigul are a likely lead).
- T3 eras to try: 1605-1659 Nayak, 1784 Mysore works, 1798-1859 British garrison, today.
