import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Checkpoints and resuming",
  depth: "working",
  understand: {
    what: "A checkpointer saves the state after each step under a thread id, so a run can continue later.",
    why: "Servers restart, humans take hours to reply, and users return to old conversations.",
    how: "Compile with a checkpointer and pass `configurable.thread_id`. In memory for tests; a database in production.",
    when: "Multi-turn conversations, approvals and long tasks.",
    misleads: "The in-memory saver looks like it works and loses everything on restart. Resuming can also repeat a side effect that happened before the failure.",
    code: r`from langgraph.checkpoint.memory import InMemorySaver

app = g.compile(checkpointer=InMemorySaver())
cfg = {"configurable": {"thread_id": "user-42"}}
app.invoke({"messages": ["hi"]}, cfg)
print(app.get_state(cfg).values)`,
  },
  practice: [{ kind: "python", packages: ["langgraph"], prompt: "Compile `app` so that messages accumulate per thread: two calls on thread `a` keep both, and thread `b` stays separate.",
    starter: r`import operator
from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import InMemorySaver

class State(TypedDict):
    messages: Annotated[list, operator.add]

g = StateGraph(State)
g.add_node("noop", lambda s: {})
g.add_edge(START, "noop")
g.add_edge("noop", END)
app = g.compile()`,
    solution: r`import operator
from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import InMemorySaver

class State(TypedDict):
    messages: Annotated[list, operator.add]

g = StateGraph(State)
g.add_node("noop", lambda s: {})
g.add_edge(START, "noop")
g.add_edge("noop", END)
app = g.compile(checkpointer=InMemorySaver())`,
    tests: r`a = {"configurable": {"thread_id": "a"}}
b = {"configurable": {"thread_id": "b"}}
app.invoke({"messages": ["one"]}, a)
app.invoke({"messages": ["other"]}, b)
assert app.invoke({"messages": ["two"]}, a)["messages"] == ["one", "two"]
assert app.get_state(b).values["messages"] == ["other"]` }],
  interview: [{ q: "Your agent service restarts in the middle of a task. What happens?", weak: "The user starts again.",
    strong: "With a durable checkpointer the run resumes from the last saved step using the thread id. I make side effects idempotent, because the step that was running may execute again, and I expire or clean up old threads.",
    points: ["durable store", "thread id", "idempotent side effects", "retention"] }],
  apply: [["Travel", "A booking that waits for payment."], ["Legal", "A contract review resumed the next day."], ["Company knowledge search", "Follow-up questions in one conversation."]],
  cards: [["What identifies a saved conversation?", "The thread id."], ["Why must side effects be idempotent?", "A resumed step can run again."]],
  more: "LangGraph docs: persistence.",
});
