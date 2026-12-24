import { c, r } from '../schema';
export default c({
  title: "Git basics",
  depth: "working",
  understand: {
    what: "Snapshots of a project: working files, staged changes, commits, branches and a remote.",
    why: "It is how work is shared and undone.",
    how: "status, add, commit, pull, push; diff before committing; restore for a file, revert to undo a shared commit.",
    when: "All code.",
    misleads: "Rewriting shared history breaks others. A deleted secret remains in history.",
    code: r`git status
git add -p
git commit -m "Fix rounding in totals"
git push`,
  },
  practice: [
    { kind: "choice", prompt: "A bad commit is on the shared main branch. What is safest?", options: ["git revert <commit>", "git reset --hard HEAD~1 and force push", "Delete the repository"], answer: [0], why: "Revert adds an inverse commit without rewriting history." },
  ],
  interview: [{ q: "How do you undo a commit already pushed?", weak: "reset and force push.",
    strong: "git revert makes a new commit that reverses it, keeping shared history intact.",
    points: ["revert not rewrite"] }],
  apply: [["Developer tools", "Team repositories."], ["Healthcare", "Audit of changes."], ["Education", "Recovering lost work."]],
  cards: [["What does the staging area do?", "Chooses what goes into the next commit."], ["fetch against pull?", "Download against download and merge."]],
});
