import { c, r } from '../schema';
export default c({
  title: "Mutability and copies",
  depth: "working",
  level: { da: 2 },
  understand: {
    what: "Lists, dicts and sets can be changed in place. Numbers, strings and tuples cannot. Assignment never copies: it gives the same object another name.",
    why: "Shared mutable state causes some of the hardest bugs in services and agents.",
    how: "`b = a` shares. `a.copy()` or `list(a)` copies one level. `copy.deepcopy(a)` copies everything inside.",
    when: "Copy before modifying data that the caller still uses.",
    misleads: "A shallow copy looks independent, but nested lists are still shared.",
    code: r`import copy
a = {"tags": ["x"]}
shallow = a.copy()
deep = copy.deepcopy(a)
a["tags"].append("y")
print(shallow["tags"], deep["tags"])  # ['x', 'y'] ['x']`,
  },
  practice: [{ kind: "python", bug: true, prompt: "`with_tag` must not change the original record. Fix it.",
    starter: r`def with_tag(record, tag):
    new = record.copy()
    new["tags"].append(tag)
    return new`,
    solution: r`def with_tag(record, tag):
    return {**record, "tags": [*record["tags"], tag]}`,
    tests: r`r0 = {"id": 1, "tags": ["a"]}
r1 = with_tag(r0, "b")
assert r1 == {"id": 1, "tags": ["a", "b"]}
assert r0 == {"id": 1, "tags": ["a"]}` },
    { kind: "python", prompt: "Write `grid(rows, cols)` returning independent rows of zeros. Changing one row must not change the others.",
      starter: r`def grid(rows, cols):
    return [[0] * cols] * rows`,
      solution: r`def grid(rows, cols):
    return [[0] * cols for _ in range(rows)]`,
      tests: r`g = grid(2, 3)
g[0][0] = 1
assert g == [[1, 0, 0], [0, 0, 0]]` }],
  interview: [{ q: "You pass a list to a function and the caller's list changes. Why?", weak: "Python passes by reference.",
    strong: "Python passes the object reference by value. The function gets a new name for the same list, so mutating it is visible to the caller, while rebinding the name inside is not. I avoid surprises by copying or by returning a new object.",
    points: ["same object, new name", "mutation versus rebinding", "copy or return new"] }],
  apply: [["Healthcare", "Anonymise a copy of a patient record, never the source."], ["Company knowledge search", "Add metadata to chunks without altering the cached originals."], ["Logistics", "Try a route change on a copy before committing it."]],
  cards: [["Shallow versus deep copy?", "Shallow copies the outer object only. Deep copies everything inside."], ["Does `b = a` copy a list?", "No. Both names refer to one list."]],
  more: "Python docs: copy module.",
});
