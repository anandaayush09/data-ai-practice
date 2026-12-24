import { c, r } from '../schema';
export default c({
  title: "Training problems",
  depth: "conceptual",
  understand: {
    what: "Overfitting, vanishing or exploding gradients, bad learning rates and data faults.",
    why: "Most of the work is finding why training fails.",
    how: "Read training and validation curves; try to overfit a tiny batch; then adjust data, regularisation, initialisation or learning rate.",
    when: "Whenever a model will not learn or will not generalise.",
    misleads: "Changing many things at once teaches you nothing.",
  },
  practice: [
    { kind: "python", prompt: "Write `best_epoch(val_losses, patience)`: the index of the best loss seen before stopping, where training stops after `patience` epochs without improvement.", 
      starter: r`def best_epoch(val_losses, patience):
    return val_losses.index(min(val_losses))`,
      solution: r`def best_epoch(val_losses, patience):
    best = 0
    for i, v in enumerate(val_losses):
        if v < val_losses[best]:
            best = i
        elif i - best >= patience:
            break
    return best`,
      tests: r`assert best_epoch([5, 4, 3, 4, 5, 1], 2) == 2
assert best_epoch([5, 4, 3], 2) == 2
assert best_epoch([5, 6, 4, 7, 8], 3) == 2` },
  ],
  interview: [{ q: "Training loss falls but validation loss rises. What now?", weak: "Train longer.",
    strong: "Overfitting: more or augmented data, regularisation such as dropout or weight decay, a smaller model, and early stopping.",
    points: ["name it", "several remedies"] }],
  cards: [["A quick sanity test?", "Overfit a handful of examples."], ["Fix for exploding gradients?", "Gradient clipping."]],
  more: "Hands-On Machine Learning: neural networks.",
});
