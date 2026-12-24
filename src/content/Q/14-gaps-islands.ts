import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Gaps and islands",
  depth: "working",
  level: { da: 2, ds: 2, ai: 1 },
  understand: {
    what: "Finding runs of consecutive values (islands) and the breaks between them (gaps).",
    why: "Streaks, sessions, downtime and consecutive logins are common interview questions.",
    how: "Subtracting a row number from a date gives the same value for consecutive days. Group by that value.",
    when: "Streaks or sessions from a list of dates or times.",
    misleads: "Duplicate dates break the trick; make them distinct first.",
    code: `WITH d AS (SELECT DISTINCT user_id, day FROM logins),
g AS (SELECT *, day - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day))::int AS grp FROM d)
SELECT user_id, MIN(day), MAX(day), COUNT(*) FROM g GROUP BY user_id, grp;`,
  },
  practice: [{ kind: "sql", setup: `CREATE TABLE logins(user_id int, day date);
INSERT INTO logins VALUES (1,'2026-03-01'),(1,'2026-03-02'),(1,'2026-03-02'),(1,'2026-03-03'),(1,'2026-03-06'),(2,'2026-03-01'),(2,'2026-03-05'),(2,'2026-03-06');`,
    prompt: "Longest streak of consecutive login days per user: `user_id`, `days`.",
    starter: "SELECT user_id, COUNT(*) FROM logins GROUP BY user_id", solution: `WITH d AS (SELECT DISTINCT user_id, day FROM logins),
g AS (SELECT user_id, day - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day))::int k FROM d),
s AS (SELECT user_id, COUNT(*) n FROM g GROUP BY user_id, k)
SELECT user_id, MAX(n) FROM s GROUP BY user_id` }],
  interview: [{ q: "How do you find consecutive-day streaks?", weak: "Sort by date and count.",
    strong: "Deduplicate to one row per user per day, subtract the row number from the date so consecutive days share a key, then group by that key. LAG with a flag and a running sum also works and handles session timeouts.",
    points: ["distinct days", "date minus row number", "LAG alternative"] }],
  apply: [["Education", "Study streaks."], ["Developer tools", "Continuous periods of failing builds."], ["Healthcare", "Consecutive days of medication taken."]],
  cards: [["Why subtract a row number from a date?", "Consecutive dates then share one value."], ["How are sessions built from timestamps?", "Flag a new session when the gap from LAG exceeds a limit, then take a running sum."]],
  more: "Search for gaps and islands in SQL.",
});
