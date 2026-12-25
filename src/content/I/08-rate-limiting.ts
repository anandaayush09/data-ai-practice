import { c, r } from '../schema';
export default c({
  title: "Rate limiting",
  depth: "working",
  understand: {
    what: "Limiting how many requests a caller may make in a period.",
    why: "It protects services, budgets and fairness.",
    how: "Token bucket: tokens refill at a steady rate up to a capacity; each request takes one. Reply 429 with a retry time.",
    when: "Public APIs, login, and anything that costs money per call.",
    misleads: "Per-server counters multiply the limit by the number of servers.",
  },
  practice: [
    { kind: "python", prompt: "Write `TokenBucket(capacity, rate)` with `allow(now)` returning True if a token is available at time `now` in seconds.", 
      starter: r`class TokenBucket:
    def __init__(self, capacity, rate):
        self.capacity = capacity
    def allow(self, now):
        return True`,
      solution: r`class TokenBucket:
    def __init__(self, capacity, rate):
        self.capacity, self.rate = capacity, rate
        self.tokens, self.last = capacity, None
    def allow(self, now):
        if self.last is not None:
            self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False`,
      tests: r`b = TokenBucket(2, 1)
assert [b.allow(0), b.allow(0), b.allow(0)] == [True, True, False]
assert b.allow(1) and not b.allow(1)
assert [b.allow(100), b.allow(100), b.allow(100)] == [True, True, False]` },
  ],
  interview: [{ q: "How would you rate limit per user across servers?", weak: "Count in each server.",
    strong: "A token bucket in a shared store such as Redis, updated atomically, returning 429 and Retry-After.",
    points: ["shared state", "atomic", "429"] }],
  apply: [["Developer tools", "API quotas."], ["Banking", "Login attempts."], ["Company knowledge search", "Model spend per user."]],
  cards: [["What does a token bucket allow?", "Bursts up to its capacity."], ["Status for too many requests?", "429."]],
  more: "Stripe engineering blog: scaling your API with rate limiters.",
});
