import { c, r } from '../schema';
export default c({
  title: "Inheritance, abstract classes and composition",
  depth: "working",
  level: { da: 0 },
  understand: {
    what: "A subclass reuses and overrides a parent. An abstract base class declares methods that subclasses must provide. Composition gives an object other objects to delegate to.",
    why: "Agent tools and model providers are usually an interface with several implementations.",
    how: "Inherit from `ABC` and mark methods `@abstractmethod`; such a class cannot be instantiated. `super()` calls the parent. Method lookup follows the MRO.",
    when: "Inherit when the child truly is a kind of the parent. Otherwise hold the other object as a field.",
    alternatives: "`typing.Protocol` describes the same interface without inheritance.",
    misleads: "Deep hierarchies look organised but make it hard to see which method actually runs.",
    code: r`from abc import ABC, abstractmethod

class Tool(ABC):
    name: str
    @abstractmethod
    def run(self, arg: str) -> str: ...

class Echo(Tool):
    name = "echo"
    def run(self, arg):
        return arg`,
  },
  practice: [{ kind: "python", prompt: "Create an abstract `Tool` with abstract `run(text)`, subclasses `Upper` and `Reverse` with a `name`, and a `Registry` that takes a list of tools and has `call(name, text)`. Unknown names raise `KeyError`.",
    starter: r`class Tool:
    pass

class Registry:
    pass`,
    solution: r`from abc import ABC, abstractmethod

class Tool(ABC):
    name = ""
    @abstractmethod
    def run(self, text): ...

class Upper(Tool):
    name = "upper"
    def run(self, text):
        return text.upper()

class Reverse(Tool):
    name = "reverse"
    def run(self, text):
        return text[::-1]

class Registry:
    def __init__(self, tools):
        self.tools = {t.name: t for t in tools}

    def call(self, name, text):
        return self.tools[name].run(text)`,
    tests: r`try:
    Tool()
    raise AssertionError("Tool must be abstract")
except TypeError:
    pass
reg = Registry([Upper(), Reverse()])
assert reg.call("upper", "ab") == "AB"
assert reg.call("reverse", "ab") == "ba"
try:
    reg.call("nope", "x")
    raise AssertionError("unknown tool")
except KeyError:
    pass` }],
  interview: [{ q: "When would you choose composition over inheritance?", weak: "Composition is always better.",
    strong: "When I want to reuse behaviour without claiming an is-a relationship, or swap it at run time. A service that has a retriever and a model client is easier to test than one that inherits from them, because I can pass fakes in. I use inheritance for a small, stable interface.",
    points: ["is-a versus has-a", "testability with fakes", "keep hierarchies shallow"] }],
  apply: [["Developer tools", "Several LLM providers behind one `complete` interface."], ["Logistics", "Carriers that each calculate shipping differently."], ["Banking and fraud", "Rule classes that all expose `score(transaction)`."]],
  cards: [["Can you instantiate a class with an abstract method left unimplemented?", "No, it raises `TypeError`."], ["What is the MRO?", "The order Python searches classes for a method."]],
  more: "Python docs: abc module.",
});
