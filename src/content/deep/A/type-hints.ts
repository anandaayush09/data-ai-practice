import { d, r } from '../../schema';
export default d({
  teach: "Type hints say what a function expects and returns. Python does not check them when running; tools and readers do.\n\n### The basics\n`def total(prices: list[float]) -> float:`. A value that may be missing is `str | None`. Built-in containers are written directly: `dict[str, int]`, `tuple[int, str]`, and `tuple[int, ...]` for any length.\n\n### Be general in, specific out\nAccept `Iterable[str]` or `Sequence[str]` if that is all you need, and return a concrete `list[str]`. Callers get flexibility and a clear result.\n\n### Useful types\n- `TypedDict` for dicts with known keys, as in JSON.\n- `Literal['low', 'high']` for a fixed set of values.\n- `Protocol` for \"anything with these methods\".\n- `Callable[[int], str]` for a function.\n- Generics, such as `def first[T](items: list[T]) -> T`, to keep the relation between input and output.\n- `Any` switches checking off. `object` accepts anything but makes you narrow it first.\n\n### Narrowing\nAfter `if x is None: return`, a checker knows `x` is not `None`. `isinstance` narrows too.\n\n### Checking\nRun mypy or pyright in CI. Start with new code and public functions.\n\n### Data from outside\nA hint cannot protect you from bad input at run time. Validate at the boundary, with Pydantic or explicit checks, then trust the types inside.\n\nHints also shape design. A signature that is hard to describe, such as one returning a string, a list or `False` depending on the input, is usually a sign that the function should be split.\n\n### Common mistakes\n`list` with no item type, a default of `None` with a non-optional hint, and casting to silence a real error.",
  example: { kind: "python",
      code: r`def double(x: int) -> int:
    return x * 2

print(double(4))
print(double('ab'))
print(double.__annotations__)`,
      output: "8\nabab\n{'x': <class 'int'>, 'return': <class 'int'>}",
      steps: ["The hint says `x` is an integer.", "Python still accepts a string and repeats it: hints are not checked at run time.", "The hints are stored on the function, where tools can read them.", "A type checker such as mypy would report the second call before the code runs."] },
  practice: [
    { kind: "choice", prompt: "Which hint means \"a list of names, or nothing\"?",
      options: ["list[str] | None", "list[str, None]", "Optional = list", "list | str"],
      answer: [0], why: "The union with None says the value may be absent." },
    { kind: "python", prompt: "Add hints and write `group_lengths(words: list[str]) -> dict[int, list[str]]`.",
      starter: r`def group_lengths(words):
    return {}`,
      solution: r`def group_lengths(words: list[str]) -> dict[int, list[str]]:
    out: dict[int, list[str]] = {}
    for w in words:
        out.setdefault(len(w), []).append(w)
    return out`,
      tests: r`assert group_lengths(['a', 'bb', 'c']) == {1: ['a', 'c'], 2: ['bb']}
a = group_lengths.__annotations__
assert a['words'] == list[str] and a['return'] == dict[int, list[str]]` },
    { kind: "python", prompt: "`discount(price, code)` is hinted to accept a missing code, but crashes on `None`. Fix it: `None` or unknown means no discount.", bug: true,
      starter: r`CODES = {'SAVE10': 0.1}

def discount(price: float, code: str | None) -> float:
    return price * (1 - CODES[code.upper()])`,
      solution: r`CODES = {'SAVE10': 0.1}

def discount(price: float, code: str | None) -> float:
    if code is None:
        return price
    return price * (1 - CODES.get(code.upper(), 0))`,
      tests: r`assert discount(100, None) == 100
assert discount(100, 'nope') == 100
assert abs(discount(100, 'save10') - 90) < 1e-9` },
  ],
  held: { kind: "python", prompt: "Write `first[T](items: list[T]) -> T | None` without the generic syntax if you like: return the first item or `None`.",
      starter: r`def first(items):
    return items[0]`,
      solution: r`from typing import TypeVar
T = TypeVar('T')

def first(items: list[T]) -> T | None:
    return items[0] if items else None`,
      tests: r`assert first([0, 1]) == 0
assert first([]) is None
assert 'return' in first.__annotations__` },
  interview: [
    { q: "Do type hints make Python statically typed?",
      weak: "Yes, Python now checks types.",
      strong: "No. They are annotations that the interpreter stores but does not enforce. A separate checker reads them, and runtime validation still has to be written where data enters.",
      points: ["not enforced", "checker", "validate at boundaries"],
      followups: [["What is the difference between Any and object?", "Any disables checking; object accepts everything but allows almost no operations until narrowed."], ["When would you use Protocol?", "To accept any object with the methods I need, without forcing a base class."], ["How do you add types to an old codebase?", "Gradually, starting at boundaries and shared functions, with the checker in CI for those modules."]] },
    { q: "Why bother with hints in a small team?",
      weak: "They make code faster.",
      strong: "They document intent, catch mistakes before running and make editors far more useful during changes.",
      points: ["documentation", "early errors"] },
  ],
  checked: {"source": "Python documentation: typing", "url": "https://docs.python.org/3/library/typing.html", "date": "24 December 2026"},
});
