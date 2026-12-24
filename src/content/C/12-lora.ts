import { c, r } from '../schema';
export default c({
  title: "LoRA",
  depth: "conceptual",
  understand: {
    what: "Fine-tuning by training two small low-rank matrices added to frozen weights instead of updating every weight.",
    why: "It needs far less memory and gives small adapter files that can be swapped.",
    when: "Consistent style, format or a narrow task with good examples.",
    how: "Freeze the model, add B times A of rank r to chosen layers, train on your data, merge or load the adapter at serving. QLoRA also quantises the frozen weights.",
    alternatives: "Prompting, retrieval for facts, full fine-tuning.",
    misleads: "Fine-tuning is a poor way to add changing facts, and can make a model worse outside the training distribution.",
    code: r`W_effective = W + (alpha / r) * B @ A`,
  },
  practice: [
    { kind: "python", prompt: "Write `lora_params(d_in, d_out, r)` returning `(full, lora, ratio)` for one linear layer.",
      starter: r`def lora_params(d_in, d_out, r):
    return (0, 0, 0)`,
      solution: r`def lora_params(d_in, d_out, r):
    full, small = d_in * d_out, r * (d_in + d_out)
    return (full, small, small / full)`,
      tests: r`full, small, ratio = lora_params(4096, 4096, 8)
assert full == 16777216 and small == 65536 and abs(ratio - 0.00390625) < 1e-12` },
  ],
  interview: [{ q: "When would you fine-tune instead of using RAG?", weak: "When we want the model to know our documents.",
    strong: "RAG for facts that change and need citing. Fine-tuning, often LoRA, for behaviour: tone, format, a narrow classification, or to let a smaller model do the job. They can be combined.",
    points: ["knowledge against behaviour", "LoRA cheaper", "evaluate both"] }],
  cards: [["What stays frozen in LoRA?", "The original weights."], ["What does QLoRA add?", "Quantised base weights to save memory."]],
  more: "Hands-On Large Language Models: fine-tuning; your learning notes.",
});
