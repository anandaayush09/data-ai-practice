import { d, r } from '../../schema';
export default d({
  teach: "After a release you need to know whether the service works, and a quick way back when it does not.\n\n### Three probes\nIn Kubernetes terms:\n- **Startup:** has it finished starting? Other probes wait for this.\n- **Liveness:** is it stuck? Failing means **restart** it.\n- **Readiness:** can it take traffic now? Failing means **send none**, without a restart.\n\nCheck outside dependencies in readiness, not in liveness. If liveness depends on the database, a short database problem restarts every instance at once.\n\n### Release safely\n- **Rolling:** replace instances a few at a time.\n- **Blue and green:** run the new version beside the old and switch.\n- **Canary:** send a small share of traffic first and compare errors, latency and business measures.\n\n### Rollback\nKeep the previous image with its tag, and practise returning to it. Decide in advance what triggers it, such as an error rate above a level for several minutes, so that nobody argues during an incident.\n\n### The hard part: data\nCode can be rolled back; a dropped column cannot. Change schemas in stages: **add** the new, run old and new code against it, move the data, and **remove** the old only later.\n\n### During an incident\nRestore service first, usually by rolling back, then investigate. Write down the time line and add a test or alert that would have caught it.\n\n### Watch after releasing\nDecide which few numbers show health: error rate, latency at the 95th percentile and one business measure, such as orders completed. Compare them with the period before. A release can pass every probe and still be wrong, for example by showing the wrong price.\n\n### Common mistakes\n- A health route that always returns 200.\n- Dependencies checked in liveness.\n- No plan for the database.\n- Releasing everything to everyone at once.",
  example: { kind: "python",
      code: r`def decide(old, new, max_extra=0.01, min_requests=200):
    if new['requests'] < min_requests:
        return 'wait for more traffic'
    extra = new['errors'] / new['requests'] - old['errors'] / old['requests']
    return 'roll back' if extra > max_extra else 'continue'
stable = {'requests': 9000, 'errors': 45}
for canary in [{'requests': 50, 'errors': 5}, {'requests': 500, 'errors': 20}, {'requests': 500, 'errors': 4}]:
    print(canary, '->', decide(stable, canary))`,
      output: "{'requests': 50, 'errors': 5} -> wait for more traffic\n{'requests': 500, 'errors': 20} -> roll back\n{'requests': 500, 'errors': 4} -> continue",
      steps: ["The canary is compared with the stable version.", "Too little traffic gives no decision.", "A clearly higher error rate sends it back.", "A normal rate lets the release continue."] },
  practice: [
    { kind: "choice", prompt: "The database is down for a minute. What should the liveness check do?",
      options: ["Keep passing, so that healthy instances are not restarted for no reason", "Fail, so that every instance is restarted until the database returns", "Delete the instance, so that a fresh one can be created in its place", "Return the number of rows, so that a person can decide what to do"],
      answer: [0], why: "Restarting does not fix the database." },
    { kind: "python", prompt: "Write `probe(state)`: return `(live, ready)`. Live is false only if `state[\"deadlocked\"]`. Ready needs live, `state[\"started\"]` and `state[\"db_ok\"]`.",
      starter: r`def probe(state):
    return True, True`,
      solution: r`def probe(state):
    live = not state['deadlocked']
    return live, live and state['started'] and state['db_ok']`,
      tests: r`base = {'deadlocked': False, 'started': True, 'db_ok': True}
assert probe(base) == (True, True)
assert probe({**base, 'db_ok': False}) == (True, False)
assert probe({**base, 'started': False}) == (True, False)
assert probe({**base, 'deadlocked': True}) == (False, False)` },
    { kind: "python", prompt: "A rollback breaks because the new release renamed a column in one step. Fix `read_name` so it works with both the old column `name` and the new `full_name`.", bug: true,
      starter: r`def read_name(row):
    return row['full_name']`,
      solution: r`def read_name(row):
    return row.get('full_name') or row.get('name')`,
      tests: r`assert read_name({'full_name': 'Asha R'}) == 'Asha R'
assert read_name({'name': 'Ravi'}) == 'Ravi'
assert read_name({'name': 'old', 'full_name': 'new'}) == 'new'` },
  ],
  held: { kind: "python", prompt: "Write `should_rollback(rates, limit, run)`: true when `run` consecutive error rates are above `limit`.",
      starter: r`def should_rollback(rates, limit, run):
    return any(r > limit for r in rates)`,
      solution: r`def should_rollback(rates, limit, run):
    streak = 0
    for r in rates:
        streak = streak + 1 if r > limit else 0
        if streak >= run:
            return True
    return False`,
      tests: r`assert not should_rollback([0.1, 0.0, 0.1, 0.0], 0.05, 2)
assert should_rollback([0.0, 0.1, 0.2], 0.05, 2)
assert not should_rollback([], 0.05, 1)
assert should_rollback([0.06], 0.05, 1)` },
  interview: [
    { q: "Errors jump right after a release. What do you do?",
      weak: "Debug it in production until it is fixed.",
      strong: "Confirm the link with the release, roll back to the previous image, check that errors fall, tell the people affected, then find the cause and add a test or alert.",
      points: ["restore first", "verify recovery", "find cause and prevent"],
      followups: [["The release included a database change.", "If it was additive the old code still works; if not, I need a forward fix, which is why changes are staged."], ["Errors stay high after rollback.", "Then the cause is elsewhere: data already written, a dependency or traffic. Look at what else changed."], ["How would you limit damage next time?", "Canary with automatic rollback thresholds and feature switches."]] },
    { q: "Readiness against liveness?",
      weak: "They are the same check.",
      strong: "Readiness decides whether traffic is sent; liveness decides whether to restart. Dependencies belong in readiness.",
      points: ["traffic versus restart", "dependencies in readiness"] },
  ],
  checked: {"source": "Kubernetes documentation: Liveness, readiness and startup probes", "url": "https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/", "date": "24 December 2026"},
});
