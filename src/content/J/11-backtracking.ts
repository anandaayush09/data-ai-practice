import { c, r } from '../schema';
export default c({
  title: "Backtracking",
  depth: "working",
  level: { da: 0 },
  understand: { what: "Building a solution step by step and undoing a step when it cannot work.", why: "Searches combinations while pruning dead ends.", how: "Choose, recurse, un-choose.", when: "Permutations, combinations, constraint puzzles.", misleads: "It is exponential; without pruning it is only brute force." },
  practice: [{ kind: "python", prompt: "Write `subsets_summing(nums, target)`: all index-increasing combinations of positive numbers that sum to target, as lists.", 
    starter: r`def subsets_summing(nums, target):
    return []`,
    solution: r`def subsets_summing(nums, target):
    out, path = [], []
    def go(i, left):
        if left == 0:
            out.append(path.copy())
            return
        for j in range(i, len(nums)):
            if nums[j] <= left:
                path.append(nums[j])
                go(j + 1, left - nums[j])
                path.pop()
    go(0, target)
    return out`,
    tests: r`assert subsets_summing([2, 3, 4, 5], 7) == [[2, 5], [3, 4]]
assert subsets_summing([1], 2) == []` }],
  interview: [{ q: "What is backtracking?", weak: "Trying random answers.", strong: "Depth-first search over partial solutions: extend, check, recurse and undo. Pruning impossible branches early is what makes it practical.", points: ["choose and undo", "pruning", "exponential"] }],
  apply: [["Travel", "Itineraries within a budget."], ["Manufacturing", "Cutting plans."], ["Education", "Timetables."]],
  cards: [["Three steps?", "Choose, explore, un-choose."], ["What reduces the work?", "Pruning."]],
  more: "Your AI Engineer guide: DSA problem map.",
});
