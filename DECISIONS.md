# Decisions

- **Installable web app, not an APK.** One build serves laptop and Android, and updates itself.
- **No server or account.** Nothing to run or pay for. Devices are synced by exporting and importing a backup.
- **Real engines in the browser** (Python, PostgreSQL, a spreadsheet engine) instead of fake checkers.
  Python packages are pinned and hash-checked, and served from the app's own site.
- **Stand-ins for two native libraries.** Browsers cannot start threads, and `cryptography` crashes there,
  so thread pools run inline and small stand-ins replace a few imports. They are for lessons only and
  encrypt nothing. See `src/runtime/pyrun.ts`.
- **Time limits.** 10 seconds for plain Python, 60 when libraries must be imported, 15 for SQL.
- **LLM calls in exercises use a scripted fake**, so results are repeatable and free.
- **Daily files are data only.** A format check runs before each publish; the app renders them as text.
- **The research task never writes to main.** A scheduled job copies only checked question files from its branch, because the task reads web pages that could try to steer it.
