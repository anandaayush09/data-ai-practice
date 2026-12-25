import { d, r } from '../../schema';
export default d({
  teach: "A prompt decides behaviour as much as code does, so it needs the same care: history, review, tests and a way back.\n\n### Store it properly\nKeep prompts as files in the repository, with named placeholders, not strings scattered through the code or edited live in a console. Then every change has an author, a diff and a reason.\n\n### Version what matters\nBehaviour depends on the prompt **and** the model version, temperature and other settings, the tool definitions and often the retrieval configuration. Give the whole bundle one identifier and record it in each trace, so any answer can be matched to what produced it.\n\n### Change safely\nEdit, run the evaluation set, compare with the current version, review, release to a small share of traffic, watch, then widen. Keep the previous version ready to switch back to without a code change if you can.\n\n### Templates\nFill placeholders with a proper function and fail loudly if one is missing. Keep instructions separate from user text, and mark retrieved documents as data.\n\n### Who edits\nDomain experts often write better instructions than engineers. Give them a place to propose changes that still passes through tests.\n\n### A registry\nA prompt registry or management tool stores versions and labels such as production and staging. Use one when several people or applications share prompts; a folder and version control are enough to start.\n\n### Common mistakes\n\"Quick fixes\" in production, no record of which version answered, changing prompt and model at the same time, and a placeholder left unfilled in text sent to customers.",
  example: { kind: "python",
      code: r`import hashlib, json
def version(model, prompt, settings):
    blob = json.dumps([model, prompt, settings], sort_keys=True)
    return hashlib.sha256(blob.encode()).hexdigest()[:8]
base = version('m-1', 'Answer briefly: {q}', {'temperature': 0, 'top_k': 5})
print('same, keys reordered', base == version('m-1', 'Answer briefly: {q}', {'top_k': 5, 'temperature': 0}))
print('prompt edited      ', base == version('m-1', 'Answer briefly. {q}', {'temperature': 0, 'top_k': 5}))
print('model changed      ', base == version('m-2', 'Answer briefly: {q}', {'temperature': 0, 'top_k': 5}))
print(len(base))`,
      output: "same, keys reordered True\nprompt edited       False\nmodel changed       False\n8",
      steps: ["The identifier is computed from model, prompt and settings together.", "Sorting keys means the order of settings does not matter.", "A one-character edit gives a new identifier.", "So does a model change with the same prompt."] },
  practice: [
    { kind: "choice", prompt: "Answers got worse on Tuesday. The prompt, model and retrieval settings can all change. What makes this easy to diagnose?",
      options: ["A version id for the whole configuration recorded on every trace", "A larger context window", "Editing the prompt directly in the console so fixes go live quickly", "Logging only errors"],
      answer: [0], why: "You can see exactly what changed for the answers that got worse." },
    { kind: "python", prompt: "Write `render(template, values)` for `{name}` placeholders: raise `KeyError` for a missing one, and never re-fill placeholders that appear inside the values.", bug: true,
      starter: r`def render(template, values):
    for k, v in values.items():
        template = template.replace('{' + k + '}', v)
    return template`,
      solution: r`import re
def render(template, values):
    return re.sub(r'\{(\w+)\}', lambda m: values[m.group(1)], template)`,
      tests: r`assert render('Hi {name}: {q}', {'name': 'A', 'q': 'why {secret}?'}) == 'Hi A: why {secret}?'
assert render('{a}', {'a': '{b}', 'b': 'leak'}) == '{b}'
try:
    render('{x}', {})
    raise AssertionError('should fail')
except KeyError:
    pass` },
    { kind: "python", prompt: "Write `active(versions, label)`: `versions` is a list of dicts with `id`, `label` and `created` (a number). Return the id of the newest with that label, or `None`.",
      starter: r`def active(versions, label):
    return versions[0]['id']`,
      solution: r`def active(versions, label):
    found = [v for v in versions if v['label'] == label]
    return max(found, key=lambda v: v['created'])['id'] if found else None`,
      tests: r`v = [{'id': 'a', 'label': 'prod', 'created': 1}, {'id': 'b', 'label': 'prod', 'created': 3}, {'id': 'c', 'label': 'dev', 'created': 5}]
assert active(v, 'prod') == 'b' and active(v, 'dev') == 'c' and active(v, 'x') is None` },
  ],
  held: { kind: "python", prompt: "Write `rollout(user_id, percent)` returning \"new\" for that share of users and \"old\" for the rest, stable per user, using SHA-256 modulo 100.",
      starter: r`def rollout(user_id, percent):
    return 'new'`,
      solution: r`import hashlib
def rollout(user_id, percent):
    n = int(hashlib.sha256(str(user_id).encode()).hexdigest(), 16) % 100
    return 'new' if n < percent else 'old'`,
      tests: r`assert all(rollout(i, 0) == 'old' for i in range(50))
assert all(rollout(i, 100) == 'new' for i in range(50))
low = {i for i in range(1000) if rollout(i, 10) == 'new'}
high = {i for i in range(1000) if rollout(i, 30) == 'new'}
assert low <= high and 60 < len(low) < 140` },
  interview: [
    { q: "How do you manage prompts in production?",
      weak: "Edit them in the dashboard when needed.",
      strong: "As versioned files or in a registry, with review and evaluation before release, the version recorded on each trace, a gradual rollout and a fast way back.",
      points: ["versioned and reviewed", "recorded on traces", "rollback"],
      followups: [["What else must be versioned with the prompt?", "Model version, parameters, tool definitions and retrieval settings."], ["A domain expert wants to edit prompts.", "Give them an editor or pull request flow that runs the evaluations before anything reaches users."], ["How do you compare two versions fairly?", "Same cases and judge offline, then a split of live traffic if the difference matters."]] },
    { q: "Why not hard-code prompts inside functions?",
      weak: "It is slower.",
      strong: "They are hard to find, review and reuse, and a change looks like a code detail when it is a behaviour change.",
      points: ["visibility", "review"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 5, Prompt Engineering", "date": "24 December 2026"},
});
