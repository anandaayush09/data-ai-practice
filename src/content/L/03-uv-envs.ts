import { c, r } from '../schema';
export default c({
  title: "uv and environments",
  depth: "working",
  understand: {
    what: "A separate set of packages per project, described by a file and locked to exact versions.",
    why: "It works on your machine and on others.",
    how: "uv init, uv add, commit pyproject.toml and uv.lock, uv sync to reproduce, uv run to execute.",
    when: "Every Python project.",
    misleads: "Installing globally hides missing dependencies until someone else runs it.",
    code: r`uv init app
cd app
uv add fastapi
uv add --dev pytest
uv run pytest
uv sync`,
  },
  practice: [
    { kind: "choice", prompt: "Which files belong in git?", options: ["pyproject.toml and uv.lock", "The whole .venv folder with its packages", ".env with API keys"], answer: [0], why: "The environment is rebuilt from the two files; secrets never go in." },
  ],
  interview: [{ q: "Why commit a lock file?", weak: "It is not needed.",
    strong: "It pins every dependency version, so CI and teammates get the same environment.",
    points: ["reproducible"] }],
  apply: [["Developer tools", "CI installs."], ["Healthcare", "Validated environments."], ["Education", "Sharing assignments."]],
  cards: [["pyproject against lock file?", "What you ask for against exactly what was resolved."], ["Command to recreate the environment?", "uv sync."]],
  more: "uv documentation: projects.",
});
