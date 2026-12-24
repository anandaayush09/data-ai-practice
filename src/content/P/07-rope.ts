import { c } from '../schema';
export default c({
  title: "RoPE",
  depth: "conceptual",
  understand: {
    what: "Rotary position embeddings rotate queries and keys so attention depends on relative position.",
    why: "Attention has no sense of order by itself.",
    how: "Pairs of dimensions are rotated by angles proportional to position, at different frequencies.",
    when: "Questions on modern transformer design.",
    misleads: "Longer context than trained is not free; it needs scaling and testing.",
  },
  interview: [{ q: "How does RoPE differ from learned position embeddings?", weak: "It is newer.",
    strong: "It rotates queries and keys inside attention instead of adding a vector to inputs, so scores depend on the offset and no table is learned.",
    points: ["rotation in attention", "relative"] }],
  cards: [["Does RoPE add parameters?", "No."], ["See also?", "The LLM subject lesson with the rotation exercise."]],
  more: "Your learning notes on RoPE.",
});
