import { d, r } from '../../schema';
export default d({
  teach: "\"Why did my data change?\" is nearly always this topic.\n\n### Which objects change\n**Immutable**: numbers, strings, tuples, `frozenset`, `None`. **Mutable**: lists, dicts, sets and most class instances. Operations on an immutable value create a new object; operations on a mutable one may change it in place.\n\n### Names share objects\nAfter `b = a` there is one list with two names. Passing it to a function makes a third. `b.append(1)` is seen by all. `b = b + [1]` makes a new list and rebinds only `b`, while `b += [1]` changes the list in place.\n\n### Copies\n- **Shallow**: `list(a)`, `a[:]`, `a.copy()`, `{**d}`. A new outer container holding the **same** inner objects.\n- **Deep**: `copy.deepcopy(a)`. Inner objects are copied too. It is slower and can copy more than you meant, such as a shared cache.\n\nOften the clearest choice is to build a new structure with only the change: `{**record, 'tags': record['tags'] + ['x']}`.\n\n### In place or return\nBy convention, methods that change a list, such as `sort` and `reverse`, return `None`; `sorted` returns a new list. So `x = x.sort()` loses the data.\n\n### Tuples\nA tuple cannot be reassigned, but a list inside it can still change.\n\nTo find out whether two names share an object, compare them with `is`. For a suspected shared row or default, change one and print the other. That small experiment is faster than reasoning about it, and it is a good thing to show in an interview.\n\n### Common mistakes\n`[[0] * 3] * 3`, shallow copying nested data, mutating a function argument without saying so, and changing a DataFrame view while believing it is separate.",
  example: { kind: "python",
      code: r`import copy
a = {'name': 'x', 'tags': ['new']}
shallow = dict(a)
deep = copy.deepcopy(a)
a['tags'].append('paid')
a['name'] = 'y'
print(shallow)
print(deep)
row = [0] * 3
grid = [row] * 2
grid[0][0] = 1
print(grid)
nums = [3, 1, 2]
print(nums.sort(), nums)`,
      output: "{'name': 'x', 'tags': ['new', 'paid']}\n{'name': 'x', 'tags': ['new']}\n[[1, 0, 0], [1, 0, 0]]\nNone [1, 2, 3]",
      steps: ["The shallow copy has its own keys but the same tags list.", "So it sees the appended tag but not the new name.", "The deep copy sees neither.", "The grid repeats one row twice, and `sort` returns None while changing the list."] },
  practice: [
    { kind: "choice", prompt: "After `a = [1, 2]; b = a; b = b + [3]`, what is `a`?",
      options: ["[1, 2]", "[1, 2, 3]", "[3]", "An error"],
      answer: [0], why: "`+` builds a new list and rebinds b only. `b += [3]` would have changed a." },
    { kind: "python", prompt: "Write `rename_key(d, old, new)` returning a new dict with the key renamed, in the same position, leaving `d` unchanged.", bug: true,
      starter: r`def rename_key(d, old, new):
    d[new] = d.pop(old)
    return d`,
      solution: r`def rename_key(d, old, new):
    return {new if k == old else k: v for k, v in d.items()}`,
      tests: r`d = {'a': 1, 'b': 2, 'c': 3}
r = rename_key(d, 'b', 'x')
assert list(r.items()) == [('a', 1), ('x', 2), ('c', 3)]
assert list(d) == ['a', 'b', 'c']` },
    { kind: "python", prompt: "`apply_discount(order, rate)` should return a discounted copy, but it changes the original items. Fix it.", bug: true,
      starter: r`def apply_discount(order, rate):
    new = dict(order)
    for item in new['items']:
        item['price'] = item['price'] * (1 - rate)
    return new`,
      solution: r`def apply_discount(order, rate):
    items = [{**i, 'price': i['price'] * (1 - rate)} for i in order['items']]
    return {**order, 'items': items}`,
      tests: r`o = {'id': 1, 'items': [{'price': 100}]}
assert apply_discount(o, 0.5)['items'][0]['price'] == 50
assert o['items'][0]['price'] == 100` },
  ],
  held: { kind: "python", prompt: "Write `top(nums, n)`: the `n` largest values, largest first, without changing `nums`.", bug: true,
      starter: r`def top(nums, n):
    nums.sort(reverse=True)
    return nums[:n]`,
      solution: r`def top(nums, n):
    return sorted(nums, reverse=True)[:n]`,
      tests: r`d = [2, 9, 4]
assert top(d, 2) == [9, 4]
assert d == [2, 9, 4]` },
  interview: [
    { q: "You pass a list to a function and the caller's list changes. Why?",
      weak: "Python passes by reference so always copy.",
      strong: "The parameter is another name for the same object, so in-place operations such as append affect the caller. Rebinding the parameter would not. I either document that the function mutates, or build and return a new list.",
      points: ["same object", "mutate against rebind", "choose and document"],
      followups: [["Is a slice enough to protect nested data?", "No, it is shallow; inner lists or dicts are still shared."], ["When is deepcopy a bad idea?", "On large or cyclic structures or objects holding connections; copy only what changes."], ["How do you prevent mutation by design?", "Use tuples, frozen dataclasses or return new objects."]] },
    { q: "What is the difference between a shallow and a deep copy?",
      weak: "Deep is better.",
      strong: "A shallow copy makes a new container with references to the same items. A deep copy recursively copies the items as well.",
      points: ["outer only", "recursive"] },
  ],
  checked: {"source": "Python documentation: copy, shallow and deep copy operations", "url": "https://docs.python.org/3/library/copy.html", "date": "24 December 2026"},
});
