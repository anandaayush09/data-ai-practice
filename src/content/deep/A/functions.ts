import { d, r } from '../../schema';
export default d({
  teach: "Functions are objects: you can pass them, return them and store them.\n\n### Parameters and arguments\nPositional arguments match by order, keyword arguments by name. `*args` collects extra positionals into a tuple, `**kwargs` extra keywords into a dict. A bare `*` in the signature forces what follows to be given by name, which keeps calls readable: `def fetch(url, *, timeout=10)`.\n\n### Defaults are evaluated once\nThe default is created when the function is defined, not at each call. A default list or dict is therefore shared between calls. Use `None` and create inside.\n\n### Passing\nThe function receives a reference to the same object. Rebinding the parameter has no effect outside; mutating the object does.\n\n### Scope and closures\nA name assigned anywhere in a function is local unless declared `global` or `nonlocal`. An inner function can use names from the enclosing function after it has returned: a **closure**. It remembers the variable, not the value at the time, so functions made in a loop all see the last value. Bind it with a default, `lambda i=i: i`.\n\n### Return\nNo `return` means `None`. Returning several values returns a tuple.\n\n### Good habits\nSmall functions that do one thing, results returned rather than printed, side effects kept at the edges, and a short docstring saying what goes in and out.\n\nA function that only reads its arguments and returns a value is the easiest kind to test and reuse. Push printing, file access and network calls to the caller where you can.\n\n### Common mistakes\nMutable defaults, assigning to a global by accident and getting `UnboundLocalError`, and catching every error inside so callers cannot tell it failed.",
  example: { kind: "python",
      code: r`def add(item, bucket=[]):
    bucket.append(item)
    return bucket
print(add('a'), add('b'))
fs = [lambda: i for i in range(3)]
print([f() for f in fs])
gs = [lambda i=i: i for i in range(3)]
print([g() for g in gs])
def call(a, *args, sep='-', **kw):
    return a, args, sep, kw
print(call(1, 2, 3, sep=':', x=4))`,
      output: "['a', 'b'] ['a', 'b']\n[2, 2, 2]\n[0, 1, 2]\n(1, (2, 3), ':', {'x': 4})",
      steps: ["Both calls of `add` use the same default list, so both results show two items.", "The lambdas look up `i` when called, after the loop has finished.", "A default captures the value at creation.", "The last line shows how extra arguments are collected."] },
  practice: [
    { kind: "choice", prompt: "What does a function return if it reaches the end without `return`?",
      options: ["None", "False", "The last value computed", "An error"],
      answer: [0], why: "Falling off the end returns None." },
    { kind: "python", prompt: "Write `compose(*funcs)` returning a function that applies them right to left. With no functions it returns its argument.",
      starter: r`def compose(*funcs):
    return funcs[0]`,
      solution: r`def compose(*funcs):
    def run(x):
        for f in reversed(funcs):
            x = f(x)
        return x
    return run`,
      tests: r`assert compose(lambda x: x + 1, lambda x: x * 2)(5) == 11
assert compose()(7) == 7` },
    { kind: "python", prompt: "These multipliers should multiply by 1, 2 and 3, but all multiply by 3. Fix `multipliers`.", bug: true,
      starter: r`def multipliers():
    return [lambda x: x * n for n in (1, 2, 3)]`,
      solution: r`def multipliers():
    return [lambda x, n=n: x * n for n in (1, 2, 3)]`,
      tests: r`assert [f(10) for f in multipliers()] == [10, 20, 30]` },
  ],
  held: { kind: "python", prompt: "Write `call_with_defaults(fn, defaults, **kwargs)`: call `fn` with `defaults` overridden by `kwargs`, without changing `defaults`.", bug: true,
      starter: r`def call_with_defaults(fn, defaults, **kwargs):
    defaults.update(kwargs)
    return fn(**defaults)`,
      solution: r`def call_with_defaults(fn, defaults, **kwargs):
    return fn(**{**defaults, **kwargs})`,
      tests: r`d = {'a': 1, 'b': 2}
assert call_with_defaults(lambda a, b: a * 10 + b, d, b=5) == 15
assert d == {'a': 1, 'b': 2}` },
  interview: [
    { q: "What is a closure and where have you used one?",
      weak: "A function that is closed.",
      strong: "A function that keeps access to variables from the scope where it was made, after that scope has finished. Decorators use them, as do factories that configure a callback. It captures the variable, so late binding in loops needs care.",
      points: ["remembers enclosing variables", "a real use", "late binding"],
      followups: [["How do you change a captured variable?", "Declare it `nonlocal` inside the inner function."], ["Closure or class?", "A closure for one behaviour with a little state; a class when there are several methods or the state needs to be inspected."], ["Is the captured object copied?", "No, the closure holds a reference to the variable."]] },
    { q: "Why is a mutable default argument a problem?",
      weak: "Lists are slow.",
      strong: "It is created once when the function is defined, so changes persist across calls. I default to None and build the list inside.",
      points: ["evaluated once", "None pattern"] },
  ],
  checked: {"source": "Python documentation: More Control Flow Tools, defining functions", "url": "https://docs.python.org/3/tutorial/controlflow.html", "date": "24 December 2026"},
});
