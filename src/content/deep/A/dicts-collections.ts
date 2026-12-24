import { d, r } from '../../schema';
export default d({
  teach: "Choosing the right container is half of most coding questions.\n\n### Dict\nMaps keys to values with fast lookup by hashing: average constant time. Keys must be hashable, so lists and dicts cannot be keys but tuples of hashable things can. Dicts keep insertion order. `d[k]` raises `KeyError`; `d.get(k)` returns `None` or your default without adding anything.\n\n### Set\nUnique hashable items with fast membership. `a & b`, `a | b`, `a - b` answer \"in both\", \"in either\", \"only in a\". It has no order to rely on.\n\n### List and tuple\nA list is ordered and changeable. Appending at the end is cheap; inserting at the front or searching with `in` walks the whole list. A tuple is fixed and can be a key.\n\n### In `collections`\n- `Counter` counts, and `most_common(n)` ranks.\n- `defaultdict(list)` creates the value on first access, which suits grouping. Reading a missing key also **adds** it.\n- `deque` is fast at both ends, for queues and sliding windows.\n\n### Costs that matter\n`x in some_list` inside a loop over another list is quadratic. Turning the list into a set first makes it linear.\n\n### Removing duplicates, keeping order\n`list(dict.fromkeys(items))`.\n\nAsk what you do most with the data before you pick: look up by key, test membership, keep order, count, or take from the front. In an interview, say that reason out loud along with the cost of the main operation, then mention what the choice gives up, such as the extra memory a set or dict needs.\n\n### Common mistakes\nChanging a dict's size while iterating over it, relying on set order, using `[[]] * n` or `dict.fromkeys(keys, [])` so every entry shares one list, and using a float computed two ways as a key.",
  example: { kind: "python",
      code: r`from collections import Counter, defaultdict
words = 'to be or not to be'.split()
print(Counter(words).most_common(2))
print(list(dict.fromkeys(words)))
groups = defaultdict(list)
for w in words:
    groups[len(w)].append(w)
print(dict(groups))
shared = dict.fromkeys(['a', 'b'], [])
shared['a'].append(1)
print(shared)`,
      output: "[('to', 2), ('be', 2)]\n['to', 'be', 'or', 'not']\n{2: ['to', 'be', 'or', 'to', 'be'], 3: ['not']}\n{'a': [1], 'b': [1]}",
      steps: ["`Counter` counts and ranks in one call.", "`dict.fromkeys` removes repeats and keeps first-seen order.", "`defaultdict` groups without checking whether the key exists.", "The last two lines show the trap: both keys share one list."] },
  practice: [
    { kind: "choice", prompt: "Which is a valid dictionary key?",
      options: ["('pune', 2026)", "['pune', 2026]", "{'city': 'pune'}", "{'pune'}"],
      answer: [0], why: "Keys must be hashable. A tuple of hashable items is; lists, dicts and sets are not." },
    { kind: "python", prompt: "Write `only_in_first(a, b)`: items of `a` not in `b`, in their original order, without repeats, in linear time.",
      starter: r`def only_in_first(a, b):
    return list(set(a) - set(b))`,
      solution: r`def only_in_first(a, b):
    seen = set(b)
    out = []
    for x in a:
        if x not in seen:
            seen.add(x)
            out.append(x)
    return out`,
      tests: r`assert only_in_first(['d', 'c', 'b', 'a', 'd'], ['b']) == ['d', 'c', 'a']
assert only_in_first(list(range(200)), [0]) == list(range(1, 200))` },
    { kind: "python", prompt: "`group_by_city(rows)` takes `(city, name)` pairs, but every city ends up with every name. Fix it.", bug: true,
      starter: r`def group_by_city(rows):
    groups = dict.fromkeys([c for c, _ in rows], [])
    for city, name in rows:
        groups[city].append(name)
    return groups`,
      solution: r`def group_by_city(rows):
    groups = {}
    for city, name in rows:
        groups.setdefault(city, []).append(name)
    return groups`,
      tests: r`assert group_by_city([('pune', 'A'), ('goa', 'B'), ('pune', 'C')]) == {'pune': ['A', 'C'], 'goa': ['B']}` },
  ],
  held: { kind: "python", prompt: "Write `invert(d)`: map each value to the sorted list of keys that have it.",
      starter: r`def invert(d):
    return {v: k for k, v in d.items()}`,
      solution: r`def invert(d):
    out = {}
    for k, v in d.items():
        out.setdefault(v, []).append(k)
    return {v: sorted(ks) for v, ks in out.items()}`,
      tests: r`assert invert({'b': 1, 'a': 1, 'c': 2}) == {1: ['a', 'b'], 2: ['c']}` },
  interview: [
    { q: "How does a dict find a key so quickly, and when can it not?",
      weak: "It searches the keys in order.",
      strong: "It hashes the key to choose a slot, then compares for equality, so lookup is constant time on average. Many colliding keys degrade it, and it cannot answer range or nearest-value questions, which need a sorted structure.",
      points: ["hash then compare", "average constant", "no ordering queries"],
      followups: [["What must a custom key class define?", "`__eq__` and `__hash__` that agree, using fields that do not change."], ["What happens if a key object changes after insertion?", "Its hash no longer matches its slot, so lookups can miss it."], ["What is the memory cost?", "More than a list of the same items, because of spare slots and stored hashes."]] },
    { q: "When would you use a set instead of a list?",
      weak: "Always, it is faster.",
      strong: "When I need uniqueness or many membership tests and do not care about order or duplicates. A list is right when order or repeats matter.",
      points: ["membership speed", "loses order and repeats"] },
  ],
  checked: {"source": "Python documentation: Data model and collections", "url": "https://docs.python.org/3/library/collections.html", "date": "24 December 2026"},
});
