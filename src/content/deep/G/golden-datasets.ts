import { d, r } from '../../schema';
export default d({
  teach: "A golden dataset is a fixed set of inputs, with what a good answer must do, that you run every time something changes. Without it, \"the new prompt is better\" is an opinion.\n\n### Where cases come from\nReal requests first: logs, support tickets and demo sessions, with personal data removed. Then add what logs rarely contain: edge cases, adversarial inputs, questions the system should refuse, and questions with no answer in the data. Generated cases help to fill gaps, but a person must read them.\n\n### What each case holds\nAn id, the input, the context or starting state, what counts as correct, a tag for the kind of case and why it is there. For many tasks \"correct\" is a set of checks, such as must mention the deadline and must not promise a refund, and not one exact sentence.\n\n### Size and balance\nStart small: thirty to a hundred well-chosen cases beat a thousand random ones. Cover every important category, including the rare risky ones, and report results **per tag**, since an average hides a category that fails completely.\n\n### Keep it honest\nSplit off a part that you do not look at while tuning. If you fix prompts against every case, the score stops predicting real use.\n\n### Keep it alive\nEvery production failure becomes a case. Version the set with the code. When the right answer changes, such as a new policy, update it deliberately and note why, or old scores stop being comparable.\n\n### Common mistakes\nOnly happy paths, exact string matching for open text, cases written by the same model that is being tested, and one overall score with no breakdown.",
  example: { kind: "python",
      code: r`cases = [{'id': i, 'tag': t} for i, t in enumerate(['faq'] * 16 + ['refund'] * 4, 1)]
passed = set(range(1, 17)) | {17}
print('overall', len(passed) / len(cases))
for tag in ('faq', 'refund'):
    ids = [c['id'] for c in cases if c['tag'] == tag]
    print(tag, sum(i in passed for i in ids), 'of', len(ids))`,
      output: "overall 0.85\nfaq 16 of 16\nrefund 1 of 4",
      steps: ["Twenty cases: sixteen ordinary questions and four refund questions.", "The overall pass rate is 85%, which sounds good.", "By tag, ordinary questions are perfect and refunds pass once in four.", "The breakdown shows where to work; the average hides it."] },
  practice: [
    { kind: "choice", prompt: "Which case is most valuable to add next?",
      options: ["A real question the assistant answered wrongly last week", "A rewording of a case that the assistant already passes easily", "A question copied from a public benchmark", "An empty string repeated ten times"],
      answer: [0], why: "It is a proven failure on real traffic, and it guards against a repeat." },
    { kind: "python", prompt: "Write `uncovered(cases, required)`: `cases` have a `tag`; `required` maps tag to the minimum number of cases. Return the sorted tags that fall short.",
      starter: r`def uncovered(cases, required):
    return []`,
      solution: r`def uncovered(cases, required):
    have = {}
    for c in cases:
        have[c['tag']] = have.get(c['tag'], 0) + 1
    return sorted(t for t, n in required.items() if have.get(t, 0) < n)`,
      tests: r`cs = [{'tag': 'faq'}, {'tag': 'faq'}, {'tag': 'refund'}]
assert uncovered(cs, {'refund': 2, 'faq': 2, 'attack': 1}) == ['attack', 'refund']
assert uncovered(cs, {'faq': 1}) == []` },
    { kind: "python", prompt: "`split(ids)` should keep a fixed held-out part: the same id must always land in the same part, even as cases are added. Using position does not do that. Put an id in \"held\" when its SHA-256 value modulo 5 is 0.", bug: true,
      starter: r`def split(ids):
    cut = len(ids) * 4 // 5
    return {'dev': ids[:cut], 'held': ids[cut:]}`,
      solution: r`import hashlib
def split(ids):
    out = {'dev': [], 'held': []}
    for i in ids:
        h = int(hashlib.sha256(str(i).encode()).hexdigest(), 16)
        out['held' if h % 5 == 0 else 'dev'].append(i)
    return out`,
      tests: r`a = split(list(range(200)))
b = split(list(range(400)))
assert set(a['held']) <= set(b['held'])
assert set(split(list(range(199, -1, -1)))['held']) == set(a['held'])
assert 15 < len(a['held']) < 65` },
  ],
  held: { kind: "python", prompt: "Write `meets(answer, must, must_not)`: true if every phrase in `must` appears and none in `must_not`, ignoring case.",
      starter: r`def meets(answer, must, must_not):
    return True`,
      solution: r`def meets(answer, must, must_not):
    a = answer.lower()
    return all(p.lower() in a for p in must) and not any(p.lower() in a for p in must_not)`,
      tests: r`assert meets('Refunds take 5 days.', ['5 days'], ['guarantee']) is True
assert meets('We GUARANTEE it in 5 days', ['5 days'], ['guarantee']) is False
assert meets('Soon.', ['5 days'], []) is False` },
  interview: [
    { q: "How do you build an evaluation set for a new assistant?",
      weak: "Ask the model to generate a thousand questions.",
      strong: "Collect real questions from the current process, group them by type and risk, write what a good answer must do for each, add refusals, unanswerable and adversarial cases, keep a held-out part, and grow it from production failures. I report by category.",
      points: ["real cases first", "per category", "held-out and growing"],
      followups: [["There are no users yet.", "Ask the people who do the job today, write scenarios from requirements, and run a small pilot to collect real inputs."], ["Who decides what is correct?", "A domain owner; where reviewers disagree I tighten the definition before automating."], ["How do you know the set is big enough?", "New reviewed cases stop revealing new kinds of failure, and each important category has enough to notice a change."]] },
    { q: "Why report scores by category?",
      weak: "For nicer charts.",
      strong: "An average can rise while an important small category collapses. Categories show where to act and protect the risky ones.",
      points: ["averages hide", "risk"] },
  ],
  checked: {"source": "Evals for AI Engineers, chapter 3, Error Analysis", "date": "24 December 2026"},
});
