# info.defcon.org

[info.defcon.org](https://info.defcon.org) is the official static DEF CON event guide. Browse schedules, speakers, villages, workshops, contests, announcements, and documents. Bookmarks stay in the browser.

The React app reads a prebuilt conference export at runtime. A data refresh can update the guide without a new app build.

|                  | [Hacker Tracker Web](https://github.com/junctor/hackertracker-web) | [Hacker Tracker Info](https://github.com/junctor/hackertracker-info) |
| ---------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Site             | [hackertracker.app](https://hackertracker.app) on GitHub Pages     | [info.defcon.org](https://info.defcon.org) on a static host          |
| Conference data  | Browser reads Firestore Lite                                       | Browser reads exported JSON from `/ht/`                              |
| Example schedule | `/defcon34/schedule`                                               | `/defcon34/schedule/`                                                |
| Bookmarks        | Content IDs per conference                                         | Session IDs                                                          |
| Package manager  | pnpm with `pnpm-lock.yaml`                                         | npm with `package-lock.json`                                         |

## Quick start

Install the [Vite+ CLI](https://viteplus.dev/guide/) (`vp`). Run commands from the repository root. Both sites have been tested with Node.js 26. `vp env current` shows the selected runtime and package manager.

```sh
git clone https://github.com/junctor/hackertracker-info.git
cd hackertracker-info
vp install
```

**A fresh clone has no conference data.** Git ignores `public/ht/`. Put an existing schema-4 export there or follow [Static data export](#static-data-export). Check that `public/ht/defcon34/manifest.json` exists, then run the dev server.

```sh
vp run dev
```

Open the printed URL and try `/defcon34/schedule/`. A single conference export is enough to browse that conference. The registry tests and runtime verification need data for every configured conference.

## Commands

| Command                          | Purpose                                                           |
| -------------------------------- | ----------------------------------------------------------------- |
| `vp install`                     | Install dependencies using the configured npm version             |
| `vp run dev`                     | Start the development server                                      |
| `vp check`                       | Check formatting and lint rules                                   |
| `vp test`                        | Run the test suite                                                |
| `vp run generate:public-indexes` | Regenerate data guides, sitemap, structured data, and `llms.txt`  |
| `vp run build`                   | Regenerate public indexes, type-check, and build `dist/`          |
| `vp run verify:runtime-json`     | Verify the public export and generated links against the registry |
| `vp run preview`                 | Serve the production build locally                                |
| `vp env doctor`                  | Diagnose Vite+ setup problems                                     |

Use `vp run build` for deployment. A successful build alone does not prove that the host has the required JSON files.

## Static hosting

The app is static-hosting compatible and does not require a Node server at runtime. Deploy the
application bundle from `dist/` and serve the conference data directory at `/ht/`. Vite copies the
current `public/ht` tree into `dist/ht` unchanged for an initial deployment, but `/ht/` may be
replaced independently afterward without rebuilding the application bundle.

The production host must serve `/index.html` for unknown application routes so direct navigation and refreshes can boot the React app. Serve real files first, including `/apps/`, `/merch/`, `/tv/`, and the generated data guides. A missing `/ht/` file should return an error instead of the HTML application shell.

Conference landing pages use `/<conference-slug>/menu/` as their canonical URL. First-level conference directories may also exist for static data guide pages such as `/<conference-slug>/data/`, so hosts should not rely on directory indexes for conference roots.

## Strict CSP

`info.defcon.org` is a static React app and must stay compatible with the
document policy below. Check the final HTTPS response headers when diagnosing a deployment issue.

```http
Content-Security-Policy: block-all-mixed-content ; default-src 'none' ; script-src 'self' ; style-src 'self' 'unsafe-inline' ; img-src 'self' data: ; connect-src https://firestore.googleapis.com/ 'self' ; font-src 'self' ; object-src 'self' ; media-src 'self' data: ; frame-src 'none' ; form-action 'none' ; frame-ancestors 'self' https://forum.defcon.org/ ; base-uri 'self' ; worker-src 'none' ; manifest-src 'none' ; sandbox allow-same-origin allow-scripts allow-downloads allow-popups allow-popups-to-escape-sandbox
```

- JavaScript must be bundled by Vite and served from this origin.
- Stylesheets must be local and served from this origin.
- Fonts must be self-hosted, such as files under `public/fonts`.
- Images and media must be same-origin, except `data:` images/media are allowed.
- The policy permits Firestore connections. The guide itself loads same-origin JSON. Firestore access happens in the exporter.
- Normal outbound links to stores, docs, GitHub, maps, or DEF CON pages are fine.
- Keep new scripts and styles in local files. Avoid inline event handlers.
- Do not add service workers, web workers, PWA manifests, iframes, object/embed
  content, external scripts, external stylesheets, or external fonts.

The final HTML document response must not include a bare `sandbox` directive. A
bare CSP sandbox blocks JavaScript and prevents the app from booting. A sandbox
that includes `allow-scripts` and `allow-same-origin` can run the Vite and React
app. App code cannot relax or override a CSP response header, and a CSP meta tag
cannot make a server policy less restrictive.

Large schedule lists use `react-virtuoso`, which requires runtime `style`
attributes while it measures and positions virtualized layout. The current
production document policy includes `style-src 'self' 'unsafe-inline'`, so those
runtime style attributes are allowed. Do not remove virtualization unless the
data scale changes enough that it is no longer needed.

## Static data export

The [Hacker Tracker exporter](https://github.com/junctor/hackertracker-export) requires Go, network access, and read access to the Hacker Tracker Firestore project. Use its `info` command for the website. The `fetch` command produces raw inspection data.

For a fresh setup, start in `hackertracker-info` with the exporter checked out beside it. Use an empty staging directory to keep old schema files out of the new export. Match the codes to [the conference registry](src/lib/conferences.ts).

```sh
cd ../hackertracker-export
stage=$(mktemp -d)
go run ./cmd/hackertracker info --out "$stage/ht" \
  --conference DCTSG202610 --conference DCTME2026 \
  --conference DCSG2 --conference DEFCON35 \
  --conference DEFCON34 --conference DCSG2026 \
  --conference DEFCONBAHRAIN2025 --conference DEFCON33
cd ../hackertracker-info
node scripts/verify-runtime-json-links.mjs "$stage"
```

After verification succeeds, install the export. The following commands keep an existing export in the staging directory for rollback.

```sh
if [ -d public/ht ]; then mv public/ht "$stage/previous-ht"; fi
mv "$stage/ht" public/ht
vp run verify:runtime-json
```

For a data-only production refresh, publish the verified tree as a complete replacement for `/ht/`. The browser checks the conference manifest on first use after a page load. A new `buildTimestamp` or `schemaVersion` invalidates the conference's IndexedDB entries. Registry or route changes also require an app build.

### Export layout

```text
public/ht/<conference-slug>/
  conference.json
  manifest.json
  views/
  details/content/00.json ... 07.json
  details/people/00.json ... 07.json
  details/organizations/00.json ... 03.json
  details/documents/00.json
```

The website upload is schema-4 runtime data only. It does not publish schema-3 aggregate details,
`raw/`, `entities/`, `indexes/`, or unused session, location, and tag detail views. The app expects
exported runtime artifacts to match the fixed contract in `src/lib/dataContract.ts` and the types
in `src/lib/types/ht-types/`. The [verification script](scripts/verify-runtime-json-links.mjs) checks these files.

- `conference.json`
- `manifest.json`
- `views/scheduleBrowse.json`
- `views/contentCards.json`
- `views/tagTypesBrowse.json`
- `views/peopleCards.json`
- `views/organizationsBrowse.json`
- `views/contentFilterIndex.json`
- `views/scheduleFilterIndex.json`
- `views/searchData.json`
- `views/locationCards.json`
- `views/documentsList.json`
- `views/announcementsList.json`
- `details/content/00.json` through `07.json` - ID-keyed content detail shards
- `details/people/00.json` through `07.json` - ID-keyed people detail shards
- `details/organizations/00.json` through `03.json` - ID-keyed organization detail shards
- `details/documents/00.json` - ID-keyed document details

`views/searchData.json` powers conference search. It contains compact records
for content titles, people names, organization names, and content tags. Tag
records are distinct from content records and include stable tag IDs,
`contentIds`, and `contentCount`. Search renders matching tags above ordinary
results and links them to `/content/?tag=<id>`. Content shown only because a tag
matched is labeled separately from direct title, person, or organization
matches. Exact tag names rank above prefixes and substrings. Related content follows direct results and is deduplicated by content ID.

## Project structure

```text
src/
  app/          App setup and scroll restoration
  routes/       React Router route components
  features/     Domain feature modules
  components/   Shared UI components
  lib/          Conference config, data loading, utilities, and types
  styles/       Global styles

public/
  ht/           Exported conference JSON data
  images/       Site and conference images
  fonts/        Local web fonts
```

## Sharing components with hackertracker-web

Both apps use React 19, React Router 8, TypeScript, and the `@/` alias for `src/`. They build and deploy independently. Shared code lives at identical paths in each repository.

1. Check `scripts/check-shared.mjs` in the Web checkout before editing. It covers page headers, images, Markdown, speaker cards, day tabs, session actions, scroll restoration, progressive loading, and formatting helpers.
2. Compare the two copies before replacing either. Apply the change to both files, including any new imports. If a new file should stay identical, add its path to the list.
3. Run the comparison from `hackertracker-web`, then run checks, tests, and a production build in each changed repo. The comparison is read-only and reports missing files and byte differences.

```sh
# Default layout with the repos side by side
vp run check:shared

# Alternatively, pass a different Info checkout
node scripts/check-shared.mjs /path/to/hackertracker-info
```

Keep data loading, route builders, and storage in the app that owns them. For example, `SessionActions` receives a bookmark callback and calendar factory. Each site's `src/lib/calendar.ts` supplies its own event IDs and URLs to the common `src/lib/ical.ts` serializer. Markdown follows each site's `src/lib/url.ts` rules. Check both themes when changing `ui-*` classes because each app provides its own CSS.

See [the MIT license for hackertracker-web](LICENSE.hackertracker-web) for code copied from that project.

## Validation

Run the following from the repository root with the complete export installed. Building first generates the discovery files checked by the final command.

```sh
vp check
vp test
vp run build
vp run verify:runtime-json
```

To validate the actual files copied into a build, run `node scripts/verify-runtime-json-links.mjs dist`. If the browser reports a JSON parse error, inspect the requested `/ht/` URL. An HTML response usually points to missing data or a fallback rewrite.

### Browser checks

Use `vp run preview` after building. Check the following at a narrow mobile width and on desktop.

- Open `/defcon34/schedule/`, change days with the arrow keys, and apply a filter. Open a session and go back. Verify the day, filters, and scroll position.
- Toggle a bookmark, reload, and open Bookmarks. Download a calendar event and check its time and link.
- Search People, clear the query, and scroll past the first batch of cards. Open a profile and return. Check keyboard focus and horizontal overflow.

Also check a direct refresh on a detail page and confirm the corresponding `/ht/` request returns JSON. For hosting changes, verify the CSP on the deployed document separately from the local preview.

## Contributing

See [AGENTS.md](AGENTS.md) for repository conventions. Include the routes and tests you checked in your pull request. Coordinate schema changes with [hackertracker-export](https://github.com/junctor/hackertracker-export).

## Team

Hacker Tracker is maintained by volunteers.

- [Advice-Dog](https://github.com/Advice-Dog) – Android lead
- [aNullValue](https://github.com/aNullValue) – Project lead & ConfMgr
- [cak](https://github.com/cak) – Web lead
- [sethlaw](https://github.com/sethlaw) – iOS lead

## License

Released under the [MIT License](LICENSE).

`info.defcon.org` is part of the Hacker Tracker project family for DEF CON attendees.
