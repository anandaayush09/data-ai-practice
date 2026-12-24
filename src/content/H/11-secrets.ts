import { c, r } from '../schema';
export default c({
  title: "Secrets",
  depth: "working",
  understand: {
    what: "Keys and passwords kept outside code and images, given to the process at run time.",
    why: "A leaked key is used within minutes.",
    how: "Environment variables or a secret manager, .env ignored by git, least privilege, rotation, and scanning.",
    when: "Every project with any credential.",
    misleads: "Deleting a committed key in a new commit leaves it in history: revoke it.",
  },
  practice: [
    { kind: "python", prompt: "Write `masked(config)`: copy the dict, replacing values whose key contains `key`, `token`, `secret` or `password` (any case) with `***`.", 
      starter: r`def masked(config):
    return config`,
      solution: r`def masked(config):
    words = ("key", "token", "secret", "password")
    return {k: "***" if any(w in k.lower() for w in words) else v for k, v in config.items()}`,
      tests: r`c = {"API_KEY": "abc", "db_password": "p", "region": "in"}
assert masked(c) == {"API_KEY": "***", "db_password": "***", "region": "in"}
assert c["API_KEY"] == "abc"` },
  ],
  interview: [{ q: "A key was pushed to a public repository. What now?", weak: "Delete the file.",
    strong: "Revoke and replace it immediately, check usage logs, remove it from history if wanted, and add scanning so it does not recur. Assume it was read.",
    points: ["revoke first", "audit use", "prevent"] }],
  apply: [["Developer tools", "CI secrets store."], ["Banking", "Rotating database passwords."], ["Company knowledge search", "Model keys kept server-side."]],
  cards: [["Is removing the file enough?", "No, history keeps it."], ["What limits damage from a leak?", "Narrow permissions and spending limits."]],
});
