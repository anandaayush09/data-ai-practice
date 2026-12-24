import { c, r } from '../schema';
export default c({
  title: "Structured output",
  depth: "working",
  understand: {
    what: "Getting output that matches a schema, using the provider's structured output feature or validation with retries.",
    why: "Code has to read the result.",
    how: "Define a Pydantic model, pass its schema, validate the reply, and on failure retry with the error a limited number of times.",
    when: "Extraction, classification, anything parsed.",
    alternatives: "Tool calling with a schema.",
    misleads: "Valid JSON can still hold wrong or invented values. Required fields pressure the model to make something up.",
    code: r`class Ticket(BaseModel):
    priority: Literal["low", "high"]
    order_id: int | None`,
  },
  practice: [
    { kind: "python", packages: ["pydantic"], prompt: "Write `extract(text, llm, tries=2)`: `llm(prompt)` returns JSON text. Validate it as `Ticket`; on failure call again with the error added. Return the `Ticket` or `None`.",
      starter: r`from typing import Literal
from pydantic import BaseModel, ValidationError
class Ticket(BaseModel):
    priority: Literal["low", "high"]
    order_id: int | None = None

def extract(text, llm, tries=2):
    return llm(text)`,
      solution: r`from typing import Literal
from pydantic import BaseModel, ValidationError
class Ticket(BaseModel):
    priority: Literal["low", "high"]
    order_id: int | None = None

def extract(text, llm, tries=2):
    prompt = text
    for _ in range(tries):
        try:
            return Ticket.model_validate_json(llm(prompt))
        except ValidationError as e:
            prompt = f"{text}\nYour last reply was invalid: {e}"
    return None`,
      tests: r`replies = iter(['{"priority": "urgent"}', '{"priority": "high", "order_id": 7}'])
seen = []
def llm(p):
    seen.append(p); return next(replies)
t = extract("x", llm)
assert t.priority == "high" and t.order_id == 7 and "invalid" in seen[1]
assert extract("x", lambda p: "nope") is None` },
  ],
  interview: [{ q: "How do you get reliable JSON from a model?", weak: "Ask it politely for JSON.",
    strong: "Use schema-constrained output or tool calling where available, validate with Pydantic, retry with the error, and allow null or 'unknown' so it need not invent. Then check values, not only shape.",
    points: ["schema and validation", "retry", "allow unknown", "check content"] }],
  apply: [["Healthcare", "Fields from notes, for review."], ["Logistics", "Addresses from messages."], ["Recruiting", "Skills from resumes."]],
  cards: [["Why allow null fields?", "To avoid forced invention."], ["Does a valid schema mean correct data?", "No."]],
  more: "Pydantic docs; provider structured output docs.",
});
