import { c, r } from '../schema';
export default c({
  title: "REST and HTTP",
  depth: "working",
  understand: {
    what: "Requests with a method, path, headers and body; responses with a status code. REST names resources with URLs and acts on them with methods.",
    why: "Every API you call or build speaks this.",
    how: "GET reads, POST creates, PUT replaces, PATCH changes, DELETE removes. 2xx worked, 4xx the client's fault, 5xx the server's.",
    when: "Service-to-service and browser APIs.",
    alternatives: "gRPC for internal speed, GraphQL for flexible reads, queues for work done later.",
    misleads: "Returning 200 with an error inside breaks retries and monitoring. POST is not safe to retry without an idempotency key.",
    code: r`201 created, 400 bad request, 401 not signed in, 403 not allowed, 404 missing, 409 conflict, 429 slow down`,
  },
  practice: [
    { kind: "python", prompt: "Write `retryable(method, status, has_key=False)`: retry 429 and 502/503/504 for GET, PUT and DELETE; for POST and PATCH only when there is an idempotency key.",
      starter: r`def retryable(method, status, has_key=False):
    return status >= 400`,
      solution: r`def retryable(method, status, has_key=False):
    if status not in (429, 502, 503, 504):
        return False
    return method in ("GET", "PUT", "DELETE") or has_key`,
      tests: r`assert retryable("GET", 503) and retryable("POST", 429, True)
assert not retryable("POST", 503) and not retryable("GET", 404) and not retryable("GET", 500)` },
  ],
  interview: [{ q: "What makes a request idempotent, and why care?", weak: "It returns the same response every time.",
    strong: "Doing it twice has the same effect as once. Networks lose replies, so clients retry; GET, PUT and DELETE are idempotent by design, and for POST I accept an idempotency key.",
    points: ["same effect, not same reply", "retries", "idempotency key"] }],
  apply: [["Banking", "Never charge twice."], ["Travel", "Retry a booking safely."], ["Developer tools", "Clear status codes for clients."]],
  cards: [["401 against 403?", "Not authenticated against not authorised."], ["Is POST idempotent?", "Not by default."]],
  more: "MDN: HTTP.",
});
