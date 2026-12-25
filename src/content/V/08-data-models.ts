import { c } from '../schema';
export default c({
  title: "Data models and slicers",
  depth: "conceptual",
  understand: {
    what: "The data model holds several tables linked by relationships, so one pivot can use them together. Slicers are clickable filters that can drive several pivots.",
    why: "It avoids copying descriptions onto every row and keeps one version of each fact.",
    how: "Load tables to the model, relate the many side (sales) to the one side (products) on a key, and write measures.",
    when: "More than one table, or more rows than a sheet handles comfortably.",
    alternatives: "One flat merged table, or Power BI.",
    misleads: "A missing or wrong relationship repeats the grand total on every row. A slicer connected to only some pivots makes a dashboard disagree with itself.",
  },
  practice: [
    { kind: "choice", prompt: "A pivot shows the same total beside every category. Why?", options: ["No active relationship joins the category table to the sales table", "The values in the sales table are stored as text instead of numbers", "Slicers were not added"], answer: [0], why: "Without a relationship, the category does not filter the sales rows." },
  ],
  interview: [{ q: "When would you use the Excel data model instead of lookups?", weak: "For big files only.",
    strong: "When several tables are related and I want one set of measures across them. It avoids heavy lookup columns and handles distinct counts. The relationship needs a unique key on the one side.",
    points: ["relationships", "one and many sides", "measures"] }],
  apply: [["E-commerce", "Orders related to products and customers."], ["HR", "Attendance related to employees."], ["Logistics", "Trips related to vehicles and routes."]],
  cards: [["Which side needs a unique key?", "The one side."], ["What can a slicer filter?", "Every pivot it is connected to."]],
  more: "Microsoft Support: Create a Data Model in Excel.",
});
