import { c, r } from '../schema';
export default c({
  title: "Dicts, sets and lists",
  depth: "working",
  level: { da: 2 },
  understand: {
    what: "A list is an ordered sequence. A dict maps keys to values. A set holds unique items. Dicts and sets use hashing, so lookup is on average constant time.",
    why: "LLM responses, API payloads and grouped data are all dicts and lists.",
    how: "Keys must be hashable (strings, numbers, tuples). `d.get(k, default)` avoids `KeyError`. `collections.Counter` counts and `defaultdict(list)` groups.",
    when: "Dict for lookup by key, set for membership and de-duplication, list when order or duplicates matter.",
    alternatives: "A dataclass or Pydantic model is safer than a dict when the fields are fixed.",
    misleads: "`x in my_list` looks as cheap as `x in my_set`, but scans the whole list. Inside a loop that becomes quadratic.",
    code: r`from collections import Counter, defaultdict
words = "to be or not to be".split()
print(Counter(words).most_common(2))
by_len = defaultdict(list)
for w in words:
    by_len[len(w)].append(w)`,
    atScale: "A list-based membership check that is fine for 100 rows can take minutes for a million.",
  },
  practice: [{ kind: "python", prompt: "Write `tokens_by_model(calls)` returning total tokens per model for a list of dicts like `{\"model\": \"a\", \"tokens\": 10}`. Skip entries without `tokens`.",
    starter: r`def tokens_by_model(calls):
    pass`,
    solution: r`def tokens_by_model(calls):
    totals = {}
    for call in calls:
        if "tokens" in call:
            totals[call["model"]] = totals.get(call["model"], 0) + call["tokens"]
    return totals`,
    tests: r`assert tokens_by_model([{"model": "a", "tokens": 10}, {"model": "b", "tokens": 5}, {"model": "a", "tokens": 1}, {"model": "b"}]) == {"a": 11, "b": 5}
assert tokens_by_model([]) == {}` }],
  interview: [{ q: "How does a dict find a key so quickly, and when can it not?", weak: "It is just optimised.",
    strong: "A dict hashes the key to choose a slot, so lookup is O(1) on average regardless of size. Collisions are resolved by probing, and in bad cases lookup degrades towards O(n). Keys must be hashable and their hash must not change, which is why lists cannot be keys.",
    points: ["hashing", "average O(1)", "hashable and immutable keys", "collisions"] }],
  apply: [["E-commerce", "Total sales per category from order rows."], ["Cybersecurity", "A set of blocked addresses checked on every request."], ["Customer support", "Group tickets by customer before summarising."]],
  cards: [["How do you read a key that may be missing?", "`d.get(key, default)`."], ["Why use a set for membership?", "Average O(1) lookup instead of scanning a list."]],
  more: "Python docs: Data structures.",
});
