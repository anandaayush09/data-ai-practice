import { d, r } from '../../schema';
export default d({
  teach: "Methods with double underscores let your objects work with Python's own syntax. You rarely call them directly.\n\n### The common ones\n- `__repr__`: an unambiguous form for developers. `__str__`: a friendly one for users. If only `__repr__` exists, printing uses it.\n- `__len__` supports `len()`, and makes an empty object falsy.\n- `__getitem__` supports indexing, and with integer indexes also allows looping.\n- `__iter__` supports `for` directly and is the better way to be iterable.\n- `__eq__` defines equality. Defining it removes the default hashing, so add `__hash__` if the object must go in a set, built from fields that never change.\n- `__lt__` enables sorting; `functools.total_ordering` fills in the rest.\n- `__enter__` and `__exit__` support `with`. `__call__` makes an instance callable.\n\nReturn `NotImplemented` from a comparison with an unknown type so Python can try the other side.\n\n### Properties\n`@property` makes a method look like an attribute. Start with a plain attribute; add a property later for validation or a computed value without changing callers. A setter validates on assignment. Do not hide slow work or network calls behind one: readers expect attributes to be cheap.\n\nImplement only what makes sense for the type. A collection deserves length, iteration and membership. A value such as money deserves equality, ordering and a clear representation. A service object that talks to a network usually needs none of them.\n\nBuilt-ins call these methods on the type, not on the instance, so assigning `obj.__len__` afterwards has no effect on `len(obj)`. In a subclass, call `super()` when extending behaviour such as `__eq__` or `__repr__`, so that fields added by a parent are not ignored.\n\n### Common mistakes\n`__eq__` without `__hash__`, a setter that assigns to its own name and recurses forever, and operator overloading that surprises.",
  example: { kind: "python",
      code: r`class Money:
    def __init__(self, amount):
        self.amount = amount
    @property
    def amount(self):
        return self._amount
    @amount.setter
    def amount(self, value):
        if value < 0:
            raise ValueError('negative')
        self._amount = value
    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return self.amount == other.amount
    def __repr__(self):
        return f'Money({self.amount})'

print([Money(5)], Money(5) == Money(5), Money(5) == 5)
print(Money.__hash__)
try:
    Money(-1)
except ValueError as e:
    print('rejected', e)`,
      output: "[Money(5)] True False\nNone\nrejected negative",
      steps: ["`__repr__` is what appears inside a list.", "Equality compares amounts, and is False against a plain number.", "Defining `__eq__` set `__hash__` to None.", "The setter runs from `__init__` too, so invalid objects cannot be created."] },
  practice: [
    { kind: "choice", prompt: "You define `__eq__` on a class and then try to put instances in a set. What happens?",
      options: ["TypeError, because the class is now unhashable", "It works, and instances are compared by identity", "Duplicates are removed automatically", "Only one instance is kept"],
      answer: [0], why: "Define __hash__ consistently with __eq__." },
    { kind: "python", prompt: "Write `Deck(cards)` supporting `len(deck)`, `deck[i]`, looping and `card in deck`.",
      starter: r`class Deck:
    def __init__(self, cards):
        self.cards = list(cards)`,
      solution: r`class Deck:
    def __init__(self, cards):
        self.cards = list(cards)
    def __len__(self):
        return len(self.cards)
    def __getitem__(self, i):
        return self.cards[i]
    def __iter__(self):
        return iter(self.cards)`,
      tests: r`d = Deck(['a', 'k'])
assert len(d) == 2 and d[1] == 'k' and list(d) == ['a', 'k'] and 'a' in d
assert not Deck([])` },
    { kind: "python", prompt: "This class accepts an impossible temperature when the object is created, because the constructor skips the setter. Fix it and add a computed `fahrenheit` property.", bug: true,
      starter: r`class Celsius:
    def __init__(self, temp):
        self._temp = temp
    @property
    def temp(self):
        return self._temp
    @temp.setter
    def temp(self, value):
        if value < -273.15:
            raise ValueError('below absolute zero')
        self._temp = value`,
      solution: r`class Celsius:
    def __init__(self, temp):
        self.temp = temp
    @property
    def temp(self):
        return self._temp
    @temp.setter
    def temp(self, value):
        if value < -273.15:
            raise ValueError('below absolute zero')
        self._temp = value
    @property
    def fahrenheit(self):
        return self.temp * 9 / 5 + 32`,
      tests: r`assert Celsius(100).fahrenheit == 212
try:
    Celsius(-300)
    raise AssertionError('should fail')
except ValueError:
    pass` },
  ],
  held: { kind: "python", prompt: "Write `Version(major, minor)` that supports `==`, `<` and can be used in a set.",
      starter: r`class Version:
    def __init__(self, major, minor):
        self.major, self.minor = major, minor`,
      solution: r`class Version:
    def __init__(self, major, minor):
        self.major, self.minor = major, minor
    def _key(self):
        return (self.major, self.minor)
    def __eq__(self, other):
        return self._key() == other._key()
    def __lt__(self, other):
        return self._key() < other._key()
    def __hash__(self):
        return hash(self._key())`,
      tests: r`a, b, c = Version(1, 2), Version(1, 10), Version(1, 2)
assert a == c and a < b and len({a, b, c}) == 2
assert sorted([b, a])[0] == a` },
  interview: [
    { q: "What is the difference between `__str__` and `__repr__`?",
      weak: "No difference.",
      strong: "__repr__ is for developers and should identify the object clearly, ideally looking like how to create it. __str__ is for users. Without __str__, __repr__ is used.",
      points: ["audience", "fallback"],
      followups: [["Why use a property instead of get and set methods?", "Callers keep plain attribute syntax, and I can add validation later without changing them."], ["What must hold between __eq__ and __hash__?", "Equal objects must have equal hashes."], ["Why return NotImplemented?", "It lets Python try the other operand and raise a proper TypeError for unsupported comparisons."]] },
    { q: "When would you make a class iterable?",
      weak: "For every class.",
      strong: "When it represents a collection, so callers can loop over it and pass it to sum, sorted and the like without knowing its internals.",
      points: ["collection-like", "works with built-ins"] },
  ],
  checked: {"source": "Python documentation: Data model, special method names", "url": "https://docs.python.org/3/reference/datamodel.html", "date": "24 December 2026"},
});
