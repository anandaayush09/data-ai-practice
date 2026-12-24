import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "State in LangGraph",
  depth: "working",
  understand: {
    what: "State is the shared data a graph passes between nodes. Each node returns only the fields it changes.",
    why: "Clear state is what makes a multi-step agent debuggable and resumable.",
    how: "Define a `TypedDict`. By default a returned field replaces the old value; an annotated reducer such as `operator.add` appends instead.",
    when: "As soon as more than one step needs to share data.",
    misleads: "Without a reducer, a node returning a new list silently overwrites history.",
    code: r`from typing import Annotated, TypedDict
import operator

class State(TypedDict):
    question: str
    notes: Annotated[list, operator.add]   # appended, not replaced`,
  },
  practice: [{ kind: "python", packages: ["langgraph"], prompt: "Build a graph `app` with nodes `search` then `write`. State: `question`, `notes` (a list that accumulates) and `answer`. `search` adds `\"found: <question>\"` and `\"checked\"` across the two nodes; `write` adds `\"checked\"` and sets `answer` to the first note.",
    starter: r`from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    question: str
    notes: list
    answer: str

def search(state):
    return {"notes": [f"found: {state['question']}"]}

def write(state):
    return {"notes": ["checked"], "answer": state["notes"][0]}

g = StateGraph(State)
g.add_node("search", search)
g.add_node("write", write)
g.add_edge(START, "search")
g.add_edge("search", "write")
g.add_edge("write", END)
app = g.compile()`,
    solution: r`import operator
from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    question: str
    notes: Annotated[list, operator.add]
    answer: str

def search(state):
    return {"notes": [f"found: {state['question']}"]}

def write(state):
    return {"notes": ["checked"], "answer": state["notes"][0]}

g = StateGraph(State)
g.add_node("search", search)
g.add_node("write", write)
g.add_edge(START, "search")
g.add_edge("search", "write")
g.add_edge("write", END)
app = g.compile()`,
    tests: r`out = app.invoke({"question": "x", "notes": []})
assert out["notes"] == ["found: x", "checked"]
assert out["answer"] == "found: x"`, bug: true }],
  interview: [{ q: "What goes into an agent's state, and what stays out?", weak: "Everything, so nothing is lost.",
    strong: "What later steps need: messages, intermediate results, decisions and counters such as retries. Secrets, clients and large blobs stay out; I store references to large data. A smaller state is cheaper to checkpoint and easier to inspect.",
    points: ["what nodes need", "no secrets or clients", "references for large data", "reducers"] }],
  apply: [["HR and recruiting", "Candidate, checks done and decision pending."], ["Logistics", "Shipment, exceptions found and actions tried."], ["Healthcare", "Intake answers collected so far."]],
  cards: [["What does a reducer do?", "Says how a returned value combines with the existing one."], ["What happens without a reducer?", "The field is replaced."]],
  more: "LangGraph docs: state and reducers.",
});
