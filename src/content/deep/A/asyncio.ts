import { d, r } from '../../schema';
export default d({
  teach: "Most of an AI or data service's time is spent waiting. `asyncio` lets one thread do other work during the wait.\n\n### Coroutines and the loop\nCalling an `async def` function returns a coroutine; nothing runs until it is awaited or scheduled. `await` gives control back to the event loop until the result is ready. `asyncio.run(main())` starts the loop in a script.\n\n### Running things together\nAwaiting one call after another is sequential. `asyncio.gather(a(), b())` runs them concurrently and returns results in the order given. By default the first error is raised while the others keep running; `return_exceptions=True` collects errors instead. A `TaskGroup` cancels the rest when one fails.\n\n### Limits and timeouts\n`asyncio.Semaphore(n)` allows at most n at once, protecting rate limits. `async with asyncio.timeout(5)` or `wait_for` cancels slow work.\n\n### Do not block\nOne blocking call, such as `time.sleep`, a synchronous database driver or heavy computation, stops **everything**. Use async libraries, `await asyncio.to_thread(...)` for blocking input and output, and processes for heavy computation.\n\n### Tasks\n`create_task` starts work in the background. Keep a reference and await it, or errors go unnoticed and the task may be lost.\n\nEstimate before you optimise. Ten calls of one second each take about ten seconds in a row and about one second together, but only if they truly wait independently. Test under load, since a problem caused by one blocking call often appears only when many requests arrive at once.\n\n### Common mistakes\nForgetting `await`, so nothing happens; `await` inside a loop when the calls are independent; and thousands of unlimited concurrent requests.",
  example: { kind: "python",
      code: r`import asyncio
order = []

async def fetch(name, seconds):
    order.append('start ' + name)
    await asyncio.sleep(seconds)
    order.append('end ' + name)
    return name

async def main():
    return await asyncio.gather(fetch('slow', 0.03), fetch('fast', 0.01))

print(await main())   # in a script: asyncio.run(main())
print(order)`,
      output: "['slow', 'fast']\n['start slow', 'start fast', 'end fast', 'end slow']",
      steps: ["Both calls start before either finishes.", "The fast one ends first.", "The result list still follows the order the calls were given.", "Total time is about the longest wait, not the sum."] },
  practice: [
    { kind: "choice", prompt: "Inside an async function you call `time.sleep(2)`. What is the effect?",
      options: ["The whole event loop stops for 2 seconds", "Only this coroutine pauses while the others carry on", "It is converted to an async sleep", "It raises an error"],
      answer: [0], why: "A blocking call never hands control back. Use await asyncio.sleep." },
    { kind: "python", prompt: "Write `async first_ok(jobs)`: run the no-argument async functions one at a time and return the first result that does not raise; `None` if all fail.",
      starter: r`async def first_ok(jobs):
    return await jobs[0]()`,
      solution: r`async def first_ok(jobs):
    for job in jobs:
        try:
            return await job()
        except Exception:
            pass
    return None`,
      tests: r`async def bad():
    raise ValueError
async def good():
    return 7
assert await first_ok([bad, good]) == 7
assert await first_ok([bad]) is None` },
    { kind: "python", prompt: "These independent lookups run one after another. Make `load_all(ids, fetch)` run them together and return results in order.", bug: true,
      starter: r`async def load_all(ids, fetch):
    out = []
    for i in ids:
        out.append(await fetch(i))
    return out`,
      solution: r`import asyncio

async def load_all(ids, fetch):
    return await asyncio.gather(*(fetch(i) for i in ids))`,
      tests: r`import asyncio
live = peak = 0
async def fetch(i):
    global live, peak
    live += 1
    peak = max(peak, live)
    await asyncio.sleep(0.01)
    live -= 1
    return i * 2
assert await load_all([1, 2, 3], fetch) == [2, 4, 6]
assert peak == 3` },
  ],
  held: { kind: "python", prompt: "Write `async with_timeout(job, seconds)`: return the result of the async function `job`, or the text \"timeout\".",
      starter: r`async def with_timeout(job, seconds):
    return await job()`,
      solution: r`import asyncio

async def with_timeout(job, seconds):
    try:
        return await asyncio.wait_for(job(), seconds)
    except asyncio.TimeoutError:
        return 'timeout'`,
      tests: r`import asyncio
async def quick():
    return 1
async def slow():
    await asyncio.sleep(5)
assert await with_timeout(quick, 1) == 1
assert await with_timeout(slow, 0.01) == 'timeout'` },
  interview: [
    { q: "Your async endpoint is slow under load. What do you check?",
      weak: "Add more async keywords.",
      strong: "Blocking calls inside async code, such as a synchronous client; independent calls awaited one by one; missing limits and timeouts; and connection pool size. I confirm with traces before changing anything.",
      points: ["blocking calls", "concurrency", "limits and timeouts", "measure"],
      followups: [["Threads, processes or asyncio?", "asyncio for many waits with async libraries, threads for blocking libraries, processes for heavy computation."], ["One of twenty gathered calls fails. What then?", "Decide: fail the request, or use return_exceptions and handle partial results; a TaskGroup cancels the rest."], ["How do you find a blocking call?", "Loop debug mode warns about slow callbacks, and profiling shows where time goes."]] },
    { q: "What does `await` do?",
      weak: "Waits and blocks the program.",
      strong: "It suspends this coroutine until the awaited result is ready, letting the event loop run other tasks meanwhile.",
      points: ["suspends one coroutine", "others run"] },
  ],
  checked: {"source": "Python documentation: Coroutines and Tasks", "url": "https://docs.python.org/3/library/asyncio-task.html", "date": "24 December 2026"},
});
