import { d, r } from '../../schema';
export default d({
  teach: "A class bundles data with the functions that work on it. Use one when several functions keep passing the same state around.\n\n### The pieces\n`__init__` sets up a new instance. `self` is the instance, passed automatically when you call `obj.method()`.\n\nA variable set on `self` belongs to **that instance**. A variable defined in the class body belongs to the **class** and is shared by all instances. Sharing a constant is fine; sharing a list that each instance appends to is a classic bug. Assigning `self.x` creates an instance attribute that hides the class one.\n\n### Kinds of method\n- An **instance method** receives `self`.\n- A `@classmethod` receives the class, and is used for other constructors, such as `Order.from_json(text)`.\n- A `@staticmethod` receives neither; it is a plain function kept in the class for tidiness.\n\n### Privacy\nBy convention a leading underscore means internal. Python does not enforce it.\n\n### Keeping state valid\nCheck inputs in `__init__` and in methods that change state, and change nothing if a check fails, so an object is never half updated.\n\n### Dataclasses\n`@dataclass` writes `__init__`, `__repr__` and `__eq__` from annotated fields. Use `field(default_factory=list)` for a list, and `frozen=True` for values that should not change.\n\nAsk what would be lost without the class. If the answer is only a name for a group of functions, a module already does that. A class earns its place when instances hold different state or when several kinds of object share one interface.\n\n### Common mistakes\nA class with only `__init__` and one method, where a function would do; mutable class attributes; and methods that both change state and return unrelated results.",
  example: { kind: "python",
      code: r`from dataclasses import dataclass, field

class Cart:
    currency = 'INR'
    shared = []
    def __init__(self):
        self.items = []
    @classmethod
    def with_item(cls, x):
        c = cls()
        c.items.append(x)
        return c

a, b = Cart.with_item('pen'), Cart()
a.shared.append('oops')
print(a.items, b.items, b.shared, b.currency)

@dataclass
class Point:
    x: int
    tags: list = field(default_factory=list)

print(Point(1), Point(1) == Point(1))`,
      output: "['pen'] [] ['oops'] INR\nPoint(x=1, tags=[]) True",
      steps: ["Each cart has its own `items` because it is set on `self`.", "`shared` lives on the class, so `b` sees what `a` appended.", "`with_item` is a second constructor.", "The dataclass writes a readable form and value equality for free."] },
  practice: [
    { kind: "choice", prompt: "Which is the right use of a class method?",
      options: ["An alternative constructor such as `User.from_row(row)`", "A method that reads `self.name`", "Any helper function you would like to hide from other modules", "Running code at import"],
      answer: [0], why: "It receives the class, so it can build instances, including of subclasses." },
    { kind: "python", prompt: "Write a class `Counter` with `add(key)`, `get(key)` (0 if unseen) and a class method `from_list(keys)`.",
      starter: r`class Counter:
    counts = {}
    def add(self, key):
        self.counts[key] = 1
    def get(self, key):
        return self.counts.get(key, 0)`,
      solution: r`class Counter:
    def __init__(self):
        self.counts = {}
    def add(self, key):
        self.counts[key] = self.counts.get(key, 0) + 1
    def get(self, key):
        return self.counts.get(key, 0)
    @classmethod
    def from_list(cls, keys):
        c = cls()
        for k in keys:
            c.add(k)
        return c`,
      tests: r`c = Counter.from_list(['a', 'b', 'a'])
assert c.get('a') == 2 and c.get('z') == 0
assert Counter().get('a') == 0` },
    { kind: "python", prompt: "`Account.withdraw` records the attempt before checking the balance, so a failed withdrawal leaves a false entry. Fix it.", bug: true,
      starter: r`class Account:
    def __init__(self, balance):
        self.balance = balance
        self.log = []
    def withdraw(self, n):
        self.log.append(n)
        if n > self.balance:
            raise ValueError('insufficient')
        self.balance -= n`,
      solution: r`class Account:
    def __init__(self, balance):
        self.balance = balance
        self.log = []
    def withdraw(self, n):
        if n <= 0 or n > self.balance:
            raise ValueError('not allowed')
        self.balance -= n
        self.log.append(n)`,
      tests: r`a = Account(100)
a.withdraw(30)
for bad in (500, -10):
    try:
        a.withdraw(bad)
        raise AssertionError('should fail')
    except ValueError:
        pass
assert a.balance == 70 and a.log == [30]` },
  ],
  held: { kind: "python", prompt: "Using a frozen dataclass, define `Money(amount, currency)` with a method `add(other)` returning a new `Money`; raise `ValueError` if currencies differ.",
      starter: r`class Money:
    pass`,
      solution: r`from dataclasses import dataclass

@dataclass(frozen=True)
class Money:
    amount: int
    currency: str
    def add(self, other):
        if other.currency != self.currency:
            raise ValueError('currency')
        return Money(self.amount + other.amount, self.currency)`,
      tests: r`a = Money(5, 'INR')
assert a.add(Money(7, 'INR')) == Money(12, 'INR') and a.amount == 5
try:
    a.add(Money(1, 'USD'))
    raise AssertionError('should fail')
except ValueError:
    pass` },
  interview: [
    { q: "Instance method, class method and static method: what differs?",
      weak: "Only the decorator name.",
      strong: "An instance method gets the instance and works with its state. A class method gets the class, typically for alternative constructors. A static method gets neither and is just namespaced.",
      points: ["what is received", "typical use"],
      followups: [["Why `cls()` rather than the class name?", "So a subclass calling it builds the subclass."], ["What is the difference between class and instance attributes?", "Class attributes are shared and looked up when the instance has none of that name."], ["When would you not write a class?", "When there is no state to keep: a function or a module is simpler."]] },
    { q: "What does a dataclass give you?",
      weak: "Faster objects.",
      strong: "Generated __init__, __repr__ and __eq__ from annotated fields, with options for immutability and ordering. It does not validate types at runtime.",
      points: ["generated methods", "no validation"] },
  ],
  checked: {"source": "Python documentation: Classes", "url": "https://docs.python.org/3/tutorial/classes.html", "date": "24 December 2026"},
});
