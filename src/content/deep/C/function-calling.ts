import { d, r } from '../../schema';
export default d({
  teach: "Function calling, also called tool use, lets a model **ask** your program to run something. The model never runs it itself.\n\n### The round trip\n1. You send the question and a list of tools: name, description and a schema for the arguments.\n2. The model replies either with text or with a tool name and arguments.\n3. **Your code** validates the arguments and runs the function.\n4. You send the result back in the conversation.\n5. The model writes the answer, or asks for another tool.\n\n### Good tool design\nClear verb names, descriptions that say when to use it and when not to, few parameters, enums where possible, and results that are short and meaningful. Return errors as text the model can act on.\n\n### Safety\nArguments are untrusted input. Check types and ranges, and check that **this user** may do it; take the user's identity from your session, never from the model. Ask for confirmation before anything costly or irreversible. Make writes safe to repeat.\n\n### Several calls\nA model may request more than one tool at once; run them and return every result, matched by its call id. Limit the number of rounds.\n\n### MCP\nThe Model Context Protocol is a standard way to offer tools and data to AI applications, so one integration serves many.\n\nWrite test cases for tool selection as you would for any code: a request, the tool that should be called and the arguments expected. Include requests that should call no tool at all, since a model that always acts is as wrong as one that never does.\n\n### Common mistakes\n- Believing the action happened because the model said so.\n- Executing whatever name arrives.\n- Sending back a huge raw response.\n- No limit on the loop.",
  example: { kind: "python",
      code: r`def order_status(order_id):
    return {'A1': 'shipped', 'B2': 'cancelled'}.get(order_id, 'not found')
tools = {'order_status': order_status}
calls = [{'name': 'order_status', 'arguments': {'order_id': 'A1'}},
         {'name': 'delete_order', 'arguments': {'order_id': 'A1'}},
         {'name': 'order_status', 'arguments': {}}]
for call in calls:
    fn = tools.get(call['name'])
    if fn is None:
        print('error: unknown tool', call['name'])
        continue
    try:
        print('result:', fn(**call['arguments']))
    except TypeError:
        print('error: bad arguments', call['arguments'])`,
      output: "result: shipped\nerror: unknown tool delete_order\nerror: bad arguments {}",
      steps: ["Only functions in the list can run.", "A made-up tool name returns an error message instead of doing anything.", "Missing arguments are reported too.", "These messages go back to the model, which can correct itself."] },
  practice: [
    { kind: "choice", prompt: "Who actually runs the function in function calling?",
      options: ["Your own program, after checking the request", "The model, inside its own private sandbox", "The provider, on behalf of the model used", "Whichever of the two happens to be faster"],
      answer: [0], why: "The model only proposes the call. Provider-run tools exist too, but they are a separate feature." },
    { kind: "python", prompt: "Write `check_args(args, spec)`: `spec` maps a name to a type; return a list of problems: `missing x`, `unknown x` or `bad x`, sorted.",
      starter: r`def check_args(args, spec):
    return []`,
      solution: r`def check_args(args, spec):
    out = [f'missing {k}' for k in spec if k not in args]
    out += [f'unknown {k}' for k in args if k not in spec]
    out += [f'bad {k}' for k, t in spec.items() if k in args and not isinstance(args[k], t)]
    return sorted(out)`,
      tests: r`assert check_args({'id': '1', 'x': 2}, {'id': int, 'n': int}) == ['bad id', 'missing n', 'unknown x']
assert check_args({'id': 1}, {'id': int}) == []` },
    { kind: "python", prompt: "This refund tool trusts the `user_id` the model supplies. Use the session user.", bug: true,
      starter: r`ORDERS = {'o1': 'asha', 'o2': 'ben'}

def refund(session_user, args):
    owner = ORDERS.get(args['order_id'])
    return 'refunded' if owner == args['user_id'] else 'denied'`,
      solution: r`ORDERS = {'o1': 'asha', 'o2': 'ben'}

def refund(session_user, args):
    owner = ORDERS.get(args['order_id'])
    return 'refunded' if owner == session_user else 'denied'`,
      tests: r`assert refund('asha', {'order_id': 'o2', 'user_id': 'ben'}) == 'denied'
assert refund('ben', {'order_id': 'o2', 'user_id': 'ben'}) == 'refunded'
assert refund('ben', {'order_id': 'o9', 'user_id': 'ben'}) == 'denied'` },
  ],
  held: { kind: "python", prompt: "Write `answer_all(calls, tools)`: for each call with `id`, `name` and `arguments`, return `{id: result}`, using `\"error\"` for unknown names.",
      starter: r`def answer_all(calls, tools):
    return {}`,
      solution: r`def answer_all(calls, tools):
    return {c['id']: tools[c['name']](**c['arguments']) if c['name'] in tools else 'error' for c in calls}`,
      tests: r`t = {'add': lambda a, b: a + b}
c = [{'id': 'x', 'name': 'add', 'arguments': {'a': 1, 'b': 2}}, {'id': 'y', 'name': 'rm', 'arguments': {}}]
assert answer_all(c, t) == {'x': 3, 'y': 'error'}` },
  interview: [
    { q: "What can go wrong with function calling in production?",
      weak: "Nothing if the schema is right.",
      strong: "Wrong tool or arguments, invented identifiers, repeated side effects on retry, actions the user is not allowed, injected instructions in results and endless loops. I validate, authorise, confirm, make writes idempotent, cap rounds and log every call.",
      points: ["validate and authorise", "idempotent writes", "limit and log"],
      followups: [["The model picks the wrong tool often.", "Sharpen descriptions, reduce overlapping tools and add test cases for selection."], ["There are 60 tools.", "Group or load only the relevant ones; too many confuse and cost tokens."], ["A tool is slow.", "Set a timeout, return a clear error and consider running it in the background."]] },
    { q: "Function calling against MCP?",
      weak: "They compete.",
      strong: "Function calling is how a model requests a tool; MCP is a protocol for serving tools to applications, which then expose them through function calling.",
      points: ["request mechanism", "standard for serving tools"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 6, RAG and Agents: tools and function calling", "date": "24 December 2026"},
});
