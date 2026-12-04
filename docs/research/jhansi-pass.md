# Jhansi Fort: research pass

Daily run 2026-12-05, site id `jhansi`. Tier reached **T1** (status `needs-plan`) plus a schematic constructed layer. Curation: `tools/trace/curation/jhansi.mjs`; trace: `src/levels/jhansi.trace.js`; level: `src/levels/jhansi-t1.js`; older generated scene kept as `src/levels/jhansi-hand.js` (re-exports `jhansiFortScene` from `bundelkhand-khandesh.js`, a makeFort scene, id `jhansi-hand`).

## Mapped (OSM / terrain)
- Outline: OSM way 1364324291 "Jhansi Fort Grounds" (historic=castle), about 550 m across: a grounds boundary, larger than the 312 x 225 m fort the written sources give.
- Four wall ways 447703342-5 (fragments; together they enclose the inner fort). Markers: Jhansi Fort (node 4158916491), Gulam Gaus Khan Samadhi (12633930452), Panch Mahal (12633930453), Jumping Point (12634047844, historic=pillory).
- Terrarium z15 terrain, window +-428 m (covers the fort and the grounds; modern auditoria and craft-mela ground to the south are in the base trace, unchanged).

## Written sources read
- Jhansi district, "Jhansi Fort", https://jhansi.nic.in/?p=23776: Bir Singh Ju Deo of Orchha (1606-27), Bangra hill, Balwantnagar; ten gates, nine listed; Karak Bijli tank, garden, Shiv temple, mazars.
- Incredible India, "Jhansi Fort", https://www.incredibleindia.gov.in/en/uttar-pradesh/jhansi/jhansi-fort: about 15 acres, 312 x 225 m, granite, walls 16-20 ft thick, ten gates incl. Bhanderi; Karak Bijli cannon; jumping point; Ganesh temple.
- housing.com, "Jhansi Fort", https://housing.com/news/jhansi-fort: possibly built c. 1613; moat on two sides; Karak Bijli (Ghulam Gaus Khan), Bhawani Shankar (Moti Bai); British rebuilt Panch Mahal's eastern support and added a floor; Peshwa 1728, Naroshankar's Shankargarh extension from 1742; 1858 capture; Rani Mahal late 19th c.
- "Siege of Jhansi" (FIBIS wiki), https://wiki.fibis.org/w/Siege_of_Jhansi: siege 21 March-3 April 1858; breach by 30 March (its text is inconsistent on the year).
- Sepoy War account, Chapter XXVI, https://www.ibiblio.org/hyperwar/WH/XIX/India-1857/Sepoy-26.html: fort on a rock forming one side of the city; city wall 6-8 ft thick, 18-30 ft high with flanking bastions; storm at 3 a.m. on 3 April.
- Wikipedia "Siege of Jhansi" was read (siege dates differ between sources: 24 March-5 April). Wikipedia "Jhansi Fort" fetch was refused (permission not answered); not used.

## Documented facts
Builder, hill, 1606-27 reign, ten gates (nine named), area and dimensions, wall thickness, named features inside, 1858 siege. Dates disagree (capture 3, 4 or 5 April); the note uses "March-April 1858" and 4 April only as one source's figure.

## Inferred
Present mapped lines assumed unchanged back to 1613 and 1858 (marked carried back, inferred).

## Plans and images found
`data/plans/search/jhansi.json` has 115 Commons results; none is a fort plan or an 1858 siege plan. Nothing was downloaded. Leads (not registered, not used):
- "The History of the Indian Revolt ... with Maps, Plans and Wood Engravings" (Dodd, IA dli.granth.70547 and dli.granth.185), public domain: may hold an 1858 Jhansi siege plan; page not located. Lead for T2.
- "Constable's hand atlas of India" (Bartholomew), public domain: regional maps only.
- "Panch Mahal, Jhansi Fort.jpg" (Lockdownlover) and "Kadak Bijli.jpg", CC BY 4.0: photos, not traced. Other photos (Kraj..., LoveBharat, Jain.rahul.iitr, Sk Yease, Ppan279) are CC BY-SA 3.0/4.0: not used.

## Constructed layer basis
Rampart on the four OSM wall lines, 5.5 m thick (middle of 16-20 ft), 9 m high (assumed; upper end of the town-wall height from the Sepoy War account as analogue). Panch Mahal block 14 x 10 m, 12 m, at its OSM marker, in the 1858 and today views only. Eras 1613, 1858, today.

## Not drawn and why
Ten gates (no position tied to a mapped feature; the walls therefore enclose the markers without an opening, flagged "sealed enclosure (allowed)" by the smoke test), fort bastions (none described for the fort), moat, 22 supporting structures, Karak Bijli, Bhawani Shankar, Rani Mahal, temples, Shankargarh, city wall, siege breach and batteries (no positions).

## Missing evidence for T2
A plan or ASI/survey drawing of the fort or an 1858 siege plan (check the Dodd volumes above) with gates, bastions, Rani Mahal and temples; wall heights; the full wall circuit.

## Sources
OpenStreetMap contributors (ODbL); Terrarium (AWS Open Data); the pages listed above.
