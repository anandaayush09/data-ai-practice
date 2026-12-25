import { c, r } from '../schema';
export default c({
  title: "Keeping an index fresh",
  depth: "conceptual",
  understand: {
    what: "Adding, updating and deleting chunks as source documents change.",
    why: "A stale or deleted policy answered confidently is worse than no answer.",
    when: "Any index over changing content.",
    how: "Keep a source id and content hash per chunk; re-embed only what changed; delete chunks of removed or replaced documents; record when each was indexed.",
    misleads: "Only adding new chunks leaves old versions competing with new ones. Permissions that changed at the source may not have changed in the index.",
    code: r`if sha256(doc.text) != stored_hash[doc.id]: delete(doc.id); index(doc)`,
  },
  practice: [
    { kind: "python", prompt: "Write `plan(source, index)` where both map `doc_id -> content hash`. Return `(to_index, to_delete)` as sorted lists: index new or changed documents, delete removed or changed ones.",
      starter: r`def plan(source, index):
    return (sorted(source), [])`,
      solution: r`def plan(source, index):
    add = sorted(d for d, h in source.items() if index.get(d) != h)
    drop = sorted(d for d, h in index.items() if source.get(d) != h)
    return add, drop`,
      tests: r`assert plan({"a": 1, "b": 2, "c": 3}, {"a": 1, "b": 9, "z": 4}) == (["b", "c"], ["b", "z"])
assert plan({}, {}) == ([], [])` },
  ],
  interview: [{ q: "A policy was withdrawn but the bot still quotes it. Why?", weak: "The model remembers it.",
    strong: "Its chunks are probably still in the index, or in a cache. Deletions must flow from the source, checked by a periodic reconciliation of source ids against indexed ids.",
    points: ["deletions", "caches", "reconcile"] }],
  cards: [["How do you detect a changed document?", "Compare content hashes."], ["What must a deletion remove?", "All its chunks and cached answers."]],
  more: "Designing Data-Intensive Applications: derived data.",
});
