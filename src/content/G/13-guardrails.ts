import { c, r } from '../schema';
export default c({
  title: "Guardrails",
  depth: "working",
  understand: {
    what: "Checks around the model on input, output and actions: block, rewrite, ask for approval or hand to a person.",
    why: "The model alone cannot be trusted to refuse or to stay within permissions.",
    how: "Enforce permissions in code, validate tool arguments, limit what tools can do, redact personal data, and require approval for irreversible actions.",
    when: "Any system that acts or faces the public.",
    alternatives: "Prompt instructions only, which can be overridden.",
    misleads: "A filter for bad words does not stop prompt injection from documents. Over-blocking pushes users away.",
    code: r`if tool in IRREVERSIBLE and not approved: return ask_human()`,
  },
  practice: [
    { kind: "python", prompt: "Write `redact(text)`: replace email addresses with `[email]` and 10-digit phone numbers with `[phone]`.",
      starter: r`def redact(text):
    return text`,
      solution: r`import re
def redact(text):
    text = re.sub(r"[\w.+-]+@[\w-]+\.[\w.]*\w", "[email]", text)
    return re.sub(r"(?<!\d)\d{10}(?!\d)", "[phone]", text)`,
      tests: r`assert redact("mail a.b+1@x.co.in now") == "mail [email] now"
assert redact("call 9876543210.") == "call [phone]."
assert redact("order 123456789012") == "order 123456789012"` },
  ],
  interview: [{ q: "How do you stop an agent doing something harmful?", weak: "Tell it in the system prompt.",
    strong: "Limit it in code: least-privilege tools, argument validation, permission checks as the user, approval for irreversible steps, step and spend limits, and logging. The prompt helps but is not the control.",
    points: ["enforce in code", "least privilege and approval", "limits and logs"] }],
  apply: [["Banking", "Approval before a transfer."], ["Healthcare", "Escalate risk statements to a person."], ["Developer tools", "No destructive commands without confirmation."]],
  cards: [["Where are permissions enforced?", "In code, not in the prompt."], ["What needs human approval?", "Irreversible or costly actions."]],
  more: "Related: agent production safeguards.",
});
