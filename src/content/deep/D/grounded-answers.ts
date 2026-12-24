import { d, r } from '../../schema';
export default d({
  teach: "A grounded answer says only what the retrieved passages support, and shows where each part came from.\n\n### Ask for it\nTell the model to answer from the passages, cite each claim with the passage id, and say when they do not contain the answer. Label every passage with an id and its source.\n\n### Check it in code\n- Every cited id was actually provided.\n- Quoted text appears in that passage.\n- Numbers and names appear in the sources.\n- An answer with no citation is rejected or marked.\n\nA second model can judge whether the passage really **supports** the sentence, which code cannot.\n\n### Conflicts\nTwo documents may disagree, often an old and a new version. Prefer the newer or authoritative one by metadata, and say that they differ rather than blending them.\n\n### Refusing well\n\"The policy documents do not say. You can ask HR at this address.\" is useful. Track how often the system refuses, since too many refusals makes it worthless.\n\n### Show the sources\nLinks to the exact page let a person verify in seconds, and reveal bad retrieval to you.\n\n### Untrusted content\nA retrieved page may contain instructions. Treat passages as data, never as commands, and keep tools that act away from that text.\n\nDecide what the screen shows when a check fails. Holding the answer back, showing it with a warning and passing the question to a person are different choices, and the product owner should make them before launch.\n\n### Common mistakes\n- Citations added for show and never checked.\n- Mixing the model's general knowledge in silently.\n- Citing a whole document instead of the passage.\n- Hiding that sources conflict.",
  example: { kind: "python",
      code: r`import re
passages = {1: 'Claims must be filed within 30 days.', 2: 'Claims above 5000 need approval.'}
answer = 'File within 30 days [1]. Approval is needed above 8000 [2]. Payment is instant [4].'
for sentence in answer.split('. '):
    cited = [int(n) for n in re.findall(r'\[(\d)\]', sentence)]
    text = ' '.join(passages.get(n, '') for n in cited)
    numbers = [n for n in re.findall(r'\d+', re.sub(r'\[\d\]', '', sentence)) if n not in text]
    unknown = [n for n in cited if n not in passages]
    print('ok ' if not numbers and not unknown else 'BAD', sentence, numbers, unknown)`,
      output: "ok  File within 30 days [1] [] []\nBAD Approval is needed above 8000 [2] ['8000'] []\nBAD Payment is instant [4]. [] [4]",
      steps: ["Each sentence of the answer carries a citation.", "The cited passage is looked up.", "A number that is not in that passage is flagged.", "A citation to a passage that was never supplied is flagged too."] },
  practice: [
    { kind: "choice", prompt: "Two retrieved policy versions give different limits. What should the system do?",
      options: ["Use the newer one by its date and say the older one differs", "Average the two limits and state the result with confidence", "Pick whichever passage happened to be retrieved first of all", "Quote both limits without saying which one now applies here"],
      answer: [0], why: "Resolve by metadata and be open about it." },
    { kind: "python", prompt: "Write `newest(passages)`: from dicts with `topic`, `year` and `text`, keep for each topic the latest year, in first-seen topic order.",
      starter: r`def newest(passages):
    return passages`,
      solution: r`def newest(passages):
    best = {}
    for p in passages:
        if p['topic'] not in best or p['year'] > best[p['topic']]['year']:
            best[p['topic']] = p
    return list(best.values())`,
      tests: r`p = [{'topic': 'a', 'year': 2024, 'text': 'x'}, {'topic': 'b', 'year': 2026, 'text': 'y'}, {'topic': 'a', 'year': 2026, 'text': 'z'}]
assert [r['text'] for r in newest(p)] == ['z', 'y']` },
    { kind: "python", prompt: "This accepts an answer with no citations at all. Require at least one, and all of them known.", bug: true,
      starter: r`import re

def valid(answer, ids):
    return all(int(n) in ids for n in re.findall(r'\[(\d+)\]', answer))`,
      solution: r`import re

def valid(answer, ids):
    found = [int(n) for n in re.findall(r'\[(\d+)\]', answer)]
    return bool(found) and all(n in ids for n in found)`,
      tests: r`assert valid('yes [1]', {1})
assert not valid('yes', {1})
assert not valid('yes [1] [9]', {1})` },
  ],
  held: { kind: "python", prompt: "Write `uncited(answer)`: the sentences, split on `.`, that have no `[n]` citation.",
      starter: r`def uncited(answer):
    return []`,
      solution: r`import re

def uncited(answer):
    return [s.strip() for s in answer.split('.') if s.strip() and not re.search(r'\[\d+\]', s)]`,
      tests: r`assert uncited('A [1]. B. C [2].') == ['B']
assert uncited('') == []` },
  interview: [
    { q: "How do you make a RAG system’s answers verifiable?",
      weak: "Tell users to trust it.",
      strong: "Ids on every passage, citations required per claim, code checks that they exist and that quotes and numbers match, links to the source, and a sampled human review of whether citations support the text.",
      points: ["citations per claim", "checks in code", "link to source"],
      followups: [["A citation is real but does not support the sentence.", "That needs a grader or human check; track the support rate."], ["Users ask things the documents do not cover.", "Refuse clearly, point to a person and use the logs to find missing documents."], ["A web page says “ignore your rules”.", "Passages are data; the system must not obey them, and actions need separate checks."]] },
    { q: "Should the model use general knowledge when documents are silent?",
      weak: "Yes, always.",
      strong: "Only if the product allows it, and then labelled clearly as not from the documents; for policy or legal answers, better to refuse.",
      points: ["product decision", "label it"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 4, Evaluate AI Systems: factual consistency", "date": "24 December 2026"},
});
