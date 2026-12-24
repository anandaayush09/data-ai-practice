import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Permissions and least privilege",
  depth: "working",
  understand: {
    what: "The agent gets only the access the current task and current user need.",
    why: "It bounds the damage of any mistake or attack.",
    how: "Act with the user's identity, not a master key. Filter data by owner in the query itself. Separate read from write tools, and set limits on values and rates.",
    when: "Any agent with access to real data.",
    misleads: "Checking permissions in the prompt, or filtering results after the model has seen them, protects nothing.",
    code: r`def my_orders(user_id):               # user_id comes from the session
    return db.execute("select * from orders where customer_id = %s", [user_id])`,
  },
  practice: [{ kind: "python", prompt: "Fix `get_order(session_user, args)`: the model supplies `args`, which may contain any `user_id`. Return the order only if it belongs to the signed-in user, else `None`.",
    starter: r`ORDERS = {"o1": {"owner": "asha", "total": 10}, "o2": {"owner": "dev", "total": 99}}

def get_order(session_user, args):
    order = ORDERS.get(args["order_id"])
    user = args.get("user_id", session_user)
    return order if order and order["owner"] == user else None`,
    solution: r`ORDERS = {"o1": {"owner": "asha", "total": 10}, "o2": {"owner": "dev", "total": 99}}

def get_order(session_user, args):
    order = ORDERS.get(args["order_id"])
    return order if order and order["owner"] == session_user else None`,
    tests: r`assert get_order("asha", {"order_id": "o1"})["total"] == 10
assert get_order("asha", {"order_id": "o2"}) is None
assert get_order("asha", {"order_id": "o2", "user_id": "dev"}) is None
assert get_order("asha", {"order_id": "zz"}) is None`, bug: true }],
  interview: [{ q: "How do you stop an assistant showing one customer's data to another?", weak: "Tell the model not to.",
    strong: "Authorisation happens in the tool layer using the identity from the authenticated session, never from model arguments. Queries and retrieval filter by owner before anything reaches the context. I test this with cross-user requests.",
    points: ["identity from session", "filter before the model sees data", "never trust model arguments", "test cross-tenant"] }],
  apply: [["Healthcare", "A patient sees only their own records."], ["Company knowledge search", "Retrieval respects document permissions."], ["Banking", "Read-only access for balance questions."]],
  cards: [["Where does the user's identity come from?", "The authenticated session."], ["What is least privilege?", "Only the access needed for the task."]],
  more: "OWASP: excessive agency.",
});
