import { d, r } from '../../schema';
export default d({
  teach: "Both express \"take items, transform, keep some\". The difference is when the work happens.\n\n### Comprehensions\n`[f(x) for x in items if keep(x)]` builds a list now. There are dict and set forms too. They are clear for one transform and one filter. Nested conditions and several loops are usually better as a normal loop.\n\nA condition **after** the loop filters. A conditional expression **before** it chooses a value: `[x if x > 0 else 0 for x in nums]`.\n\n### Generators\nA function with `yield` returns a generator. Nothing runs until you ask for a value; it pauses at each `yield` and keeps its local variables. A generator expression uses round brackets.\n\nThey hold one item at a time, so they can read a file larger than memory or describe an endless sequence. They also compose: each stage pulls from the one before.\n\n### The catch\nA generator can be consumed **once**. A second loop sees nothing. There is no `len` and no indexing. Errors appear when values are pulled, possibly far from where the generator was made.\n\n### Choosing\nA list when you need the values more than once, their count or random access. A generator when data is large, streamed or you may stop early.\n\n### Useful tools\n`sum`, `any`, `all` and `max` accept generators, and `any` stops at the first true value. `itertools.islice` takes the first n; `yield from` passes on another iterable.\n\n### Common mistakes\nReusing an exhausted generator, using a comprehension only for side effects, and forgetting that a file must stay open while a lazy reader uses it.",
  example: { kind: "python",
      code: r`def numbers():
    for i in range(1, 4):
        print('making', i)
        yield i
gen = (n * 10 for n in numbers())
print('created')
print(next(gen))
print(list(gen))
print(list(gen))
print([x if x > 0 else 0 for x in (-1, 2)], [x for x in (-1, 2) if x > 0])`,
      output: "created\nmaking 1\n10\nmaking 2\nmaking 3\n[20, 30]\n[]\n[0, 2] [2]",
      steps: ["Creating the generator runs nothing: \"created\" prints first.", "`next` produces exactly one value.", "`list` takes the rest, and a second `list` gets nothing.", "The last line contrasts choosing a value with filtering."] },
  practice: [
    { kind: "choice", prompt: "`total = sum(x*x for x in range(10_000_000))` is preferred to the list form because:",
      options: ["It does not build ten million items in memory", "It is the only one that works with sum", "It caches every result so the next call is instant", "It runs on several cores"],
      answer: [0], why: "The generator feeds sum one value at a time." },
    { kind: "python", prompt: "Write a generator `batched(items, n)` yielding lists of up to `n` items from any iterable, one batch at a time.",
      starter: r`def batched(items, n):
    yield list(items)`,
      solution: r`def batched(items, n):
    batch = []
    for x in items:
        batch.append(x)
        if len(batch) == n:
            yield batch
            batch = []
    if batch:
        yield batch`,
      tests: r`assert list(batched(range(5), 2)) == [[0, 1], [2, 3], [4]]
assert list(batched([], 2)) == []
src = iter(range(10))
assert next(batched(src, 3)) == [0, 1, 2] and next(src) == 3` },
    { kind: "python", prompt: "`stats(lines)` should return `(count, total)` of the numbers, but the total is always 0. Fix it.", bug: true,
      starter: r`def stats(lines):
    nums = (float(x) for x in lines if x.strip())
    count = sum(1 for _ in nums)
    return count, sum(nums)`,
      solution: r`def stats(lines):
    nums = [float(x) for x in lines if x.strip()]
    return len(nums), sum(nums)`,
      tests: r`assert stats(['1', '', '2.5']) == (2, 3.5)` },
  ],
  held: { kind: "python", prompt: "Write a generator `running_total(nums)` yielding the sum so far after each number.",
      starter: r`def running_total(nums):
    yield sum(nums)`,
      solution: r`def running_total(nums):
    total = 0
    for n in nums:
        total += n
        yield total`,
      tests: r`assert list(running_total([1, 2, 3])) == [1, 3, 6]
assert list(running_total([])) == []` },
  interview: [
    { q: "Generator or list: how do you choose?",
      weak: "Generators are always better.",
      strong: "If I need the data twice, its length or indexing, a list. If it is large or a stream, or I may stop early, a generator, remembering it can be consumed only once.",
      points: ["reuse needs a list", "memory and early stop", "single use"],
      followups: [["How would you process a 20 GB file?", "Read it line by line or in chunks with a generator pipeline, aggregating as I go."], ["What does `yield from` do?", "It yields every value of another iterable from within the generator."], ["Where do errors in a generator surface?", "At the point of consumption, so I keep the consuming code inside the right try and context."]] },
    { q: "What happens when a generator function is called?",
      weak: "It runs and returns the first value.",
      strong: "It returns a generator object without running the body. The body runs when the first value is requested and pauses at each yield.",
      points: ["no execution yet", "pause and resume"] },
  ],
  checked: {"source": "Python documentation: Glossary: generator, generator iterator", "url": "https://docs.python.org/3/glossary.html", "date": "24 December 2026"},
});
