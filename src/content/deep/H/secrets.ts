import { d, r } from '../../schema';
export default d({
  teach: "A **secret** is any value that grants access: API keys, database passwords, tokens, private keys. Treat each as if it will be found and limit what it can do.\n\n### Where they live\nNot in code. Locally, an environment file that git ignores; in deployed systems, the platform's secret store or a secret manager. Commit an example file with the names and no values.\n\n### Least privilege\nOne key per application and per environment, with only the rights it needs, a spending limit where possible and an expiry. Then a leak is contained, and you can tell which key leaked.\n\n### When one leaks\n1. **Revoke or rotate it first.** This is what stops the harm.\n2. Check the logs for use you did not make.\n3. Find how it got out and close that path.\n4. Cleaning git history is optional afterwards, and not a substitute: copies, forks and caches may already hold it.\n\nDeleting the line in a new commit does not remove it from history.\n\n### Keeping them out of places\nDo not print them, include them in error messages, send them to the browser, bake them into images or paste them into a model prompt. A key in front-end code is public.\n\n### Catching mistakes\nTurn on secret scanning, add a check before commits, and review logs for anything that looks like a token.\n\n### Rotation\nMake changing a key a routine that needs no code change, so it is not frightening to do when it matters.\n\n### Common mistakes\n- One admin key shared by everyone.\n- Secrets in chat or tickets.\n- Removing a leaked key from the code but not revoking it.\n- Keys shipped inside a web or phone app.",
  example: { kind: "python",
      code: r`import re
PATTERN = re.compile(r'(sk|ghp)_[A-Za-z0-9]{8,}')
log = ['user 42 signed in', 'calling api with key sk_abc123def456', 'token ghp_9f8e7d6c5b4a saved', 'sketch_of_plan uploaded']
for line in log:
    print(PATTERN.sub(lambda m: m.group(1) + '_***', line))`,
      output: "user 42 signed in\ncalling api with key sk_***\ntoken ghp_*** saved\nsketch_of_plan uploaded",
      steps: ["A pattern describes what these keys look like.", "Matching keys are masked before the line is stored.", "Ordinary words are left alone.", "Masking is a backstop; better not to log the key at all."] },
  practice: [
    { kind: "choice", prompt: "A key was pushed to a public repository an hour ago. What is the first step?",
      options: ["Revoke or rotate the key, so that the copy that leaked stops working", "Delete the file in a new commit, so that it is no longer visible there", "Make the repository private, so that nobody else is able to find it", "Rewrite the history, so that the old commit cannot be seen any more"],
      answer: [0], why: "Assume it has been copied." },
    { kind: "python", prompt: "Write `load(env, name)`: return `env[name]`; if missing or empty raise `RuntimeError` whose message names the variable and shows no values.",
      starter: r`def load(env, name):
    return env.get(name)`,
      solution: r`def load(env, name):
    value = env.get(name)
    if not value:
        raise RuntimeError(f'missing setting {name}')
    return value`,
      tests: r`assert load({'KEY': 'v'}, 'KEY') == 'v'
for env in ({}, {'KEY': ''}):
    try:
        load(env, 'KEY')
        raise AssertionError('should raise')
    except RuntimeError as e:
        assert 'KEY' in str(e)` },
    { kind: "python", prompt: "This error report sends the password to the logs. Fix `describe` to mask any value whose name contains `key`, `token` or `password`, whatever the case.", bug: true,
      starter: r`def describe(config):
    return f'failed with {config}'`,
      solution: r`def describe(config):
    safe = {k: '***' if any(w in k.lower() for w in ('key', 'token', 'password')) else v for k, v in config.items()}
    return f'failed with {safe}'`,
      tests: r`out = describe({'DB_PASSWORD': 'p4ss', 'api_key': 'abc', 'Token': 't0k', 'host': 'db'})
assert 'p4ss' not in out and 'abc' not in out and 't0k' not in out
assert 'db' in out` },
  ],
  held: { kind: "python", prompt: "Write `due(keys, today, max_age)`: keys are `(name, created_day)`. Return names at least `max_age` days old, oldest first.",
      starter: r`def due(keys, today, max_age):
    return [n for n, _ in keys]`,
      solution: r`def due(keys, today, max_age):
    old = [(c, n) for n, c in keys if today - c >= max_age]
    return [n for c, n in sorted(old)]`,
      tests: r`k = [('a', 50), ('b', 10), ('c', 95)]
assert due(k, 100, 50) == ['b', 'a']
assert due(k, 100, 100) == []` },
  interview: [
    { q: "How do you manage API keys for an application?",
      weak: "Keep them in the code, in a private repository.",
      strong: "Outside the code, in the platform secret store, separate per environment, least privilege with limits, rotated, never sent to the client or logs, with scanning on the repository.",
      points: ["secret store", "least privilege per environment", "rotate and never log or ship"],
      followups: [["A mobile app needs to call a paid API.", "It calls my server, which holds the key and applies authentication and limits; a key in the app can be extracted."], ["How do you rotate without downtime?", "Allow two valid keys for a while: add the new one, deploy it, then revoke the old."], ["A leaked key was used. What next?", "Revoke, measure what was accessed or spent, notify those affected under the rules, and remove the path that leaked it."]] },
    { q: "Why is deleting a committed key not enough?",
      weak: "It is enough.",
      strong: "It stays in history and in clones and forks, and may already have been harvested. Only revoking makes it useless.",
      points: ["remains in history and copies", "revoke"] },
  ],
  checked: {"source": "GitHub documentation: Removing sensitive data from a repository", "url": "https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository", "date": "24 December 2026"},
});
