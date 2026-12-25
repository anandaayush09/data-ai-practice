import { d, r } from '../../schema';
export default d({
  teach: "An agent should be able to do only what the current user is allowed to do, and only what this task needs.\n\n### Least privilege\nGive the fewest tools, the narrowest functions and the smallest access. A support agent that reads orders needs no delete function and no access to payroll. A database account for reading should not be able to write.\n\n### Act as the user\nDo not let the agent use one powerful service account for everyone. Pass the signed-in user's identity to each tool and check it there. Otherwise any user who can talk the model into a request gets the service account's power.\n\n### Check at the moment of action\nHiding a tool from the prompt is not a control: the model can still produce its name, or another part of the system can call it. The function that does the work must check permission itself, every time, and refuse by default.\n\n### Identity never comes from the model\nThe model supplies what to do; the session says who is asking. A `user_id` argument filled by the model is an invitation to read someone else's data.\n\n### Filter the data, not the answer\nApply tenant and role filters in the query. Once another customer's row is in the context, the model may repeat it.\n\n### Also\nShort-lived credentials, separate tools for reading and writing, a log of who did what, and a way to switch a tool off quickly.\n\n### Common mistakes\n- One admin key for the agent.\n- \"The prompt says only managers can refund.\"\n- Unknown roles getting full access.\n- Filtering results after the model has read them.",
  example: { kind: "python",
      code: r`PERMS = {'support': {'read_order'}, 'manager': {'read_order', 'refund'}}
def execute(role, tool):
    if tool not in PERMS.get(role, set()):
        return f'denied: {role} may not {tool}'
    return f'ok: {tool}'
for role, tool in [('support', 'read_order'), ('support', 'refund'), ('manager', 'refund'), ('intern', 'read_order')]:
    print(execute(role, tool))`,
      output: "ok: read_order\ndenied: support may not refund\nok: refund\ndenied: intern may not read_order",
      steps: ["Permissions are listed per role.", "The check happens where the tool runs.", "A model asking for a refund as support is refused.", "An unknown role gets nothing."] },
  practice: [
    { kind: "choice", prompt: "Where must the permission check for a refund live?",
      options: ["In the code that performs the refund, using the signed-in user's role", "In the system prompt, which tells the model who is allowed to refund", "In the list of tools, by leaving the refund tool out of the description", "In a second model that reads the request and decides whether it is fine"],
      answer: [0], why: "Only code at the point of action is guaranteed to run." },
    { kind: "python", prompt: "Write `can(user, action, resource)`: true only when the tenants match, and the action is `\"read\"`, or it is `\"write\"` and the user role is `\"manager\"`.",
      starter: r`def can(user, action, resource):
    return True`,
      solution: r`def can(user, action, resource):
    if user['tenant'] != resource['tenant']:
        return False
    if action == 'read':
        return True
    return action == 'write' and user['role'] == 'manager'`,
      tests: r`a = {'tenant': 1, 'role': 'agent'}
m = {'tenant': 1, 'role': 'manager'}
r = {'tenant': 1}
assert can(a, 'read', r) and not can(a, 'write', r)
assert can(m, 'write', r)
assert not can(m, 'read', {'tenant': 2})
assert not can(m, 'delete', r)` },
    { kind: "python", prompt: "A tool the user was never offered still runs if the model names it. Fix `execute` to run only allowed tools, raising `PermissionError`.", bug: true,
      starter: r`def execute(tools, allowed, name):
    return tools[name]()`,
      solution: r`def execute(tools, allowed, name):
    if name not in allowed:
        raise PermissionError(name)
    return tools[name]()`,
      tests: r`t = {'read': lambda: 'r', 'drop': lambda: 'gone'}
assert execute(t, {'read'}, 'read') == 'r'
for bad in ('drop', 'nothing'):
    try:
        execute(t, {'read'}, bad)
        raise AssertionError('should refuse')
    except PermissionError:
        pass` },
  ],
  held: { kind: "sql", prompt: "Return `id` and `title` of the documents that user 7 may see: those of the teams that user belongs to. Order by id.", setup: r`CREATE TABLE docs(id int, team text, title text);
CREATE TABLE members(user_id int, team text);
INSERT INTO docs VALUES (1,'sales','Targets'),(2,'hr','Salaries'),(3,'sales','Leads'),(4,'it','Passwords');
INSERT INTO members VALUES (7,'sales'),(7,'it'),(8,'hr');`, ordered: true,
      starter: r`SELECT id, title FROM docs ORDER BY id;`,
      solution: r`SELECT d.id, d.title FROM docs d
WHERE EXISTS (SELECT 1 FROM members m WHERE m.user_id = 7 AND m.team = d.team)
ORDER BY d.id;` },
  interview: [
    { q: "How do you stop an assistant showing one customer's data to another?",
      weak: "Tell the model not to.",
      strong: "The customer id comes from the authenticated session, every query filters on it in the data layer, tools refuse by default and I test with a second account trying to get the first one's data.",
      points: ["identity from the session", "filter in the query", "test cross-access"],
      followups: [["The model passes a customer id argument anyway.", "Ignore or reject it; the tool signature should not accept one."], ["Support staff need to see any customer.", "A separate role with its own tool, limited to the open ticket, and every access logged."], ["Documents are in a vector index.", "Store access rules with each chunk and filter inside the search, so forbidden text never reaches the prompt."]] },
    { q: "Why is one service account for an agent risky?",
      weak: "It is hard to remember the password.",
      strong: "Every user then has the account's full power through the model, mistakes or injection reach everything, and logs cannot show who asked. Act in the user's context with narrow rights.",
      points: ["confused deputy", "act as the user", "audit"] },
  ],
  checked: {"source": "OWASP Top 10 for LLM Applications, LLM06 Excessive Agency", "url": "https://genai.owasp.org/llmrisk/llm062025-excessive-agency/", "date": "24 December 2026"},
});
