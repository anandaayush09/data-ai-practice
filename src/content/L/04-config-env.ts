import { c, r } from '../schema';
export default c({
  title: "Config and .env",
  depth: "working",
  understand: {
    what: "Settings that differ between machines, read from the environment rather than written in code.",
    why: "The same build runs in every environment and secrets stay out of the repository.",
    how: "Read once at start into a typed object, fail fast when something required is missing, commit a .env.example.",
    when: "Any app with settings.",
    misleads: "Every environment value is a string: \"False\" is truthy.",
  },
  practice: [
    { kind: "python", prompt: "Write `load(env)` returning `{\"url\": str, \"debug\": bool, \"workers\": int}` from `DATABASE_URL` (required), `DEBUG` (default false; true only for `1` or `true`, any case) and `WORKERS` (default 2).", 
      starter: r`def load(env):
    return {"url": env.get("DATABASE_URL"), "debug": bool(env.get("DEBUG")), "workers": env.get("WORKERS", 2)}`,
      solution: r`def load(env):
    url = env.get("DATABASE_URL")
    if not url:
        raise ValueError("DATABASE_URL is required")
    return {"url": url, "debug": env.get("DEBUG", "").lower() in ("1", "true"), "workers": int(env.get("WORKERS", 2))}`,
      tests: r`assert load({"DATABASE_URL": "x", "DEBUG": "False", "WORKERS": "4"}) == {"url": "x", "debug": False, "workers": 4}
assert load({"DATABASE_URL": "x", "DEBUG": "TRUE"})["debug"] is True
try:
    load({})
    raise AssertionError("no error")
except ValueError:
    pass` },
  ],
  interview: [{ q: "Where do configuration values live?", weak: "In the code.",
    strong: "Environment variables, loaded into validated settings; secrets from a secret store; defaults only where safe.",
    points: ["environment", "validate at start"] }],
  apply: [["E-commerce", "Different databases per stage."], ["Voice agents", "Provider keys."], ["Banking", "Feature switches."]],
  cards: [["What goes in .env.example?", "Names with dummy values."], ["Why fail at start?", "A clear error beats a late crash."]],
});
