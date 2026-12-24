import { c } from '../schema';
export default c({
  title: "Model registry",
  depth: "conceptual",
  understand: {
    what: "A catalogue of model versions with their stage, owner and history.",
    why: "It separates training a model from deciding to use it, and makes rollback a one-step change.",
    how: "Register a candidate, attach its evaluation, approve it, and point serving at an alias rather than a file.",
    when: "When more than one model version can be live.",
    misleads: "A registry without approval rules is only a folder.",
  },
  interview: [{ q: "How do you promote a model to production?", weak: "Copy the file to the server.",
    strong: "Register it with its evaluation, compare with the current one on the same test data, get approval, move the alias, watch, and keep the previous version ready.",
    points: ["same test data", "approval and alias", "rollback"] }],
  cards: [["Why serve by alias?", "Switching and rolling back need no code change."], ["What travels with a registered model?", "Its evaluation and lineage."]],
  more: "MLflow Model Registry documentation.",
});
