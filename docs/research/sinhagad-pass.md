# Sinhagad (Kondhana): research pass 2 (2026-12-05)

Tier now: **T1 + constructed (schematic)**, status `needs-plan`. Curation: `tools/trace/curation/sinhagad.mjs`; level `src/levels/sinhagad-t1.js`; earlier generated scene kept as `src/levels/sinhagad-hand.js` (re-exports `sinhagad` from `sahyadri-core.js`, id `sinhagad-hand`).

## Mapped (OSM / terrain)
- Outline: OSM way 126392859 (historic=castle), a site boundary about 1.3 km across, not a wall survey. It runs east beyond the 450 m terrain grid (a tail along the Pune-side ridge), so it is clipped to the grid and closes by a chord.
- OSM node 2165009895 "Sinhagad Fort" at the plateau; OSM node 3721058066 "Kalyan Gate" (about 16 m from the outline); cliff ways 206491106 and 206491108; MTDC Resort (way 368256608, modern); footpaths and roads (clipped to the grid).
- Terrain: Terrarium z15, about 30 m SRTM-derived, so scarps are smoothed. DEM summit about 1,322 m, plateau 1,290 to 1,320 m (Wikipedia gives 1,317 m).
- Pune Darwaza has no mapped position.

## Written sources read (this session)
- Wikipedia, "Sinhagad", https://en.wikipedia.org/wiki/Sinhagad
- Wikipedia, "Battle of Sinhagad", https://en.wikipedia.org/wiki/Battle_of_Sinhagad
- Live History India, "Sinhagad Fort: The Lion Still Roars", https://livehistoryindia.com/story/monuments/sinhagad-fort-the-lion-still-roars
- Trek guide "Sinhgad" (oocities trekforts, a visitor page, secondary), https://www.oocities.org/trekforts/f_sinhgad.html
- Incredible India, "Sinhagad fort", https://www.incredibleindia.gov.in/en/maharashtra/pune/sinhagad-fort (almost no physical detail)
- Maharashtra Tourism, https://maharashtratourism.gov.in/?p=8211: only the first 100,000 characters read, no physical description found in them.

## Documented facts
- Summit 1,317 m, about 760 m above the ground below, about 28 km SW of Pune; the fort uses very steep slopes for defence (Wikipedia). A road reaches the top; a 2.7 km trail climbs about 600 m.
- Pune Darwaja NE and Kalyan Darwaja SE (Wikipedia). The trek guide calls Kalyan Darwaza the official main entrance, hidden from view, wide enough for an elephant, with steps down to Kalyan village and a very tall bastion of roughly 50 ft beside it. Pune Darwaja is reached by vehicle; a marble board behind it commemorates Tanaji Malusare and Rajaram.
- Structures listed without positions: stables, brewery, Kali temple, Kondhaneshwar temple, Tanaji memorial, Rajaram cenotaph, Tilak's bungalow, TV tower of 1973; Devtake tank (said to be about 900 years old) and Tanaji Kada (the cliff edge of the 1670 climb) per the trek guide; rock-cut water caves of the Satavahana period and, in 1876, a Jawahir Khana, Ratna Shala and Rajwada (Live History India).
- Dated events: Muhammad bin Tughluq 1328 after an eight-month siege; Shivaji 1647, 1656; Treaty of Purandar 1665 (fort to the Mughals); retaken 4 February 1670 by night climb with rope ladders (Battle of Sinhagad), Tanaji killed; Marathas 1693 (1 July per Live History India); Rajaram died 3 March 1700; Aurangzeb 1703; Marathas 1706; British siege 1817, surrender 1 March 1818 after howitzers, mortars and 18-pounders; India 1947.

## Inferred
- Wall line = clipped OSM outline; rampart height; gate width; Kalyan bastion side and radius. All labelled schematic.
- Eras 1670 and 1818 carry the mapped lines back unchanged (inferred, no earlier plan read).

## Plans and images found (data/plans/search/sinhagad.json)
- File:Sinhagad Fort Map.jpg, Debraj Rakshit, CC BY-SA 4.0: the only plan-like image; **not used**, not downloaded (licence forbids tracing).
- File:Sinhagad fort.jpg (Rayasalvi), File:View from Sinhagad Fort.jpg (Debraj Rakshit), Sinhagad Fort - Pune - Maharashtra 001-004 (Sachin Mahurkar), File:Sinhagad plateau.jpg (Sarang Anmulwar): CC BY-SA 4.0, not used.
- About 30 photographs by Suraj Digrase, CC0 (e.g. File:Sinhagad Fort (86386).jpg): considered, not read this pass; none is a plan.
- File:A walk along the fence (1589740490).jpg, Alosh Bennett, CC BY 2.0: not used.
- File:Sawmai Madhavrav Peshwa. vil. 1 (IA sawmaimadhavravp025417mbp).pdf, public domain: a Marathi-period book, not read for plans.
- No plan was registered: nothing downloaded, so T2 is not claimed.

## Constructed layer basis
Eras 1670, 1818, today. Rampart (6 m assumed) on the clipped outline, left open on the east where the Pune approach runs; Kalyan Darwaza opening at the OSM Kalyan Gate node (snapped to the outline); one Kalyan bastion of 15 m (about 50 ft, trek guide). Elements: `c-wall`, `c-gate-kalyan`, `c-bastion-kalyan`.

## Not drawn and why
Pune Darwaza (no mapped position; Wikipedia says NE only); temples, stables, brewery, tanks, memorials, bungalow (no position); the TV tower; the Kali temple; damage of 1818. A closed rampart all around the outline (the outline is a boundary, much of it steep hillside).

## Missing evidence for T2
A plan or survey with wall circuit, bastions, both gates, Devtake and the temples (ASI or Maharashtra Archaeology fort survey, Pune gazetteer, a PD or CC BY plan); wall heights; the Pune Darwaza position. Terrain grid covers 450 m radius: the outline extends to about 840 m east, so a base-trace radius of about 900 m is needed to cover the whole mapped outline.

## Sources
As listed under Written sources and Plans; OSM (ODbL); Terrarium.

---

# Earlier passes

Pass 1 (2026-11-15, no geometry then): read Wikipedia "Sinhagad" only. Recorded elevation 1,317 m vs ~1,312 m elsewhere (conflict, DEM used for terrain); gates Pune (NE) and Kalyan (SE) with no plan; structures without positions; ownership timeline (Nag Naik, Delhi Sultanate 1328, Bahmani, Ahmadnagar, Bijapur, Shivaji 1647/1649/1656, Mughals 1665, Marathas 1670, Mughals c.1689, Marathas 1693, Rajaram d. 1700, Aurangzeb 1703, Marathas 1706, British 1817, India 1947). Conflict noted: the 1670 retaking is given as March 1670 in one self-published source versus the night of 4 February 1670; pass 2 read the Battle of Sinhagad article (4 February). Wikipedia lists no bastions or tanks (absence is not evidence). Needed a plan and wall heights: still missing.
