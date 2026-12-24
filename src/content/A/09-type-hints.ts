import { c, r } from '../schema';
export default c({
  title: "Type hints",
  depth: "working",
  level: { da: 1 },
  understand: {
    what: "Annotations such as `def f(x: int) -> str` describe expected types. Python does not enforce them at run time; editors and type checkers do.",
    why: "They document code and let tools catch mistakes before it runs. Pydantic and FastAPI read them.",
    how: "Use `list[str]`, `dict[str, int]`, `str | None`, `Literal` for fixed choices, `TypedDict` for dict shapes and `Protocol` for interfaces.",
    when: "On every function that other code calls.",
    misleads: "`x: int` looks like a guarantee. Passing a string still runs until something fails later.",
    code: r`from typing import Literal, TypedDict

class Message(TypedDict):
    role: Literal["user", "assistant"]
    content: str

def last_user(messages: list[Message]) -> str | None:
    for m in reversed(messages):
        if m["role"] == "user":
            return m["content"]
    return None`,
  },
  practice: [{ kind: "python", prompt: "Annotate and write `parse_port(value)`: accept a string or int, return an int between 1 and 65535, or `None` if invalid. The tests also check your annotations.",
    starter: r`def parse_port(value):
    return int(value)`,
    solution: r`def parse_port(value: str | int) -> int | None:
    try:
        port = int(value)
    except ValueError:
        return None
    return port if 1 <= port <= 65535 else None`,
    tests: r`assert parse_port("80") == 80
assert parse_port(70000) is None
assert parse_port("abc") is None
hints = parse_port.__annotations__
assert hints["value"] == str | int and hints["return"] == int | None` }],
  interview: [{ q: "Do type hints make Python statically typed?", weak: "Yes, it checks the types for you.",
    strong: "No. They are metadata. A checker such as mypy or pyright analyses them before running, and libraries such as Pydantic can validate with them at run time. Without those, a wrong type is accepted until something breaks.",
    points: ["not enforced at run time", "static checkers", "libraries that use them"] }],
  apply: [["Developer tools", "Editors autocomplete correctly across a large codebase."], ["Banking", "`Literal` limits a status to known values."], ["Company knowledge search", "A typed state object shared between pipeline steps."]],
  cards: [["How do you write an optional string?", "`str | None`."], ["Who checks type hints?", "Type checkers and libraries, not the Python interpreter."]],
  more: "Python docs: typing.",
});
