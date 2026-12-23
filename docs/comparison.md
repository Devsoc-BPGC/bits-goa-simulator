# Campus reference comparison

[Play](http://127.0.0.1:5174/) · [Every reference position](positions.md) · [Visual observations](field-notes.md) · [Playable interiors](interiors.md) · [Model views](gallery.md)

## What was measured

The [BPGC Map tour](https://bpgcmap.vercel.app/) was the primary ground-level reference. The live player was inaccessible in the development browser. We inspected the panoramic horizon bands for all 101 entries using the stills from the [project repository](https://github.com/Darelife/campusMap/tree/056f694bd16b16fedccba12998d5d92e42ff0a0b), plus the separate live checks of B Dome Front and the entrance avenue. The [camera list](https://github.com/Darelife/campusMap/blob/056f694bd16b16fedccba12998d5d92e42ff0a0b/frontend/app/data/nodes.ts) supplied positions and directed links for comparison. Camera positions can sit on upper floors or stairs. They do not define building outlines.

| Check | First map pass | Delivered world |
|---|---:|---:|
| Searchable places | 65 | 219 |
| Listed camera positions with a destination within 10 horizontal metres | 9 / 101 | 101 / 101 |
| Raw camera positions clear at a 0.5 m radius | 67 on a ground-only projection | 99 on the interpreted floors |
| Reference positions with a route from B-Dome | 65 using raw ground locations | 101 using the matched arrivals |
| Directed reference links checked through the walking engine | — | 213 / 213 |
| Directed links passing a separate chest and eye height ray test | — | 213 / 213 |

The original projection hit 34 obstacles and could not route to the otherwise open Shetty and IC points. The delivered model has 90 reference arrivals on the ground or at a stair foot and 11 upstairs. The raw A33 and D Hostel Outdoor points still lack 0.5 m of clearance. Their arrivals move to nearby open surfaces. Of all 101 matches, 100 are within 1.01 m of the listed horizontal coordinates. The largest horizontal offset is 1.35 m at A33. GPS uncertainty, camera stitching, floor heights and construction dates limit real-world accuracy.

The base [OpenStreetMap extract](../public/data/goa.json) has 98 building features, 46 parts, 105 roads and paths, 37 areas and 25 points of interest. East is positive X and south positive Z. The projection uses longitude 73.88030 and latitude 15.39268 as its origin. The model adds interpreted passages, rooms, road alignments, elevations and entrances. [Student campus plan](https://swd.bits-goa.ac.in/media/SWD_InformationBooklet_23-24.pdf#page=2) and [architectural reference](https://www.hafeezcontractor.com/projects/bits-pilani-k-k-birla-goa-campus-goa).

## Corrections from the views

| Area | Changes to the simulator |
|---|---|
| B-Dome and library | Moved the arrivals to the photographed approaches. Rebuilt the plaza with grey rectangular slabs, steps, four round planters, deep cream frames, recessed balconies and inset glazing. Removed the compass, fountain and banner. Added curved library colonnades, a recessed entry and a walkable upper gallery. |
| D Spine, NAB and the teaching blocks | Aligned the library, Bio, CC, Phoenix, Snake Path, CS and hostel junctions. Added the pitched canopy, brick piers, hanging lights, courtyard paths and stairs to the CS and Physics galleries. Searching `LT12` or `LT34` selects the roadside view. Lowercase `lt12` and `lt34` select the interior corridors. |
| A, C and D hostels | Added roadside access points and the laundry and mess turns. Restored the C Side laundry and its road as separate stops. Opened 25 courts in 13 older hostels. Narrowed the D hostel wings to clear the lane. Added covered walks and hostel porches. |
| SAC, MEDC and food | Corrected the shared medical and sports arrival and the Shetty shopping court. Added an arched medical porch, shade tree, counters and individual food approaches. The current vehicle restriction is reflected in the fixed Relish kiosk, medical-centre car and parked motorbikes. |
| Lawns | Added the grassy palm median, flower pots, clipped hedges, flag lawn and lettering mound. The source calls the planting “BITS Pilani Leaf Writing”. The requested in-game lettering reads **BITS GOA**. |

The [official virtual tour](https://www.bits-goa.ac.in/bits-goa-campus/index.htm) supplied previews for 94 scenes, including repeat angles, exteriors and off-campus views. Its interior scenes informed the reddish B-Dome floor, curved gallery, lift surround, library reading spaces, lecture theatre tiers and chalkboards, auditorium stage, hostel furniture, labs, mess counters and SAC courts. The [indoor guide](interiors.md) lists the playable rooms, entrances and omissions. The 72 indoor stops include 57 in 52 furnished spaces. Most door alignments, sizes and seat counts are estimates. Private residences and unlocated facilities are omitted.

### Street View cross-check

The [starting panorama](https://www.google.com/maps/@?api=1&map_action=pano&pano=N53zPp4M7QxBArXj7Z-BNQ&heading=133.4&pitch=4.31) could not be opened in this browser. The comparison used the supplied set of 21 full frames covering 16 positions. Ten corresponding model views were also rendered from approximate matching angles. Older views establish visible materials and context. They cannot establish current routes or all changes since capture.

| Supplied views | What changed or remained uncertain |
|---|---|
| 01, 05, 09 | Unmarked road, red footpaths, angled lamps, segmented humps and shallow drains at the northwest and west junctions. |
| 03, 04 | Matched the lobby against the official B-Dome scene. Added a central lift, two stair flights, upper ring, brown columns and gold reliefs on burgundy. The medallions use abstract designs. |
| 06, 18 | The 2022 eastern roadside views are outside campus. Added a perimeter wall, red soil and tall grass. Omitted this lane from driving routes. |
| 07 | Used the 2024 frontage near CH-1 for sloping sheet covers, pale walls and planting near Food King. |
| 08, 10, 20, 21 | Broader lawn, curved hedges, palms, the A Side portal and a stepped hedge around the flag lawns. |
| 12, 19 | Used the west court for bare earth, projecting window shades and green balcony rails. Added the large roadside tree and surfaced parking near MEDC. |
| 13, 14, 15 | Divided approach, gatehouse, grassy median, red paving, painted kerbs. The water tower visible in the old southern view could not be located confidently and is omitted. |
| 16, 17 | Low red and white planting, curved-leg benches, lamps, cream hostel walls and recessed stairs. |
| 22, 24 | Checked the forecourt, gabled ends, dark horizontal trim, high central windows, planting and broad steps against A12. |

## Repeat the checks

Run `npm run verify` from the project root. The campus suite checks each B-Dome route, 501 place-panel directions, both directions on eight flights and 25 courts, and 2,628 camera orientations. The independent triangle test excludes transparent, lamp, leaf and instanced meshes. It samples fixed geometry. Moving traffic has a separate stop, resume and overlap test in `node tests/traffic.mjs`. The latter simulates six minutes and reports Node update costs, without measuring GPU frame rate.

Download the pinned [position list](https://raw.githubusercontent.com/Darelife/campusMap/056f694bd16b16fedccba12998d5d92e42ff0a0b/frontend/app/data/nodes.ts) separately to repeat the comparison. Run `node scripts/comparison.mjs path/to/nodes.ts --write`. This reads text without executing the module. It generates [the comparison table](positions.md). Reference photos and upstream game and tour code are excluded from both builds and the source archive. The photography rights were not separately confirmed. [Map attribution and software licences](../public/third-party.txt).
