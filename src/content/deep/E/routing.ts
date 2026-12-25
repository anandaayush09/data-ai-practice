import { d, r } from '../../schema';
export default d({
  teach: "**Routing** decides which node runs next. A normal edge always goes to the same place. A **conditional edge** calls a function that reads the state and returns the name of the next node.\n\n### Two ways to branch\n- `add_conditional_edges(node, router)`: the node does work, a separate function chooses.\n- `Command(goto=..., update=...)`: the node both updates state and chooses, in one return.\n\nFor one node use either fixed edges or dynamic routing, not both, or both paths can run.\n\n### Who should decide\nPrefer a rule in code when the rule is clear: amount above a limit, a check that failed, too many attempts. Use a model to classify only when the input is free text. Then restrict it to a fixed set of labels and send anything else to a safe fallback.\n\n### Always give an exit\nEvery loop needs a condition that leads out, including a count of attempts. \"Retry until the answer is good\" with no counter runs until the step limit stops it.\n\n### Handing to a person\nRoute to a human when confidence is low, the action is risky, information is missing after asking, or the user requests it. Say which rule fired, so the reviewer and the logs know why.\n\n### Testing\nThe router is an ordinary function. Test it with plain dictionaries, one case per branch and the boundary values, without calling a model.\n\n### Common mistakes\n- Letting a model's free text name the next node.\n- No branch for an unexpected label.\n- A loop without an attempt counter.\n- Hiding business rules inside a prompt.",
  example: { kind: "python", packages: ["langgraph"],
      code: r`from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    amount: int
    route: str

def pick(s): return 'approve' if s['amount'] > 1000 else 'auto'
g = StateGraph(State)
g.add_node('read', lambda s: {})
g.add_node('approve', lambda s: {'route': 'needs a person'})
g.add_node('auto', lambda s: {'route': 'paid automatically'})
g.add_edge(START, 'read')
g.add_conditional_edges('read', pick, ['approve', 'auto'])
g.add_edge('approve', END)
g.add_edge('auto', END)
app = g.compile()
for amount in [200, 1000, 5000]:
    print(amount, '->', app.invoke({'amount': amount, 'route': ''})['route'])`,
      output: "200 -> paid automatically\n1000 -> paid automatically\n5000 -> needs a person",
      steps: ["pick is plain code and easy to test.", "The conditional edge lists where it may go.", "The boundary value 1000 is paid automatically.", "Only larger amounts reach a person."] },
  practice: [
    { kind: "choice", prompt: "A model classifies tickets and returns a label your graph does not know. What should happen?",
      options: ["It goes to a defined fallback, such as a queue that a person reads", "The graph raises an error so that the user knows that it has failed", "The first node in the list takes it, since one of them has to be used", "The model is asked again and again until it gives one of your labels"],
      answer: [0], why: "Unexpected output needs a safe, visible path." },
    { kind: "python", prompt: "Write `route(label)`: allowed labels are `billing`, `delivery` and `technical`, ignoring case and surrounding spaces; anything else is `\"human\"`.",
      starter: r`def route(label):
    return label`,
      solution: r`def route(label):
    name = (label or '').strip().lower()
    return name if name in {'billing', 'delivery', 'technical'} else 'human'`,
      tests: r`assert route(' Billing ') == 'billing'
assert route('refunds') == 'human'
assert route(None) == 'human'` },
    { kind: "python", prompt: "For an urgent item both `page` and `queue` run. Fix the graph so only the chosen one runs.", packages: ["langgraph"], bug: true,
      starter: r`import operator
from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    urgent: bool
    log: Annotated[list, operator.add]

g = StateGraph(State)
g.add_node('triage', lambda s: {})
g.add_node('page', lambda s: {'log': ['page']})
g.add_node('queue', lambda s: {'log': ['queue']})
g.add_edge(START, 'triage')
g.add_edge('triage', 'queue')
g.add_conditional_edges('triage', lambda s: 'page' if s['urgent'] else 'queue', ['page', 'queue'])
g.add_edge('page', END)
g.add_edge('queue', END)
app = g.compile()`,
      solution: r`import operator
from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    urgent: bool
    log: Annotated[list, operator.add]

g = StateGraph(State)
g.add_node('triage', lambda s: {})
g.add_node('page', lambda s: {'log': ['page']})
g.add_node('queue', lambda s: {'log': ['queue']})
g.add_edge(START, 'triage')
g.add_conditional_edges('triage', lambda s: 'page' if s['urgent'] else 'queue', ['page', 'queue'])
g.add_edge('page', END)
g.add_edge('queue', END)
app = g.compile()`,
      tests: r`assert app.invoke({'urgent': True, 'log': []})['log'] == ['page']
assert app.invoke({'urgent': False, 'log': []})['log'] == ['queue']` },
  ],
  held: { kind: "python", prompt: "Write `next_step(score, attempts)`: `\"done\"` when score is at least 0.8, otherwise `\"give_up\"` after 3 attempts, otherwise `\"rewrite\"`.",
      starter: r`def next_step(score, attempts):
    return 'done' if score >= 0.8 else 'rewrite'`,
      solution: r`def next_step(score, attempts):
    if score >= 0.8:
        return 'done'
    return 'give_up' if attempts >= 3 else 'rewrite'`,
      tests: r`assert next_step(0.8, 1) == 'done'
assert next_step(0.5, 2) == 'rewrite'
assert next_step(0.5, 3) == 'give_up'
assert next_step(0.9, 9) == 'done'` },
  interview: [
    { q: "How do you decide when the agent hands over to a person?",
      weak: "When the model says it is unsure.",
      strong: "With explicit rules in code: risky or irreversible action, failed checks, missing information after asking, repeated failure, or a user request. Model confidence alone is weak, so I check it against outcomes.",
      points: ["rules in code", "risk and repeated failure", "do not rely on stated confidence"],
      followups: [["Too much is being handed over.", "Look at which rule fires most and what people then did; if they approve nearly all of one kind, automate that kind with a check."], ["What does the person receive?", "The request, what was tried, the evidence, the reason for handover and the proposed action."], ["Nobody answers for a day.", "The run stays paused in a durable checkpoint; after a set time it escalates or tells the user, and never acts on silence."]] },
    { q: "Conditional edge or Command: how do you choose?",
      weak: "They are identical.",
      strong: "A conditional edge keeps the choice in a separate testable function. Command suits a node that must update state and jump based on what it just computed. I avoid mixing either with a fixed edge from that node.",
      points: ["separate function versus update and goto", "do not mix with static edges"] },
  ],
  checked: {"source": "LangGraph documentation: Graph API, edges", "url": "https://docs.langchain.com/oss/python/langgraph/graph-api", "date": "24 December 2026"},
});
