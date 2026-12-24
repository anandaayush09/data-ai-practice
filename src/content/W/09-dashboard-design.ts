import { c } from '../schema';
export default c({
  title: "Dashboard design",
  depth: "working",
  understand: {
    what: "Choosing what a page shows so a particular person can make a particular decision.",
    why: "A dashboard nobody acts on is decoration.",
    how: "Write the audience and the question first. Top left: the few headline figures with a comparison. Then the breakdown that explains them, then detail. Bars for comparison, lines for time, a table for lookup.",
    when: "Before building any report, and when one is not being used.",
    alternatives: "A one-off memo or a scheduled alert, often better for a single question.",
    misleads: "A bar axis that does not start at zero exaggerates differences; two axes suggest a link that is not there; a pie with many slices cannot be compared.",
  },
  practice: [
    { kind: "case", prompt: "A regional manager says: 'I want a dashboard for sales.' Plan it.", steps: [
      { ask: "What do you ask before opening Power BI?", model: "What decision they take from it, how often, what they do today, and what 'good' looks like. For example: which stores to visit this week." },
      { ask: "What goes at the top of the page?", model: "Two or three figures tied to that decision, each against target or last period, plus the data's date." },
      { ask: "How will you know it worked?", model: "They use it for the decision in the next cycle. I watch usage, ask what they still look up elsewhere, and remove what nobody reads." },
    ] },
    { kind: "choice", prompt: "Which chart best compares sales across 12 product categories?", options: ["Sorted bar chart", "Pie chart", "Gauge per category", "Line chart"], answer: [0], why: "Length on a common baseline is the easiest comparison; lines imply an order over time." },
  ],
  interview: [{ q: "How do you design a dashboard for a new stakeholder?", weak: "I add all the metrics so they can choose.",
    strong: "I start from the decision and who takes it, agree the metric definitions, sketch one page with headline, explanation and detail, then check with them on real data. I state the refresh time and remove what is not used.",
    points: ["decision and audience", "agreed definitions", "iterate and prune"] }],
  apply: [["Healthcare", "Bed availability for the duty manager."], ["Customer support", "Today's queue for a team lead."], ["Logistics", "Late shipments for the dispatch desk."]],
  cards: [["First question before any dashboard?", "What decision will it support?"], ["Why start a bar axis at zero?", "Bar length encodes the value."]],
  more: "Microsoft Learn: Tips for designing a great Power BI dashboard.",
});
