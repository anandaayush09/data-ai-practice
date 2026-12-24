import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Salary and notice period",
  depth: "working",
  understand: {
    what: "Questions about current and expected pay and when you can join.",
    why: "A careless number early can limit the offer.",
    how: "Research the range for the role, city and level from several sources. Give a range or ask for their budget first, know your minimum, and state your notice period truthfully.",
    when: "Often in the HR screen; negotiate after they want to hire you.",
    misleads: "One salary site or one person's post is not the market. Fixed pay, variable pay, bonus and stock are different things.",
  },
  practice: [{ kind: "story", prompt: "Write your answers for expected salary and notice period, with the sources for your range.", tips: ["At least two sources with dates", "A range whose bottom you would accept", "Fixed and variable separately", "Never invent a competing offer"] }],
  interview: [{ q: "What salary do you expect?", weak: "Whatever is the company standard.",
    strong: "From what I see for this role and level here, [range] is typical, and with [relevant strength] I am looking at around [figure]. I would like to understand the full structure too. What range have you budgeted?",
    points: ["researched range", "tied to value", "whole package", "asks their budget"] }],
  cards: [["When is the best time to negotiate?", "After they have decided they want you."], ["What should you know before the call?", "Your range and your minimum."]],
  more: "Current job postings and salary reports for your city.",
});
