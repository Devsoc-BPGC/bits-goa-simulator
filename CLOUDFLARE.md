# Host the simulator on Cloudflare

Deploy this project as a **Worker with Static Assets**. One URL serves the web app and its multiplayer backend. The browser opens `/campus?room=…` on the same host, using WSS on HTTPS. The Worker routes each room to its own SQLite-backed Durable Object. A static upload of `dist` alone supports solo play only.

## First deployment

Extract the project and open a terminal in the folder containing `wrangler.jsonc`. Use Node.js 24 and npm. The commands below are for Windows PowerShell. On macOS or Linux, replace `npm.cmd` with `npm`.

```powershell
npm.cmd ci
npm.cmd --prefix cloudflare ci
npm.cmd run build
npm.cmd --prefix cloudflare run check
npm.cmd --prefix cloudflare run login
npm.cmd --prefix cloudflare run deploy
```

The **check** command runs a local dry run. **Login** opens Cloudflare sign-in. The last command publishes to your Cloudflare account. Review your account’s [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) and [Durable Objects usage and pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/) before deploying. If prompted, select your account and enable its workers.dev subdomain. Do not put credentials into source files. To choose a different Worker name, change `name` in [wrangler.jsonc](wrangler.jsonc) before the first deployment.

The first deployment applies migration `v1`, creates the `CampusRoom` class and binds it as `ROOMS`. The `ASSETS` binding serves `dist/`. Keep the migration on later deploys. There are no external game servers or database credentials to configure. Build again before publishing changes. For a custom domain, point it to this same Worker.

## Publish a local change on Windows

Open a terminal in this project folder. Edit the files under `src`, `public`, `server` or `cloudflare` as needed. The next build replaces `dist` and the offline HTML.

- To rebuild and check without publishing, run `.\deploy.cmd --dry-run`.
- To rebuild and publish the current files, run `.\deploy.cmd`. The script stops if the build fails. Sign in with `.\cloudflare\node_modules\.bin\wrangler.cmd login` if Cloudflare asks for authentication.
- Keep the Worker name and account the same for the same public URL. Changes to the optional Node server alone do not affect the Worker. The two backends share `server/room.mjs`.
- To save a separate copy on GitHub, run the following after reviewing the files you changed.

```powershell
git status
git add -A
git diff --cached --stat
git commit -m "Describe the change"
git push
```

A Git push by itself only updates the repository in this setup. Optional [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) can connect the existing Worker to GitHub if you choose to deploy every push to the main branch.

## Play with a friend

1. Open the **HTTPS URL printed by the deploy command**. Use **Explore campus**, press **O**, enter a room name such as `goa-27` and choose **Join room**.
2. Use **Copy invite link** in the shared campus panel. The link ends in `/?room=goa-27`. Your friend can use it on another network. After entering the campus they confirm **Join room**. They can also press **O** and type the same name.
3. Confirm that each roster shows two people. Select the other player’s meet-up action, move, cycle and send a message with **Enter**. Use **N** for a notice. Refresh one device and rejoin. Check that a different room has an independent roster.

A room name is shared access, with no accounts or password protection. Up to 24 people can join. Messages, avatars, positions, notices and scores are visible to people in the room. Chat history stays in each client. Notes and scores can survive hibernation and clear when the last session exits. A lost connection triggers up to five retries. A deliberate leave stays disconnected. Ambient people and traffic are local scenery, so their timing may differ across devices.

## Check the setup

```powershell
node tests/multiplayer-client.mjs
node cloudflare/test.mjs
npm.cmd --prefix cloudflare run dev
```

The first command tests the Node service. The second starts Cloudflare’s local runtime, verifies assets and rooms and shuts it down. It needs local sockets and permission to write temporary SQLite files. The last command runs an interactive local Worker until you press Ctrl+C. These checks do not publish. The two-client test uses real WebSockets and separate Three.js scenes. It also checks the construction of HTTPS invite links and WSS endpoints. Only a deployed test with two devices can verify your domain, TLS, account configuration and actual networks.

If the site opens but friends cannot connect, confirm that both players opened the same public URL. A local `file:` edition is solo, and `127.0.0.1` reaches only the current computer. Inspect the browser network panel for a WebSocket upgrade on `/campus?room=…` returning status 101. A normal HTTP request to `/campus` returns 426. The browser must send the same origin as the Worker. Check the `ROOMS` binding and migration in the deployed Worker if the socket reports status 500.

See Cloudflare’s [static asset routing](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/), [WebSocket hibernation](https://developers.cloudflare.com/durable-objects/best-practices/websockets/) and [Durable Object migration guide](https://developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/).
