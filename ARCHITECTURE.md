# Architecture

A static single-page app (Vite, React, TypeScript) with hash routes, so it runs from any folder on GitHub Pages.

| Part | Where |
|---|---|
| Lessons, one file each | `src/content/<SUBJECT>/NN-name.ts`, format in `src/content/schema.ts` |
| Screens | `src/screens/`, shared pieces in `src/components/` |
| Python | `src/runtime/python.worker.ts` runs Pyodide off the main thread |
| SQL | `src/runtime/sql.worker.ts` runs PostgreSQL (PGlite); a clean schema per check |
| Spreadsheet formulas | `src/runtime/sheetrun.ts` (IronCalc) |
| Progress, backup and merge | `src/progress.ts`, stored in `localStorage` |
| Daily questions | `public/daily/YYYY-MM-DD.json`, with the built-in bank in `src/daily.ts` as fallback. A scheduled research task pushes the file to the `claude/daily` branch; `.github/workflows/daily.yml` takes it from there |
| Offline | service worker from `vite-plugin-pwa`, configured in `vite.config.ts` |

A worker that overruns or is stopped is thrown away and a new one starts on the next run.

The checkers used in the browser are the same modules the tests use, so every lesson solution must pass
and every starter or buggy version must fail before a change can be published.
