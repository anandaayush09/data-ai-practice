import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Workflow patterns",
  depth: "working",
  understand: {
    what: "Reusable shapes: prompt chaining, routing, parallel calls, orchestrator with workers, and evaluator-optimiser.",
    why: "Most production systems are one of these, not a free-running agent.",
    how: "Chain for sequential steps with checks between. Route by input type. Run independent parts in parallel and merge. An orchestrator splits a task at run time. An evaluator scores a draft and sends feedback until it passes or a limit is reached.",
    when: "Evaluator loops when you have a clear pass rule, such as a failing test.",
    misleads: "A model grading its own work can approve bad output confidently. Prefer a programmatic check where one exists.",
    code: r`def refine(write, check, task, rounds=3):
    feedback = None
    for _ in range(rounds):
        draft = write(task, feedback)
        ok, feedback = check(draft)
        if ok:
            return draft
    return None`,
  },
  practice: [{ kind: "python", prompt: "Write `refine(write, check, task, rounds=3)`. `write(task, feedback)` returns a draft; `check(draft)` returns `(ok, feedback)`. Return `(draft, attempts)` for the first passing draft, or `(None, rounds)`.",
    starter: r`def refine(write, check, task, rounds=3):
    return write(task, None), 1`,
    solution: r`def refine(write, check, task, rounds=3):
    feedback = None
    for attempt in range(1, rounds + 1):
        draft = write(task, feedback)
        ok, feedback = check(draft)
        if ok:
            return draft, attempt
    return None, rounds`,
    tests: r`def write(task, feedback):
    return task if feedback is None else task + feedback
check = lambda d: (d.endswith("!"), "!")
assert refine(write, check, "hi") == ("hi!", 2)
assert refine(write, lambda d: (False, "x"), "a", rounds=2) == (None, 2)` }],
  interview: [{ q: "Name agent workflow patterns and one use of each.", weak: "I use LangChain for all of it.",
    strong: "Chaining for extract then format; routing to send billing and technical questions to different prompts; parallel calls to check several policies at once; orchestrator-workers to research sub-questions decided at run time; evaluator-optimiser to revise SQL until it runs and passes checks.",
    points: ["several patterns", "a use for each", "why pick the simplest"] }],
  apply: [["Legal", "Draft a clause, check it against rules, revise."], ["Education", "Route a question to the right subject tutor."], ["E-commerce", "Check stock, price and policy in parallel."]],
  cards: [["When does an evaluator loop help?", "When there is a clear test for success."], ["Orchestrator-workers versus parallel calls?", "The orchestrator decides the subtasks at run time."]],
  more: "Anthropic: Building effective agents.",
});
