import { d, r } from '../../schema';
export default d({
  teach: "In LangGraph the **state** is the shared record that nodes read and update. You declare its keys once, usually as a `TypedDict`, and each node returns only the keys it changes.\n\n### How updates merge\nEach key has a **reducer** that combines the old value with the new one.\n- With no reducer, the new value **replaces** the old.\n- With `Annotated[list, operator.add]`, lists are **appended**.\n- For chat messages, `add_messages` appends and also updates a message that has the same id.\n\n### Parallel nodes\nWhen two nodes run in the same step and both write a key with no reducer, LangGraph raises an error, because it cannot know which value should win. A reducer makes the merge defined. Do not rely on the order in which parallel results arrive unless you sort them.\n\n### What belongs in state\nWhat later steps need: messages, intermediate results, decisions, counters such as attempts. Keep out secrets, open connections and very large objects; store a reference instead. Everything in state may be written to a checkpoint.\n\n### Design it first\nWrite the keys and their reducers before the nodes. It forces you to say what each step produces and who reads it, and it is a clear thing to draw in an interview.\n\n### Check it\nInvoke the graph with a small input and print the result. If a list is shorter or longer than you expect, look at the reducer first.\n\n### Common mistakes\n- Returning the whole state from a node, which doubles an appended list.\n- Expecting a list without a reducer to grow.\n- Changing the state object in place instead of returning an update.\n- Keeping a counter that is never reset for a new task.",
  example: { kind: "python", packages: ["langgraph"],
      code: r`import operator
from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    status: str
    log: Annotated[list, operator.add]

g = StateGraph(State)
g.add_node('check', lambda s: {'status': 'checked', 'log': ['check']})
g.add_node('send', lambda s: {'status': 'sent', 'log': ['send']})
g.add_edge(START, 'check')
g.add_edge('check', 'send')
g.add_edge('send', END)
print(g.compile().invoke({'status': 'new', 'log': []}))`,
      output: "{'status': 'sent', 'log': ['check', 'send']}",
      steps: ["status has no reducer and log has one.", "Each node returns only what it changes.", "status is replaced twice and ends as sent.", "log collects one entry from each node."] },
  practice: [
    { kind: "choice", prompt: "A key has no reducer and two nodes run one after the other, each returning it. What is left?",
      options: ["The value from the second node, because it replaces the earlier one", "Both values joined into a list, in the order that the nodes were run", "The value from the first node, because a key can only be set once", "An error, because a key without a reducer may only be written by one node"],
      answer: [0], why: "The default is to replace. The error arises only for writes in the same step." },
    { kind: "python", prompt: "Simulate merging: write `apply(state, updates, reducers)` that applies each update dict in order, using `reducers[key](old, new)` when there is one and replacing otherwise. Return a new dict.",
      starter: r`def apply(state, updates, reducers):
    return state`,
      solution: r`def apply(state, updates, reducers):
    out = dict(state)
    for u in updates:
        for k, v in u.items():
            out[k] = reducers[k](out[k], v) if k in reducers else v
    return out`,
      tests: r`import operator
s = {'n': 0, 'log': []}
out = apply(s, [{'log': ['a'], 'n': 1}, {'log': ['b'], 'n': 2}], {'log': operator.add})
assert out == {'n': 2, 'log': ['a', 'b']}
assert s == {'n': 0, 'log': []}` },
    { kind: "python", prompt: "Two parallel nodes both write `found` and the graph raises an error. Fix the state so both results are kept.", packages: ["langgraph"], bug: true,
      starter: r`from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    found: list

g = StateGraph(State)
g.add_node('web', lambda s: {'found': ['web']})
g.add_node('docs', lambda s: {'found': ['docs']})
for n in ('web', 'docs'):
    g.add_edge(START, n)
    g.add_edge(n, END)
app = g.compile()`,
      solution: r`import operator
from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    found: Annotated[list, operator.add]

g = StateGraph(State)
g.add_node('web', lambda s: {'found': ['web']})
g.add_node('docs', lambda s: {'found': ['docs']})
for n in ('web', 'docs'):
    g.add_edge(START, n)
    g.add_edge(n, END)
app = g.compile()`,
      tests: r`out = app.invoke({'found': []})
assert sorted(out['found']) == ['docs', 'web']` },
  ],
  held: { kind: "python", prompt: "Write a reducer `add_new(old, new)` that appends only items not already present, keeping order, without changing `old`.",
      starter: r`def add_new(old, new):
    return old + new`,
      solution: r`def add_new(old, new):
    out = list(old)
    for x in new:
        if x not in out:
            out.append(x)
    return out`,
      tests: r`a = ['x']
assert add_new(a, ['y', 'x', 'y']) == ['x', 'y']
assert a == ['x']` },
  interview: [
    { q: "Two parallel nodes must both add findings to the state. How do you set it up?",
      weak: "They just write to the same list.",
      strong: "Give the key a reducer that appends, so updates from the same step are combined. Without one LangGraph raises an error. If order matters, sort afterwards by a field.",
      points: ["reducer on the key", "order not guaranteed to matter"],
      followups: [["The same finding appears twice.", "Use a reducer that merges by id, or remove duplicates in the node that reads the list."], ["The list grows too large for the prompt.", "Keep the full list in state but give the model a selection or summary built by the node that calls it."], ["How do you clear it for the next question?", "Start a new thread, or write an explicit replacement that bypasses the reducer."]] },
    { q: "Why should a node return only the keys it changes?",
      weak: "It is shorter.",
      strong: "Returned values go through the reducers, so returning an appended list again duplicates it, and writing untouched keys can overwrite another node's work.",
      points: ["reducers apply to returned keys", "avoid duplicates and overwrites"] },
  ],
  checked: {"source": "LangGraph documentation: Graph API, state and reducers", "url": "https://docs.langchain.com/oss/python/langgraph/graph-api", "date": "24 December 2026"},
});
