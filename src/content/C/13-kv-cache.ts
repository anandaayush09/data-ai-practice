import { c, r } from '../schema';
export default c({
  title: "KV cache",
  depth: "conceptual",
  understand: {
    what: "Storing the attention keys and values of earlier tokens so they are not recomputed for each new token.",
    why: "It makes generation fast, and uses a lot of memory.",
    when: "Understanding serving speed, memory limits and prompt caching.",
    how: "Each new token computes only its own key and value and attends over the stored ones. Memory grows with layers, heads, sequence length and batch.",
    misleads: "A longer context is not free: cache memory grows with it and limits how many requests are served together.",
  },
  practice: [
    { kind: "python", prompt: "Write `kv_bytes(layers, heads, head_dim, tokens, batch=1, bytes_per=2)`: memory for keys and values.",
      starter: r`def kv_bytes(layers, heads, head_dim, tokens, batch=1, bytes_per=2):
    return tokens * bytes_per`,
      solution: r`def kv_bytes(layers, heads, head_dim, tokens, batch=1, bytes_per=2):
    return 2 * layers * heads * head_dim * tokens * batch * bytes_per`,
      tests: r`assert kv_bytes(32, 32, 128, 4096) == 2147483648
assert kv_bytes(1, 1, 1, 1) == 4` },
  ],
  interview: [{ q: "What is the KV cache?", weak: "A database of earlier answers.",
    strong: "The stored keys and values of previous tokens in a sequence, reused so each new token does not recompute attention inputs. It trades memory for speed and drives how many users a GPU can serve.",
    points: ["keys and values", "memory for speed", "limits batch size"] }],
  cards: [["Why two per layer?", "One for keys, one for values."], ["How does it relate to prompt caching?", "A shared prefix's computation can be reused across requests."]],
  more: "AI Systems Performance Engineering: inference.",
});
