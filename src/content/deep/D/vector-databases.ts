import { d, r } from '../../schema';
export default d({
  teach: "A vector database stores embeddings and finds the nearest ones quickly, together with their text and metadata.\n\n### Exact and approximate\nComparing the query with every vector is exact and perfectly fine for thousands. At larger sizes an **approximate nearest neighbour** index answers much faster and may miss some true neighbours.\n\n### Common indexes\n- **HNSW**: a layered graph that is walked towards the query. High recall and fast, using a lot of memory.\n- **IVF**: vectors are grouped into clusters and only the closest clusters are searched. Lighter, with recall depending on how many are probed.\n- **Quantisation** compresses vectors to save memory at some loss of accuracy.\n\nEach has settings that trade **recall** against speed. Measure recall by comparing with exact search.\n\n### Filtering\nReal queries say \"this tenant, last year, documents I may read\". Filtering after the search can return too few results; engines differ in how they filter during it, so test with selective filters.\n\n### Which to use\nIf you already run PostgreSQL, the **pgvector** extension keeps vectors beside your data, with joins, transactions and one system to operate. A dedicated service helps at very large scale or for special features.\n\n### Operations\nUpdates and deletes must reach the index. Keep the source of truth elsewhere so the index can be rebuilt.\n\nDecide early how a document is updated. Replacing all chunks by document id in one transaction avoids a moment when old and new text are both searchable.\n\n### Common mistakes\n- Adding an index and never checking recall.\n- Forgetting the tenant filter.\n- A new database for a few thousand rows.",
  example: { kind: "sql", setup: r`CREATE TABLE docs (id int, tenant text, x float, y float);
INSERT INTO docs VALUES (1,'acme',0.9,0.1),(2,'zen',1.0,0.0),(3,'acme',0.7,0.7),(4,'acme',0.0,1.0);`,
      code: r`SELECT id, round((x * 1.0 + y * 0.0)::numeric / sqrt(x * x + y * y)::numeric, 3) AS cosine
FROM docs
WHERE tenant = 'acme'
ORDER BY cosine DESC
LIMIT 2`,
      output: "id | cosine\n1 | 0.994\n3 | 0.707",
      steps: ["The query vector is (1, 0), and these vectors have only two numbers.", "The tenant filter runs before ranking.", "Cosine similarity is computed for every remaining row, which is exact search.", "Document 2 is closer, but belongs to another tenant and is never returned."] },
  practice: [
    { kind: "choice", prompt: "What do you give up with an approximate index such as HNSW?",
      options: ["Some true neighbours may be missed, in return for speed", "Documents can no longer be filtered by their metadata", "Scores change from cosine similarity into probabilities", "The vectors can no longer be updated after being added"],
      answer: [0], why: "Recall is traded for speed." },
    { kind: "sql", prompt: "Return the `id`s of the 2 documents of tenant `zen` with the largest dot product with (0, 1), best first.", setup: r`CREATE TABLE docs (id int, tenant text, x float, y float);
INSERT INTO docs VALUES (1,'zen',1,0),(2,'zen',0.2,0.9),(3,'acme',0,1),(4,'zen',0.6,0.6);`, ordered: true,
      starter: r`SELECT id FROM docs ORDER BY y DESC LIMIT 2`,
      solution: r`SELECT id FROM docs WHERE tenant = 'zen' ORDER BY x * 0 + y * 1 DESC LIMIT 2` },
    { kind: "python", prompt: "This recall figure divides by the number returned by the fast index. Divide by the number of true neighbours.", bug: true,
      starter: r`def recall(approx, exact):
    return len(set(approx) & set(exact)) / len(approx)`,
      solution: r`def recall(approx, exact):
    return len(set(approx) & set(exact)) / len(exact)`,
      tests: r`assert recall([1, 2], [1, 3, 4, 5]) == 0.25
assert recall([1, 2, 3, 4], [1, 2]) == 1.0` },
  ],
  held: { kind: "sql", prompt: "Every document has an `updated` year. Return the ids of `acme` documents from 2026 or later, ordered by squared distance from (1, 1), nearest first.", setup: r`CREATE TABLE docs (id int, tenant text, updated int, x float, y float);
INSERT INTO docs VALUES (1,'acme',2025,1,1),(2,'acme',2026,0,0),(3,'acme',2027,0.9,1),(4,'zen',2026,1,1);`, ordered: true,
      starter: r`SELECT id FROM docs ORDER BY id`,
      solution: r`SELECT id FROM docs WHERE tenant = 'acme' AND updated >= 2026
ORDER BY (x - 1) * (x - 1) + (y - 1) * (y - 1)` },
  interview: [
    { q: "Do you always need a dedicated vector database?",
      weak: "Yes, for any RAG system.",
      strong: "No. Thousands of vectors can be searched exactly; Postgres with pgvector handles much more beside the rest of the data. A dedicated store earns its place with scale or features I can name.",
      points: ["size first", "pgvector", "justify complexity"],
      followups: [["Search became slow at two million rows.", "Add an approximate index, tune its settings and measure recall against exact search."], ["Results drop to two after filtering.", "The filter runs after the index; use the engine’s filtered search, partition by tenant or fetch more."], ["How do you delete a user’s data?", "Delete the rows and confirm the index no longer returns them, including backups under policy."]] },
    { q: "How does HNSW find neighbours?",
      weak: "It sorts all the vectors.",
      strong: "It walks a layered graph, taking big steps in sparse upper layers and refining in lower ones, keeping a shortlist of the best candidates.",
      points: ["graph walk", "layers"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 6, RAG and Agents: retrieval algorithms", "date": "24 December 2026"},
});
