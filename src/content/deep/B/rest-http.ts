import { d, r } from '../../schema';
export default d({
  teach: "An HTTP request has a **method**, a path, headers and sometimes a body. The reply has a **status code**, headers and a body. REST uses these consistently: paths name things, methods say what to do.\n\n### Methods\n- `GET` reads and changes nothing.\n- `POST` creates or triggers something.\n- `PUT` replaces a thing at a known address.\n- `PATCH` changes part of it.\n- `DELETE` removes it.\n\n`GET`, `PUT` and `DELETE` are **idempotent**: sending them twice leaves the same state as once. `POST` is not, so creating an order safely needs an idempotency key.\n\n### Status codes\n200 done, 201 created, 204 done with no body. 400 or 422 the request is wrong, 401 not signed in, 403 signed in but not allowed, 404 not found, 409 conflicts with the current state, 429 too many requests. 5xx means the server failed. Never send an error inside a 200, because clients, caches and monitors read the code.\n\n### Design points\n- Plural nouns: `/orders/42/items`.\n- **Pagination** for every list. A cursor (\"after this id\") stays correct while rows are added; page numbers can skip or repeat.\n- One error shape with a code and a readable message.\n- Do not break old clients: add fields, do not rename them.\n\n### An example design\nFor orders: `POST /orders` creates one and returns 201 with its address; `GET /orders?after=120&limit=20` lists a page; `GET /orders/121` reads one; `PATCH /orders/121` changes the delivery note; `POST /orders/121/cancellation` records a cancellation, which is clearer than hiding it in an update. Say what each returns when things go wrong.\n\n### Common mistakes\n- Verbs in paths, such as `/getOrders`.\n- `GET` requests that change data.\n- Returning every row.\n- Leaking stack traces in errors.",
  example: { kind: "python",
      code: r`orders = {}
def post(body):
    new_id = len(orders) + 1
    orders[new_id] = body
    return 201, new_id
def put(order_id, body):
    created = order_id not in orders
    orders[order_id] = body
    return (201 if created else 200), order_id
print('POST twice:', post('pen'), post('pen'))
print('orders    :', orders)
print('PUT twice :', put(9, 'ink'), put(9, 'ink'))
print('orders    :', orders)`,
      output: "POST twice: (201, 1) (201, 2)\norders    : {1: 'pen', 2: 'pen'}\nPUT twice : (201, 9) (200, 9)\norders    : {1: 'pen', 2: 'pen', 9: 'ink'}",
      steps: ["POST makes a new record every time.", "So a retried POST creates a duplicate.", "PUT writes to a named address.", "Repeating it changes nothing further."] },
  practice: [
    { kind: "choice", prompt: "A signed-in user asks for a report that only managers may see. Which status?",
      options: ["403, because we know who they are and they are not allowed to see it", "401, because the server has not been able to tell who is asking for it", "404, because every refused request should look like a missing page", "400, because the request was written in a way the server cannot read"],
      answer: [0], why: "401 is about identity, 403 about permission." },
    { kind: "python", prompt: "Write `page(ids, after, limit)`: `ids` is sorted. Return `(items, next_cursor)` with up to `limit` ids greater than `after` (`None` for the start); the cursor is the last item, or `None` when nothing is left.",
      starter: r`def page(ids, after, limit):
    return ids, None`,
      solution: r`def page(ids, after, limit):
    rest = [i for i in ids if after is None or i > after]
    items = rest[:limit]
    cursor = items[-1] if len(rest) > limit else None
    return items, cursor`,
      tests: r`ids = [1, 3, 5, 7, 9]
assert page(ids, None, 2) == ([1, 3], 3)
assert page(ids, 3, 2) == ([5, 7], 7)
assert page(ids, 7, 2) == ([9], None)
assert page([0] + ids, 3, 2) == ([5, 7], 7)
assert page([], None, 2) == ([], None)` },
    { kind: "python", prompt: "This handler reports failures with status 200. Fix it: 404 for a missing order, 409 when it is already cancelled.", bug: true,
      starter: r`def cancel(orders, oid):
    if oid not in orders:
        return 200, {'error': 'missing'}
    if orders[oid] == 'cancelled':
        return 200, {'error': 'already cancelled'}
    orders[oid] = 'cancelled'
    return 200, {'ok': True}`,
      solution: r`def cancel(orders, oid):
    if oid not in orders:
        return 404, {'error': 'missing'}
    if orders[oid] == 'cancelled':
        return 409, {'error': 'already cancelled'}
    orders[oid] = 'cancelled'
    return 200, {'ok': True}`,
      tests: r`o = {1: 'open'}
assert cancel(o, 2)[0] == 404
assert cancel(o, 1)[0] == 200
assert cancel(o, 1)[0] == 409` },
  ],
  held: { kind: "python", prompt: "Write `status(user, owner, exists)`: `user` is `None` when not signed in. Return 401, then 404 when it does not exist, then 403 when the user is not the owner, else 200.",
      starter: r`def status(user, owner, exists):
    return 200`,
      solution: r`def status(user, owner, exists):
    if user is None:
        return 401
    if not exists:
        return 404
    return 200 if user == owner else 403`,
      tests: r`assert status(None, 'a', True) == 401
assert status('a', 'a', False) == 404
assert status('b', 'a', True) == 403
assert status('a', 'a', True) == 200` },
  interview: [
    { q: "A client may retry a request to create an order. How do you avoid duplicates?",
      weak: "Ask the client not to retry.",
      strong: "The client sends an idempotency key with the POST. The server stores the key with the result, under a unique constraint, and returns the same result for a repeat.",
      points: ["idempotency key", "stored with a unique constraint", "same response on repeat"],
      followups: [["Two identical requests arrive at the same moment.", "The unique constraint lets one insert win; the other reads the stored result or gets a conflict and retries."], ["How long do you keep keys?", "Longer than the longest retry window, for example a day, then clean up."], ["Same key, different body?", "Reject it, because it signals a client fault."]] },
    { q: "PUT or PATCH: what is the difference?",
      weak: "They are the same.",
      strong: "PUT replaces the whole resource with what is sent and is idempotent. PATCH changes only the given parts and is not guaranteed to be idempotent.",
      points: ["replace versus partial", "idempotency"] },
  ],
  checked: {"source": "MDN Web Docs: HTTP request methods", "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods", "date": "24 December 2026"},
});
