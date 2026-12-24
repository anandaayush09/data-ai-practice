import { d, r } from '../../schema';
export default d({
  teach: "A trie is a tree of characters. Words that share a beginning share a path, which makes prefix questions cheap.\n\n### Structure\nIn Python, nested dicts are enough. Each level maps a character to the next node, and a special key, such as `$`, marks that a word ends here.\n\nWithout the end marker you cannot tell a stored word from a mere prefix: after inserting \"cart\", is \"car\" a word?\n\n### Operations\n- **Insert**: walk the characters, creating nodes as needed, then mark the end.\n- **Search**: walk; the word exists only if the path exists and is marked.\n- **Starts with**: the path only has to exist.\n- **Complete**: walk to the prefix, then collect every word below it.\n\nEach costs the length of the word, however many words are stored.\n\n### Where it helps\nAutocomplete, spell checking, longest-prefix matching such as routing tables, and word games where a partial path that leads nowhere should be abandoned early.\n\n### Costs\nMemory can be large, since each node is a dict. A sorted list with binary search also finds a prefix range and is far smaller; mention it as the alternative.\n\n### Ranking\nFor suggestions, store a count at the end marker, or keep the top few at each node so that lookup does not have to walk the whole subtree. That trades slower updates for fast reads.\n\n### Care\nDecide about case and empty strings, and do not use a marker that can appear in the words.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python",
      code: r`root = {}
for word in ('car', 'cart', 'cat', 'dog'):
    node = root
    for ch in word:
        node = node.setdefault(ch, {})
    node['$'] = True
print(root)
def find(text):
    node = root
    for ch in text:
        if ch not in node:
            return 'no path'
        node = node[ch]
    return 'word' if '$' in node else 'prefix only'
for t in ('car', 'ca', 'cow'):
    print(t, find(t))`,
      output: "{'c': {'a': {'r': {'$': True, 't': {'$': True}}, 't': {'$': True}}}, 'd': {'o': {'g': {'$': True}}}}\ncar word\nca prefix only\ncow no path",
      steps: ["The three words starting with c share their first two nodes.", "`$` marks where a word ends.", "`car` is a word although `cart` continues from it.", "`ca` exists as a path but was never stored."] },
  practice: [
    { kind: "python", prompt: "Write a `Trie` class with `insert(word)`, `search(word)` and `starts_with(prefix)`.",
      starter: r`class Trie:
    def __init__(self):
        self.words = []
    def insert(self, word):
        self.words.append(word)
    def search(self, word):
        return False
    def starts_with(self, prefix):
        return False`,
      solution: r`class Trie:
    def __init__(self):
        self.root = {}
    def insert(self, word):
        node = self.root
        for c in word:
            node = node.setdefault(c, {})
        node['$'] = True
    def _walk(self, text):
        node = self.root
        for c in text:
            if c not in node:
                return None
            node = node[c]
        return node
    def search(self, word):
        node = self._walk(word)
        return node is not None and '$' in node
    def starts_with(self, prefix):
        return self._walk(prefix) is not None`,
      tests: r`t = Trie()
t.insert('apple')
assert t.search('apple') and not t.search('app') and t.starts_with('app')
t.insert('app')
assert t.search('app') and not t.starts_with('b')` },
    { kind: "python", prompt: "Write `longest_prefix(routes, path)`: the longest string in `routes` that `path` starts with, or `None`. Build a trie.",
      starter: r`def longest_prefix(routes, path):
    return routes[0]`,
      solution: r`def longest_prefix(routes, path):
    root = {}
    for r in routes:
        node = root
        for c in r:
            node = node.setdefault(c, {})
        node['$'] = r
    node, best = root, root.get('$')
    for c in path:
        if c not in node:
            break
        node = node[c]
        best = node.get('$', best)
    return best`,
      tests: r`r = ['/a', '/api', '/api/users']
assert longest_prefix(r, '/api/users/7') == '/api/users'
assert longest_prefix(r, '/apix') == '/api'
assert longest_prefix(r, '/b') is None` },
    { kind: "python", prompt: "`count_prefix(words, prefix)` builds a trie that counts words under each node, but forgets to count at the root, so the empty prefix gives 0. Fix it.", bug: true,
      starter: r`def count_prefix(words, prefix):
    root = {'#': 0}
    for w in words:
        node = root
        for c in w:
            node = node.setdefault(c, {'#': 0})
            node['#'] += 1
    node = root
    for c in prefix:
        if c not in node:
            return 0
        node = node[c]
    return node['#']`,
      solution: r`def count_prefix(words, prefix):
    root = {'#': 0}
    for w in words:
        node = root
        node['#'] += 1
        for c in w:
            node = node.setdefault(c, {'#': 0})
            node['#'] += 1
    node = root
    for c in prefix:
        if c not in node:
            return 0
        node = node[c]
    return node['#']`,
      tests: r`w = ['car', 'cart', 'dog']
assert count_prefix(w, '') == 3
assert count_prefix(w, 'car') == 2
assert count_prefix(w, 'x') == 0` },
  ],
  held: { kind: "python", prompt: "Write `segmentable(text, words)`: can `text` be split entirely into words from the list?",
      starter: r`def segmentable(text, words):
    return text in words`,
      solution: r`def segmentable(text, words):
    words = set(words)
    ok = [True] + [False] * len(text)
    for i in range(1, len(text) + 1):
        ok[i] = any(ok[j] and text[j:i] in words for j in range(i))
    return ok[-1]`,
      tests: r`assert segmentable('applepenapple', ['apple', 'pen'])
assert not segmentable('catsandog', ['cats', 'dog', 'sand', 'and', 'cat'])
assert segmentable('', ['a'])` },
  interview: [
    { q: "How would you build autocomplete?",
      weak: "Search the whole list for each keystroke.",
      strong: "A trie, or a sorted list with binary search for the prefix range. Keep popularity and precompute the top few per prefix, cache common prefixes, and update the ranking offline.",
      points: ["prefix structure", "ranking", "latency"],
      followups: [["Trie or sorted list?", "A sorted list is compact and simple; a trie suits frequent inserts and per-prefix data."], ["Handling typos?", "Allow a small edit distance while walking the trie, or add a separate correction step."], ["Millions of users?", "Serve precomputed suggestions from memory or a cache near users."]] },
    { q: "What is the lookup cost in a trie?",
      weak: "It grows with the number of words.",
      strong: "It depends on the length of the query, not on how many words are stored.",
      points: ["length of key", "independent of count"] },
  ],
  checked: {"source": "Python behaviour checked by the tests; standard trie definition", "date": "24 December 2026"},
});
