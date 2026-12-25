import { d, r } from '../../schema';
export default d({
  teach: "An agent loop needs rules that end it even when the model would carry on. These rules live in code.\n\n### Reasons to stop\n- **Success:** the model answers and any check passes.\n- **Step limit:** a maximum number of turns or tool calls.\n- **Budget:** tokens, money or elapsed time.\n- **Repetition:** the same call with the same arguments again.\n- **No progress:** several turns that add nothing new.\n- **Unrecoverable error:** a tool or permission that cannot work.\n\n### In LangGraph\nThe **recursion limit** caps the steps of one run and raises `GraphRecursionError`. Recent versions default to a very high number, so set your own for each agent. A counter in state lets the graph choose a graceful ending before the hard stop.\n\n### What to return\nSay that the task is unfinished, what was done, what was not and what the person can do. Returning the last draft as if it were complete hides the failure. If actions were already taken, list them.\n\n### Choosing the limits\nLook at the steps used by successful runs. If nearly all finish in six, a limit of twelve leaves room and stops runaways early. Track how often each limit fires: a rise usually means a tool changed or a new kind of request arrived.\n\n### Testing the limits\nUse a fake model that always asks for another tool call. The run must end, with the right reason logged and a useful message returned.\n\n### Common mistakes\n- Relying on the prompt: \"stop when done\".\n- Only comparing a call with the previous one, so two calls can alternate for ever.\n- A limit so high that the bill arrives first.\n- Crashing on the limit with no message to the user.",
  example: { kind: "python",
      code: r`calls = [('search', 'pen'), ('price', 'pen'), ('search', 'ink'), ('search', 'pen'), ('search', 'pen')]
seen = {}
for step, call in enumerate(calls, 1):
    seen[call] = seen.get(call, 0) + 1
    if seen[call] >= 3:
        print(f'stop at step {step}: {call} repeated {seen[call]} times')
        break
    if step >= 10:
        print('stop: step limit')
        break
    print(step, call)`,
      output: "1 ('search', 'pen')\n2 ('price', 'pen')\n3 ('search', 'ink')\n4 ('search', 'pen')\nstop at step 5: ('search', 'pen') repeated 3 times",
      steps: ["Each call is counted by name and argument.", "The third identical call ends the run.", "The repeats were not next to each other.", "A step limit is kept as a second guard."] },
  practice: [
    { kind: "choice", prompt: "The step limit is reached before the task is done. What should the user get?",
      options: ["A clear note that it is unfinished, with what was and was not done", "The latest draft, presented in the same way as a completed answer", "Nothing at all, so that they are not misled by a partial response", "A silent restart of the run from the beginning with a fresh budget"],
      answer: [0], why: "Honest partial results let the person act." },
    { kind: "python", prompt: "Write `over(usage, limits)`: check keys `steps`, `tokens` and `seconds` in that order and return the first where usage has reached its limit, else `None`.",
      starter: r`def over(usage, limits):
    return None`,
      solution: r`def over(usage, limits):
    for k in ('steps', 'tokens', 'seconds'):
        if usage[k] >= limits[k]:
            return k
    return None`,
      tests: r`lim = {'steps': 5, 'tokens': 1000, 'seconds': 60}
assert over({'steps': 1, 'tokens': 10, 'seconds': 1}, lim) is None
assert over({'steps': 5, 'tokens': 2000, 'seconds': 1}, lim) == 'steps'
assert over({'steps': 1, 'tokens': 1000, 'seconds': 99}, lim) == 'tokens'` },
    { kind: "python", prompt: "An agent alternating between two calls is never stopped. Fix `is_loop` to report any call made 3 or more times.", bug: true,
      starter: r`def is_loop(calls):
    return any(a == b == c for a, b, c in zip(calls, calls[1:], calls[2:]))`,
      solution: r`def is_loop(calls):
    return any(calls.count(c) >= 3 for c in calls)`,
      tests: r`assert is_loop(['a', 'b', 'a', 'b', 'a'])
assert is_loop(['a', 'a', 'a'])
assert not is_loop(['a', 'b', 'a', 'b'])
assert not is_loop([])` },
  ],
  held: { kind: "python", prompt: "Write `run(app, state, limit)`: invoke the graph with that recursion limit and return `(\"done\", result)`, or `(\"limit\", None)` when it is exceeded.", packages: ["langgraph"],
      starter: r`from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.errors import GraphRecursionError

def run(app, state, limit):
    return 'done', app.invoke(state)`,
      solution: r`from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.errors import GraphRecursionError

def run(app, state, limit):
    try:
        return 'done', app.invoke(state, {'recursion_limit': limit})
    except GraphRecursionError:
        return 'limit', None`,
      tests: r`class S(TypedDict):
    n: int
    stop: int
g = StateGraph(S)
g.add_node('add', lambda s: {'n': s['n'] + 1})
g.add_edge(START, 'add')
g.add_conditional_edges('add', lambda s: END if s['n'] >= s['stop'] else 'add', ['add', END])
app = g.compile()
assert run(app, {'n': 0, 'stop': 3}, 20) == ('done', {'n': 3, 'stop': 3})
assert run(app, {'n': 0, 'stop': 1000}, 5) == ('limit', None)` },
  interview: [
    { q: "One run in twenty hits the step limit. What do you do?",
      weak: "Raise the limit.",
      strong: "Read those traces and group them. Usually a tool returns something unhelpful, the request is impossible or out of scope, or the plan loops. Fix the cause, and give those cases an early honest exit.",
      points: ["read the traces", "fix causes not the limit", "honest early exit"],
      followups: [["Most are requests the agent cannot do.", "Detect them at the start and say so, or route to a person, so no steps are wasted."], ["Some succeed at step 14 with a limit of 12.", "Compare the value of those successes with the cost, and raise the limit for that task type only."], ["How do you keep it from coming back?", "Add the traces to the test set and alert when the share of limit hits rises."]] },
    { q: "Which limits do you set on an agent?",
      weak: "A maximum number of steps.",
      strong: "Steps, time, tokens or money, and repeated calls, each with a defined message and a log of which one fired.",
      points: ["steps, time and spend", "repetition", "defined fallback"] },
  ],
  checked: {"source": "LangGraph documentation: Graph API, recursion limit", "url": "https://docs.langchain.com/oss/python/langgraph/graph-api", "date": "24 December 2026"},
});
