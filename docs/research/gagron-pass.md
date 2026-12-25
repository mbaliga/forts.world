# Gagron Fort: research pass

Daily run, 2026-12-05. Site id `gagron`. Tier reached **T1** (status `needs-plan`) with a schematic constructed layer. Curation: `tools/trace/curation/gagron.mjs`; trace: `src/levels/gagron.trace.js`; level: `src/levels/gagron-t1.js`. The earlier generated scene is kept as `src/levels/gagron-hand.js` (re-exports `gagron` from `rajasthan-landscapes.js`, id `gagron-hand`).

## Mapped (OSM and terrain)
Outline is OSM way 254041048 (historic=fort, Q16891508): a long, narrow area about 900 m along the NW-SE axis between the rivers. Five short mapped wall ways (139084826, 254041050, 254041051, 254041052, 254041056), one unnamed road, and the mapped Ahu and Kali Sindh water and waterways. 11 elements. The outline is a fort-area boundary, not a surveyed wall circuit. Terrain is Terrarium z15 (about 30 m, smoothed), so the river cliff is not resolved. No gate, tower or building is mapped.

## Written sources read (this session)
- "Gagron Fort", Wikipedia, https://en.wikipedia.org/wiki/Gagron_Fort
- "Gagron Fort: A Hill-and-Water Fortress in Rajasthan, India", ancient-history-sites.com, https://www.ancient-history-sites.com/?p=123690
- "Gagron Fort: the fort without a foundation", Outlook Traveller, https://www.outlooktraveller.com/amp/story/explore/culture/gagron-fort-the-fort-without-a-foundation
Search also returned UNESCO (whc.unesco.org/en/list/247, nomination 247rev.pdf), Lonely Planet and Wikipedia battle articles; not fetched.

## Documented facts (secondary sources)
- Hill-and-water fort ("Jaladurg") at the Ahu and Kali Sindh confluence in the Mukundara hills; water on three sides, a moat on the fourth.
- Three ramparts (most forts have two); two main entrances, one facing the river and one the hill road.
- Walls about 10-15 m high and circular towers about 25 m (ancient-history-sites.com).
- Founding is disputed: Raja Madho Bhil, or Bijaldev Singh Dod (Parmar) in the 12th century; parts possibly 7th-14th century. The Khichi held it about 300 years.
- Hoshang Shah of Malwa attacked in 1423; Achal Das Khichi died fighting and jauhar followed. Mahmud Khalji took it in 1444; Rana Sanga defeated Mahmud Khilji II there in 1519; later Sher Shah and Akbar held it.
- Named sites with no position: Ganesh Pol, Bhairavi Pol, Kishan Pole, Nakkarkhana, Diwan-i-Aam, Diwan-e-Khas, Zenana, Madhusudan temple, Rang Mahal. Palace buildings (Shish Mahal, Mardana Mahal) and Madan Mohan temple are 18th-19th century. The Mitthe Shah dargah is just outside; Pipaji's monastery is across the confluence.
- UNESCO Hill Forts of Rajasthan, inscribed 2013.
Outlook Traveller gives the 1519 battle as "1951", an evident error, and ancient-history-sites gives a different area figure; neither was used.

## Inferred
The present outline is assumed unchanged back to c. 1423 (carried back, ev inferred).

## Plans and images found
`data/plans/search/gagron.json` (Commons): Gagron fort submerged.jpg, Natural creation.JPG, Mighty gagron.JPG, Gagron fort.JPG (all Siddharth 36, CC BY-SA 3.0; photos, not plans, not used), Historic heritage sites of Rajasthan with GPS coordinates.jpg (Ms Sarah Welch, CC BY-SA 4.0; a state map, not used), Weckerlin djvu and Vaudevilles pdf (public domain, unrelated books). No plan downloaded (`data/plans/gagron/` absent). The UNESCO nomination maps were not read. Nothing registered, so no T2.

## Constructed layer basis
Rampart on the mapped outline, 12 m (inside the 10-15 m range). Round towers every 110 m, r 6 m, 25 m high (the written figure); spacing and radius are assumptions. Eras: 1423 (Khichi fort, Hoshang Shah attack) and today. All elements `ev: schematic`.

## Not drawn and why
Second and third ramparts and the moat (no position); both entrances and the named pols (no mapped gate, no position, so none is cut); palaces, temples, dargah, Pipaji monastery (no positions); the 93.6 m river cliff (the DEM is smoothed and the figure is unverified).

## Missing evidence for T2
A plan or ASI/UNESCO nomination map (it may be in 247rev.pdf) showing the three ramparts, gates, towers and buildings; wall and tower positions; the gate locations.

## Sources
OpenStreetMap contributors (ODbL); Terrarium terrain (AWS Open Data); the three pages above.
