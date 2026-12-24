import { c, r } from '../schema';
export default c({
  title: "Error analysis",
  depth: "working",
  understand: {
    what: "Reading real outputs, noting what went wrong in your own words, grouping the notes into failure types and counting them.",
    why: "It tells you what to fix first and which checks to build. Generic scores do not.",
    how: "Sample traces, mark pass or fail with a short note on the first thing that went wrong, cluster notes into a few categories, count, fix the largest, repeat.",
    when: "At the start and after each significant change.",
    alternatives: "Off-the-shelf metrics, which often measure something you do not care about.",
    misleads: "Reading only complaints or only your favourite examples skews the picture.",
    code: r`Counter(note.category for note in notes if not note.passed).most_common()`,
  },
  practice: [
    { kind: "python", prompt: "Write `worst(notes, n)` where each note is `(passed, category)`: the `n` most common failure categories as `(category, count)`, most first.",
      starter: r`def worst(notes, n):
    return []`,
      solution: r`from collections import Counter
def worst(notes, n):
    return Counter(c for ok, c in notes if not ok).most_common(n)`,
      tests: r`notes = [(False, "retrieval"), (True, "-"), (False, "tone"), (False, "retrieval")]
assert worst(notes, 1) == [("retrieval", 2)]
assert worst([], 3) == []` },
  ],
  interview: [{ q: "Your agent is 'sometimes wrong'. What do you do?", weak: "Rewrite the prompt until it behaves.",
    strong: "Sample a hundred or so traces, label the first failure in each, group and count them, then fix the biggest group and write a check for it so it stays fixed.",
    points: ["read traces", "categorise and count", "fix largest and add a check"] }],
  apply: [["Voice agents", "Listening to failed calls."], ["E-commerce", "Reading wrong product answers."], ["Developer tools", "Reviewing bad code suggestions."]],
  cards: [["What do you note on each failed trace?", "The first thing that went wrong."], ["What decides the next fix?", "The most frequent or costly category."]],
  more: "Evals for AI Engineers: error analysis.",
});
