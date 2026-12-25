import { c } from '../schema';
export default c({
  title: "Recommendations",
  depth: "working",
  understand: {
    what: "Turning a finding into a specific action with its expected effect, cost, risk and how you will know.",
    why: "An analysis without a recommendation leaves the work to the reader.",
    how: "Say what to do, who does it, what it should change and by roughly how much, what could go wrong, and when to check. Offer one preferred option.",
    when: "At the end of every analysis that informs a decision.",
    alternatives: "Recommend a small test when the evidence is weak.",
    misleads: "A confident action built on a correlation can spend money on nothing. Ignoring the cost makes any improvement look worthwhile.",
  },
  practice: [
    { kind: "choice", prompt: "Which is the best recommendation?", options: ["Show delivery fees on the product page for a two-week test on 20% of users; expect fewer checkout exits; review on the 15th", "Improve the checkout experience", "Users dislike delivery fees, so the team should think carefully about how checkout makes them feel and discuss it at the next review", "Collect more data"], answer: [0], why: "It names the action, scale, expected effect and review date." },
    { kind: "case", prompt: "Analysis: customers who use the wishlist buy twice as much.", steps: [
      { ask: "Should the company push everyone to use the wishlist?", model: "Not yet. Keen buyers may simply use wishlists more. That is correlation." },
      { ask: "What do you recommend instead?", model: "A randomised prompt to use the wishlist for half of new users, measuring purchases over 30 days, before investing further." },
    ] },
  ],
  interview: [{ q: "Tell me how you present a finding to a manager.", weak: "I show the dashboard and all my queries.",
    strong: "Answer first: what happened and what I suggest, then the two or three facts behind it, the size of the effect, how sure I am, and what would change my mind. Detail goes in an appendix.",
    points: ["answer first", "size and confidence", "action"] }],
  apply: [["HR", "Change the interview step where candidates drop."], ["Manufacturing", "Move a maintenance slot."], ["Customer support", "Add a help article for the top ticket."]],
  cards: [["What should a recommendation contain?", "Action, owner, expected effect, risk, check date."], ["When do you recommend a test?", "When the evidence does not show cause."]],
  more: "Your Data Analyst guide: business communication.",
});
