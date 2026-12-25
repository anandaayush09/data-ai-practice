import { d, r } from '../../schema';
export default d({
  teach: "**Human in the loop** means the run stops before an important action, shows a person what will happen and continues with their decision.\n\n### In LangGraph\nCall `interrupt(payload)` inside a node. The state is saved and the payload is returned to the caller. Later, on the **same thread**, send `Command(resume=value)`; that value becomes the result of `interrupt()`. The node **starts again from the top**, so nothing with an effect may come before the interrupt. A checkpointer is required.\n\n### Where to ask\nAsk by risk: money, messages to outsiders, deletion, access changes, anything hard to undo. Reading and drafting can stay automatic. If people approve everything without reading, the control has stopped working.\n\n### What to show\nThe exact action and its arguments, the reason, the evidence, and what changes. Allow **approve, edit, reject**, and treat anything unclear as reject.\n\n### Bind approval to the action\nThe approval is for these arguments. If the amount or recipient changes afterwards, ask again. Expire old requests, and record who decided what and when.\n\n### Waiting\nA person may answer tomorrow. The run must survive restarts, the user should be told it is pending, and silence must never count as yes.\n\n### Testing it\nRun the graph once and assert that nothing has happened yet. Resume with approval and assert that it happened exactly once. Then reject on a fresh thread and assert that nothing happened at all. These three checks catch most mistakes.\n\n### Common mistakes\n- Side effects before the interrupt.\n- A vague prompt such as \"Continue?\".\n- Approving a plan and then executing something different.\n- Listing risky actions by name, so a new tool runs unchecked.",
  example: { kind: "python", packages: ["langgraph"],
      code: r`from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import interrupt, Command

class State(TypedDict):
    amount: int
    status: str

def refund(s):
    ok = interrupt(f"Refund {s['amount']} to the customer?")
    return {'status': 'refunded' if ok else 'rejected'}

g = StateGraph(State)
g.add_node('refund', refund)
g.add_edge(START, 'refund')
g.add_edge('refund', END)
app = g.compile(checkpointer=InMemorySaver())
cfg = {'configurable': {'thread_id': 't1'}}
first = app.invoke({'amount': 450, 'status': 'new'}, cfg)
print('asks  :', first['__interrupt__'][0].value)
print('status:', app.get_state(cfg).values['status'])
print('after :', app.invoke(Command(resume=True), cfg)['status'])`,
      output: "asks  : Refund 450 to the customer?\nstatus: new\nafter : refunded",
      steps: ["The node pauses and hands back the question.", "While waiting, nothing has changed.", "The decision arrives on the same thread.", "The node runs again and receives it."] },
  practice: [
    { kind: "choice", prompt: "Where do you put the call that sends money, relative to the interrupt?",
      options: ["After it, so that it only runs once the person has agreed to it", "Before it, so that the person can see that the money has arrived", "Inside the payload, so that it runs while the person is deciding", "In a node that runs in parallel with the one that asks for approval"],
      answer: [0], why: "Anything before the interrupt runs first, and again on resume." },
    { kind: "python", prompt: "Write `decide(args, decision)`: for `{\"type\": \"approve\"}` return `args`; for `{\"type\": \"edit\", \"args\": ...}` return args updated with those; anything else returns `None`.",
      starter: r`def decide(args, decision):
    return args`,
      solution: r`def decide(args, decision):
    kind = (decision or {}).get('type')
    if kind == 'approve':
        return args
    if kind == 'edit':
        return {**args, **decision['args']}
    return None`,
      tests: r`a = {'amount': 90, 'to': 'x'}
assert decide(a, {'type': 'approve'}) == a
assert decide(a, {'type': 'edit', 'args': {'amount': 40}}) == {'amount': 40, 'to': 'x'}
assert decide(a, {'type': 'reject'}) is None
assert decide(a, {'type': 'maybe'}) is None
assert decide(a, None) is None
assert a == {'amount': 90, 'to': 'x'}` },
    { kind: "python", prompt: "A new tool, `delete_account`, runs without approval. Fix `needs_approval` so that only the known safe tools skip it.", bug: true,
      starter: r`RISKY = {'refund', 'send_email'}
SAFE = {'read_order', 'search'}
def needs_approval(tool):
    return tool in RISKY`,
      solution: r`SAFE = {'read_order', 'search'}
def needs_approval(tool):
    return tool not in SAFE`,
      tests: r`assert needs_approval('delete_account')
assert needs_approval('refund')
assert not needs_approval('search')` },
  ],
  held: { kind: "python", prompt: "Write `still_valid(approval, action, now)`: true only when name and args both match the approved ones and `now` is not later than `approval[\"expires\"]`.",
      starter: r`def still_valid(approval, action, now):
    return approval['name'] == action['name']`,
      solution: r`def still_valid(approval, action, now):
    return approval['name'] == action['name'] and approval['args'] == action['args'] and now <= approval['expires']`,
      tests: r`ap = {'name': 'refund', 'args': {'amount': 50}, 'expires': 10}
assert still_valid(ap, {'name': 'refund', 'args': {'amount': 50}}, 10)
assert not still_valid(ap, {'name': 'refund', 'args': {'amount': 500}}, 5)
assert not still_valid(ap, {'name': 'refund', 'args': {'amount': 50}}, 11)` },
  interview: [
    { q: "Reviewers click approve on everything within seconds. What do you do?",
      weak: "Add a second approval.",
      strong: "The control is not working. I reduce requests to those that carry risk, make each one show what is unusual, automate the safe kinds with checks, and measure rejections and sampled errors.",
      points: ["approval fatigue", "ask less and show more", "measure the control"],
      followups: [["How do you choose what still needs a person?", "By harm and reversibility: limits on amount, new recipients, deletions and access changes, plus cases that fail a check."], ["How do you know they are reading?", "Review a sample afterwards and watch decision time; seeded test cases show whether problems are caught."], ["The business wants no approval at all.", "State what can go wrong and its size, offer limits, reversibility and monitoring, and let the owner of that risk decide in writing."]] },
    { q: "What does the reviewer need to see?",
      weak: "A yes or no question.",
      strong: "The exact action and arguments, why it is proposed, the evidence, the effect and whether it can be undone, with approve, edit and reject.",
      points: ["exact action and arguments", "evidence and effect", "edit or reject"] },
  ],
  checked: {"source": "LangGraph documentation: Interrupts", "url": "https://docs.langchain.com/oss/python/langgraph/interrupts", "date": "24 December 2026"},
});
