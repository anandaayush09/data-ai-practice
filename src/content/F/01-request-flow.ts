import { c } from '../schema';
export default c({
  title: "Request flow",
  depth: "working",
  understand: {
    what: "The path of one AI request: auth, input checks, context gathering, model call, output checks, response, logging.",
    why: "A design answer is a clear path with the failure of each step.",
    how: "State the requirements, draw the path, then for each step say latency, failure behaviour and what is recorded.",
    when: "The opening of any AI system design.",
    misleads: "Drawing boxes with no numbers or failure cases shows nothing.",
  },
  practice: [
    { kind: "case", prompt: "Design a leave-policy assistant for 5,000 employees.", steps: [{"ask": "What do you ask first?", "model": "Volume, languages, sources, who may see what, acceptable wrong-answer risk and latency."}, {"ask": "What is the request path?", "model": "Sign-in, input check, retrieve with role filter, generate with citations, verify citations, answer or hand off to HR, log."}, {"ask": "What fails and what happens then?", "model": "No relevant passage: say so and route to HR. Model down: show the source links. Stale policy: reindex on change."}] },
  ],
  interview: [{ q: "Design an assistant over company documents.", weak: "Use a vector database and an LLM.",
    strong: "Clarify users, volume, latency and permissions; then ingest, retrieve with permission filters, generate with citations, check, log, evaluate; say what happens when each step fails.",
    points: ["requirements first", "full path", "failures and permissions"] }],
  apply: [["HR", "Policy questions."], ["Legal", "Clause search with citations."], ["Customer support", "Order help."]],
  cards: [["First thing to ask in a design round?", "Who uses it, how often, and what counts as good."], ["Where are permissions applied?", "At retrieval and at every tool."]],
});
