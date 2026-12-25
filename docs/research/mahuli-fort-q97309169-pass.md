# Mahuli Fort: pass of 2026-12-06 (blocked: base trace is not centred on the fort)

## Site check (fails)
- Base trace origin and ledger point: 19.48135, 73.249272. Terrain grid is 81 x 81 at 5 m (+-200 m), heights 564 to 786 m (Terrarium).
- Wikipedia gives the fort at 19.4794792, 73.2382754 (about 1.15 km west of the ledger point) and the summit at 2,815 ft (about 858 m). The grid maximum is 786 m, so the summit plateau is not in the grid.
- The only OSM fort object in data/geometry is a node (historic=fort, "Mahuli Fort") about 38 m east and 987 m north of the origin: also outside the grid, and not at the Wikipedia point. The two public positions disagree by roughly 1 km and neither lies inside the grid.
- No closed outline is mapped. Inside the grid there is only OSM path 1150661643 (46 to 208 m east of origin, a trail on the lower slope). The cliff way and the other paths, including "Hanuman Darwaza" (OSM way 1453265969, which starts at the grid edge), run thousands of metres beyond it.
- Decision: the constructed layer cannot honestly be placed (any rampart in this grid would sit on a hillside, not on the fort). No curation, trace.js or t1 level was built. Earlier passes: docs/research/mahuli-pass.md (2026-11-14, research pass 1) and the auto-T1 of 2026-11-16.

## Written sources read
- Wikipedia, Mahuli: https://en.wikipedia.org/wiki/Mahuli (open Shiva temple, one small perennial cistern, three caves, stone arch "Kalyan Darwaja" with broken dome, 2,815 ft; history 1635-36, 8 Jan 1658, 1665, Feb 1670, 16 Jun 1670, until 1817; 2015 restoration plan).
- durgbharari.in, Mahuli: https://durgbharari.in/mahuli/ (2,615 ft there; three forts across a ravine, Palasgad north and Bhandargad south; main gate cut in rock flanked by bastions with collapsed arch; guard porches; cistern in front of the gate; rock-cut cistern inside; Hanuman Darwaza at the east end with iron ladders; Namazgir with west wall and two arches; Shiv temple with three walls on a quadrangular base; stone mansion base about 6 ft high; north gate collapsed; Vandre khind gorge).
- Indianetzone, Mahuli Fort: https://www.indianetzone.com/mahuli_fort (repeats Wikipedia-level facts; no walls, bastions or gate count).
(Other hits, such as trekshitiz, ancient-history-sites, fortsandtreks, mightyhikers, were not read.)

## Documented facts (secondary)
Listed above. Conflicts: height 2,815 ft vs 2,615 ft; "two months" vs February to June 1670; Indianetzone says Mughals built it before 1485, which is chronologically impossible and not used.

## Plans and images
None found by search; nothing registered; no images used.

## Not drawn and why
Everything: no position for any structure inside a valid grid. If the trace is re-centred on the summit plateau (about 19.4795, 73.2383 per Wikipedia, to be checked against OSM), the sources would support: a main gate cut in rock with flanking bastions, Hanuman Darwaza on the east, a collapsed north gate toward Palasgad, Kalyan Darwaja arch, Namazgir, Shiv temple, and rock cisterns, with no wall heights, counts or plan.

## Missing evidence for T2
A plan or survey (2015 restoration plan, ASI or Maharashtra Archaeology), wall heights and bastion counts, the true centre of the fort, and a re-fetched geometry window (wider than 1,200 m if Palasgad and Bhandargad are in scope).

## Sources
OSM (ODbL); Terrarium tiles (AWS Open Data); the three pages above.
