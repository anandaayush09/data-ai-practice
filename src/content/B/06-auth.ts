import { c, r } from '../schema';
export default c({
  title: "Auth basics",
  depth: "working",
  understand: {
    what: "Authentication is who you are; authorisation is what you may do. Sessions or signed tokens carry identity.",
    why: "Every data leak through an API starts with a missing check.",
    how: "Hash passwords with a slow salted hash (or use a provider), expire tokens, check ownership of each object, use HTTPS.",
    when: "Any non-public API.",
    alternatives: "An identity provider, which is usually the right choice.",
    misleads: "A signed token is readable by anyone who holds it. Checking that a user is logged in is not checking the record is theirs.",
    code: r`if order.user_id != user.id: raise HTTPException(404)`,
  },
  practice: [
    { kind: "python", prompt: "Write `sign(payload, key)` returning `payload.signature` (HMAC-SHA256 hex) and `verify(token, key)` returning the payload or `None`. Compare safely.",
      starter: r`def sign(payload, key):
    return payload
def verify(token, key):
    return token`,
      solution: r`import hashlib, hmac
def sign(payload, key):
    return f"{payload}.{hmac.new(key, payload.encode(), hashlib.sha256).hexdigest()}"
def verify(token, key):
    payload, _, sig = token.rpartition(".")
    good = hmac.new(key, payload.encode(), hashlib.sha256).hexdigest()
    return payload if payload and hmac.compare_digest(sig, good) else None`,
      tests: r`t = sign("user=7", b"k")
assert verify(t, b"k") == "user=7"
assert verify(t.replace("7", "8", 1), b"k") is None
assert verify(t, b"other") is None and verify("junk", b"k") is None` },
  ],
  interview: [{ q: "A user changes the id in the URL and sees another user's order. What went wrong?", weak: "They should not do that.",
    strong: "The API authenticates but does not authorise the object. Every query must be scoped to the current user, and I add a test that another user gets 404.",
    points: ["object-level authorisation", "scope queries", "test it"] }],
  apply: [["Healthcare", "Patients see only their records."], ["E-commerce", "Orders scoped to the buyer."], ["HR", "Role-based access to salaries."]],
  cards: [["Authentication against authorisation?", "Identity against permission."], ["Is a JWT encrypted by default?", "No, only signed."]],
  more: "OWASP API Security Top 10.",
});
