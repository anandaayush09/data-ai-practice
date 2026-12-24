import { c, r } from '../schema';
export default c({
  title: "Prefill and decode",
  depth: "conceptual",
  understand: {
    what: "Prefill processes the whole prompt in parallel; decode produces one token at a time.",
    why: "They behave differently: prefill sets time to first token, decode sets tokens per second.",
    when: "Reasoning about latency and serving choices.",
    how: "Long prompts raise prefill time; long answers raise decode time. Servers batch requests continuously to keep hardware busy.",
    misleads: "One 'latency' number hides which part is slow and so which fix helps.",
    code: r`total ≈ ttft + output_tokens / tokens_per_second`,
  },
  practice: [
    { kind: "python", prompt: "Write `latency(in_tok, out_tok, prefill_tps, decode_tps)` returning `(time_to_first_token, total)` in seconds.",
      starter: r`def latency(in_tok, out_tok, prefill_tps, decode_tps):
    return (0, out_tok / decode_tps)`,
      solution: r`def latency(in_tok, out_tok, prefill_tps, decode_tps):
    first = in_tok / prefill_tps
    return (first, first + out_tok / decode_tps)`,
      tests: r`assert latency(2000, 500, 4000, 100) == (0.5, 5.5)` },
  ],
  interview: [{ q: "Responses are slow. How do you tell why?", weak: "Get a faster model.",
    strong: "Split time to first token from generation rate. The first points to long prompts or queueing; the second to long outputs or model size. Fix accordingly: trim or cache the prompt, shorten output, or change serving.",
    points: ["two measures", "matching fixes"] }],
  cards: [["Which phase sets time to first token?", "Prefill."], ["Which phase is token by token?", "Decode."]],
  more: "AI Engineering: inference optimisation.",
});
