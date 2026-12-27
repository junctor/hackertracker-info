# info.defcon.org

Official DEF CON schedule and event guide, published as static files.

[![version](https://img.shields.io/badge/version-34.x-blue.svg)](https://github.com/junctor/hackertracker-info)
[![license](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Vite+ / Vite 8](https://img.shields.io/badge/Bundler-Vite%2B%20%2F%20Vite_8-646CFF.svg)](https://viteplus.dev/)
[![React 19](https://img.shields.io/badge/Framework-React_19-61DAFB.svg)](https://react.dev/)
[![TypeScript 6](https://img.shields.io/badge/Language-TypeScript_6-3178C6.svg)](https://www.typescriptlang.org/)
[![Vanilla CSS](https://img.shields.io/badge/Styling-Vanilla_CSS-1572B6.svg)](https://developer.mozilla.org/en-US/docs/Web/CSS)

`info.defcon.org` is the static web guide for DEF CON conference information. It browses talks, villages, workshops, contests, people, organizations, announcements, documents, and related event data from pre-generated JSON exports.

The app is a fully static Vite+ React application using React Router. Conference data is generated ahead of time, served from `public/ht/<conference-slug>/`, loaded client-side, and cached in IndexedDB after manifest validation. Bookmarks are stored locally with browser `localStorage`.

## Table of Contents

- [Built With](#built-with)
- [Getting Started](#getting-started)
- [Static Hosting](#static-hosting)
- [Strict CSP](#strict-csp)
- [Static Data Export](#static-data-export)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [Team](#team)
- [License](#license)

## Built With

- Application
  - React 19
  - React Router
  - TypeScript 6
- Build and validation
  - Vite+ on Vite 8 tooling
  - Vite+ scripts through `vp`
  - TypeScript project builds
- Styling and content
  - Vanilla CSS with project design tokens
  - Local fonts and images from `public/`
  - `react-markdown` with `remark-gfm`
  - Heroicons
  - GSAP
- Data and runtime behavior
  - Static JSON exports under `public/ht/<conference-slug>/`
  - SWR-based data loading
  - `react-virtuoso` for large lists
  - Browser `localStorage` for bookmarks

## Getting Started

### Prerequisites

- Node.js compatible with the Vite+ toolchain.
- npm, as declared by `packageManager` in `package.json`.

### Installation

```bash
git clone https://github.com/junctor/hackertracker-info.git
cd hackertracker-info
vp install
```

### Development

```bash
vp dev
```

Open the local URL printed by Vite. Conference slugs are defined in `src/lib/conferences.ts`, and matching static data is expected under `public/ht/<conference-slug>/`.

### Production Build

```bash
vp run build
```

Production assets are written to `dist/`.

To inspect the built site locally:

```bash
vp preview
```

### Linting, Formatting, and Validation

```bash
vp check
vp lint
vp fmt --check
vp test
```

To apply formatter changes:

```bash
vp fmt
```

## Static Hosting

The app is static-hosting compatible and does not require a Node server at runtime. Deploy the
application bundle from `dist/` and serve the conference data directory at `/ht/`. Vite copies the
current `public/ht` tree into `dist/ht` unchanged for an initial deployment, but `/ht/` may be
replaced independently afterward without rebuilding the application bundle.

The production host must serve `/index.html` for unknown application routes so direct navigation and refreshes can boot the React app. Static assets and JSON data should continue to be served from their requested paths.

Conference landing pages use `/<conference-slug>/menu/` as their canonical URL. First-level conference directories may also exist for static data guide pages such as `/<conference-slug>/data/`, so hosts should not rely on directory indexes for conference roots.

## Strict CSP

`info.defcon.org` is a static React app and must stay compatible with the
production CSP on the final HTTPS document response:

```http
Content-Security-Policy: block-all-mixed-content ; default-src 'none' ; script-src 'self' ; style-src 'self' 'unsafe-inline' ; img-src 'self' data: ; connect-src https://firestore.googleapis.com/ 'self' ; font-src 'self' ; object-src 'self' ; media-src 'self' data: ; frame-src 'none' ; form-action 'none' ; frame-ancestors 'self' https://forum.defcon.org/ ; base-uri 'self' ; worker-src 'none' ; manifest-src 'none' ; sandbox allow-same-origin allow-scripts allow-downloads allow-popups allow-popups-to-escape-sandbox
```

Practical constraints for app code:

- JavaScript must be bundled by Vite and served from this origin.
- Stylesheets must be local and served from this origin.
- Fonts must be self-hosted, such as files under `public/fonts`.
- Images and media must be same-origin, except `data:` images/media are allowed.
- Firestore is the only expected loaded external endpoint.
- Normal outbound links to stores, docs, GitHub, maps, or DEF CON pages are fine.
- Do not add inline scripts or inline event handlers.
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

## Static Data Export

Conference JSON is produced by the companion exporter: [junctor/hackertracker-export](https://github.com/junctor/hackertracker-export).

Typical local refresh workflow from a sibling exporter checkout:

```bash
cd hackertracker-export
go run ./cmd/hackertracker info \
  --conference DCTSG202610 \
  --conference DCTME2026 \
  --conference DCSG2 \
  --conference DEFCON35 \
  --conference DEFCON34 \
  --conference DCSG2026 \
  --conference DEFCONBAHRAIN2025 \
  --conference DEFCON33
rm -rf ../hackertracker-info/public/ht
cp -R out/ht ../hackertracker-info/public/ht
cd ../hackertracker-info
node scripts/verify-runtime-json-links.mjs
vp test
```

The conference codes should match the `code` values in this file's
`src/lib/conferences.ts`. Replacing the whole directory prevents removed schema files from
surviving a merge. Production data refreshes should likewise publish `out/ht` directly to the
host's `/ht` directory. No Vite build or public-index generation is required; the browser reads
the JSON at runtime and uses the manifest to invalidate its IndexedDB cache.

Typical data layout:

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
in `src/lib/types/ht-types/`. Referenced data files include:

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
`contentIds`, and `contentCount`; search renders matching tags above ordinary
results and links them to `/content/?tag=<id>`. Content shown only because a tag
matched is labeled separately from direct title, person, or organization
matches. Ranking is deterministic: exact tag names, tag prefixes, and tag
substrings appear before other direct matches; tag-associated content appears
after direct results and is deduplicated by content ID.

## Project Structure

```text
src/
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

## Contributing

Keep changes scoped and static-hosting friendly. Before opening a PR, run the relevant validation commands, preserve the existing URL and trailing-slash behavior, and avoid changes that weaken strict CSP compatibility.

When updating data contracts, keep `hackertracker-info` and `info-export` aligned so generated JSON continues to match the app's expected schemas.

## Team

Hacker Tracker is maintained by a small group of volunteers:

- [Advice-Dog](https://github.com/Advice-Dog) – Android lead
- [aNullValue](https://github.com/aNullValue) – Project lead & ConfMgr
- [cak](https://github.com/cak) – Web lead
- [sethlaw](https://github.com/sethlaw) – iOS lead

## License

MIT

`info.defcon.org` is part of the Hacker Tracker project family for DEF CON attendees.
