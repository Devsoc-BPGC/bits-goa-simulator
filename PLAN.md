# BITS Goa campus simulator

## Goal

Make a walkable browser version of BITS Pilani, K K Birla Goa Campus. Start at the B-Dome and explore on foot or by bicycle. Let friends sharing a server meet on campus. Build an original scene, artwork, interface and activities.

## Approach

1. Extract the campus boundary, building outlines with courtyards, roads, sports areas and points of interest from [OpenStreetMap](https://www.openstreetmap.org/#map=17/15.39172/73.87882). Use a local metre grid, retain source identifiers, and keep the small extract in the project so the game never depends on a live map service. Compare with the [Student Welfare Division campus layout](https://swd.bits-goa.ac.in/media/SWD_InformationBooklet_23-24.pdf#page=2).
2. Render a lightweight 3D model with Three.js. Write custom architecture for the B-Dome and academic centre, lecture theatres, hostel courtyards, colonnades and Goan tile roofs. Use repeated geometry for palms, windows and street furniture. Keep scene geometry, collisions and the in-game map in the same coordinates. The [architect's notes](https://www.hafeezcontractor.com/projects/bits-pilani-k-k-birla-goa-campus-goa) inform the newer blocks.
3. Give visitors a playable avatar, cycle, free camera, touch controls, map search, travel, a discovery log, changing skies and original Goa activities. Use an optional WebSocket service for real visitors. Keep solo exploration working independently.
4. Test imported data and routes, verify entry and movement, exercise mobile and keyboard controls, check the hosted build and two-client communication, then document running and updating it.

## Required ground-level review

Use the [BPGC Map 360° tour](https://bpgcmap.vercel.app/) as the primary ground-level reference. Inspect the [Darelife/campusMap repository](https://github.com/Darelife/campusMap) and the public tour. Compare scene names, sight lines, walkable links and arrival points with OpenStreetMap and the campus plan. Revisit the B-Dome, entrance, D Spine, NAB, hostels and SAC in particular. Keep a record of corrections and areas without reliable coverage. Preserve free roaming and leave the existing live preview running. Do not redistribute tour code or photography without verified permission.

## Required interior review

Use the [official BITS Goa virtual tour](https://www.bits-goa.ac.in/bits-goa-campus/index.htm) as the primary source for indoor spaces, finishes, entrances and exits. Retain BPGC Map as the outdoor and arrival reference. Review the available locations and prioritise accessible rooms with evidence for the approach. Link spaces to the continuous campus, check routes in both directions and document which details are estimates. Keep the original photography separate from simulator assets.

## Outdoor cross-check

Start at the [user-supplied Street View panorama](https://www.google.com/maps/@?api=1&map_action=pano&pano=N53zPp4M7QxBArXj7Z-BNQ&heading=133.4&pitch=4.31). Review available ground views for the road surface, edges, planting, buildings and entrances. Keep BPGC Map as the primary ground reference and OpenStreetMap as the map source. Model scenery independently, keep the views out of the build, and record what could be checked.

## Why this pipeline

The [Pilani reference](https://pilani.space/) describes map-derived shapes and a Three.js renderer. Maps provide useful horizontal dimensions. Heights, facades, trees and terrain need interpretation. Procedural modelling lets the same data drive rendering, navigation and collisions, and lets us revise any one landmark without exporting the whole campus through Blender. A survey or additional reference material could refine the estimates later.

## Implemented and checked

- [x] Built a free-roaming world from the local [OSM extract](public/data/goa.json), custom architecture and shared geometry for the scene, collision checks and map. The optional server supports visitors in the same room.
- [x] Inspected the horizon bands of the stills for all 101 BPGC positions. Matched the arrivals and checked all 213 directed links using the simulator’s movement code and a separate mesh intersection pass. See [all positions](docs/positions.md) and [visual notes](docs/field-notes.md).
- [x] Reviewed previews for the 94 official tour scenes. Fitted walkable public interiors, teaching halls, sample bedrooms and service areas. Documented the playable areas, estimates and omissions in the [indoor guide](docs/interiors.md).
- [x] Compared the 21 supplied Street View and photo sphere frames from 16 positions. Updated the lobby, gate, drives, lawn, athletic and hostel approaches and courtyards. See the [comparison](docs/comparison.md) for the differences between the source dates and the model.
- [x] Connected the B-Dome first-floor ring and verified all eight stair flights in both directions. Checked the 25 older hostel courts in both directions and the approach to each food stop.
- [x] Kept the illustrated Goa homepage, five starting scenes, saved default, Surprise me, dome mark, custom loading screen, Anton and Space Grotesk as the baseline. Integration and distribution tests cover the entry flow and packed assets.

- [x] Preserve the BITS GOA hedge, supplied logo, DevSoc credit and Utkarsh Sharma byline. Add original professors, students and cyclists, moving and parked cars and motorbikes, and keep the player bicycle.
- [x] Prepare [Cloudflare hosting](CLOUDFLARE.md) with same-origin WebSockets, a Durable Object for each room, and a shared protocol with the existing local Node server. Test independent clients and reconnects in local workerd. Public deployment belongs to the project owner.

## Delivery checks

- Check routes, map readability on small screens, keyboard and touch input, saved settings, time, weather and optional shared sessions.
- Build both the production site and standalone offline file from the same current source. Check the packaged module, font files, local map and credits. Keep source photographs and unrelated working files out of the distribution.
- Provide a [gallery of original model views](docs/gallery.md) and [setup instructions](README.md).
