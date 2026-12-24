import { c, r } from '../schema';
export default c({
  title: "Tries",
  depth: "working",
  level: { da: 0 },
  understand: { what: "A tree of characters where shared prefixes share a path.", why: "Prefix search in time proportional to the word, not the dictionary.", how: "Nested dicts with an end marker.", when: "Autocomplete, routing, prefix matching.", misleads: "It uses much more memory than a sorted list, which often suffices." },
  practice: [{ kind: "python", prompt: "Write `complete(words, prefix)` using a trie: all words with the prefix, sorted.", 
    starter: r`def complete(words, prefix):
    return []`,
    solution: r`def complete(words, prefix):
    root = {}
    for w in words:
        node = root
        for ch in w:
            node = node.setdefault(ch, {})
        node["$"] = w
    node = root
    for ch in prefix:
        if ch not in node:
            return []
        node = node[ch]
    out, stack = [], [node]
    while stack:
        n = stack.pop()
        for k, v in n.items():
            out.append(v) if k == "$" else stack.append(v)
    return sorted(out)`,
    tests: r`w = ["car", "cart", "cat", "dog"]
assert complete(w, "ca") == ["car", "cart", "cat"]
assert complete(w, "x") == []
assert complete(w, "") == sorted(w)` }],
  interview: [{ q: "How would you build autocomplete?", weak: "Filter the list on every keystroke.", strong: "A trie, or binary search on a sorted list for small sets; rank by popularity and cache top results per prefix.", points: ["prefix structure", "ranking", "memory trade-off"] }],
  apply: [["Travel", "Station names."], ["Developer tools", "Command completion."], ["Banking", "Payee search."]],
  cards: [["Lookup cost?", "Length of the prefix."], ["Simpler alternative?", "Binary search on a sorted list."]],
  more: "Your AI Engineer guide: DSA problem map.",
});
