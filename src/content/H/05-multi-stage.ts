import { c } from '../schema';
export default c({
  title: "Multi-stage builds",
  depth: "conceptual",
  understand: {
    what: "Building in one stage and copying only the result into a clean final stage.",
    why: "Smaller images with fewer tools for an attacker.",
    how: "A builder stage compiles or installs; the final stage copies what is needed.",
    when: "When the build needs compilers or development packages.",
    misleads: "Small does not mean secure: the base still needs updates.",
  },
  interview: [{ q: "How would you shrink a 2 GB image?", weak: "Delete files at the end.",
    strong: "Slim base, multi-stage build, no development dependencies or caches, ignore data and notebooks. Deleting in a later layer does not shrink earlier ones.",
    points: ["stages", "later deletes do not help"] }],
  cards: [["What reaches the final image?", "Only what the last stage contains or copies."], ["Does rm in a later layer save space?", "No."]],
});
