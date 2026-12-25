import { c, r } from '../schema';
export default c({
  title: "Background jobs",
  depth: "conceptual",
  understand: {
    what: "Work that runs outside a request: on a schedule or triggered, with a status the user can check.",
    why: "Keeps the interface responsive and lets failures be retried.",
    when: "Anything longer than a few seconds.",
    how: "Return a job id with 202, store status and result, let the client poll or get a callback.",
    misleads: "Fire-and-forget tasks inside a web process are lost on restart.",
    code: r`202 Accepted  {"job_id": "..."}  ->  GET /jobs/{id}`,
  },
  practice: [
    { kind: "choice", prompt: "An upload takes two minutes to process. Which API design is best?", options: ["Return 202 with a job id and a status endpoint", "Keep the request open for two minutes", "Return 200 at once and run the work without recording it"], answer: [0], why: "The client gets an immediate answer and can check progress." },
  ],
  interview: [{ q: "How should an API handle long work?", weak: "Increase the timeout.",
    strong: "Accept, queue it, return a job id, expose status and result, make the job retryable and clean up old results.",
    points: ["202 and job id", "status", "durability"] }],
  cards: [["Status code for accepted work?", "202."], ["Where should job state live?", "In durable storage, not process memory."]],
  more: "FastAPI documentation: Background tasks.",
});
