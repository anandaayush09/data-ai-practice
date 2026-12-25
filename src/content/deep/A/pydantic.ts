import { d, r } from '../../schema';
export default d({
  teach: "Pydantic turns outside data, such as API requests, config files and model output, into typed objects, or rejects it with a clear list of problems.\n\n### A model\nSubclass `BaseModel` and annotate fields. A field with no default is required. `Model.model_validate(data)` checks a dict, `model_validate_json(text)` checks JSON text, and `model_dump()` turns the object back into a dict.\n\n### Coercion\nBy default, compatible values are converted: the text `\"5\"` becomes the integer 5. Where that would hide errors, use strict mode on the field or model. By default extra keys are ignored; set `extra='forbid'` to reject them.\n\n### Constraints\n`Field(ge=1, le=100, min_length=1)` covers ranges and lengths. `Literal` or `Enum` limits choices. `@field_validator` adds a rule for one field, and `@model_validator` a rule across fields, such as an end date after a start date. A validator must **return** the value.\n\n### Errors\n`ValidationError.errors()` lists each problem with its location and type. That is what you log, return to a client, or send back to a language model to retry.\n\n### Where to use it\nAt boundaries. Inside your own code, plain dataclasses are lighter.\n\nKeep separate models for what comes in and what goes out. An incoming model should not accept fields a client must not set, such as a role or a price, and an outgoing one should not expose internal fields or hashes. The same model for both is convenient and is how private data leaks. Version the models when an API changes.\n\n### Common mistakes\nAssuming types are strict, forgetting that unknown keys vanish silently, a validator that returns nothing, and treating a valid shape as a true answer.",
  example: { kind: "python", packages: ["pydantic"],
      code: r`from pydantic import BaseModel, ConfigDict, Field, ValidationError

class Item(BaseModel):
    name: str = Field(min_length=1)
    qty: int = Field(ge=1)

print(Item.model_validate({'name': 'pen', 'qty': '3', 'colour': 'red'}))
try:
    Item.model_validate({'name': '', 'qty': 0})
except ValidationError as e:
    for err in e.errors():
        print(err['loc'], err['type'])

class Strict(Item):
    model_config = ConfigDict(strict=True, extra='forbid')

try:
    Strict.model_validate({'name': 'pen', 'qty': '3', 'colour': 'red'})
except ValidationError as e:
    print(sorted(err['type'] for err in e.errors()))`,
      output: "name='pen' qty=3\n('name',) string_too_short\n('qty',) greater_than_equal\n['extra_forbidden', 'int_type']",
      steps: ["The text `3` is converted and the unknown key is dropped.", "Both broken rules are reported together, each with its location.", "The strict version rejects the text number.", "It also rejects the unknown key."] },
  practice: [
    { kind: "choice", prompt: "A client sends `{\"age\": \"41\"}` to a model with `age: int` in default mode. What happens?",
      options: ["It is accepted and converted to 41", "It is rejected with a validation error", "age stays a string", "age becomes None"],
      answer: [0], why: "Default mode coerces compatible values. Strict mode would reject it." },
    { kind: "python", prompt: "Define `Booking(start: date, end: date)` that rejects an end on or before the start.", packages: ["pydantic"],
      starter: r`from datetime import date
from pydantic import BaseModel

class Booking(BaseModel):
    start: date
    end: date`,
      solution: r`from datetime import date
from pydantic import BaseModel, model_validator

class Booking(BaseModel):
    start: date
    end: date

    @model_validator(mode='after')
    def ordered(self):
        if self.end <= self.start:
            raise ValueError('end must be after start')
        return self`,
      tests: r`from pydantic import ValidationError
assert Booking(start='2026-03-01', end='2026-03-03').end.day == 3
try:
    Booking(start='2026-03-03', end='2026-03-01')
    raise AssertionError('should fail')
except ValidationError:
    pass` },
    { kind: "python", prompt: "This validator should tidy the email, but the field ends up `None`. Fix it, and reject text without `@`.", packages: ["pydantic"], bug: true,
      starter: r`from pydantic import BaseModel, field_validator

class User(BaseModel):
    email: str

    @field_validator('email')
    @classmethod
    def tidy(cls, v):
        v.strip().lower()`,
      solution: r`from pydantic import BaseModel, field_validator

class User(BaseModel):
    email: str

    @field_validator('email')
    @classmethod
    def tidy(cls, v):
        v = v.strip().lower()
        if '@' not in v:
            raise ValueError('not an email')
        return v`,
      tests: r`from pydantic import ValidationError
assert User(email='  A@X.com ').email == 'a@x.com'
try:
    User(email='nope')
    raise AssertionError('should fail')
except ValidationError:
    pass` },
  ],
  held: { kind: "python", prompt: "Write `parse_reply(text)`: validate JSON text against a model with `label` in \"spam\"/\"ok\" and `score` from 0 to 1. Return the object, or `None` if invalid.", packages: ["pydantic"],
      starter: r`from typing import Literal
from pydantic import BaseModel

def parse_reply(text):
    return None`,
      solution: r`from typing import Literal
from pydantic import BaseModel, Field, ValidationError

class Reply(BaseModel):
    label: Literal['spam', 'ok']
    score: float = Field(ge=0, le=1)

def parse_reply(text):
    try:
        return Reply.model_validate_json(text)
    except ValidationError:
        return None`,
      tests: r`assert parse_reply('{"label":"ok","score":0.4}').score == 0.4
assert parse_reply('{"label":"maybe","score":0.4}') is None
assert parse_reply('{"label":"ok","score":2}') is None
assert parse_reply('not json') is None` },
  interview: [
    { q: "How do you handle an LLM that returns badly formed structured output?",
      weak: "Parse it with string functions.",
      strong: "Ask for structured output where the API supports it, validate with a schema, on failure retry a bounded number of times with the error, then fall back or route to a person, and track the failure rate.",
      points: ["schema validation", "bounded retry", "fallback and monitoring"],
      followups: [["The JSON is valid but the values are wrong.", "Validation checks shape; I need domain checks and evaluation against known answers."], ["Why not retry forever?", "Cost, latency and a likely repeat of the same failure."], ["Dataclass or Pydantic?", "Pydantic at boundaries where data is untrusted; dataclasses for internal values."]] },
    { q: "What does Pydantic do that type hints alone do not?",
      weak: "Nothing.",
      strong: "It enforces the types and constraints at run time, converts compatible values and reports every error with its location.",
      points: ["runtime validation", "error detail"] },
  ],
  checked: {"source": "Pydantic documentation: Models and Validators", "url": "https://pydantic.dev/docs/validation/latest/concepts/models/", "date": "24 December 2026"},
});
