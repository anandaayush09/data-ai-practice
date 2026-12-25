import { d, r } from '../../schema';
export default d({
  teach: "Model and tool calls fail often: timeouts, rate limits and server errors. A good design retries what is temporary, without doing anything twice.\n\n### What to retry\nRetry **timeouts**, **429** (too many requests) and most **5xx** errors. Do not retry a bad request, a failed login or a refused permission: the same call will fail again.\n\n### How to wait\nUse **exponential backoff**: 1, 2, 4, 8 seconds, with a cap. Add **jitter**, a random spread, so many clients do not retry at the same moment. If the response says when to retry, respect it.\n\n### Timeouts are not failures\nA timeout means you do not know. The payment may have happened. Send an **idempotency key** with every write: the server remembers it and does the action once. Create the key **before** the first attempt and reuse it.\n\n### Retries multiply\nThree layers that each try four times can send 64 requests to a struggling service. Retry in one layer, limit total attempts and time, and stop calling a service that keeps failing for a while (a **circuit breaker**).\n\n### After the last attempt\nChoose in advance: a fallback model, a cached answer, a queue for later or a clear message. Tell the agent what happened so it does not claim success.\n\n### Testing it\nReplace the service with a fake that fails twice and then succeeds. Check the number of attempts, the waits and that the action happened once. Then make it fail for ever and check the fallback.\n\n### Common mistakes\n- Retrying immediately in a tight loop.\n- A new idempotency key on each attempt.\n- Retrying errors that can never succeed.\n- No timeout at all, so the call hangs.",
  example: { kind: "python",
      code: r`base, cap = 1, 10
for attempt in range(6):
    ceiling = min(cap, base * 2 ** attempt)
    print(f'attempt {attempt + 1}: wait a random time between 0 and {ceiling}s')`,
      output: "attempt 1: wait a random time between 0 and 1s\nattempt 2: wait a random time between 0 and 2s\nattempt 3: wait a random time between 0 and 4s\nattempt 4: wait a random time between 0 and 8s\nattempt 5: wait a random time between 0 and 10s\nattempt 6: wait a random time between 0 and 10s",
      steps: ["The ceiling doubles with each attempt.", "It stops growing at the cap.", "The actual wait is random below the ceiling.", "Random waits spread clients apart."] },
  practice: [
    { kind: "choice", prompt: "Which response should be retried?",
      options: ["429, because the service is asking you to slow down and try later", "400, because the request that you sent is not one it can accept", "401, because the credentials were not accepted by the service", "403, because this account is not allowed to take that action"],
      answer: [0], why: "Rate limits are temporary; the others will fail again." },
    { kind: "python", prompt: "Write `wait(attempt, base, cap, retry_after, rand)`: if `retry_after` is not `None` return it; otherwise return `rand() * min(cap, base * 2 ** attempt)`.",
      starter: r`def wait(attempt, base, cap, retry_after, rand):
    return base`,
      solution: r`def wait(attempt, base, cap, retry_after, rand):
    if retry_after is not None:
        return retry_after
    return rand() * min(cap, base * 2 ** attempt)`,
      tests: r`one = lambda: 1.0
assert wait(0, 1, 30, None, one) == 1
assert wait(3, 1, 30, None, one) == 8
assert wait(9, 1, 30, None, one) == 30
assert wait(3, 1, 30, None, lambda: 0.5) == 4
assert wait(3, 1, 30, 2, one) == 2
assert wait(3, 1, 30, 0, one) == 0` },
    { kind: "python", prompt: "Customers are sometimes charged twice. Fix `pay` so every attempt for one order uses the same key.", bug: true,
      starter: r`import itertools
counter = itertools.count()
def pay(order, send, attempts=3):
    for i in range(attempts):
        key = f'{order}-{next(counter)}'
        try:
            return send(key)
        except TimeoutError:
            if i == attempts - 1:
                raise`,
      solution: r`def pay(order, send, attempts=3):
    key = f'pay-{order}'
    for i in range(attempts):
        try:
            return send(key)
        except TimeoutError:
            if i == attempts - 1:
                raise`,
      tests: r`charged = {}
calls = []
def send(key):
    calls.append(key)
    charged.setdefault(key, 50)
    if len(calls) == 1:
        raise TimeoutError
    return 'ok'
assert pay('A1', send) == 'ok'
assert len(charged) == 1
assert len(set(calls)) == 1` },
  ],
  held: { kind: "python", prompt: "Write `worst_case(retries)`: `retries` lists the retry count of each nested layer. Return how many requests can reach the last service.",
      starter: r`def worst_case(retries):
    return sum(retries)`,
      solution: r`def worst_case(retries):
    total = 1
    for r in retries:
        total *= r + 1
    return total`,
      tests: r`assert worst_case([3, 3, 3]) == 64
assert worst_case([2]) == 3
assert worst_case([0, 0]) == 1
assert worst_case([]) == 1` },
  interview: [
    { q: "A call that sends money times out. What does your agent do?",
      weak: "Try again.",
      strong: "It treats the outcome as unknown. With an idempotency key it can safely repeat or query the status; without one it must check before acting, and it tells the user it is pending rather than failed or done.",
      points: ["outcome unknown", "idempotency key or status check", "honest message"],
      followups: [["The provider has no idempotency support.", "Look the transaction up by my own reference before retrying, and if that is impossible send it to a person."], ["Where do you keep the key?", "In durable state, written before the first attempt, so a restarted run reuses it."], ["The service stays down for an hour.", "Stop calling it for a while, queue the work, alert, and show users that payments are delayed."]] },
    { q: "Why add jitter to backoff?",
      weak: "To make it look random.",
      strong: "Without it, clients that failed together retry together and hit the service in waves. Random delays spread the load.",
      points: ["avoid synchronised retries", "spread load"] },
  ],
  checked: {"source": "Amazon Builders Library: Timeouts, retries and backoff with jitter", "url": "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/", "date": "24 December 2026"},
});
