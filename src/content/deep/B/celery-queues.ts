import { d, r } from '../../schema';
export default d({
  teach: "A **task queue** moves slow work out of the request. The web process puts a message on a **broker**, such as Redis or RabbitMQ; separate **workers** take messages and run them.\n\n### Use it for\nSending email, processing uploads, calling slow services, batch scoring, anything the user need not wait for. Return an id at once and let the client check the status.\n\n### Delivery is not exactly once\nA worker can die halfway. Depending on settings, the message is then lost or delivered again. With `acks_late` it is acknowledged after the task finishes, so it can **run twice**. Therefore make tasks **idempotent**: record what has been done under a unique key, or use operations that are safe to repeat.\n\n### Failures\nRetry temporary errors with increasing delays and a maximum. After that, keep the message somewhere you can see it, a **dead letter** list, rather than dropping it. Give each task a time limit.\n\n### What to pass\nSend ids, not large objects. The data may change while the message waits, and big messages slow the broker.\n\n### Operating it\nWatch queue length, age of the oldest message and failure rate. Use separate queues so slow jobs do not block urgent ones. Scale workers to the backlog.\n\n### Retries in Celery\nA task can retry itself, or declare which errors to retry automatically, with a growing delay and a limit. Retry only errors that may pass, such as a timeout. A missing record or invalid input will fail the same way every time, so record it and stop.\n\n### Common mistakes\n- Assuming a task runs exactly once.\n- Endless retries of a message that can never succeed.\n- Waiting for the result inside the web request.\n- No alert on a growing queue.",
  example: { kind: "python",
      code: r`from collections import deque
queue = deque([('email:1', 0), ('email:2', 0), ('email:3', 0)])
flaky = {'email:2': 1, 'email:3': 9}
done, dead = [], []
while queue:
    job, tries = queue.popleft()
    if flaky.get(job, 0) > tries:
        if tries + 1 >= 3:
            dead.append(job)
        else:
            queue.append((job, tries + 1))
        continue
    done.append(job)
print('done:', done)
print('dead:', dead)`,
      output: "done: ['email:1', 'email:2']\ndead: ['email:3']",
      steps: ["Each message carries how often it has been tried.", "One job fails once and then succeeds.", "One always fails.", "After three tries it is set aside for a person to look at."] },
  practice: [
    { kind: "choice", prompt: "What should a task to generate an invoice receive?",
      options: ["The order id, so that the worker reads the current data for itself", "The whole order object, so that the worker never needs the database", "The open database connection, so that the worker can use it directly", "The finished PDF, so that the worker only has to send it to someone"],
      answer: [0], why: "Small messages with fresh data." },
    { kind: "python", prompt: "Write `run(jobs, handler, max_attempts)`: try each job up to `max_attempts` times; return `(done, dead)` lists.",
      starter: r`def run(jobs, handler, max_attempts):
    for j in jobs:
        handler(j)
    return jobs, []`,
      solution: r`def run(jobs, handler, max_attempts):
    done, dead = [], []
    for j in jobs:
        for _ in range(max_attempts):
            try:
                handler(j)
                done.append(j)
                break
            except Exception:
                pass
        else:
            dead.append(j)
    return done, dead`,
      tests: r`count = {}
def h(j):
    count[j] = count.get(j, 0) + 1
    if j == 'b' and count[j] < 2 or j == 'c':
        raise RuntimeError
assert run(['a', 'b', 'c'], h, 3) == (['a', 'b'], ['c'])
assert count['c'] == 3` },
    { kind: "python", prompt: "A job that fails is never retried, because it is marked done before the work. Fix `handle`.", bug: true,
      starter: r`def handle(job, done, work):
    if job in done:
        return 'skipped'
    done.add(job)
    work(job)
    return 'ok'`,
      solution: r`def handle(job, done, work):
    if job in done:
        return 'skipped'
    work(job)
    done.add(job)
    return 'ok'`,
      tests: r`done = set()
def bad(j):
    raise RuntimeError
try:
    handle('a', done, bad)
except RuntimeError:
    pass
assert 'a' not in done
assert handle('a', done, lambda j: None) == 'ok'
assert handle('a', done, lambda j: None) == 'skipped'` },
  ],
  held: { kind: "python", prompt: "Write `workers(per_second, seconds_each, target_use)`: the fewest workers so that average busy share stays at or below `target_use`.",
      starter: r`import math
def workers(per_second, seconds_each, target_use):
    return 1`,
      solution: r`import math
def workers(per_second, seconds_each, target_use):
    return math.ceil(per_second * seconds_each / target_use - 1e-9)`,
      tests: r`assert workers(10, 2, 0.8) == 25
assert workers(1, 1, 0.5) == 2
assert workers(3, 0.5, 1.0) == 2` },
  interview: [
    { q: "The queue is growing and jobs are hours late. What do you do?",
      weak: "Restart the workers.",
      strong: "Compare arrival rate with processing rate. Check for a slow dependency, failing jobs retrying or one long task blocking; then add workers or fix the slow part, and protect urgent work with its own queue.",
      points: ["arrival versus processing rate", "retries or slow dependency", "priority queues and scale"],
      followups: [["Adding workers did not help.", "The limit is elsewhere, such as the database or a rate-limited API, so more workers only add contention."], ["Some jobs are now pointless.", "Give them an expiry and drop stale ones deliberately, with a count."], ["How do you prevent a repeat?", "Alert on the age of the oldest message and load test with the expected peak."]] },
    { q: "Can you get exactly-once processing?",
      weak: "Yes, with the right setting.",
      strong: "Delivery cannot be guaranteed exactly once in general. I accept at least once and make the effect happen once with idempotent operations or a recorded key.",
      points: ["at least once delivery", "idempotent effect"] },
  ],
  checked: {"source": "Celery documentation: Tasks", "url": "https://docs.celeryq.dev/en/stable/userguide/tasks.html", "date": "24 December 2026"},
});
