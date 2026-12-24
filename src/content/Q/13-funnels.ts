import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Funnels",
  depth: "working",
  level: { ai: 1 },
  types: ["product"],
  understand: {
    what: "A funnel counts how many users reach each step of a journey.",
    why: "It shows where people drop off, which is where to act.",
    how: "Reduce events to one row per user with the first time of each step, then count steps that happened in order.",
    when: "Sign-up, checkout, onboarding and support deflection.",
    misleads: "Counting events instead of users, or ignoring order and time limits, can make a later step larger than an earlier one.",
    code: `SELECT user_id,
       MIN(at) FILTER (WHERE step = 'visit') AS visit,
       MIN(at) FILTER (WHERE step = 'cart')  AS cart
FROM events GROUP BY user_id;`,
  },
  practice: [{ kind: "sql", setup: EVENTS, prompt: "One row with three numbers: users who visited, then added to cart after visiting, then paid after the cart.",
    starter: `SELECT COUNT(*) FILTER (WHERE step='visit'), COUNT(*) FILTER (WHERE step='cart'), COUNT(*) FILTER (WHERE step='pay') FROM events`,
    solution: `WITH u AS (SELECT user_id, MIN(at) FILTER (WHERE step='visit') v, MIN(at) FILTER (WHERE step='cart') c, MAX(at) FILTER (WHERE step='pay') p FROM events GROUP BY 1)
SELECT COUNT(v), COUNT(*) FILTER (WHERE c > v), COUNT(*) FILTER (WHERE c > v AND p > c) FROM u`, bug: true }],
  interview: [{ q: "Conversion fell at the payment step. What do you do?", weak: "Improve the payment page.",
    strong: "First confirm the tracking did not change and the drop is not noise. Then split by device, payment method, country and app version to localise it, check releases and outages at that time, and only then recommend a fix with an expected effect.",
    points: ["validate data", "segment", "timeline of changes", "recommend with size"] }],
  apply: [["HR and recruiting", "Applied, screened, interviewed, hired."], ["Customer support", "Bot started, resolved, escalated."], ["Banking", "Loan application stages."]],
  cards: [["What unit should a funnel count?", "Usually unique users or sessions, not events."], ["Why check step order?", "Otherwise unrelated events are counted as progress."]],
  more: "Any product analytics guide on funnels.",
});
