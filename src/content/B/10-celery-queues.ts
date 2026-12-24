import { c, r } from '../schema';
export default c({
  title: "Celery and queues",
  depth: "working",
  understand: {
    what: "Putting slow work on a queue that worker processes consume, so the request returns at once.",
    why: "Long jobs should not hold web requests, and workers can be scaled and retried.",
    how: "Define tasks, send arguments that are small and serialisable, set retries with backoff and time limits, make tasks idempotent.",
    when: "Emails, document processing, batch scoring.",
    alternatives: "Background tasks in the web process for tiny work; a managed queue.",
    misleads: "A task may run twice. Passing a whole object sends stale data; pass an id.",
    code: r`@app.task(bind=True, max_retries=3)
def process(self, doc_id): ...`,
  },
  practice: [
    { kind: "python", packages: ["celery"], prompt: "Make `charge(order_id)` safe to run twice: it must add the order to `CHARGED` only once and return `'charged'` or `'skipped'`. Tasks here run immediately.",
      starter: r`from celery import Celery
app = Celery()
app.conf.task_always_eager = True
CHARGED = []

@app.task
def charge(order_id):
    CHARGED.append(order_id)
    return 'charged'`,
      solution: r`from celery import Celery
app = Celery()
app.conf.task_always_eager = True
CHARGED = []

@app.task
def charge(order_id):
    if order_id in CHARGED:
        return 'skipped'
    CHARGED.append(order_id)
    return 'charged'`,
      tests: r`assert charge.delay(1).get() == 'charged'
assert charge.delay(1).get() == 'skipped'
assert CHARGED == [1]` },
  ],
  interview: [{ q: "How do you make a background job reliable?", weak: "Celery handles that.",
    strong: "Idempotent tasks, acknowledge after completion, retries with backoff and a limit, a dead-letter place for failures, time limits, and monitoring of queue length.",
    points: ["idempotency", "retries and dead letters", "monitor backlog"] }],
  apply: [["Company knowledge search", "Indexing uploaded files."], ["Banking", "Nightly statements."], ["E-commerce", "Order emails."]],
  cards: [["Can a task run more than once?", "Yes, so make it idempotent."], ["What should a task receive?", "Ids, not whole objects."]],
  more: "Celery documentation: Tasks.",
});
