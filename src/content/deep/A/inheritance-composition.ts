import { d, r } from '../../schema';
export default d({
  teach: "Two ways to reuse behaviour. Interviewers want to hear when each fits, not the definitions.\n\n### Inheritance: \"is a\"\nA subclass gets the parent's attributes and methods and can override them. `super()` calls the next implementation in the **method resolution order**, which you can see with `Class.__mro__`. A subclass should work wherever the parent is expected. If it must disable or contradict parent behaviour, inheritance is the wrong tool.\n\n### Composition: \"has a\"\nAn object holds other objects and delegates to them. A report service **has** a data source and a formatter. You can swap either, test with a fake and combine freely. Deep class hierarchies cannot do that easily.\n\n### Abstract base classes\nSubclass `ABC` and mark methods with `@abstractmethod`. A subclass that leaves one out cannot be instantiated, so the mistake appears early.\n\n### Protocols and duck typing\nPython calls whatever has the method. `typing.Protocol` describes that shape for type checkers without requiring inheritance, which suits code you do not own.\n\n### A good default\nPrefer composition. Use inheritance for a real family with a shared contract, or where a framework asks for it, such as exceptions.\n\nA quick test is to say the sentence aloud. \"A manager is an employee\" holds. \"A report is a database connection\" does not, so the report should be given a connection. When requirements change, composed parts can be replaced one at a time, while a change in a base class reaches every subclass at once.\n\n### Common mistakes\nInheriting only to reuse two helper methods, forgetting `super().__init__()` so the parent's state is missing, overriding with a different signature, and mixing several parents without understanding the order.",
  example: { kind: "python",
      code: r`from abc import ABC, abstractmethod

class Sender(ABC):
    @abstractmethod
    def send(self, msg): ...

class Email(Sender):
    def send(self, msg):
        return f'email: {msg}'

class Loud:
    def __init__(self, inner):
        self.inner = inner
    def send(self, msg):
        return self.inner.send(msg.upper())

print(Loud(Email()).send('hi'))
try:
    Sender()
except TypeError:
    print('cannot create an abstract class')
print([c.__name__ for c in Email.__mro__])`,
      output: "email: HI\ncannot create an abstract class\n['Email', 'Sender', 'ABC', 'object']",
      steps: ["`Email` fulfils the contract that `Sender` declares.", "`Loud` wraps any sender and changes the message: composition.", "Creating the abstract class itself fails.", "The method resolution order shows where Python looks for a method."] },
  practice: [
    { kind: "choice", prompt: "`class Stack(list)` also lets callers insert in the middle. What does this show?",
      options: ["Inheritance exposed behaviour the type should not have; holding a list inside is better", "Lists cannot be inherited", "Stacks must always be written as abstract base classes before a list can be used for them", "Nothing is wrong"],
      answer: [0], why: "A stack is not a general list. Composition exposes only push and pop." },
    { kind: "python", prompt: "Write `Pipeline(steps)` holding objects with a `run(x)` method, with its own `run(x)` that applies them in order, and `add(step)` returning a **new** pipeline.",
      starter: r`class Pipeline:
    def __init__(self, steps=[]):
        self.steps = steps
    def add(self, step):
        self.steps.append(step)
        return self
    def run(self, x):
        return x`,
      solution: r`class Pipeline:
    def __init__(self, steps=()):
        self.steps = list(steps)
    def add(self, step):
        return Pipeline([*self.steps, step])
    def run(self, x):
        for s in self.steps:
            x = s.run(x)
        return x`,
      tests: r`class Double:
    def run(self, x): return x * 2
class Inc:
    def run(self, x): return x + 1
a = Pipeline([Double()])
b = a.add(Inc())
assert b.run(3) == 7 and a.run(3) == 6
assert Pipeline().run(5) == 5` },
    { kind: "python", prompt: "`Manager` forgets the parent setup, so `describe` fails. Fix it and have `describe` extend the parent text with the team size.", bug: true,
      starter: r`class Employee:
    def __init__(self, name):
        self.name = name
    def describe(self):
        return self.name

class Manager(Employee):
    def __init__(self, name, team):
        self.team = team`,
      solution: r`class Employee:
    def __init__(self, name):
        self.name = name
    def describe(self):
        return self.name

class Manager(Employee):
    def __init__(self, name, team):
        super().__init__(name)
        self.team = team
    def describe(self):
        return f'{super().describe()} leads {len(self.team)}'`,
      tests: r`assert Manager('Asha', ['b', 'c']).describe() == 'Asha leads 2'
assert Employee('B').describe() == 'B'` },
  ],
  held: { kind: "python", prompt: "Write an abstract `Shape` with abstract `area()` and a method `describe()` returning `\"area 12.0\"`, plus a subclass `Rect(w, h)`.",
      starter: r`class Shape:
    def describe(self):
        return ''
class Rect(Shape):
    pass`,
      solution: r`from abc import ABC, abstractmethod
class Shape(ABC):
    @abstractmethod
    def area(self): ...
    def describe(self):
        return f'area {self.area():.1f}'
class Rect(Shape):
    def __init__(self, w, h):
        self.w, self.h = w, h
    def area(self):
        return self.w * self.h`,
      tests: r`assert Rect(3, 4).describe() == 'area 12.0'
try:
    Shape()
    raise AssertionError('abstract')
except TypeError:
    pass` },
  interview: [
    { q: "When would you choose composition over inheritance?",
      weak: "Composition is always better.",
      strong: "When the relationship is \"has a\", when I want to swap or test parts, or when a subclass would have to disable parent behaviour. Inheritance fits a real family sharing a contract.",
      points: ["relationship", "swappable and testable", "substitutability"],
      followups: [["What is the method resolution order?", "The linear order in which Python searches classes, computed so that a class comes before its parents."], ["Abstract class or Protocol?", "An abstract class when I want shared code and an early error; a Protocol when types should match by shape without inheriting."], ["How do you test a composed object?", "Pass in fakes for its parts."]] },
    { q: "What does `super()` do?",
      weak: "Calls the parent class.",
      strong: "It calls the next class in the method resolution order, which with multiple inheritance may not be the direct parent.",
      points: ["next in MRO", "cooperative calls"] },
  ],
  checked: {"source": "Python documentation: abc, abstract base classes", "url": "https://docs.python.org/3/library/abc.html", "date": "24 December 2026"},
});
