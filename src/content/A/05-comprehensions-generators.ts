import { c, r } from '../schema';
export default c({
  title: "Comprehensions and generators",
  depth: "working",
  level: { da: 2 },
  understand: {
    what: "A comprehension builds a list, dict or set from an iterable. A generator produces items one at a time with `yield` and keeps only the current one in memory.",
    why: "Streaming model tokens, reading large files and paging through APIs are all generators.",
    how: "Calling a generator function returns a generator object. Each `next` runs until the following `yield` and pauses there.",
    when: "Use a generator when the data is large, endless or consumed once.",
    misleads: "A generator can be read only once. A second loop over it silently sees nothing.",
    code: r`def batches(items, size):
    for i in range(0, len(items), size):
        yield items[i:i + size]

total = sum(x * x for x in range(1_000_000))`,
    atScale: "Loading a whole file into a list can exhaust memory; iterating over lines does not.",
  },
  practice: [{ kind: "python", prompt: "Write a generator `chunks(text, size, overlap)` yielding pieces of `text` of length `size`, each starting `size - overlap` after the previous one. Stop once a piece reaches the end.",
    starter: r`def chunks(text, size, overlap):
    pass`,
    solution: r`def chunks(text, size, overlap):
    step = size - overlap
    for start in range(0, len(text), step):
        yield text[start:start + size]
        if start + size >= len(text):
            return`,
    tests: r`import types
assert isinstance(chunks("abc", 2, 0), types.GeneratorType)
assert list(chunks("abcdefg", 3, 1)) == ["abc", "cde", "efg"]
assert list(chunks("abcd", 3, 0)) == ["abc", "d"]` }],
  interview: [{ q: "Generator or list: how do you choose?", weak: "Generators are faster.",
    strong: "It is mainly about memory and laziness. A generator produces values on demand, so it suits large or streaming data and pipelines where I stop early. A list is better when I need length, indexing or several passes.",
    points: ["memory", "single pass", "streaming or early stop"] }],
  apply: [["Voice agents", "Yield audio or text pieces as they arrive."], ["Cybersecurity", "Scan a huge log file line by line."], ["Company knowledge search", "Produce document chunks without holding every document."]],
  cards: [["What does `yield` do?", "Returns a value and pauses the function until the next one is asked for."], ["What happens on a second loop over a generator?", "Nothing: it is exhausted."]],
  more: "Fluent Python, chapter on iterators and generators.",
});
