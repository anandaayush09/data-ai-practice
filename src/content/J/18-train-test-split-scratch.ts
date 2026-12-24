import { c, r } from '../schema';
export default c({
  title: "Train-test split",
  depth: "working",
  level: { da: 0 },
  understand: { what: "Shuffling and holding out part of the data, keeping class shares when asked.", why: "A small function that exposes careless leakage.", how: "Shuffle indices with a seed; split each class separately for stratification.", when: "Interviews and learning.", misleads: "Random splitting is wrong for time series or grouped rows." },
  practice: [{ kind: "python", prompt: "Write `split(y, test_share, seed)` returning `(train_idx, test_idx)` stratified by label.", 
    starter: r`def split(y, test_share=0.2, seed=0):
    cut = int(len(y) * (1 - test_share))
    return list(range(cut)), list(range(cut, len(y)))`,
    solution: r`import random
def split(y, test_share=0.2, seed=0):
    rng = random.Random(seed)
    groups = {}
    for i, label in enumerate(y):
        groups.setdefault(label, []).append(i)
    train, test = [], []
    for idx in groups.values():
        rng.shuffle(idx)
        k = round(len(idx) * test_share)
        test += idx[:k]
        train += idx[k:]
    return sorted(train), sorted(test)`,
    tests: r`y = [0] * 80 + [1] * 20
tr, te = split(y)
assert len(te) == 20 and sum(y[i] for i in te) == 4
assert not set(tr) & set(te) and len(tr) + len(te) == 100
assert split(y, seed=0) == (tr, te) and split(y, seed=1) != (tr, te)` }],
  interview: [{ q: "What can go wrong with a random split?", weak: "Nothing.", strong: "Rare classes can vanish from the test set, related rows can land on both sides, and future data can train a model for the past. Stratify, group or split by time as the case needs.", points: ["stratify", "group", "time"] }],
  apply: [["Healthcare", "Split by patient."], ["Banking", "Split by month."], ["Recruiting", "Stratify rare outcomes."]],
  cards: [["Why set a seed?", "Repeatable results."], ["What does stratify preserve?", "Class proportions."]],
  more: "Your AI Engineer guide: DSA problem map.",
});
