import { c, r } from '../schema';
export default c({
  title: "Semantic caching",
  depth: "conceptual",
  understand: {
    what: "Reusing an earlier answer when a new question is close enough in embedding space.",
    why: "Saves money and time on repeated questions.",
    when: "Many near-identical, non-personal questions.",
    how: "Store question embedding, answer and scope; hit only above a high threshold and within the same user or tenant scope; expire on content change.",
    alternatives: "Exact-match caching; the provider's prompt caching for shared context.",
    misleads: "Close questions can need different answers, and a cache across users can leak one person's data to another.",
    code: r`if best.score > 0.95 and best.scope == scope: return best.answer`,
  },
  practice: [
    { kind: "choice", prompt: "Which should **not** be served from a shared semantic cache?", options: ["'What is my account balance?'", "'What are your opening hours?'", "'Where is your head office?'"], answer: [0], why: "The answer is personal; sharing it leaks data and is wrong for the next person." },
  ],
  interview: [{ q: "What are the risks of semantic caching?", weak: "None, it only saves money.",
    strong: "Wrong reuse for questions that look alike but differ, stale answers, and leaking across users. I scope keys, use a high threshold, expire with content and sample the hits for review.",
    points: ["false hits", "staleness", "scoping"] }],
  cards: [["How is it different from exact caching?", "It matches by similarity, not identical text."], ["What must be part of the cache key?", "The permission scope."]],
  more: "AI Engineering: caching.",
});
