import { c, r } from '../schema';
export default c({
  title: "Functions and arguments",
  depth: "working",
  level: { da: 2 },
  understand: {
    what: "A function packages behaviour with named inputs. Arguments can be positional, keyword, defaulted, or collected with `*args` and `**kwargs`. Functions are objects you can pass around.",
    why: "Tools, callbacks, decorators and graph nodes are all functions passed as values.",
    how: "Names are looked up local, enclosing, global, built-in. A default value is evaluated once, when the function is defined. A closure remembers variables from the enclosing function.",
    when: "Use keyword-only arguments (after `*`) for flags so calls stay readable.",
    misleads: "`def f(items=[])` looks like a fresh list each call. It is one shared list that keeps growing.",
    code: r`def retry(fn, *, attempts=3):
    for i in range(attempts):
        try:
            return fn()
        except ConnectionError:
            if i == attempts - 1:
                raise`,
  },
  practice: [
    { kind: "python", bug: true, prompt: "Each call should start a new history unless one is passed in. Fix it.",
      starter: r`def add_message(text, history=[]):
    history.append(text)
    return history`,
      solution: r`def add_message(text, history=None):
    history = [] if history is None else history
    history.append(text)
    return history`,
      tests: r`assert add_message("a") == ["a"]
assert add_message("b") == ["b"]
h = ["x"]
assert add_message("y", h) == ["x", "y"]` },
    { kind: "python", prompt: "Write `make_counter()` that returns a function. Each call of that function returns 1, then 2, then 3. Two counters must be independent.",
      starter: r`def make_counter():
    pass`,
      solution: r`def make_counter():
    n = 0
    def count():
        nonlocal n
        n += 1
        return n
    return count`,
      tests: r`a, b = make_counter(), make_counter()
assert [a(), a(), a()] == [1, 2, 3]
assert b() == 1` },
  ],
  interview: [{ q: "What is a closure and where have you used one?", weak: "A function inside a function.",
    strong: "A closure is a function that keeps access to variables from the scope where it was created, even after that scope has returned. Decorators rely on it: the wrapper remembers the wrapped function. I use one when I need a little state without writing a class, such as a rate limiter or a counter.",
    points: ["remembers enclosing variables", "outlives the outer call", "a concrete use"] }],
  apply: [["Developer tools", "Pass a tool function to an agent so it can be called by name."], ["Banking", "A keyword-only `dry_run` flag on a payment function."], ["Education", "A scoring function chosen by exam type."]],
  cards: [["When is a default argument evaluated?", "Once, when the function is defined."], ["What does `nonlocal` do?", "Lets the inner function rebind a variable of the enclosing function."]],
  more: "Python tutorial: More on defining functions.",
});
