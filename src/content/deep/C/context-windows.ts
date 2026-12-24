import { d, r } from '../../schema';
export default d({
  teach: "The **context window** is the most text a model can consider at once, counted in tokens. Input and output share it.\n\n### What goes in\nSystem prompt, tool definitions, conversation history, documents and the answer being written. When it is full, the request fails or your code must drop something.\n\n### Bigger is not free\nLonger input costs more and takes longer. Quality can also fall when the useful sentence is buried among many irrelevant ones, so give the model what it needs rather than everything you have.\n\n### Placement\nInstructions that must always hold belong in the system prompt. With long documents, putting the question after them often works well. Test it on your own cases.\n\n### Managing long conversations\n- **Trim**: keep the system prompt and the recent turns, dropping whole turns from the oldest end.\n- **Summarise**: replace old turns with a short summary of decisions and facts.\n- **Store and retrieve**: keep facts outside the model and add only the relevant ones.\n\nKeep a tool call together with its result when trimming, or the request may be rejected.\n\n### Leave room for the answer\nReserve the maximum output when working out how much history fits.\n\nLog the token count of each part of the request. It usually shows one part, often old history or a verbose tool result, taking far more room than anyone expected.\n\n### Common mistakes\n- Cutting text in the middle of a sentence or a tool call.\n- Letting the system prompt fall out of a naive sliding window.\n- Assuming the whole window is equally attended to.\n- Stuffing every retrieved passage because there is space.",
  example: { kind: "python",
      code: r`window, reserve = 100, 30
system = 20
turns = [('t1', 25), ('t2', 15), ('t3', 20), ('t4', 10)]
room = window - reserve - system
kept = []
for name, size in reversed(turns):
    if size > room:
        break
    kept.insert(0, name)
    room -= size
print('room for history', window - reserve - system)
print('kept', kept, 'unused', room)`,
      output: "room for history 50\nkept ['t2', 't3', 't4'] unused 5",
      steps: ["Space for the answer is reserved first, then the system prompt.", "Turns are added from the newest backwards.", "The loop stops at the first turn that does not fit, so there are no gaps.", "The oldest turn is dropped."] },
  practice: [
    { kind: "choice", prompt: "The window is 8,000 tokens and you need up to 1,000 of output. How much input can you send?",
      options: ["7,000 tokens at the most", "8,000 tokens at the most", "9,000 tokens at the most", "1,000 tokens at the most"],
      answer: [0], why: "Input and output share the window." },
    { kind: "python", prompt: "Write `fits(parts, window, reserve)`: True if the sum of part sizes leaves `reserve` free.",
      starter: r`def fits(parts, window, reserve):
    return True`,
      solution: r`def fits(parts, window, reserve):
    return sum(parts) + reserve <= window`,
      tests: r`assert fits([10, 20], 40, 10)
assert not fits([10, 21], 40, 10)
assert fits([], 5, 5)` },
    { kind: "python", prompt: "This sliding window drops the system message first. Keep it, plus the newest `n` other messages.", bug: true,
      starter: r`def window(messages, n):
    return messages[-n:]`,
      solution: r`def window(messages, n):
    rest = messages[1:]
    return messages[:1] + (rest[-n:] if n else [])`,
      tests: r`m = ['sys', 'a', 'b', 'c']
assert window(m, 2) == ['sys', 'b', 'c']
assert window(m, 0) == ['sys']
assert window(['sys'], 3) == ['sys']` },
  ],
  held: { kind: "python", prompt: "Write `drop_pairs(turns, budget)`: `turns` is a list of `(user_tokens, reply_tokens)`; drop whole oldest turns until the total fits.",
      starter: r`def drop_pairs(turns, budget):
    return turns`,
      solution: r`def drop_pairs(turns, budget):
    turns = list(turns)
    while turns and sum(a + b for a, b in turns) > budget:
        turns.pop(0)
    return turns`,
      tests: r`assert drop_pairs([(5, 5), (3, 3), (2, 2)], 10) == [(3, 3), (2, 2)]
assert drop_pairs([(9, 9)], 5) == []` },
  interview: [
    { q: "A model ignores an instruction given early in a very long prompt. What do you try?",
      weak: "Use capital letters.",
      strong: "Move standing rules to the system prompt, cut irrelevant context, repeat the key constraint near the question, and check with test cases that it now holds.",
      points: ["less noise", "placement", "test it"],
      followups: [["Would a bigger window help?", "Not by itself; the problem is attention among a lot of text, not space."], ["How do you keep facts across a week-long chat?", "Store them and retrieve the relevant ones into each request."], ["What is lost by summarising?", "Exact wording and detail, so keep identifiers and decisions verbatim."]] },
    { q: "What happens if you exceed the window?",
      weak: "The model reads it slowly.",
      strong: "The request is rejected or the client must truncate; output can also be cut off when too little room is left.",
      points: ["rejected or truncated", "output cut off"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 5, Prompt Engineering: context length", "date": "24 December 2026"},
});
