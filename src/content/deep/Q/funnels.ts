import { d, r } from '../../schema';
import { EVENTS } from '../../data';
export default d({
  teach: "A funnel counts how many people pass through ordered steps: visit, add to cart, pay. The drop between steps tells you where to look.\n\n### Count people, not events\nA user who visits five times is one visitor. Reduce to one row per user first, with one column per step holding the first time it happened. `MIN(at) FILTER (WHERE step = 'cart')` does this in a single pass.\n\n### Enforce the order\n\"Paid\" should count only if it came after \"cart\", and \"cart\" only if it came after \"visit\". Compare the timestamps. Without this, someone who added to cart before your tracking started inflates a later step, and a step can exceed the one before it.\n\n### Set a window\nHow long may the journey take: the same session, a day, a week? A short window understates considered purchases; no window credits a payment to a visit months earlier. State it.\n\n### Two conversion rates\nStep conversion divides by the previous step and shows where people leave. Overall conversion divides by the first step and shows the end result. Label which is which.\n\n### Break it down carefully\nSplit by device, country or channel to find where the drop is. Small segments swing wildly, so show counts. And check the mix: overall conversion can fall while every segment holds steady, if more traffic now comes from a weaker segment.\n\n### Check tracking first\nA sudden drop at one step on one app version is usually a broken event, not changed behaviour. Compare event volumes with server records, such as payments in the database, before explaining anything with psychology.",
  example: { kind: "sql", setup: EVENTS,
      code: r`SELECT user_id,
       MIN(at) FILTER (WHERE step = 'visit') AS visit,
       MIN(at) FILTER (WHERE step = 'cart') AS cart,
       MIN(at) FILTER (WHERE step = 'pay') AS pay
FROM events
GROUP BY user_id
ORDER BY user_id;`,
      output: "user_id | visit | cart | pay\n1 | 2026-03-01 10:00:00 | 2026-03-01 10:05:00 | 2026-03-01 10:09:00\n2 | 2026-03-01 11:00:00 | 2026-03-02 09:00:00 | NULL\n3 | 2026-03-02 12:00:00 | NULL | NULL\n4 | NULL | 2026-03-03 08:00:00 | NULL\n5 | 2026-03-03 09:00:00 | 2026-03-03 09:10:00 | 2026-03-03 09:30:00",
      steps: ["One row per user, with the first time of each step.", "A `NULL` means the step never happened.", "User 4 has a cart but no visit, so an ordered funnel must not count that cart."] },
  practice: [
    { kind: "sql", prompt: "Return each `step` with `users`, the number of distinct users who did it.", setup: EVENTS,
      starter: r`SELECT step, COUNT(*) AS users FROM events GROUP BY step`,
      solution: r`SELECT step, COUNT(DISTINCT user_id) AS users FROM events GROUP BY step` },
    { kind: "sql", prompt: "Return one row with `carts` (users who added to cart after a visit) and `rate`, carts divided by all visitors, rounded to 2 decimals.", setup: EVENTS,
      starter: r`SELECT COUNT(DISTINCT user_id) AS carts, 0 AS rate FROM events WHERE step = 'cart'`,
      solution: r`WITH u AS (
  SELECT user_id, MIN(at) FILTER (WHERE step = 'visit') AS v, MIN(at) FILTER (WHERE step = 'cart') AS c
  FROM events GROUP BY user_id
)
SELECT COUNT(*) FILTER (WHERE c > v) AS carts,
       ROUND(COUNT(*) FILTER (WHERE c > v) * 1.0 / COUNT(*) FILTER (WHERE v IS NOT NULL), 2) AS rate
FROM u` },
    { kind: "sql", prompt: "This should count users who added to cart within one hour of their first visit, column `n`. It ignores the time limit and the order.", setup: EVENTS, bug: true,
      starter: r`SELECT COUNT(DISTINCT user_id) AS n FROM events WHERE step = 'cart'`,
      solution: r`WITH u AS (
  SELECT user_id, MIN(at) FILTER (WHERE step = 'visit') AS v, MIN(at) FILTER (WHERE step = 'cart') AS c
  FROM events GROUP BY user_id
)
SELECT COUNT(*) AS n FROM u WHERE c > v AND c <= v + interval '1 hour'` },
  ],
  held: { kind: "sql", prompt: "Return `user_id` of users who added to cart after visiting and never paid.", setup: EVENTS,
      starter: r`SELECT user_id FROM events WHERE step = 'cart'`,
      solution: r`SELECT user_id FROM events GROUP BY user_id
HAVING MIN(at) FILTER (WHERE step = 'cart') > MIN(at) FILTER (WHERE step = 'visit')
   AND COUNT(*) FILTER (WHERE step = 'pay') = 0` },
  interview: [
    { q: "Overall conversion fell but each channel’s conversion is flat. Explain.",
      weak: "The data must be wrong.",
      strong: "The mix shifted towards a channel that converts less. I show counts and rates by channel before and after, and report the mix effect separately from any change within channels.",
      points: ["mix shift", "show counts"],
      followups: [["What is this effect called?", "It is a form of Simpson’s paradox."], ["What would you recommend?", "Judge each channel on its own rate and cost, not on the blended figure."]] },
    { q: "How do you handle a user who repeats steps?",
      weak: "Count every event.",
      strong: "Count the user once per step, using the first time, and require each step to follow the previous one within a stated window.",
      points: ["one per user", "order and window"] },
  ],
  checked: {"source": "PostgreSQL documentation: aggregate expressions and date functions", "url": "https://www.postgresql.org/docs/current/functions-aggregate.html", "date": "24 December 2026"},
});
