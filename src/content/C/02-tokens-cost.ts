import { c, r } from '../schema';
export default c({
  title: "Tokens and cost",
  depth: "working",
  understand: {
    what: "Models read and write tokens, pieces of words. You pay per input and output token, usually at different prices.",
    why: "It sets the bill, the latency and what fits.",
    how: "Count with the provider's tokenizer or usage field. Estimate requests x (input x price in + output x price out). Trim history and cap output.",
    when: "Design and monitoring.",
    alternatives: "Smaller models, caching, batching.",
    misleads: "A rule such as four characters per token is rough and worse for other languages and code.",
    code: r`cost = in_tokens / 1e6 * price_in + out_tokens / 1e6 * price_out`,
  },
  practice: [
    { kind: "python", prompt: "Write `monthly(requests_per_day, in_tok, out_tok, price_in, price_out, cached_share=0, cached_price=0)` for 30 days. Prices are per million; `cached_share` of input tokens cost `cached_price` instead.",
      starter: r`def monthly(requests_per_day, in_tok, out_tok, price_in, price_out, cached_share=0, cached_price=0):
    return 0`,
      solution: r`def monthly(requests_per_day, in_tok, out_tok, price_in, price_out, cached_share=0, cached_price=0):
    inp = in_tok * ((1 - cached_share) * price_in + cached_share * cached_price)
    return 30 * requests_per_day * (inp + out_tok * price_out) / 1e6`,
      tests: r`assert abs(monthly(1000, 2000, 500, 3, 15) - 405) < 1e-9
assert abs(monthly(1000, 2000, 500, 3, 15, 0.5, 0.3) - 324) < 1e-9` },
  ],
  interview: [{ q: "Estimate the cost of a support bot.", weak: "It depends.",
    strong: "State assumptions: conversations per day, turns, input tokens per turn including history and retrieved text, output tokens and prices. Multiply out, show the biggest driver, then how to cut it.",
    points: ["assumptions", "history and context dominate", "levers"] }],
  apply: [["E-commerce", "Cost per order assisted."], ["Education", "Budget per student."], ["Legal", "Long document review cost."]],
  cards: [["Which is usually dearer: input or output tokens?", "Output."], ["Why does a long chat cost more each turn?", "The history is sent again."]],
  more: "AI Engineering: model cost and latency.",
});
