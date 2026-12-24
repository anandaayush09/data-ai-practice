import { c, r } from '../schema';
export default c({
  title: "asyncio: await, gather and timeouts",
  depth: "working",
  level: { da: 0, ds: 2, ai: 4 },
  understand: {
    what: "`async` functions can pause at `await` while waiting, letting one thread make progress on many tasks.",
    why: "Model calls and APIs spend most of their time waiting. Running them together cuts latency.",
    how: "An event loop runs coroutines. `asyncio.gather` runs several concurrently and returns results in order. `asyncio.wait_for` or `timeout` cancels slow work. `Semaphore` limits how many run at once.",
    when: "For many waiting tasks (network, disk). Use processes for heavy computation.",
    alternatives: "Threads for blocking libraries; `asyncio.to_thread` moves one blocking call off the loop.",
    misleads: "`async` is not automatically faster. A blocking call such as `time.sleep` inside it freezes every other task.",
    code: r`import asyncio

async def fetch(i):
    await asyncio.sleep(0.1)
    return i

async def main():
    return await asyncio.gather(*(fetch(i) for i in range(5)))`,
    atScale: "Unlimited `gather` over thousands of calls hits rate limits and memory; limit concurrency.",
  },
  practice: [{ kind: "python", prompt: "Write `async run_all(jobs, limit)`: `jobs` is a list of no-argument async functions. Run at most `limit` at once and return results in order, with `None` for any job that raises.",
    starter: r`import asyncio

async def run_all(jobs, limit):
    return [await job() for job in jobs]`,
    solution: r`import asyncio

async def run_all(jobs, limit):
    gate = asyncio.Semaphore(limit)

    async def one(job):
        async with gate:
            try:
                return await job()
            except Exception:
                return None

    return await asyncio.gather(*(one(j) for j in jobs))`,
    tests: r`import asyncio
live = peak = 0
def job(i):
    async def run():
        global live, peak
        live += 1
        peak = max(peak, live)
        await asyncio.sleep(0.01)
        live -= 1
        if i == 2:
            raise ValueError
        return i
    return run
assert await run_all([job(i) for i in range(5)], 2) == [0, 1, None, 3, 4]
assert peak == 2` }],
  interview: [{ q: "Your async endpoint is slow under load. What do you check?", weak: "Add more async keywords.",
    strong: "I look for blocking calls inside async code, such as a synchronous HTTP or database client, which stalls the whole loop. Then I check that independent calls run concurrently, that concurrency is limited, and that each call has a timeout. I confirm with timing traces before changing things.",
    points: ["blocking calls on the loop", "gather independent work", "limits and timeouts", "measure first"] }],
  apply: [["Voice agents", "Call speech, retrieval and policy services together to cut response time."], ["Travel", "Query several airlines at once with a timeout."], ["Cybersecurity", "Check many indicators without exceeding the provider's rate limit."]],
  cards: [["What does `asyncio.gather` return?", "Results in the order the coroutines were passed."], ["What blocks the event loop?", "Any synchronous slow call, such as `time.sleep` or a blocking client."]],
  more: "Python docs: asyncio tasks.",
});
