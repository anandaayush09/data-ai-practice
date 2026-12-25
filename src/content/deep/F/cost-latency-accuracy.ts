import { d, r } from '../../schema';
export default d({
  teach: "Model choices trade three things: **quality**, **speed** and **money**. You rarely get the best of all, so a design says which matters most and what is good enough for the others.\n\n### A method\n1. Define quality on **your own** cases, with a metric the business understands.\n2. Set the minimum quality and the maximum latency.\n3. Try options from cheap to expensive.\n4. Take the cheapest that meets both limits.\n\nPublic benchmarks help make a shortlist, not the decision.\n\n### Count the whole cost\nPrice per token is only one part. Include retries, long prompts, retrieval, guardrail calls, human review of failures and the engineering time to run your own model. Judge **cost per successful task**.\n\n### Common levers\n- Route easy requests to a small model and hard ones to a large one.\n- Retrieve fewer, better passages.\n- Cache repeated answers and fixed prompt parts.\n- Ask for shorter output.\n- Fine-tune a small model when a task is narrow and frequent.\n\nEach lever has a risk: routing can send hard cases to the weak model, and caching can return a stale answer.\n\n### Say it as a trade\n\"Moving simple questions to the small model cut cost by half and lowered accuracy by one point, which we accepted because those answers are checked.\" That sentence shows judgement.\n\n### When quality is not enough\nIf no option meets the minimum, say so. Then narrow the task, add a human check for the hard cases or improve the data, rather than shipping something that fails quietly.\n\n### Common mistakes\n- Choosing the newest model by default.\n- Comparing without a test set.\n- Ignoring the cost of wrong answers.\n- Deciding once and never measuring again.",
  example: { kind: "python",
      code: r`options = [('small', 0.82, 0.5), ('medium', 0.91, 2.0), ('large', 0.94, 9.0)]
wrong_cost, tasks = 40, 1000
for name, accuracy, call in options:
    total = tasks * call + tasks * (1 - accuracy) * wrong_cost
    print(f'{name:<7} calls {tasks * call:>6.0f}  mistakes {tasks * (1 - accuracy) * wrong_cost:>6.0f}  total {total:>6.0f}')`,
      output: "small   calls    500  mistakes   7200  total   7700\nmedium  calls   2000  mistakes   3600  total   5600\nlarge   calls   9000  mistakes   2400  total  11400",
      steps: ["Each model has an accuracy and a price per call.", "A wrong answer is assumed to cost 40 to put right.", "Adding both changes which is cheapest.", "The medium model wins although it is not the cheapest to call."] },
  practice: [
    { kind: "choice", prompt: "A small model is half the price but fails twice as often. What do you compare?",
      options: ["Total cost per successful task, including what each failure costs you", "Only the price per token, since that is what appears on the invoice", "Only the accuracy, since the price of a model hardly ever matters", "The size of the two models, since a bigger one is always the better"],
      answer: [0], why: "Failures are part of the price." },
    { kind: "python", prompt: "Write `cheapest(options, wrong_cost)`: each is `(name, accuracy, call_cost)`. Return the name with the lowest `call_cost + (1 - accuracy) * wrong_cost`.",
      starter: r`def cheapest(options, wrong_cost):
    return min(options, key=lambda o: o[2])[0]`,
      solution: r`def cheapest(options, wrong_cost):
    return min(options, key=lambda o: o[2] + (1 - o[1]) * wrong_cost)[0]`,
      tests: r`o = [('s', 0.82, 0.5), ('m', 0.91, 2.0), ('l', 0.94, 9.0)]
assert cheapest(o, 0) == 's'
assert cheapest(o, 40) == 'm'
assert cheapest(o, 1000) == 'l'` },
    { kind: "python", prompt: "This router sends anything short to the small model, including refunds. Fix `route`: risky words go to `\"large\"` first.", bug: true,
      starter: r`def route(text):
    return 'small' if len(text.split()) < 8 else 'large'`,
      solution: r`def route(text):
    words = set(text.lower().replace('?', '').split())
    if words & {'refund', 'legal', 'complaint'}:
        return 'large'
    return 'small' if len(text.split()) < 8 else 'large'`,
      tests: r`assert route('Refund my order?') == 'large'
assert route('Shop opening hours?') == 'small'
assert route('one two three four five six seven eight') == 'large'` },
  ],
  held: { kind: "python", prompt: "Write `frontier(options)`: each is `(name, quality, cost)`. Drop any option that another beats or equals on both and beats on one. Return the remaining names, cheapest first.",
      starter: r`def frontier(options):
    return [o[0] for o in options]`,
      solution: r`def frontier(options):
    def beaten(a):
        return any(b[1] >= a[1] and b[2] <= a[2] and (b[1] > a[1] or b[2] < a[2]) for b in options)
    return [o[0] for o in sorted(options, key=lambda o: o[2]) if not beaten(o)]`,
      tests: r`o = [('a', 0.8, 1), ('b', 0.7, 2), ('c', 0.9, 5), ('d', 0.9, 7)]
assert frontier(o) == ['a', 'c']` },
  interview: [
    { q: "How would you choose between a large hosted model and a small one you run yourself?",
      weak: "Hosting your own is always cheaper.",
      strong: "Compare on my own test set, then total cost at the expected volume including hardware idle time and staff, latency, data rules and how often it must change. At low volume hosted usually wins.",
      points: ["own evaluation", "total cost at volume", "data and operations"],
      followups: [["Data may not leave the company.", "That can decide it: self-host or use a provider arrangement that meets the rule, and then optimise within that."], ["Volume grows twenty times.", "Recalculate; fixed infrastructure may now be cheaper per request."], ["How do you avoid being locked in?", "Keep the model behind one interface and keep the evaluation set, so switching is a measured change."]] },
    { q: "What does a model router do, and what can go wrong?",
      weak: "It picks the biggest model.",
      strong: "It sends each request to the cheapest model that can handle it. Misrouted hard cases lower quality quietly, so I evaluate the router and monitor by route.",
      points: ["match request to model", "evaluate and monitor routes"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 4, Evaluate AI Systems", "date": "24 December 2026"},
});
