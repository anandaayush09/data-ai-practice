import { c } from '../schema';
export default c({
  title: "Metric definitions",
  depth: "working",
  understand: {
    what: "One written, shared definition per metric: formula, filters, grain, time column, owner.",
    why: "Two teams with two 'active users' waste meetings arguing about numbers.",
    how: "Keep definitions in code or a dictionary next to the models, name the owner, version changes and announce them.",
    when: "Any number used by more than one team or for a decision.",
    alternatives: "A semantic layer that serves the definition to every tool.",
    misleads: "The same name with a changed definition creates a fake trend at the change date.",
  },
  practice: [
    { kind: "sql", prompt: "Definition: **active users** = distinct users with at least one `purchase` or `message` event in the month, excluding staff. Return `active`.",
      setup: "CREATE TABLE events(user_id int, event text, staff boolean, day date); INSERT INTO events VALUES (1,'purchase',false,'2026-03-02'),(1,'message',false,'2026-03-05'),(2,'login',false,'2026-03-03'),(3,'message',true,'2026-03-04'),(4,'message',false,'2026-03-20'),(5,'purchase',false,'2026-04-01');",
      starter: "SELECT COUNT(*) AS active FROM events",
      solution: "SELECT COUNT(DISTINCT user_id) AS active FROM events WHERE event IN ('purchase','message') AND NOT staff AND day >= '2026-03-01' AND day < '2026-04-01'" },
  ],
  interview: [{ q: "Marketing and product report different conversion rates. What do you do?", weak: "Use whichever is higher.",
    strong: "Write both definitions side by side: who counts, over what window, from which source. Show how much each difference contributes, then agree one definition with an owner, or two clearly named metrics.",
    points: ["compare definitions", "quantify the gap", "agree and own"] }],
  apply: [["E-commerce", "Gross against net revenue."], ["Customer support", "What counts as resolved."], ["Education", "What counts as an active learner."]],
  cards: [["Why version metric definitions?", "A change otherwise looks like a real movement."], ["What belongs in a definition besides the formula?", "Filters, grain, time column, owner."]],
  more: "Your Data Analyst guide: metric dictionary.",
});
