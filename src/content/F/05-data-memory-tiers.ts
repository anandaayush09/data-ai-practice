import { c } from '../schema';
export default c({
  title: "Data layer and memory tiers",
  depth: "conceptual",
  understand: {
    what: "Where each kind of state lives: working context, session store, long-term memory, knowledge index and records.",
    why: "Putting everything in the prompt or one database does not scale.",
    how: "Short-term in fast storage with expiry, durable facts in a database, documents in an index; say who can read each and how it is deleted.",
    when: "Designing anything that remembers.",
    misleads: "Stored memories can be wrong or sensitive and keep influencing answers.",
  },
  interview: [{ q: "How would an assistant remember a user?", weak: "Keep the whole chat forever.",
    strong: "Recent turns in context, a summary per session, confirmed facts in a database with consent, retrieval when relevant, and a way to view and delete.",
    points: ["tiers", "consent and deletion"] }],
  cards: [["Where do recent turns live?", "In the context or a fast session store."], ["What must users be able to do with memory?", "See and delete it."]],
});
