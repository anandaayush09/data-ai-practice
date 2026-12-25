import { c } from '../schema';
export default c({
  title: "Drill-down and slicers",
  depth: "conceptual",
  understand: {
    what: "Ways for readers to explore: slicers filter a page, hierarchies drill from year to month, drill-through opens a detail page for one item.",
    why: "One report can answer follow-up questions without ten copies.",
    when: "When readers ask 'for which one?' after the headline.",
    how: "Keep a few slicers, sync those that should apply across pages, and show the current selection in the title.",
    misleads: "Hidden selections make two people read different numbers from the same report. A visual may be excluded from a slicer by its interaction settings.",
  },
  practice: [
    { kind: "choice", prompt: "Two managers open the same report and see different totals. What are likely causes?", options: ["Different slicer selections or saved views", "Row-level security gives them different rows", "Their charts are set to use different colour themes", "One has a larger screen"], answer: [0, 1], why: "Selections and security both change the rows behind the numbers." },
  ],
  interview: [{ q: "What is the difference between drill-down and drill-through?", weak: "They are the same.",
    strong: "Drill-down moves down a hierarchy inside one visual, such as year to month. Drill-through jumps to another page filtered to the item you chose, to show its detail.",
    points: ["hierarchy in one visual", "another page filtered to an item"] }],
  apply: [["Banking", "Drill from branch to account type."], ["HR", "Drill through from a team to its open roles."], ["E-commerce", "Category down to product."]],
  cards: [["What shows a report reader what is filtered?", "A title or text that states the selection."], ["Drill-through means?", "Opening a detail page filtered to one item."]],
  more: "Microsoft Learn: Set up drillthrough in Power BI reports.",
});
