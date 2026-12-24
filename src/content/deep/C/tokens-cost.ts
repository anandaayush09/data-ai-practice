import { d, r } from '../../schema';
export default d({
  teach: "Models read and write **tokens**, which are words or pieces of words. You pay for them, wait for them and are limited by them.\n\n### Rough sizes\nIn English a token is about three quarters of a word, so 1,000 tokens is roughly 750 words. Code, numbers and many Indian languages use more tokens for the same meaning. Count with the provider's tokeniser rather than guessing when it matters.\n\n### Pricing\nThere is a price per million **input** tokens and a higher one for **output** tokens. Cost per request is input tokens times input price plus output tokens times output price.\n\n### What fills the input\nThe system prompt, the whole conversation so far, retrieved documents and tool definitions are all sent on **every** call. A chat therefore gets more expensive with each turn.\n\n### Cutting cost\n- Send less: trim history, retrieve fewer and shorter passages.\n- Ask for shorter output and set a maximum.\n- Use a smaller model for easy work and a large one only where needed.\n- Use **prompt caching** when the start of the prompt repeats, and batch processing for work that can wait.\n\n### Estimating\nState the assumptions: requests per day, tokens in and out, price. Then give a range and name the biggest driver. Measure real usage after launch; agents that loop can use many times the estimate.\n\nKeep a small table of cost per request for each feature and update it from the usage figures the API returns. When a change to a prompt or to retrieval is proposed, that table shows its price before it ships.\n\n### Common mistakes\n- Forgetting that history is resent each turn.\n- Counting words instead of tokens.\n- Ignoring output price.\n- Setting no maximum and no budget alarm.",
  example: { kind: "python",
      code: r`price_in, price_out = 3.0, 15.0
system, history, question, answer = 800, 0, 100, 250
total = 0
for turn in range(1, 5):
    sent = system + history + question
    cost = (sent * price_in + answer * price_out) / 1e6
    total += cost
    print(f'turn {turn}: input {sent} cost {cost:.5f}')
    history += question + answer
print('conversation', round(total, 5))`,
      output: "turn 1: input 900 cost 0.00645\nturn 2: input 1250 cost 0.00750\nturn 3: input 1600 cost 0.00855\nturn 4: input 1950 cost 0.00960\nconversation 0.0321",
      steps: ["Prices are made up, per million tokens.", "Each turn sends the system prompt, all earlier turns and the new question.", "The input grows although the question stays the same size.", "The later turns cost more than the first."] },
  practice: [
    { kind: "choice", prompt: "A chatbot’s cost per message keeps rising through a conversation. Why?",
      options: ["The earlier turns are sent again with every new message", "The model becomes slower as it learns about the user", "Output tokens are priced higher after the first few turns", "The provider raises the price for long running sessions"],
      answer: [0], why: "The interface has no memory, so history is resent." },
    { kind: "python", prompt: "Write `request_cost(in_tok, out_tok, price_in, price_out)` with prices per million tokens.",
      starter: r`def request_cost(in_tok, out_tok, price_in, price_out):
    return 0`,
      solution: r`def request_cost(in_tok, out_tok, price_in, price_out):
    return (in_tok * price_in + out_tok * price_out) / 1_000_000`,
      tests: r`assert request_cost(1_000_000, 0, 3, 15) == 3
assert abs(request_cost(2000, 500, 3, 15) - 0.0135) < 1e-12` },
    { kind: "python", prompt: "This estimates a conversation as if only the new question were sent each turn. Include the system prompt and history.", bug: true,
      starter: r`def input_tokens(system, turns):
    return sum(q for q, a in turns)`,
      solution: r`def input_tokens(system, turns):
    total = history = 0
    for q, a in turns:
        total += system + history + q
        history += q + a
    return total`,
      tests: r`assert input_tokens(10, [(5, 20), (5, 20)]) == 55
assert input_tokens(100, []) == 0` },
  ],
  held: { kind: "python", prompt: "A cache charges a tenth of the input price for the repeated prefix after the first request. Write `cached_input_cost(prefix, rest, n, price)` for n requests, price per million.",
      starter: r`def cached_input_cost(prefix, rest, n, price):
    return (prefix + rest) * n * price / 1e6`,
      solution: r`def cached_input_cost(prefix, rest, n, price):
    first = prefix + rest
    later = (prefix * 0.1 + rest) * (n - 1)
    return (first + later) * price / 1e6`,
      tests: r`assert abs(cached_input_cost(1_000_000, 0, 11, 1) - 2.0) < 1e-9
assert abs(cached_input_cost(0, 100, 2, 10) - 0.002) < 1e-12` },
  interview: [
    { q: "How would you reduce the cost of an LLM feature that is over budget?",
      weak: "Switch to the cheapest model.",
      strong: "Measure where the tokens go, then trim context, cap output, cache the stable prefix, route easy requests to a smaller model and batch what can wait, checking quality on an evaluation set after each change.",
      points: ["measure first", "trim, cache, route", "check quality"],
      followups: [["Which do you try first?", "The one with the biggest saving for least risk, usually caching and removing unused context."], ["How do you know quality held?", "Run the same evaluation set before and after and compare failures."], ["Usage doubled overnight.", "Check for loops and abuse, per-user limits and budget alerts."]] },
    { q: "Why are output tokens dearer than input tokens?",
      weak: "They are longer.",
      strong: "Output is generated one step at a time, each needing a full pass, while input can be processed in parallel.",
      points: ["one at a time", "input in parallel"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 9, Inference Optimization: cost and latency metrics", "date": "24 December 2026"},
});
