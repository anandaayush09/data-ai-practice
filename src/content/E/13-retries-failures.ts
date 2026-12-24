import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Retries, backoff and idempotency",
  depth: "working",
  understand: {
    what: "Retry temporary failures after increasing waits. Make actions idempotent so repeating them does no extra harm.",
    why: "Model and tool APIs time out and rate limit every day.",
    how: "Retry timeouts, 429 and 5xx with exponential backoff and jitter; do not retry bad requests. Send an idempotency key with writes. Fall back or fail clearly after the last attempt.",
    when: "Every network call.",
    misleads: "A timeout does not mean the action did not happen. Retrying a payment without a key can pay twice.",
    code: r`for attempt in range(4):
    try:
        return call()
    except TimeoutError:
        if attempt == 3:
            raise
        sleep(2 ** attempt)`,
  },
  practice: [{ kind: "python", prompt: "Write `call_with_retry(fn, key, sleep, attempts=3)`. Call `fn(key)` with the same key every time; on `TimeoutError` wait `1, 2, 4 …` seconds using `sleep`; after the last attempt raise. Other errors are not retried.",
    starter: r`import uuid

def call_with_retry(fn, key, sleep, attempts=3):
    for i in range(attempts):
        try:
            return fn(uuid.uuid4().hex)
        except Exception:
            sleep(1)`,
    solution: r`def call_with_retry(fn, key, sleep, attempts=3):
    for i in range(attempts):
        try:
            return fn(key)
        except TimeoutError:
            if i == attempts - 1:
                raise
            sleep(2 ** i)`,
    tests: r`keys, waits = [], []
def flaky(k):
    keys.append(k)
    if len(keys) < 3:
        raise TimeoutError
    return "ok"
assert call_with_retry(flaky, "pay-1", waits.append) == "ok"
assert keys == ["pay-1"] * 3 and waits == [1, 2]
def down(k):
    raise TimeoutError
def bad(k):
    keys.append(k)
    raise ValueError
for fn, err in ((down, TimeoutError), (bad, ValueError)):
    waits.clear(); keys.clear()
    try:
        call_with_retry(fn, "k", waits.append)
        raise AssertionError("should raise")
    except err:
        pass
assert keys == ["k"] and waits == []` }],
  interview: [{ q: "A tool call that sends money times out. What does your agent do?", weak: "Retry until it succeeds.",
    strong: "It cannot know whether the money moved. It retries only with the same idempotency key, or first queries the transaction status. After the limit it stops, records the pending state and involves a person.",
    points: ["outcome unknown", "idempotency key or status check", "bounded retries", "escalate"] }],
  apply: [["Banking", "Payment requests with idempotency keys."], ["E-commerce", "Order creation that survives a double click."], ["Healthcare", "An appointment booked once even if the request repeats."]],
  cards: [["Which errors are worth retrying?", "Temporary ones: timeouts, rate limits, server errors."], ["What is an idempotency key for?", "So a repeated request has effect only once."]],
  more: "AWS Builders' Library: timeouts, retries and backoff.",
});
