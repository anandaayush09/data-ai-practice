import { c, r } from '../schema';
export default c({
  title: "Middleware",
  depth: "working",
  understand: {
    what: "Code that wraps every request: ids, timing, logging, CORS.",
    why: "Cross-cutting work belongs in one place.",
    how: "Receive the request, call the next handler, adjust the response. Order matters.",
    when: "Behaviour every route needs.",
    alternatives: "Dependencies when only some routes need it.",
    misleads: "Logging whole bodies can record passwords and personal data.",
    code: r`@app.middleware("http")
async def timing(request, call_next):
    response = await call_next(request); return response`,
  },
  practice: [
    { kind: "python", packages: ["fastapi", "httpx"], prompt: "Add middleware that sets the response header `x-request-id` to the incoming one, or `generated` if there is none.",
      starter: r`from fastapi import FastAPI
app = FastAPI()

@app.get("/")
async def home():
    return {}`,
      solution: r`from fastapi import FastAPI
app = FastAPI()

@app.middleware("http")
async def request_id(request, call_next):
    response = await call_next(request)
    response.headers["x-request-id"] = request.headers.get("x-request-id", "generated")
    return response

@app.get("/")
async def home():
    return {}`,
      tests: r`import httpx
async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url="http://t") as c:
    assert (await c.get("/")).headers["x-request-id"] == "generated"
    assert (await c.get("/", headers={"x-request-id": "abc"})).headers["x-request-id"] == "abc"` },
  ],
  interview: [{ q: "What would you put in middleware?", weak: "Business logic.",
    strong: "Things every request needs: request ids, timing, structured logs, CORS and security headers. Route-specific checks go in dependencies.",
    points: ["cross-cutting only", "not business logic"] }],
  apply: [["Banking", "Audit id on each request."], ["Customer support", "Latency logging."], ["Developer tools", "CORS for the web app."]],
  cards: [["What does call_next do?", "Runs the rest of the chain and returns the response."], ["What should logs never contain?", "Secrets and sensitive personal data."]],
  more: "FastAPI documentation: Middleware.",
});
