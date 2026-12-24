import { c, r } from '../schema';
export default c({
  title: "Health checks and rollback",
  depth: "working",
  understand: {
    what: "Endpoints that report whether a service is alive and ready, and a tested way back to the previous version.",
    why: "Broken releases should be noticed and reversed in minutes.",
    how: "Liveness says restart me; readiness says send me traffic. Check dependencies in readiness, and keep the previous image deployable.",
    when: "Every deployed service.",
    misleads: "A health route that always returns 200 hides failures; checking a dependency in liveness can restart everything when the database blips. Database changes may not reverse.",
  },
  practice: [
    { kind: "python", prompt: "Write `ready(checks)`: `checks` maps a name to a zero-argument function. Return `(200, [])` if all return truthy, else `(503, sorted failing names)`. An exception counts as failing.", 
      starter: r`def ready(checks):
    return (200, [])`,
      solution: r`def ready(checks):
    bad = []
    for name, f in checks.items():
        try:
            ok = f()
        except Exception:
            ok = False
        if not ok:
            bad.append(name)
    return (503 if bad else 200, sorted(bad))`,
      tests: r`def boom(): raise OSError
assert ready({"db": lambda: True}) == (200, [])
assert ready({"redis": boom, "db": lambda: False, "q": lambda: 1}) == (503, ["db", "redis"])` },
  ],
  interview: [{ q: "A release is causing errors. What do you do?", weak: "Debug it in production.",
    strong: "Roll back first to stop harm, then investigate with logs and traces. Schema changes are made backward compatible so rollback stays possible.",
    points: ["restore service first", "compatible migrations", "then diagnose"] }],
  apply: [["Travel", "Reverting a booking change."], ["Voice agents", "Removing an unhealthy instance."], ["Banking", "Readiness before traffic."]],
  cards: [["Liveness against readiness?", "Is it running against can it take traffic."], ["What makes rollback safe?", "Backward-compatible data changes."]],
});
