import { d, r } from '../../schema';
export default d({
  teach: "**Validation** turns untrusted input into typed objects or rejects it. **Dependency injection** gives a route the things it needs, such as a database session or the current user, without the route building them.\n\n### Pydantic models\nDeclare fields with types and limits: `qty: int = Field(ge=1, le=10)`. Add a validator for rules across fields, such as start before end. Set `extra=\"forbid\"` when unknown fields should be an error, so a caller cannot slip in `is_admin`.\n\n### Separate models\nUse one model for input, one for what is stored and one for output. One shared model leaks fields in both directions.\n\n### Depends\n`Depends(get_user)` tells FastAPI to call `get_user` and pass the result. Dependencies can depend on others, and the result is reused within one request. A dependency with `yield` can open a resource and close it after the response.\n\n### Why it matters\nShared checks, such as authentication, live in one place. In tests you replace a dependency with `app.dependency_overrides`, so no real database or model is needed.\n\n### Business rules\nValidation checks shape and simple rules. Whether this customer may order this item belongs in the service code, with the data.\n\n### Errors a caller can use\nFastAPI replies to invalid input with 422 and a list saying which field failed and why. Keep that detail for input errors, because it saves the caller guessing. For failures inside your code, return a general message with a request id and keep the detail in the logs, so that internal names and data do not leave the server.\n\n### Common mistakes\n- Trusting values the client should not set, such as price or user id.\n- Creating a new database engine in every request.\n- Putting queries inside validators.\n- Catching validation errors and continuing.",
  example: { kind: "python", packages: ["fastapi"],
      code: r`from pydantic import BaseModel, ConfigDict, Field, ValidationError

class Order(BaseModel):
    model_config = ConfigDict(extra='forbid')
    item: str = Field(min_length=2)
    qty: int = Field(ge=1, le=10)

for data in [{'item': 'pen', 'qty': '3'}, {'item': 'pen', 'qty': 99}, {'item': 'pen', 'qty': 1, 'price': 0}]:
    try:
        print(Order(**data).model_dump())
    except ValidationError as e:
        err = e.errors()[0]
        print('refused:', err['loc'][0], '-', err['msg'])`,
      output: "{'item': 'pen', 'qty': 3}\nrefused: qty - Input should be less than or equal to 10\nrefused: price - Extra inputs are not permitted",
      steps: ["The model states types and limits once.", "The text 3 is converted to a number.", "A value out of range is refused with the field name.", "An unexpected price field is refused too."] },
  practice: [
    { kind: "choice", prompt: "A client sends a `price` field with their order. What should the API do?",
      options: ["Ignore or refuse it, and take the price from the product in the database", "Use it, since the client has just shown that price to the person buying", "Check that it is a positive number and then save it with the order", "Round it to two decimal places and compare it with the last order"],
      answer: [0], why: "Never trust a value the server should own." },
    { kind: "python", prompt: "Add a dependency `user` that reads header `x-user` and replies 401 when missing; `GET /whoami` returns `{\"user\": ...}`.", packages: ["fastapi", "httpx"],
      starter: r`from fastapi import FastAPI, Depends, Header, HTTPException
app = FastAPI()`,
      solution: r`from fastapi import FastAPI, Depends, Header, HTTPException
app = FastAPI()

async def user(x_user: str | None = Header(None)):
    if not x_user:
        raise HTTPException(401, 'sign in')
    return x_user

@app.get('/whoami')
async def whoami(name: str = Depends(user)):
    return {'user': name}`,
      tests: r`import httpx
async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url='http://t') as c:
    assert (await c.get('/whoami')).status_code == 401
    assert (await c.get('/whoami', headers={'x-user': 'asha'})).json() == {'user': 'asha'}` },
    { kind: "python", prompt: "A signup accepts `is_admin` from the caller. Fix the model so unknown fields are refused.", packages: ["fastapi"], bug: true,
      starter: r`from pydantic import BaseModel, ConfigDict
class Signup(BaseModel):
    model_config = ConfigDict(extra='allow')
    name: str

def create(data):
    return {'is_admin': False, **Signup(**data).model_dump()}`,
      solution: r`from pydantic import BaseModel, ConfigDict
class Signup(BaseModel):
    model_config = ConfigDict(extra='forbid')
    name: str

def create(data):
    return {'is_admin': False, **Signup(**data).model_dump()}`,
      tests: r`from pydantic import ValidationError
assert create({'name': 'a'}) == {'is_admin': False, 'name': 'a'}
try:
    create({'name': 'a', 'is_admin': True})
    raise AssertionError('should refuse')
except ValidationError:
    pass` },
  ],
  held: { kind: "python", prompt: "Write a model `Booking` with `start` and `end` (ints) that refuses `end <= start`, using a model validator.", packages: ["fastapi"],
      starter: r`from pydantic import BaseModel, model_validator
class Booking(BaseModel):
    start: int
    end: int`,
      solution: r`from pydantic import BaseModel, model_validator
class Booking(BaseModel):
    start: int
    end: int

    @model_validator(mode='after')
    def order(self):
        if self.end <= self.start:
            raise ValueError('end must be after start')
        return self`,
      tests: r`from pydantic import ValidationError
assert Booking(start=1, end=2).end == 2
for s, e in ((2, 2), (3, 1)):
    try:
        Booking(start=s, end=e)
        raise AssertionError('should refuse')
    except ValidationError:
        pass` },
  interview: [
    { q: "What does dependency injection give you in FastAPI?",
      weak: "It makes the code faster.",
      strong: "Routes declare what they need and FastAPI supplies it, so authentication, sessions and clients are built in one place, reused within a request and replaceable in tests.",
      points: ["declared needs", "shared logic in one place", "override in tests"],
      followups: [["How do you close a database session?", "A dependency with yield opens it, yields it and closes it afterwards, including on errors."], ["Where do you create the model client?", "Once at application start, then hand it out through a dependency."], ["How do you test an endpoint that calls a model?", "Override the dependency with a fake that returns fixed replies and errors."]] },
    { q: "Why use separate input and output models?",
      weak: "To write more code.",
      strong: "Callers must not set server fields, and replies must not include private ones; separate models make both explicit and let the database change without breaking clients.",
      points: ["protect server fields", "hide private fields"] },
  ],
  checked: {"source": "FastAPI documentation: Dependencies", "url": "https://fastapi.tiangolo.com/tutorial/dependencies/", "date": "24 December 2026"},
});
