import { c, r } from '../schema';
export default c({
  title: "Dunder methods and properties",
  depth: "working",
  level: { da: 0, ds: 2 },
  understand: {
    what: "Methods such as `__repr__`, `__eq__` and `__len__` let your objects work with built-ins. A property runs code behind attribute access.",
    why: "They make objects easy to print, compare, sort and validate.",
    how: "`len(x)` calls `x.__len__()`, `a == b` calls `__eq__`. If you define `__eq__`, define `__hash__` too when objects go in sets or dict keys.",
    when: "Use a property to compute or validate a value without changing how callers read it.",
    misleads: "A property looks like a cheap field. If it does a database call, readers will not expect the cost.",
    code: r`class Money:
    def __init__(self, paise):
        self.paise = paise
    def __eq__(self, other):
        return isinstance(other, Money) and self.paise == other.paise
    def __hash__(self):
        return hash(self.paise)
    def __repr__(self):
        return f"Money({self.paise})"`,
  },
  practice: [{ kind: "python", prompt: "Write `Conversation` with `add(text)`, `len()` support, indexing, and a `temperature` property that rejects values outside 0 to 1 with `ValueError` (default 0.2).",
    starter: r`class Conversation:
    pass`,
    solution: r`class Conversation:
    def __init__(self):
        self.messages = []
        self.temperature = 0.2

    def add(self, text):
        self.messages.append(text)

    def __len__(self):
        return len(self.messages)

    def __getitem__(self, i):
        return self.messages[i]

    @property
    def temperature(self):
        return self._temperature

    @temperature.setter
    def temperature(self, value):
        if not 0 <= value <= 1:
            raise ValueError("temperature must be 0 to 1")
        self._temperature = value`,
    tests: r`c = Conversation()
c.add("hi"); c.add("bye")
assert len(c) == 2 and c[-1] == "bye" and list(c) == ["hi", "bye"]
assert c.temperature == 0.2
try:
    c.temperature = 3
    raise AssertionError("should reject")
except ValueError:
    pass` }],
  interview: [{ q: "What is the difference between `__str__` and `__repr__`?", weak: "Both print the object.",
    strong: "`__repr__` is for developers and should be unambiguous, ideally showing how to rebuild the object. `__str__` is the readable form for users. If only `__repr__` exists, it is used for both.",
    points: ["audience", "fallback to repr"] }],
  apply: [["Banking", "Money objects that compare by value."], ["HR and recruiting", "Candidates sortable by score."], ["Developer tools", "A readable repr in logs for each tool call."]],
  cards: [["What must you add if you override `__eq__` and use the object in a set?", "`__hash__`."], ["What does `@property` do?", "Runs a method when an attribute is read."]],
  more: "Python docs: Data model.",
});
