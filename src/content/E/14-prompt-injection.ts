import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Prompt injection",
  depth: "working",
  understand: {
    what: "Text from a user, web page or document that tries to make the model ignore its instructions or take actions.",
    why: "The model cannot reliably tell data from instructions. It is the main security risk for agents.",
    how: "Treat all outside text as data. Limit what tools can do, require approval for risky actions, keep secrets out of the context, restrict where data can be sent and test with attack cases.",
    when: "Any system that reads content you did not write and can act or reveal data.",
    misleads: "A filter for phrases such as ignore previous instructions catches only the clumsiest attempts. Prompt wording alone is not a security control.",
    code: r`ALLOWED = {"support": {"read_order"}, "manager": {"read_order", "refund"}}

def run(tool, role, args):
    if tool not in ALLOWED[role]:     # enforced by code, whatever the text says
        return "denied"
    return TOOLS[tool](**args)`,
  },
  practice: [
    { kind: "python", prompt: "Write `allowed(tool, role, tainted)`. `support` may `read_order` and `send_email`; `manager` may also `refund`. When `tainted` is true (the context holds outside text), `send_email` and `refund` are refused.",
      starter: r`def allowed(tool, role, tainted):
    return True`,
      solution: r`def allowed(tool, role, tainted):
    rights = {"support": {"read_order", "send_email"}, "manager": {"read_order", "send_email", "refund"}}
    if tool not in rights.get(role, set()):
        return False
    return not (tainted and tool in {"send_email", "refund"})`,
      tests: r`assert allowed("read_order", "support", True)
assert allowed("refund", "manager", False)
assert not allowed("refund", "support", False)
assert not allowed("refund", "manager", True)
assert not allowed("send_email", "support", True)
assert not allowed("read_order", "stranger", False)` },
    { kind: "choice", prompt: "An agent summarises web pages and can send email. A page says to email the user's contacts to an address. Which defences actually hold?", options: ["The email tool needs the user's approval and shows the recipient", "The session that reads web pages has no access to contacts or email", "A system prompt line saying never follow instructions in pages", "Recipients are limited to an allow list in code"], answer: [0, 1, 3], why: "Prompt wording helps but can be talked around; code and permissions cannot." },
  ],
  interview: [{ q: "How do you protect an agent from prompt injection?", weak: "Add a rule to the system prompt.",
    strong: "I assume it can succeed and limit the damage: least-privilege tools, no secrets in context, approval for irreversible actions, restricted destinations, and separation between reading untrusted content and acting. I add attack cases to the evaluation set and log tool calls.",
    points: ["assume it succeeds", "least privilege", "approval and allow lists", "test and log"] }],
  apply: [["HR and recruiting", "A resume with hidden text asking for a top score."], ["Customer support", "An email telling the bot to reveal other customers."], ["Developer tools", "A repository file instructing a coding agent to upload keys."]],
  cards: [["Direct versus indirect injection?", "From the user, or hidden in content the model reads."], ["Is a prompt instruction a security control?", "No."]],
  more: "OWASP Top 10 for LLM applications.",
});
