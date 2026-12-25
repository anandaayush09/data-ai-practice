import { d, r } from '../../schema';
export default d({
  teach: "A tool is an interface for a model. It has a **name**, a **description** and a **schema** for its arguments. The model sees only those, so they decide whether it picks the right tool and fills it correctly.\n\n### Write for a new colleague\nSay what the tool does, when to use it, when not to, what each argument means with an example and unit, and what comes back. `order_status(order_id)` with \"Look up one order by its 8 digit id\" beats `query(input)`.\n\n### Shape of the set\n- A few tools that do not overlap. Two similar tools cause wrong picks.\n- Match tasks, not database tables: `refund_order` rather than `update_row`.\n- Use enums and required fields so invalid calls are hard to make.\n\n### What comes back\nReturn only what the model needs, with clear field names. Limit the number of rows and say when there is more. On failure say what was wrong and what to try: \"date must be YYYY-MM-DD\".\n\n### Safety\nArguments are suggestions from a model that may have read hostile text. Validate type, range and ownership in code. Take the user's identity from the session, never from an argument. Separate reading tools from writing tools, and make writes safe to repeat.\n\n### Testing\nKeep a list of requests with the expected tool and arguments. Run it whenever a description changes, because a small wording change can shift behaviour.\n\n### Common mistakes\n- One general tool that runs any SQL or shell command.\n- Descriptions that only repeat the name.\n- Returning thousands of rows.\n- Trusting arguments because the model produced them.",
  example: { kind: "python",
      code: r`def refund(args):
    missing = [k for k in ('order_id', 'amount') if k not in args]
    if missing:
        return f'error: missing {", ".join(missing)}'
    if not 0 < args['amount'] <= 5000:
        return 'error: amount must be above 0 and at most 5000; larger refunds need a manager'
    return f"refund of {args['amount']} queued for order {args['order_id']}"
for call in [{'order_id': 'A1'}, {'order_id': 'A1', 'amount': 90000}, {'order_id': 'A1', 'amount': 400}]:
    print(refund(call))`,
      output: "error: missing amount\nerror: amount must be above 0 and at most 5000; larger refunds need a manager\nrefund of 400 queued for order A1",
      steps: ["Missing fields are named so the model can ask for them.", "A limit is enforced in code, whatever the model wants.", "The error says what to do next.", "A valid call gets a short, clear result."] },
  practice: [
    { kind: "choice", prompt: "Which tool definition will a model use most reliably?",
      options: ["get_invoice(invoice_id): fetch one invoice by its id, for example INV-204", "data(input): a general function that gets you what you need from the system", "run_sql(query): run any statement against the whole company database", "helper(a, b, c): handles invoices, refunds, users, reports and exports"],
      answer: [0], why: "Clear name, one job, a named argument with an example." },
    { kind: "python", prompt: "Write `compact(rows, limit)`: return `{\"total\": ..., \"rows\": first limit rows, \"more\": True or False}`.",
      starter: r`def compact(rows, limit):
    return rows`,
      solution: r`def compact(rows, limit):
    return {'total': len(rows), 'rows': rows[:limit], 'more': len(rows) > limit}`,
      tests: r`r = compact([1, 2, 3], 2)
assert r == {'total': 3, 'rows': [1, 2], 'more': True}
assert compact([], 5) == {'total': 0, 'rows': [], 'more': False}` },
    { kind: "python", prompt: "`find_orders` returns every customer's orders when no id is given. Fix it: raise `ValueError` without a customer id.", bug: true,
      starter: r`def find_orders(orders, customer_id=None):
    return [o for o in orders if customer_id is None or o['customer'] == customer_id]`,
      solution: r`def find_orders(orders, customer_id=None):
    if not customer_id:
        raise ValueError('customer_id is required')
    return [o for o in orders if o['customer'] == customer_id]`,
      tests: r`o = [{'customer': 'a'}, {'customer': 'b'}]
assert find_orders(o, 'a') == [{'customer': 'a'}]
for bad in (None, ''):
    try:
        find_orders(o, bad)
        raise AssertionError('should refuse')
    except ValueError:
        pass` },
  ],
  held: { kind: "python", prompt: "Write `problems(args, schema)`: `schema` maps field name to type. Return a sorted list of messages: `\"missing NAME\"`, `\"unknown NAME\"` or `\"wrong type NAME\"`.",
      starter: r`def problems(args, schema):
    return []`,
      solution: r`def problems(args, schema):
    out = [f'missing {k}' for k in schema if k not in args]
    for k, v in args.items():
        if k not in schema:
            out.append(f'unknown {k}')
        elif not isinstance(v, schema[k]):
            out.append(f'wrong type {k}')
    return sorted(out)`,
      tests: r`s = {'id': str, 'qty': int}
assert problems({'id': 'a', 'qty': 1}, s) == []
assert problems({'qty': '1', 'x': 0}, s) == ['missing id', 'unknown x', 'wrong type qty']` },
  interview: [
    { q: "Your agent often picks the wrong tool. How do you fix it?",
      weak: "Use a bigger model.",
      strong: "Read the traces to see which pairs are confused, then merge or sharply separate them, improve names and descriptions with when not to use each, and measure on a fixed set of requests.",
      points: ["find the confusions", "clearer or fewer tools", "test set"],
      followups: [["You have forty tools.", "Group them and route first, so each step sees only the few that are relevant."], ["Arguments are often wrong, not the tool.", "Add examples and formats to the schema, use enums, and return errors that state the expected form."], ["How do you know the change helped?", "Accuracy of tool and argument choice on the same labelled requests, before and after."]] },
    { q: "What should a tool return when it fails?",
      weak: "Raise an exception and stop.",
      strong: "A short, factual message the model can act on: what failed, whether retrying makes sense and what to change. No stack traces or secrets.",
      points: ["actionable message", "no secrets or traces"] },
  ],
  checked: {"source": "Anthropic, Building effective agents", "url": "https://www.anthropic.com/engineering/building-effective-agents", "date": "24 December 2026"},
});
