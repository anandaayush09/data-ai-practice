import { d, r } from '../../schema';
export default d({
  teach: "If a rule can be written as code, check it with code. It is cheap, fast, the same every time, and it can run on every response.\n\n### What to check\n- **Format**: valid JSON, required fields, types and allowed values.\n- **Limits**: length, language, number of steps.\n- **Facts you hold**: every order id in the answer exists; the total equals the sum; a cited document was actually retrieved.\n- **Safety**: no card numbers, keys or internal links; no tool outside the allowed list.\n- **Behaviour**: the agent asked for confirmation before a refund.\n\n### Deterministic is not the same as strict\nCompare numbers with a tolerance and dates as dates. Normalise case and spaces before comparing text. A check that fails on harmless variation will be ignored.\n\n### Say which rule failed\nReturn names of broken rules and not only true or false, so that failures can be counted and fixed.\n\n### In two places\nThe same function can be a **guardrail** that blocks a bad response in production and a **metric** on your test set. Decide what happens on failure: retry with the error, fall back, or send to a person.\n\n### Limits\nCode cannot judge whether advice is sensible or a tone is kind. A response can pass every check and still be useless. Use these first, then judges for what remains.\n\nWrite these checks while doing error analysis: each recurring failure with a definite answer becomes one small function with its own tests.\n\n### Common mistakes\nRegular expressions that match too much, checking the wording and not the fact, and no tests for the checks themselves. A broken check that always passes is worse than none.",
  example: { kind: "python",
      code: r`import json
def problems(text, order_ids):
    try:
        d = json.loads(text)
    except ValueError:
        return ['not_json']
    out = []
    if d.get('order_id') not in order_ids:
        out.append('unknown_order')
    if abs(sum(d.get('items', [])) - d.get('total', 0)) > 0.005:
        out.append('total_mismatch')
    return out

known = {101, 102}
for reply in ('{"order_id": 101, "items": [0.1, 0.2], "total": 0.3}',
              '{"order_id": 999, "items": [5, 5], "total": 11}',
              'Sure! Here is your order.'):
    print(problems(reply, known))`,
      output: "[]\n['unknown_order', 'total_mismatch']\n['not_json']",
      steps: ["The first reply passes, even though 0.1 + 0.2 is not exactly 0.3, because of the tolerance.", "The second names an order that does not exist and a total that does not add up.", "The third is not JSON, so the other checks are skipped.", "Each failure has a name that can be counted."] },
  practice: [
    { kind: "choice", prompt: "Which is best checked with code rather than a model judge?",
      options: ["Whether every cited document id was in the retrieved set", "Whether the reply sounds empathetic to a frustrated customer", "Whether the advice is wise", "Whether the summary keeps the main point"],
      answer: [0], why: "It is a set membership test with one right answer." },
    { kind: "python", prompt: "Write `bad_citations(answer, retrieved)`: citations look like `[doc12]`. Return, in order of appearance and without repeats, the ids not in `retrieved`.",
      starter: r`def bad_citations(answer, retrieved):
    return []`,
      solution: r`import re
def bad_citations(answer, retrieved):
    out = []
    for c in re.findall(r'\[(doc\d+)\]', answer):
        if c not in retrieved and c not in out:
            out.append(c)
    return out`,
      tests: r`a = 'Yes [doc1]. Also [doc9], see [doc9] and [doc2].'
assert bad_citations(a, {'doc1'}) == ['doc9', 'doc2']
assert bad_citations('no cites', set()) == []` },
    { kind: "python", prompt: "`has_card(text)` should flag 16-digit card numbers written with spaces or hyphens, without flagging longer numbers. It only finds the unbroken form and matches inside longer numbers. Fix it.", bug: true,
      starter: r`import re
def has_card(text):
    return bool(re.search(r'\d{16}', text))`,
      solution: r`import re
def has_card(text):
    return bool(re.search(r'(?<!\d)(?:\d{4}[ -]?){3}\d{4}(?!\d)', text))`,
      tests: r`assert has_card('card 4111 1111 1111 1111 ok') is True
assert has_card('4111-1111-1111-1111') is True
assert has_card('tracking 123456789012345678') is False
assert has_card('order 12345') is False` },
  ],
  held: { kind: "python", prompt: "Write `confirmed_first(events)`: true if every \"refund\" event has a \"confirm\" somewhere before it that no earlier refund already used.",
      starter: r`def confirmed_first(events):
    return 'confirm' in events`,
      solution: r`def confirmed_first(events):
    ready = 0
    for e in events:
        if e == 'confirm':
            ready += 1
        elif e == 'refund':
            if not ready:
                return False
            ready -= 1
    return True`,
      tests: r`assert confirmed_first(['confirm', 'refund']) is True
assert confirmed_first(['refund', 'confirm']) is False
assert confirmed_first(['confirm', 'refund', 'refund']) is False
assert confirmed_first([]) is True` },
  interview: [
    { q: "What would you check with code rather than a model?",
      weak: "Nothing, a model judge can do it all.",
      strong: "Anything with a definite answer: format and schema, allowed values, ids that must exist, arithmetic, forbidden content, tool permissions and step limits. It is cheaper, repeatable and can run on every request.",
      points: ["definite rules", "cheap and repeatable", "every request"],
      followups: [["How do you test the checks?", "Unit tests with good and bad examples, including near misses."], ["A check fails in production. What happens?", "A defined action: retry with the error, safe fallback or hand-off, and a log entry."], ["Where do judges come in?", "For qualities code cannot express, after being compared with human labels."]] },
    { q: "Can passing all code checks mean the answer is good?",
      weak: "Yes.",
      strong: "No. It means the answer is well formed and breaks no known rule. Usefulness and correctness of reasoning need other checks.",
      points: ["form not quality", "combine"] },
  ],
  checked: {"source": "Evals for AI Engineers, chapter 5, Implementing Automated Evaluators", "date": "24 December 2026"},
});
