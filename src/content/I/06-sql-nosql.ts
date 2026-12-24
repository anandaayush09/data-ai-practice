import { c } from '../schema';
export default c({
  title: "SQL vs NoSQL",
  depth: "conceptual",
  understand: {
    what: "Relational tables with joins and transactions against document, key-value, wide-column or graph stores.",
    why: "The data shape and access pattern decide.",
    how: "Start relational unless a specific need such as huge write scale, flexible documents or graph traversal says otherwise.",
    when: "Choosing a main store.",
    misleads: "NoSQL does not mean faster; it moves the work of consistency to your code.",
  },
  interview: [{ q: "Which database would you pick?", weak: "NoSQL, it scales.",
    strong: "I ask about relationships, transactions, query patterns and scale. PostgreSQL handles most cases, including JSON; I add another store for a clear reason.",
    points: ["ask first", "relational default", "justify others"] }],
  cards: [["What does ACID give?", "Safe transactions."], ["A key-value use?", "Sessions and caches."]],
  more: "Designing Data-Intensive Applications.",
});
