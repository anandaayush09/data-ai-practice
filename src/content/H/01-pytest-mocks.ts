import { c, r } from '../schema';
export default c({
  title: "pytest and mocks",
  depth: "working",
  understand: {
    what: "Automated checks of small pieces of code, with fakes standing in for slow or costly dependencies.",
    why: "You can change code without fear, and test model calls without paying for them.",
    how: "Arrange, act, assert. Inject the dependency, pass a fake, and assert what it received and how failures are handled.",
    when: "From the first function that matters.",
    misleads: "A test that only checks the mock was called proves little. Mocks can drift from the real interface.",
  },
  practice: [
    { kind: "python", prompt: "Write `summarise(text, client)`: call `client.complete(text)`; on `TimeoutError` try once more; if it fails again return `None`.", 
      starter: r`def summarise(text, client):
    return client.complete(text)`,
      solution: r`def summarise(text, client):
    for _ in range(2):
        try:
            return client.complete(text)
        except TimeoutError:
            pass
    return None`,
      tests: r`from unittest.mock import Mock
c = Mock(); c.complete.side_effect = [TimeoutError, "ok"]
assert summarise("t", c) == "ok" and c.complete.call_count == 2
c = Mock(); c.complete.side_effect = TimeoutError
assert summarise("t", c) is None and c.complete.call_count == 2` },
  ],
  interview: [{ q: "How do you test code that calls an LLM?", weak: "Call the model and read the output.",
    strong: "I inject the client, use a fake that returns fixed replies including errors and bad JSON, and test my logic. Model quality is measured separately by evals.",
    points: ["inject and fake", "failure cases", "evals are separate"] }],
  apply: [["Banking", "Payment logic with a fake gateway."], ["Voice agents", "Call flow with a fake speech service."], ["Developer tools", "CI without real API keys."]],
  cards: [["Why inject dependencies?", "So a test can replace them."], ["What should a fake also simulate?", "Timeouts and malformed replies."]],
});
