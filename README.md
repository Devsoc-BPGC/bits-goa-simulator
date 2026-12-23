# BITS Goa Simulator

Explore BITS Pilani, K K Birla Goa Campus on foot, by cycle or with a flying camera. Start from the B-Dome plaza and walk all the way into the atrium, up either staircase and around the gallery. The outdoor paths and indoor spaces share one continuous 3D world.

[Play on this computer](http://127.0.0.1:5174/) · [Offline edition](release/BITS%20Goa%20Simulator.html) · [Gallery](docs/gallery.md) · [Indoor guide](docs/interiors.md) · [Build plan](PLAN.md) · [Reference checks](docs/comparison.md)

![Looking across the grey forecourt to B-Dome](docs/views/walk.webp)

## Start exploring

For solo play, open **release/BITS Goa Simulator.html** in a browser with WebGL 2 and hardware acceleration. The file includes the simulator, map, typefaces and artwork. It works offline. The server links in this guide open on this computer while port 5174 is running.

Choose one of five starting scenes and select **Explore campus**. Use the star to remember a favourite start or try **Surprise me**. The avatar, passport, preferences and personal times are saved in the browser when storage is available.

1. Walk in from the [main gate](http://127.0.0.1:5174/?place=gate), past the median palms and [planted lettering](http://127.0.0.1:5174/?place=leaf), to the [B-Dome](http://127.0.0.1:5174/?place=dome).
2. Go through the central entrance, pass the medallions and climb to the [first-floor gallery](http://127.0.0.1:5174/?place=dome-gallery). Back downstairs, press **E** and pick the auditorium or cafeteria.
3. Follow the covered [D Spine](http://127.0.0.1:5174/?place=spine-d) to the [NAB court](http://127.0.0.1:5174/?place=nab-court). Find the Physics gallery upstairs or take a seat-level view of the [450-seat theatre](http://127.0.0.1:5174/?place=lt450).
4. Visit the [library](http://127.0.0.1:5174/?place=reading), an [A Side courtyard](http://127.0.0.1:5174/?place=ah-8-yard), a [D hostel room](http://127.0.0.1:5174/?place=single) and the [SAC badminton hall](http://127.0.0.1:5174/?place=badminton).

**M** opens the campus map. Search 219 destinations or choose **Indoors** for 72 stops, including 57 in 52 furnished spaces. **Preview walk** shows the path, length and stair flights. Zoom in for floor controls. **Directions** starts guidance and **Fast travel** brings you straight there. Walk into a staircase to climb it. The lift doors are decorative.

## Controls

On a phone, use the left stick to move, drag the other side to look and pinch to zoom. Tap the minimap for places and the running figure for more speed.

| Keys | Action |
|---|---|
| W A S D, arrows, Shift, Space | Move, turn, run or jump |
| Drag, wheel, C | Look around, zoom or change between first and third person |
| F or B, G | Mount or dismount, wave on foot or ring the bell on a cycle |
| M, E, X, Y | Map, nearby rooms and exits, cancel guidance, rotate minimap |
| P, then WASD, Q / E, Space | Enter photo mode, fly, descend or ascend, save a PNG. Press P again to return |
| T | Change time, follow the Goa clock, choose clear, cloudy or monsoon weather |
| J, Z, L | Open the passport, timed trails or scores |
| V, R | Toss a biscuit or greet a nearby dog |
| O, Enter, N | Join a shared room, chat or read the notice board |
| H, backtick, /, Esc | Hide the interface, display performance, open help or go back |

At [Lawn Drive](http://127.0.0.1:5174/?place=lawn-drive), watch cars and motorbikes drive past the lawns. Visit [D Spine](http://127.0.0.1:5174/?place=spine-d) to see professors with ID cards and notebooks talking to students. The pedestrians and traffic switch in settings controls ambient activity. The bicycle is the player’s rideable vehicle.

Try **From gate to dome**, **After-class lap** and **Three mess run** from the trails panel. To improve performance, open **Esc** and select **Fast**. **Balanced** is the default.

## Host on Cloudflare

Follow the [Cloudflare deployment guide](CLOUDFLARE.md) for the Worker, static assets and multiplayer rooms. Friends use the same public HTTPS link. Both the standalone file and the default local server remain available.

## Run from source

Use Node.js 24 and npm. In PowerShell, `npm.cmd` works if local script execution is disabled.

```sh
npm ci
npm run dev -- --port 5174 --strictPort
```

If the development server is already running, [open the existing preview](http://127.0.0.1:5174/). For an independent production build and server, run the following commands from the project root.

```sh
npm run build
npm start
```

The build writes the static site to `dist/` and the portable solo edition to `release/`. The included server defaults to [port 4173](http://127.0.0.1:4173/). The `HOST` and `PORT` environment variables set its listening address. The development, preview and bundled Node servers all provide the `/campus` WebSocket endpoint.

### Shared campus

On the served site press **O** and choose a room. Open another tab on the same server and join the same room to test it. Each room supports up to 24 visitors, avatars, meet-ups, messages, notes and trail scores. Other devices need their own access to the same server. Links starting with `127.0.0.1` only reach the device opening them.

Local Node rooms use temporary memory and disappear when everyone leaves. Any visitor with the room name and server access can join. Names and times are supplied by clients. There are no accounts or persistent leaderboards. The default configuration keeps the server on this computer.

## Develop and verify

```sh
npm run verify
node scripts/guide.mjs --check
node tests/traffic.mjs
node tests/multiplayer-client.mjs
```

These commands build both editions, test walking and camera collision, exercise the interface and shared sessions, check distribution assets and confirm the indoor guide matches the map. [Reference checks](docs/comparison.md) describes the additional 101-position comparison and how to repeat it with a separate reference file.

| Task | Files or command |
|---|---|
| Import a fresh OpenStreetMap extract | `npm run map -- --refresh`. This needs a network connection. Keep the included extract for a reproducible build |
| Change alignments, entrances or storeys | [Access](src/access.ts), [levels](src/levels.ts), [courts](src/courts.ts), [rooms](src/rooms.ts) |
| Change a searchable destination | [Places](src/places.ts), [campus stops](src/campus-stops.ts), [connections](src/connections.ts) |
| Adjust walking and camera behaviour | [Land](src/land.ts), [motion](src/motion.ts), [routes](src/routes.ts), [sight lines](src/sight.ts) |
| Adjust the map and walk preview | [Map](src/map.ts), [route display](src/walk-preview.ts) |
| Refresh the indoor guide | `node scripts/guide.mjs` |
| Render a model view offline | `node scripts/proof.mjs --gallery atrium:1024:576:15` |

The simulator generates architecture, surfaces, plants, furniture and avatars in Three.js. The same local metre grid drives the 3D model, paths, collisions, minimap and directions. Some surfaces, heights, interiors, door positions and connections are estimates. Use the campus as an exploration game. Check real-world access and routes on site.

## Credits

Made with ❤️ by **DevSoc** · Main contributor **Utkarsh Sharma**. The supplied BITS Pilani Goa logo is included on the homepage and loading screen.

The project draws inspiration from [Pilani Space](https://pilani.space/). The Goa world uses [OpenStreetMap](https://www.openstreetmap.org/#map=17/15.39172/73.87882), [BPGC Map](https://bpgcmap.vercel.app/), the [official BITS Goa tour](https://www.bits-goa.ac.in/bits-goa-campus/index.htm), the [student campus layout](https://swd.bits-goa.ac.in/media/SWD_InformationBooklet_23-24.pdf#page=2) and supplied Street View references. The [comparison](docs/comparison.md) explains their roles. No reference photos, tour players or Pilani game assets are included.

[Map data](public/data/goa.json) © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See [third-party notices](public/third-party.txt) for software and font licences.
