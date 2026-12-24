import { c, r } from '../schema';
export default c({
  title: "Pydantic models and validation",
  depth: "working",
  level: { da: 0, ds: 2, ai: 4 },
  understand: {
    what: "A Pydantic model is a class whose fields are validated when data is loaded. Bad input raises `ValidationError` with the field and reason.",
    why: "It is the boundary check for API requests, settings and LLM structured output.",
    how: "Declare fields with types and `Field` constraints. `model_validate(data)` checks a dict, `model_validate_json(text)` checks JSON, `model_dump()` turns it back into a dict. Strict mode stops silent conversion.",
    when: "Wherever data enters your program from outside.",
    alternatives: "Dataclasses for internal data that is already trusted.",
    misleads: "By default `\"5\"` becomes `5` silently. A valid model is well-shaped, not necessarily true: an LLM can return a valid but invented amount.",
    code: r`from pydantic import BaseModel, Field, ValidationError

class Invoice(BaseModel):
    vendor: str = Field(min_length=1)
    amount: float = Field(gt=0)

try:
    Invoice.model_validate({"vendor": "", "amount": -1})
except ValidationError as e:
    print(e.error_count())  # 2`,
  },
  practice: [{ kind: "python", packages: ["pydantic"], prompt: "Define `ToolCall` with `name` (one of `search`, `calc`), `query` (non-empty) and `limit` (1 to 10, default 3). Write `parse(text)` returning the model or `None` for invalid JSON or values.",
    starter: r`from pydantic import BaseModel

class ToolCall(BaseModel):
    name: str

def parse(text):
    pass`,
    solution: r`from typing import Literal
from pydantic import BaseModel, Field, ValidationError

class ToolCall(BaseModel):
    name: Literal["search", "calc"]
    query: str = Field(min_length=1)
    limit: int = Field(default=3, ge=1, le=10)

def parse(text):
    try:
        return ToolCall.model_validate_json(text)
    except ValidationError:
        return None`,
    tests: r`ok = parse('{"name": "search", "query": "x"}')
assert ok.limit == 3 and ok.name == "search"
assert parse('{"name": "delete", "query": "x"}') is None
assert parse('{"name": "calc", "query": ""}') is None
assert parse('{"name": "calc", "query": "1", "limit": 99}') is None
assert parse('not json') is None` }],
  interview: [{ q: "How do you handle an LLM that returns badly formed structured output?", weak: "Ask it again until it works.",
    strong: "Validate against a schema, and on failure retry a limited number of times with the validation error in the prompt. Prefer the provider's structured output or tool calling to reduce failures. After the limit, fail safely or route to a person, and log the case so it becomes a test.",
    points: ["schema validation", "bounded retry with error feedback", "safe fallback", "log for evaluation"] }],
  apply: [["Banking", "Reject a transfer request with a negative amount."], ["Healthcare", "Check that extracted dosage has a unit."], ["HR and recruiting", "Validate fields pulled from a resume."]],
  cards: [["How do you validate a JSON string with Pydantic v2?", "`Model.model_validate_json(text)`."], ["Does a valid model mean the data is correct?", "No, only that it has the right shape and ranges."]],
  more: "Pydantic documentation: Models and Validators.",
});
