<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.

<!--VITE PLUS END-->

## Hacker Tracker Info

This is the static React and TypeScript guide at [info.defcon.org](https://info.defcon.org). The browser reads exported JSON under `/ht/<conference-slug>/`. Keep the runtime independent of Firebase clients, server-side rendering, and server APIs.

### Working in this repo

- Use `vp install` with the npm version selected by `packageManager`. Keep `package-lock.json` in sync. Start the app with `vp run dev`.
- **Check for data first.** Git ignores `public/ht/`. The registry tests and full verification read all configured conferences. See [Static data export](README.md#static-data-export) if files are missing. Preserve existing exports when staging a refresh.
- Keep slugs, menu availability, timezones, and `dataRoot` in `src/lib/conferences.ts`. Preserve the trailing slash on menu and collection URLs, the existing detail URLs, and legacy routes. Keep `/apps/`, `/merch/`, `/tv/`, and generated data guides accessible outside the SPA fallback.
- Use the SWR hooks in `src/lib/hooks/useConferenceJson.ts` and the manifest-aware IndexedDB cache in `src/lib/cache/`. Match `src/lib/dataContract.ts` and `src/lib/types/ht-types/` to the schema produced by `hackertracker-export`. Change generators instead of editing generated JSON or indexes.
- Bookmark **session IDs** in the `bookmarks` localStorage key. Subscribe at page level and pass membership to session cards. Preserve schedule virtualization and progressive directory loading.
- Follow the [CSP constraints](README.md#strict-csp). Keep scripts, fonts, styles, and assets local. Avoid new inline code, inline styles, third-party requests, service workers, iframes, and PWA manifests. Preserve the runtime measurements used by React Virtuoso.

## Shared React code

- Both apps map `@/` to `src/`. Keep general UI in `src/components/`, domain UI in `src/features/`, and hooks in `src/lib/hooks/`. Put lazy pages in `src/routes/` and register routes in `src/app/App.tsx`.
- The list in `hackertracker-web/scripts/check-shared.mjs` defines which files match byte for byte. Compare copies before editing. When both repos are in scope, update both and run `vp run check:shared` from Web. Otherwise identify any changes the sibling needs. A sibling checkout is optional for normal development and CI.
- Pass links, display values, and callbacks to shared components. Keep `src/lib/routes.ts`, `src/lib/url.ts`, `src/lib/calendar.ts`, data loading, and bookmark storage local. Avoid imports across checkout boundaries. Preserve the MIT notices for copied code.
- Check both themes when changing shared markup or `ui-*` classes. Use local CSS and tokens from `src/styles/tokens.css`. Preserve keyboard navigation, visible focus, accessible control labels, reduced motion, and sensible heading order.

## Before handing off

1. Add focused tests beside the source. Run `vp check`, `vp test`, and `vp run build`. The build script regenerates public indexes and runs `tsc -b`.
2. Run `vp run verify:runtime-json` after the build to verify links, metadata, and detail shards. If data is missing, report which checks could not run and still check formatting, lint, and the build.
3. For UI changes, use `vp run preview` on mobile and desktop. Check `/defcon34/schedule/`, keyboard day selection, filters, bookmarks, and returning from details. Check that direct entry works and that `/ht/` requests return JSON. Verify CSP headers separately when changing hosting.
