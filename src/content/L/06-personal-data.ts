import { c, r } from '../schema';
export default c({
  title: "Handling personal data",
  depth: "working",
  understand: {
    what: "Collecting, storing and sharing data about people with care: minimum, purpose, protection, deletion.",
    why: "Mistakes harm people and break the law.",
    how: "Keep only what is needed, restrict access, mask in logs and test data, set retention, delete on request.",
    when: "Whenever data identifies a person.",
    misleads: "Removing names alone does not anonymise; combinations of fields identify people.",
  },
  practice: [
    { kind: "python", prompt: "Write `pseudonym(value, key)`: the first 16 hex characters of HMAC-SHA256, so the same person maps to the same id without exposing the value.", 
      starter: r`def pseudonym(value, key):
    return value`,
      solution: r`import hashlib, hmac
def pseudonym(value, key):
    return hmac.new(key, value.encode(), hashlib.sha256).hexdigest()[:16]`,
      tests: r`a = pseudonym("a@x.com", b"k")
assert a == pseudonym("a@x.com", b"k") and len(a) == 16
assert a != pseudonym("a@x.com", b"other") and "a@x" not in a` },
  ],
  interview: [{ q: "You need production data for testing. What do you do?", weak: "Copy it to my laptop.",
    strong: "Use synthetic or masked data with approval, the minimum needed, on controlled machines, and delete it after.",
    points: ["mask or synthesise", "minimum", "approval"] }],
  apply: [["Healthcare", "Research datasets."], ["HR", "Applicant records."], ["E-commerce", "Customer analytics."]],
  cards: [["Pseudonymised against anonymous?", "Re-identifiable with a key against not re-identifiable."], ["Before sending data to an outside model?", "Check it is allowed and remove what is not needed."]],
  more: "DPDP lesson in Production ML.",
});
