import { c, r } from '../schema';
const SETUP = "CREATE EXTENSION IF NOT EXISTS vector; CREATE TABLE docs(id int, tenant text, body text, embedding vector(3)); INSERT INTO docs VALUES (1,'acme','refunds','[1,0,0]'),(2,'acme','shipping','[0,1,0]'),(3,'globex','refunds secret','[0.99,0.1,0]'),(4,'acme','returns','[0.8,0.2,0]');";
export default c({
  title: "Vector databases",
  depth: "working",
  understand: {
    what: "Storage and search over vectors, usually with approximate indexes such as HNSW, plus metadata filters. pgvector adds this to PostgreSQL.",
    why: "Comparing a query with millions of vectors one by one is too slow.",
    how: "Store vector and metadata together, filter by permission in the query, and tune the index for the recall you need.",
    when: "Large collections searched often.",
    alternatives: "Exact search in NumPy for a few thousand items; Postgres you already run; Qdrant and others for scale.",
    misleads: "Approximate indexes can miss results, and filtering after the search can leave fewer than k or nothing.",
    code: r`SELECT id FROM docs WHERE tenant = 'acme'
ORDER BY embedding <=> '[1,0,0]' LIMIT 2;   -- <=> is cosine distance`,
  },
  practice: [
    { kind: "sql", prompt: "Return the `id`s of the 2 documents of tenant `acme` closest to `[1,0,0]` by cosine distance.", setup: SETUP, ordered: true,
      starter: "SELECT id FROM docs ORDER BY embedding <=> '[1,0,0]' LIMIT 2",
      solution: "SELECT id FROM docs WHERE tenant = 'acme' ORDER BY embedding <=> '[1,0,0]' LIMIT 2" },
  ],
  interview: [{ q: "Do you always need a dedicated vector database?", weak: "Yes, for any RAG system.",
    strong: "No. Small collections can be searched exactly, and pgvector keeps vectors beside the rest of the data with the same permissions. A dedicated store helps at large scale or heavy filtering needs.",
    points: ["size", "reuse Postgres", "when to move"] }],
  apply: [["Banking", "Tenant-filtered document search."], ["Education", "Lesson search."], ["Travel", "Similar listing search."]],
  cards: [["What does HNSW trade for speed?", "Some recall."], ["Where should permission filters run?", "Inside the search query."]],
  more: "pgvector README; Hands-On RAG.",
});
