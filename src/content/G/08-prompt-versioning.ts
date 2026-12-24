import { c, r } from '../schema';
export default c({
  title: "Prompt versioning",
  depth: "working",
  understand: {
    what: "Keeping prompts, model names and settings in version control, and recording which version produced each output.",
    why: "A one-line prompt edit can change behaviour as much as a code change.",
    how: "Store prompts as files with placeholders, review changes, run evals, log the version id in traces, and keep rollback easy.",
    when: "As soon as more than one person or one release exists.",
    alternatives: "A prompt registry tool.",
    misleads: "Pinning the prompt but not the model lets behaviour change under you.",
    code: r`version = hashlib.sha256((model + prompt + str(temperature)).encode()).hexdigest()[:8]`,
  },
  practice: [
    { kind: "python", prompt: "Write `version(model, prompt, settings)`: an 8-character id that changes if any of them changes and does not depend on the key order of `settings`.",
      starter: r`def version(model, prompt, settings):
    return prompt[:8]`,
      solution: r`import hashlib, json
def version(model, prompt, settings):
    blob = json.dumps([model, prompt, settings], sort_keys=True)
    return hashlib.sha256(blob.encode()).hexdigest()[:8]`,
      tests: r`a = version("m1", "p", {"t": 0, "k": 1})
assert len(a) == 8 and a == version("m1", "p", {"k": 1, "t": 0})
assert len({a, version("m2", "p", {"t": 0, "k": 1}), version("m1", "q", {"t": 0, "k": 1}), version("m1", "p", {"t": 1, "k": 1})}) == 4` },
  ],
  interview: [{ q: "How do you manage prompts in production?", weak: "Edit them in the dashboard when needed.",
    strong: "In version control with review, evaluated before release, each output tagged with prompt and model version, and a quick rollback.",
    points: ["versioned and reviewed", "evaluated", "traceable and reversible"] }],
  apply: [["Customer support", "Seasonal policy changes."], ["Legal", "Showing which version answered."], ["Travel", "Rolling back a bad tone change."]],
  cards: [["What else to version with the prompt?", "Model and settings."], ["Why log the version per output?", "To trace a behaviour to a change."]],
  more: "AI Engineering: prompt engineering.",
});
