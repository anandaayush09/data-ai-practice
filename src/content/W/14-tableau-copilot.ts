import { c } from '../schema';
export default c({
  title: "Tableau and Copilot",
  depth: "awareness",
  understand: {
    what: "Tableau is the other widely used dashboard tool, built around dragging fields onto shelves, with level-of-detail expressions for totals at another grain. Copilot in Power BI drafts pages and DAX from a question; it needs a paid Fabric or Premium capacity, so check current requirements.",
    misleads: "A generated measure can run and still be wrong. Check it against a total you computed yourself.",
  },
  interview: [{ q: "You know Power BI. How would you manage in a Tableau team?", weak: "Tableau is completely different, I would need a course first.",
    strong: "The ideas carry over: grain, joins, filters, aggregation and design. I would learn its names for them, such as level-of-detail expressions, by rebuilding one of my dashboards in Tableau Public.",
    points: ["ideas transfer", "a concrete way to learn"] }],
  cards: [["Tableau's tool for aggregating at a different grain?", "Level-of-detail (LOD) expressions."], ["What do you do with AI-written DAX?", "Test it against a figure worked out another way."]],
  more: "Tableau Public; Microsoft Learn: Copilot for Power BI.",
});
