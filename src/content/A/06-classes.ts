import { c, r } from '../schema';
export default c({
  title: "Classes and objects",
  depth: "working",
  level: { da: 1 },
  understand: {
    what: "A class defines data and the methods that work on it. An instance is one object of that class. `self` is the instance the method was called on.",
    why: "Clients, services, tools and models in real codebases are classes.",
    how: "`__init__` sets instance attributes. Class attributes are shared by all instances. `@classmethod` receives the class and is often an alternative constructor; `@staticmethod` receives neither.",
    when: "Use a class when data and behaviour travel together, or several objects share a shape. A function is enough otherwise.",
    alternatives: "A `dataclass` writes `__init__` and `__repr__` for you.",
    misleads: "A list defined at class level looks like a per-object field but is shared by every instance.",
    code: r`class Budget:
    currency = "INR"            # shared

    def __init__(self, limit):
        self.limit = limit      # per instance
        self.spent = 0

    def spend(self, amount):
        if self.spent + amount > self.limit:
            raise ValueError("over budget")
        self.spent += amount`,
  },
  practice: [{ kind: "python", prompt: "Write `TokenBudget(limit)` with `spend(n)` that raises `ValueError` and changes nothing if it would exceed the limit, a `remaining` attribute or property, and a classmethod `free_tier()` returning a budget of 1000.",
    starter: r`class TokenBudget:
    pass`,
    solution: r`class TokenBudget:
    def __init__(self, limit):
        self.limit = limit
        self.used = 0

    @property
    def remaining(self):
        return self.limit - self.used

    def spend(self, n):
        if n > self.remaining:
            raise ValueError("over budget")
        self.used += n

    @classmethod
    def free_tier(cls):
        return cls(1000)`,
    tests: r`b = TokenBudget(100)
b.spend(60)
assert b.remaining == 40
try:
    b.spend(50)
    raise AssertionError("should raise")
except ValueError:
    pass
assert b.remaining == 40
assert TokenBudget.free_tier().remaining == 1000` },
    { kind: "python", bug: true, prompt: "Two agents should have separate memories. Fix the class.",
      starter: r`class Agent:
    memory = []

    def remember(self, fact):
        self.memory.append(fact)`,
      solution: r`class Agent:
    def __init__(self):
        self.memory = []

    def remember(self, fact):
        self.memory.append(fact)`,
      tests: r`a, b = Agent(), Agent()
a.remember("x")
assert a.memory == ["x"] and b.memory == []` }],
  interview: [{ q: "Instance method, class method and static method: what differs?", weak: "Only the decorator.",
    strong: "An instance method receives the object, so it can read and change its state. A class method receives the class and is useful for alternative constructors that also work for subclasses. A static method receives neither and is just a function grouped with the class.",
    points: ["what each receives", "a use for classmethod", "static is a plain function"] }],
  apply: [["Banking", "An account object that refuses invalid operations."], ["Travel", "A booking client holding its base URL and credentials."], ["Education", "A quiz session that tracks score and attempts."]],
  cards: [["What is `self`?", "The instance the method was called on."], ["Class attribute versus instance attribute?", "One is shared by all instances, the other belongs to one object."]],
  more: "Python tutorial: Classes.",
});
