import { c, r } from '../schema';
export default c({
  title: "Linting",
  depth: "conceptual",
  understand: {
    what: "Tools such as Ruff and mypy that find mistakes and enforce style without running the code.",
    why: "Cheap errors are caught before review.",
    how: "Run the formatter, linter and type checker locally and in CI with one shared configuration.",
    when: "On every project.",
    misleads: "Silencing warnings everywhere defeats the point; passing lint says nothing about behaviour.",
    code: r`ruff check . && ruff format --check . && mypy src`,
  },
  interview: [{ q: "What belongs in CI before tests?", weak: "Nothing.",
    strong: "Formatting, lint and type checks: they are fast and fail early, then tests run.",
    points: ["fast checks first", "shared config"] }],
  cards: [["Linter against formatter?", "Finds problems against rewrites layout."], ["What does a type checker catch?", "Wrong types before running."]],
});
