import { c } from '../schema';
export default c({
  title: "Workbook layout",
  depth: "conceptual",
  understand: {
    what: "Separating inputs, calculations and outputs, with a short notes sheet saying what the workbook does and where the data comes from.",
    why: "Someone else has to change it without breaking it, often you in three months.",
    how: "One table per sheet, one row per record, one header row, no merged cells in data, assumptions in labelled cells.",
    when: "Any file that is shared or reused.",
    alternatives: "Move the logic to SQL, Power Query or a BI tool when the file grows.",
    misleads: "A tidy summary can hide typed-over numbers inside formula columns, which silently stop updating.",
  },
  practice: [
    { kind: "choice", prompt: "Which choices make a workbook easier to trust?", options: ["Assumptions such as the tax rate sit in labelled cells", "Raw data is kept unchanged on its own sheet", "Totals are typed in after being calculated elsewhere", "Cells are merged inside the data table"], answer: [0, 1], why: "Typed totals stop updating, and merged cells break sorting and pivots." },
  ],
  interview: [{ q: "You inherit a messy workbook used every week. What do you do?", weak: "Rebuild it from scratch straight away.",
    strong: "First record its current outputs as a baseline. Then trace inputs to outputs, find hard-coded values, and change one part at a time, checking the outputs still match. I rebuild only once I know what it does.",
    points: ["baseline first", "trace and find hard codes", "change in steps"] }],
  apply: [["Healthcare", "A monthly occupancy workbook."], ["Manufacturing", "A shift planning sheet."], ["Travel", "A fare comparison file."]],
  cards: [["Why one row per record?", "Filters, pivots and lookups depend on it."], ["Where should assumptions go?", "In labelled input cells."]],
  more: "Microsoft Support: Guidelines for organising data on a worksheet.",
});
