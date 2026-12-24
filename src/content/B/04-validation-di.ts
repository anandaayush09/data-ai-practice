import { c, r } from '../schema';
export default c({
  title: "Validation and DI",
  depth: "working",
  understand: {
    what: "Pydantic models define valid input; `Depends` supplies things a route needs, such as a database session or the current user.",
    why: "Routes stay small and testable; dependencies can be swapped in tests.",
    how: "Constrain fields with `Field`, put shared logic in dependency functions, override them with `app.dependency_overrides`.",
    when: "Any route with shared setup or checks.",
    alternatives: "Globals, which are hard to test.",
    misleads: "Returning the database object can leak fields; declare a response model.",
    code: r`async def read(user: User = Depends(current_user)): ...`,
  },
  practice: [
    { kind: "python", packages: ["fastapi", "httpx"], prompt: "Make `POST /orders` accept `qty` from 1 to 10 and `item` of at least 2 characters, and reply with `{\"total\": qty * price}` using the `price` dependency.",
      starter: r`from fastapi import Depends, FastAPI
from pydantic import BaseModel, Field
app = FastAPI()
def price():
    return 50

class Order(BaseModel):
    item: str
    qty: int

@app.post("/orders")
async def create(order: Order):
    return {"total": 0}`,
      solution: r`from fastapi import Depends, FastAPI
from pydantic import BaseModel, Field
app = FastAPI()
def price():
    return 50

class Order(BaseModel):
    item: str = Field(min_length=2)
    qty: int = Field(ge=1, le=10)

@app.post("/orders")
async def create(order: Order, unit: int = Depends(price)):
    return {"total": order.qty * unit}`,
      tests: r`import httpx
async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url="http://t") as c:
    assert (await c.post("/orders", json={"item": "pen", "qty": 3})).json() == {"total": 150}
    assert (await c.post("/orders", json={"item": "pen", "qty": 11})).status_code == 422
    assert (await c.post("/orders", json={"item": "p", "qty": 1})).status_code == 422
    app.dependency_overrides[price] = lambda: 1
    assert (await c.post("/orders", json={"item": "pen", "qty": 3})).json() == {"total": 3}` },
  ],
  interview: [{ q: "What is dependency injection for?", weak: "Installing libraries.",
    strong: "A route declares what it needs and the framework provides it. That centralises setup such as sessions and auth, and lets tests substitute fakes.",
    points: ["declared needs", "shared setup", "testability"] }],
  apply: [["Banking", "Current-user checks."], ["E-commerce", "Database session per request."], ["Developer tools", "Settings object."]],
  cards: [["How do you replace a dependency in tests?", "app.dependency_overrides."], ["Why declare a response model?", "To control what is returned."]],
  more: "FastAPI documentation: Dependencies.",
});
