import { d, r } from '../../schema';
export default d({
  teach: "Most Python bugs in interviews come from a few rules that look obvious until they are not.\n\n### Names and objects\nA variable is a name bound to an object. Assignment never copies; it makes the name point at something. Every object has a type, an identity and a value.\n\n### Truthiness\nIn a condition, these count as false: `None`, `False`, zero of any numeric type, and empty containers such as `''`, `[]`, `{}` and `set()`. Everything else is true by default. So `if not value` cannot tell \"missing\" from \"zero\" or \"empty\". When zero is a real value, test `value is None`.\n\n### Equality and identity\n`==` asks whether two objects have equal values. `is` asks whether they are the same object. Use `is` for `None`. Using it for numbers or strings can appear to work because Python reuses some objects, then fail on others.\n\n### `and` and `or`\nThey return one of their operands, not necessarily `True` or `False`, and stop as soon as the answer is known. `name or 'guest'` gives a default, and also replaces `0` and `''`.\n\n### Numbers\n`/` always gives a float and `//` floors, so `-7 // 2` is `-4`. Floats are binary approximations: compare with `math.isclose`, and use `Decimal` or whole paise for money.\n\n### Unpacking\n`a, b = b, a` swaps. `first, *rest = items` splits. `enumerate` and `zip` replace index loops. `zip` stops at the shortest input unless you pass `strict=True`.\n\n### Common mistakes\n`if x == None`, `if len(items) > 0` where `if items` says it, a falsy default that swallows zero, and changing a list while looping over it.",
  example: { kind: "python",
      code: r`for value in (0, '', [], None, '0', [0]):
    print(repr(value), bool(value))
print(0 or 10, '' or 'guest', 5 and 7)
print(-7 // 2, 7 / 2, 0.1 + 0.2 == 0.3)`,
      output: "0 False\n'' False\n[] False\nNone False\n'0' True\n[0] True\n10 guest 7\n-4 3.5 False",
      steps: ["Zero, empty text, an empty list and `None` are false.", "The text `0` and a list holding zero are true because they are not empty.", "`or` returns the first true operand, so a real 0 is replaced by 10.", "Floor division rounds down, and adding floats is not exact."] },
  practice: [
    { kind: "choice", prompt: "`limit = user_limit or 100` is meant to use 100 only when no limit is given. What happens when `user_limit` is 0?",
      options: ["limit becomes 100, which is wrong", "limit stays 0, because 0 was given on purpose", "It raises an error", "limit becomes None"],
      answer: [0], why: "0 is falsy. Use `100 if user_limit is None else user_limit`." },
    { kind: "python", prompt: "Write `first_missing(record, fields)`: return the first field whose value is absent or `None`; zero and empty text are present. Return `None` if all are present.", bug: true,
      starter: r`def first_missing(record, fields):
    for f in fields:
        if not record.get(f):
            return f`,
      solution: r`def first_missing(record, fields):
    for f in fields:
        if record.get(f) is None:
            return f`,
      tests: r`r = {'a': 0, 'b': '', 'c': None}
assert first_missing(r, ['a', 'b', 'c', 'd']) == 'c'
assert first_missing(r, ['a', 'd']) == 'd'
assert first_missing(r, ['a', 'b']) is None` },
    { kind: "python", prompt: "`remove_negatives(nums)` should return a list without negative numbers, but it skips some. Fix it without changing the argument.", bug: true,
      starter: r`def remove_negatives(nums):
    for n in nums:
        if n < 0:
            nums.remove(n)
    return nums`,
      solution: r`def remove_negatives(nums):
    return [n for n in nums if n >= 0]`,
      tests: r`data = [1, -2, -3, 4]
assert remove_negatives(data) == [1, 4]
assert data == [1, -2, -3, 4]` },
  ],
  held: { kind: "python", prompt: "Write `split_head(items)` returning `(first, rest)`, or `(None, [])` for an empty list.",
      starter: r`def split_head(items):
    return items[0], items`,
      solution: r`def split_head(items):
    if not items:
        return None, []
    first, *rest = items
    return first, rest`,
      tests: r`assert split_head([1, 2, 3]) == (1, [2, 3])
assert split_head([0]) == (0, [])
assert split_head([]) == (None, [])` },
  interview: [
    { q: "What is the difference between `is` and `==`?",
      weak: "They are the same.",
      strong: "`==` compares values and can be defined by the class. `is` compares identity, whether both names refer to one object. I use `is` for None and other single objects, and `==` for values.",
      points: ["value against identity", "None uses is"],
      followups: [["Why can `a is b` be true for small numbers?", "CPython reuses some small integers and strings. It is an implementation detail and code must not rely on it."], ["Can `x == x` be false?", "Yes, for a float NaN, which is why it needs `math.isnan`."], ["What does `==` do on your own class by default?", "It falls back to identity until you define `__eq__`, and then you should define `__hash__` to match or the object becomes unhashable."]] },
    { q: "What values are falsy in Python?",
      weak: "Only False.",
      strong: "None, False, numeric zero and empty containers. A class can also define `__bool__` or `__len__`. So I test `is None` when zero or empty is meaningful.",
      points: ["list of falsy values", "is None"] },
  ],
  checked: {"source": "Python documentation: Built-in Types, truth value testing", "url": "https://docs.python.org/3/library/stdtypes.html", "date": "24 December 2026"},
});
