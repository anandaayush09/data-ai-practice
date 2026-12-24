import { c, r } from '../schema';
export default c({
  title: "Testing with pytest and mocks",
  depth: "working",
  level: { da: 1 },
  understand: {
    what: "A test calls your code with known inputs and asserts the result. A mock stands in for something slow, paid or random.",
    why: "It lets you change code confidently, and it is how you test logic around an LLM without calling one.",
    how: "pytest collects `test_*` functions and uses plain `assert`. Fixtures provide set-up. `unittest.mock.Mock` records calls and returns what you choose. `pytest.raises` checks errors.",
    when: "Test pure logic first, then one happy path and one failure path per endpoint.",
    misleads: "A test that mocks the thing it claims to test always passes. Every test should be able to fail.",
    code: r`from unittest.mock import Mock

def summarise(llm, text):
    return llm.complete(f"Summarise: {text}").strip()

def test_summarise():
    llm = Mock()
    llm.complete.return_value = " short "
    assert summarise(llm, "long") == "short"`,
  },
  practice: [{ kind: "python", prompt: "Write `classify(llm, text)`: ask `llm.complete(text)` and return the reply lower-cased and stripped if it is `refund` or `other`; return `other` for anything else or if the call raises `TimeoutError`. Empty text must not call the model.",
    starter: r`def classify(llm, text):
    return llm.complete(text)`,
    solution: r`def classify(llm, text):
    if not text.strip():
        return "other"
    try:
        reply = llm.complete(text).strip().lower()
    except TimeoutError:
        return "other"
    return reply if reply in ("refund", "other") else "other"`,
    tests: r`from unittest.mock import Mock
llm = Mock()
llm.complete.return_value = " Refund "
assert classify(llm, "money back") == "refund"
llm.complete.return_value = "I think it is a refund"
assert classify(llm, "x") == "other"
llm.complete.side_effect = TimeoutError
assert classify(llm, "x") == "other"
llm.complete.reset_mock()
classify(llm, "  ")
llm.complete.assert_not_called()` }],
  interview: [{ q: "How do you test an application whose output depends on an LLM?", weak: "Run it and see if the answers look good.",
    strong: "I separate the two concerns. Unit tests replace the model with fixed replies and check parsing, routing and error handling. Model quality is measured separately with a fixed evaluation set and scored results, run when prompts or models change.",
    points: ["mock for logic", "evaluation set for quality", "no paid calls in unit tests"] }],
  apply: [["Customer support", "Fake replies prove a refund is never issued without approval."], ["Banking", "A simulated timeout shows the transfer is not repeated."], ["E-commerce", "Edge cases such as an empty cart are covered."]],
  cards: [["What is a mock for?", "Replacing a slow, paid or unpredictable dependency and recording how it was called."], ["How do you assert an exception in pytest?", "`with pytest.raises(ValueError):`"]],
  more: "pytest documentation: Get started and fixtures.",
});
