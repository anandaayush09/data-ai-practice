import { c } from '../schema';
export default c({
  title: "Storage",
  depth: "conceptual",
  understand: {
    what: "Block, file and object storage, plus databases, each suited to a different access pattern.",
    why: "The choice affects cost, speed and durability.",
    how: "Ask how data is read and written, its size and how long it is kept.",
    when: "Any design round.",
    misleads: "Cheap object storage is slow for many tiny random updates.",
  },
  interview: [{ q: "Where would you keep uploaded PDFs?", weak: "In the database.",
    strong: "The files in object storage, their metadata and permissions in a database, and derived chunks in the search index.",
    points: ["object storage for files", "metadata separate"] }],
  cards: [["Good use of object storage?", "Large files read whole."], ["What is durability?", "Data surviving failures."]],
  more: "Designing Data-Intensive Applications.",
});
