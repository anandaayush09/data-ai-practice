import { d, r } from '../../schema';
export default d({
  teach: "A **checkpointer** saves the graph state as it runs, under a **thread id**. The same id later loads that state, so a conversation continues, a paused task resumes and a crashed one does not start again.\n\n### When it saves\nLangGraph saves at the end of each step of the graph, not in the middle of a node. If a node is interrupted or retried, **it runs again from its first line**. Work done before the failure inside that node can happen twice.\n\n### Which saver\nThe in-memory saver is for tests: it is lost when the process stops and is not shared between servers. In production use a database-backed saver, so any instance can continue any thread.\n\n### Thread ids\nOne per conversation or task. Never guessable from outside without an access check: anyone who can name a thread can read it. Store the owner and check it before loading.\n\n### Looking back\n`get_state` shows the current values and what would run next. The history of checkpoints lets you inspect or replay from an earlier point, which helps debugging.\n\n### Housekeeping\nState grows and often holds personal data. Decide how long to keep threads, delete on request, and plan for a new version of your state shape meeting old checkpoints.\n\n### When a run fails\nResume by invoking again on the same thread. Finished steps are not repeated; the step that was running starts over. Make sure that step is safe to run twice before you rely on this.\n\n### Common mistakes\n- Believing the in-memory saver survives a restart.\n- One thread id for all users.\n- Payments or emails inside a node without an idempotency key.\n- Never deleting old threads.",
  example: { kind: "python", packages: ["langgraph"],
      code: r`import operator
from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import InMemorySaver

class State(TypedDict):
    seen: Annotated[list, operator.add]

g = StateGraph(State)
g.add_node('noop', lambda s: {})
g.add_edge(START, 'noop')
g.add_edge('noop', END)
app = g.compile(checkpointer=InMemorySaver())
one, two = {'configurable': {'thread_id': 'asha'}}, {'configurable': {'thread_id': 'ravi'}}
app.invoke({'seen': ['refund?']}, one)
app.invoke({'seen': ['delivery?']}, two)
app.invoke({'seen': ['still waiting']}, one)
print('asha:', app.get_state(one).values['seen'])
print('ravi:', app.get_state(two).values['seen'])`,
      output: "asha: ['refund?', 'still waiting']\nravi: ['delivery?']",
      steps: ["The graph is compiled with a checkpointer.", "Each call names a thread.", "The third call continues the first thread.", "The other thread sees nothing of it."] },
  practice: [
    { kind: "choice", prompt: "A node sends an email, then pauses for input. What happens to the email on resume?",
      options: ["It may be sent again, because the node restarts from its first line", "It is skipped, because the checkpoint was saved right after sending it", "It is rolled back, because a pause undoes the work done in that node", "It is queued until the graph ends, so that it can only be sent once"],
      answer: [0], why: "Saving happens at step boundaries, so the whole node re-runs." },
    { kind: "python", prompt: "Write `resume(steps, saved, run)`: run each step not already in the `saved` list, appending it to `saved` right after it succeeds. Return the list of steps run this time.",
      starter: r`def resume(steps, saved, run):
    for s in steps:
        run(s)
    return steps`,
      solution: r`def resume(steps, saved, run):
    done = []
    for s in steps:
        if s in saved:
            continue
        run(s)
        saved.append(s)
        done.append(s)
    return done`,
      tests: r`saved = []
def crash(s):
    if s == 'b':
        raise RuntimeError('down')
try:
    resume(['a', 'b', 'c'], saved, crash)
except RuntimeError:
    pass
assert saved == ['a']
assert resume(['a', 'b', 'c'], saved, lambda s: None) == ['b', 'c']` },
    { kind: "python", prompt: "A retried step charges the customer again. Fix `charge` so the same `key` charges once and returns the same receipt.", bug: true,
      starter: r`def charge(ledger, key, amount):
    ledger.append(amount)
    return len(ledger)`,
      solution: r`def charge(ledger, key, amount, _seen={}):
    k = (id(ledger), key)
    if k not in _seen:
        ledger.append(amount)
        _seen[k] = len(ledger)
    return _seen[k]`,
      tests: r`book = []
a = charge(book, 'order-1', 50)
assert charge(book, 'order-1', 50) == a
assert book == [50]
charge(book, 'order-2', 70)
assert book == [50, 70]` },
  ],
  held: { kind: "python", prompt: "Write `to_delete(threads, now, max_age)`: threads are dicts with `id`, `updated` and `waiting`. Return ids older than `max_age`, but never one still waiting for approval.",
      starter: r`def to_delete(threads, now, max_age):
    return [t['id'] for t in threads]`,
      solution: r`def to_delete(threads, now, max_age):
    return [t['id'] for t in threads if now - t['updated'] > max_age and not t['waiting']]`,
      tests: r`t = [{'id': 'a', 'updated': 0, 'waiting': False}, {'id': 'b', 'updated': 0, 'waiting': True}, {'id': 'c', 'updated': 95, 'waiting': False}]
assert to_delete(t, 100, 30) == ['a']` },
  interview: [
    { q: "It works in development with the in-memory saver. What can go wrong in production?",
      weak: "Nothing, if the tests pass.",
      strong: "State is lost on restart or deploy and is not shared between instances, and memory grows. I use a database saver, check thread ownership, set retention and make side effects idempotent.",
      points: ["lost on restart", "not shared across instances", "ownership and retention"],
      followups: [["You change the state schema.", "Old threads must still load: add keys with defaults, avoid renaming, or migrate or expire old threads."], ["How can one user read another's conversation?", "By supplying its thread id if the service does not check the owner, so I bind threads to the signed-in user."], ["A resumed run refunds twice. Fix?", "Put the refund after the pause, pass an idempotency key to the payment system and record the receipt in state."]] },
    { q: "What is a thread id for?",
      weak: "It runs nodes in parallel threads.",
      strong: "It names one saved run or conversation, so later calls load and continue that state. It is unrelated to operating system threads.",
      points: ["identifies saved state", "continue or resume"] },
  ],
  checked: {"source": "LangGraph documentation: Persistence", "url": "https://docs.langchain.com/oss/python/langgraph/persistence", "date": "24 December 2026"},
});
