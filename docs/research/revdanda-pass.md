# Revdanda (Portuguese Chaul): research pass

Daily run 2026-12-05, site id `revdanda`. Tier reached **T1 + constructed (schematic)**, status `needs-plan`. Curation: `tools/trace/curation/revdanda.mjs`; trace: `src/levels/revdanda.trace.js`; level: `src/levels/revdanda-t1.js`; earlier generated scene kept as `src/levels/revdanda-hand.js` (re-exports `revdanda` from `revdanda.js`, id `revdanda-hand`).

## Mapped (OSM and terrain)
Seven elements: fort outline and wall line (OSM way 658563498, historic=fort, Q24909257, about 716 x 552 m, a site boundary and not a survey), coastline (way 620766380), sea polygon, and three roads. Road way 104841417 (tertiary) crosses the outline twice, at about (28, 215) in the north and (147, -248) in the south (local metres, +x east, +y north). Terrain is Terrarium z15 (about 30 m, smoothed), so shore, creek and the old moat line are not resolved.

## Written sources read (this session)
- Wikipedia, "Revdanda Fort" https://en.wikipedia.org/wiki/Revdanda_Fort
- Wikipedia, "Revdanda" https://en.wikipedia.org/wiki/Revdanda
- Wikipedia, "Siege of Chaul (1570-1571)" https://en.wikipedia.org/wiki/Siege_of_Chaul_(1570%E2%80%931571)
- HPIP, "Chaul [Revdanda Fort]" https://hpip.org/en/Contents/Place/419
- Colonial Voyage, "Chaul a Portuguese town in India" https://www.colonialvoyage.com/portuguese-chaul/
- Live History India, "Chaul: Maharashtra's Medieval Port" https://www.livehistoryindia.com/story/places/chaul-konkans-great-historical-port
Not fetched (search did not return it): the Kolaba Gazetteer page cited by the earlier pass. Other search hits (academia.edu paper on Portuguese forts Bacaim to Chaul, durgbharari.in, travel blogs) were not read.

## Documented facts
- Revdanda stands at the mouth of the Kundalika; the Alibag-Murud road passes through the fort; the main entrance is on the south side; three sides were guarded by creek water (Wikipedia, Revdanda Fort).
- First Portuguese settlement 1521; first fort authorised 1521 and ready 1524 (HPIP, Live History); Wikipedia "Revdanda" dates the square stone fortress Santa Maria do Castello to October 1531 (a dating conflict, kept as stated in the era note).
- The original fort was a small square of about 2,500 square metres, walls about 4.5 m thick, at the south-south-east end beside the factory and beach, with turrets at three of four corners (one a keep); the fourth went when the parish church was enlarged (HPIP). A shield wall about 2.5 m thick ran from it east to the estuary, contracted to 1531 (HPIP).
- The bastioned perimeter was raised in the last decades of the 1500s and improved until 1740; it had two access points, a sea gate and a land gate; the enclosed area more than doubled the older one (HPIP). Colonial Voyage names the Porta do Mar. Live History says both gates survive with a crest and projecting crown.
- A 1558 treaty barred walling the town; during the 1570-71 siege moats, trenches and earthen walls were built, "bastions every 200 metres" (Wikipedia, Siege of Chaul). Town walled afterwards.
- Churches and convents: Our Lady of the Sea (mid-1530s, outside the fort's SE corner), Dominicans 1549, Franciscans 1561-64, Jesuits 1580, Capuchins 1584 (north, with an advance line), Augustinians 1587 near the Land Gate, Misericordia; Church of St Barbara in the south of the walled area, its bell tower the main survivor (HPIP, Wikipedia, Live History).
- Maratha rule from 1740 (Treaty of Poona), British 1818.

## Inferred
The sea gate is the south crossing of the mapped road and the land gate the north one (south = main entrance and the beach end; two crossings, two gates). The castle square position (150, -205) is an assumption near the south crossing. Sources disagree on the moat (Wikipedia: creek as natural moat; HPIP and Live History do not mention one).

## Plans and images found
`data/plans/search/revdanda.json` (Commons search, nothing downloaded). Considered, not registered:
- Admiralty Chart No 773, "Plan of Choul on the Malabar Coast with the Drake's Track 19 July 1764" (Dalrymple, HM Admiralty, 1775), Commons TIFF, public domain. About 1:45,000, far too small a scale to place gates or bastions; not registered.
- "Plan of Surat river, 1750 ... Plan of Choul ..." (Dalrymple; Russell, engraver), two BnF Gallica copies on Commons (btv1b85931373, btv1b53258305f), public domain; same chart, same limit.
No downloaded plan, no registration, so no T2. No pixels are used.

## Constructed layer basis
Eras `1531` (square castle, three turrets, SE corner left empty), `1600` (castle plus town wall on the mapped outline, 2.5 m thick, 8 m assumed; angular bastions at 200 m spacing from the siege-works figure, 9 m assumed; sea and land gate cuts with flanking towers, 11 m assumed), `today` (documented layer only). All heights are assumptions (no height figure was read); thicknesses are from HPIP.

## Not drawn and why
Shield wall and powder magazine (no position), factory and square, wooden predecessor fort, all churches and convents and the St Barbara bell tower (no mapped position), the northern Capuchin advance line, the moat (sources conflict, creek line unresolved), streets and houses, Morro de Chaul/Korlai (outside the outline).

## Missing evidence for T2
A registrable plan of the walled town (the Dalrymple chart is too small; a Portuguese or ASI plan, or the 1964 von Mitterwalner survey HPIP cites), surviving gate and bell-tower positions, wall heights, bastion sites. The terrain grid (900 m square) covers the whole outline (x -308 to 408, y -300 to 252).

## Earlier passes
`docs/research/revdanda-mapped-town-pass.md` (2026-11): replaced a generic fort blockout with a mapped baseline from OSM outline, coast and road 102722845/104841417 over coarse SRTM30 terrain, opened the wall at the two road crossings (illustrative 9 m), cited the Kolaba Gazetteer for a fortified town with churches, walls, gates and a northern moat, and reconstructed no buildings. That scene is `revdanda.js` (makeFort), still the registered level.

## Sources
OpenStreetMap contributors (ODbL); Terrarium tiles (AWS Open Data); the six pages above.
