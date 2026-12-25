# Nahargarh Fort: research pass (2026-12-05, daily run)

## Mapped (OSM / terrain)
Base trace data/traces/nahargarh.trace.json (OSM ODbL; Terrarium, 440 m window). The OSM "outline" (relation 2181610, tagged "Nahargah Fort") is the Madhavendra Bhawan palace block, about 130 x 130 m, not the fort circuit. Also mapped: two cannon nodes inside it (10936808361, 10936828668), wall ways 43250088 (west) and 43251555 (east ridge), one building (1339883257), two water bodies (442115768, 1347531060), roads. Both wall ways run far outside the grid; each is clipped to its longest in-grid run. Water levels are derived from the DEM, not mapped (the tank shows as a pit at DEM resolution).

## Written sources read
- Wikipedia, "Nahargarh Fort", https://en.wikipedia.org/wiki/Nahargarh_Fort
- Incredible India, "Nahargarh Fort", https://www.incredibleindia.gov.in/en/rajasthan/jaipur/nahargarh-fort
- Indian Culture portal "Daunting Nahargarh Fort": fetched, only a JavaScript shell came back, nothing read.
- Earlier passes in this repo (below) cite a 2022 forest-clearance corridor map and Rajasthan Tourism; not re-read.

## Documented facts (all secondary)
Built mainly in 1734 by Sawai Jai Singh as a ridge retreat; first Sudarshangarh; 213 m elevation (Wikipedia). Walls over the hills linked it to Jaigarh. Extended 1868 under Sawai Ram Singh; palaces built 1883-92 by Dirgh Patel (Wikipedia). Madhavendra Bhawan was commissioned by Sawai Madho Singh, two storeys, nine apartments (Incredible India). Tadigate is the main entrance (Incredible India). A temple to Nahar Singh Bhomia, a bastion with gun embrasures, and a time-signal gun used until April 1944 are mentioned (Wikipedia). No wall length, wall height, plan or gate position was given.

## Inferred
The present mapped wall lines are assumed to be the 1734 lines (marked inferred when carried back). The Madhavendra Bhawan date is placed in the 1883-92 range; the sources do not date it.

## Plans and images found
data/plans/search/nahargarh.json lists only photographs, none a plan: Commons "UNESCO WORLD HERITAGE CENTRE-JAIPUR CITY-RAJASTHAN-01-.jpg" (Chinmaykp25, CC BY-SA 4.0), "Nahargarh Fort in April 2016 07.jpg" (Thomas Fuhrmann, CC BY-SA 4.0), three 2019 photographs by Jakub Halun (CC BY-SA 4.0), a mural photograph (same author, CC BY-SA 4.0). None was traced or used: all are CC BY-SA and none is a plan. No plan is in data/plans/nahargarh/. Stays T1.

## Constructed layer basis
Eras 1734, 1892, today. Rampart (6 m assumed, no source height) on the two clipped mapped wall lines; Madhavendra Bhawan outline raised as one solid 10 m block (two storeys at an assumed 5 m). All elements schematic with basis and height rule.

## Not drawn and why
Tadigate and any gate (no mapped or plan position), Nahar Singh temple, the gun bastion, Diwan-i-Aam, the other 1883-92 palaces, wax museum and sculpture park (no position/form, or modern), the walls beyond the 440 m grid.

## Missing evidence for T2
A registrable plan (ASI or survey) with the wall circuit, gates and palace layout; wall heights; a larger terrain window (suggest base-trace radius of about 800 m to take in the east ridge wall).

## Earlier passes
- nahargarh-ridge-mapped-pass.md: replaced the generated corridor-offset wall with the OSM wall ways and palace outline; coarse SRTM terrain; historical scenes withheld pending dated evidence.
- nahargarh-wall-corridor-geometry-pass.md: used the 15-vertex 2022 government corridor polygon (stated 21.255 ha, 2,125.5 m by 100 m) as a site envelope; the 50 m inward offset wall was inferred and later withdrawn.
