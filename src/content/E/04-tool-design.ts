import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Designing tools",
  depth: "working",
  understand: {
    what: "A tool is a function the model may request, described by a name, a description and an argument schema.",
    why: "Most agent failures are unclear tools, not a weak model.",
    how: "Give one clear job per tool, names the model can tell apart, typed and constrained arguments, and short results. Validate every call and return errors that say how to fix it.",
    when: "Whenever the model must read or change something outside itself.",
    misleads: "A tool that accepts any SQL or shell command is convenient and hands the model your whole system.",
    code: r`from pydantic import BaseModel, Field

class RefundArgs(BaseModel):
    order_id: str = Field(pattern=r"^ORD-\d{4}$")
    amount: float = Field(gt=0, le=5000)

schema = RefundArgs.model_json_schema()   # sent to the model`,
  },
  practice: [{ kind: "python", packages: ["pydantic"], prompt: "Write `call_refund(args, do_refund)`. Validate `args` (a dict): `order_id` like `ORD-1234`, `amount` above 0 and at most 5000. If invalid, return a string starting `error:` that names the bad field, without calling `do_refund`. Otherwise return `do_refund(order_id, amount)`.",
    starter: r`def call_refund(args, do_refund):
    return do_refund(args["order_id"], args["amount"])`,
    solution: r`from pydantic import BaseModel, Field, ValidationError

class RefundArgs(BaseModel):
    order_id: str = Field(pattern=r"^ORD-\d{4}$")
    amount: float = Field(gt=0, le=5000)

def call_refund(args, do_refund):
    try:
        a = RefundArgs.model_validate(args)
    except ValidationError as e:
        bad = ", ".join(str(err["loc"][0]) for err in e.errors())
        return f"error: invalid {bad}"
    return do_refund(a.order_id, a.amount)`,
    tests: r`done = []
def do(o, a):
    done.append((o, a))
    return "ok"
assert call_refund({"order_id": "ORD-0001", "amount": 10}, do) == "ok"
for bad, field in (({"order_id": "all", "amount": 10}, "order_id"), ({"order_id": "ORD-0001", "amount": 9e9}, "amount"), ({"order_id": "ORD-0001"}, "amount")):
    r = call_refund(bad, do)
    assert r.startswith("error:") and field in r
assert done == [("ORD-0001", 10)]` }],
  interview: [{ q: "What makes a good tool definition?", weak: "A function with a docstring.",
    strong: "A name and description that make clear when to use it and when not, a strict schema, one responsibility, compact results with only what the model needs, and errors that help it correct itself. Risky actions are separate tools with limits and approval.",
    points: ["clear purpose", "strict schema", "compact output", "helpful errors", "separate risky actions"] }],
  apply: [["Banking", "A refund tool with a hard upper limit."], ["Customer support", "Read order and update order as separate tools."], ["Developer tools", "A file reader restricted to the project folder."]],
  cards: [["Where should limits be enforced?", "In the tool's code, not only in the prompt."], ["What should a tool error contain?", "What was wrong and how to fix it."]],
  more: "Anthropic: Writing tools for agents.",
});
