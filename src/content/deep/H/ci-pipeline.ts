import { d, r } from '../../schema';
export default d({
  teach: "**Continuous integration** runs checks automatically on every change, so problems are found before they are merged.\n\n### A typical pipeline\n1. Get the code and set up the language.\n2. Install pinned dependencies, with a cache.\n3. Lint and type check, which take seconds.\n4. Unit tests, then integration tests.\n5. Build the image once.\n6. Publish it, then deploy to staging.\n\nFast checks come first, so a failure is reported early.\n\n### In GitHub Actions\nA **workflow** is triggered by events such as a pull request. It holds **jobs**, which run in parallel unless one `needs` another, and each job is a series of **steps** on a fresh machine called a runner.\n\n### Gates\nRequire the checks to pass and a review before merging. A check that can be skipped whenever it is inconvenient is not a gate.\n\n### Build once\nDeploy the **same** image to staging and production. Rebuilding for production can pull different versions and ship something never tested.\n\n### Secrets and safety\nStore credentials in the platform's secret store, give the workflow only the permissions it needs, and be careful with code from forks and third-party actions; pin them.\n\n### For model-based features\nAdd a small evaluation set to the pipeline, with thresholds, so that a prompt change that lowers quality is caught like any other bug.\n\n### Keeping it trusted\nA pipeline people ignore is worse than none. Keep it fast, fix or quarantine flaky tests quickly, and make failures easy to read, with the failing step and message at the top. Review the pipeline file with the same care as code, because it holds your credentials and decides what ships.\n\n### Common mistakes\n- A pipeline that takes so long people stop waiting.\n- Ignoring flaky tests.\n- Printing secrets in logs.\n- Deploying something different from what was tested.",
  example: { kind: "python",
      code: r`pipeline = [('lint', True), ('unit tests', True), ('integration', False), ('build image', True), ('deploy', True)]
for i, (name, passed) in enumerate(pipeline):
    print(f"{name:<12} {'pass' if passed else 'FAIL'}")
    if not passed:
        print('skipped:', [n for n, _ in pipeline[i + 1:]])
        break`,
      output: "lint         pass\nunit tests   pass\nintegration  FAIL\nskipped: ['build image', 'deploy']",
      steps: ["Steps run in order, cheap ones first.", "Each step must pass for the next to run.", "A failing integration test stops the run.", "Nothing is built or deployed from a broken change."] },
  practice: [
    { kind: "choice", prompt: "Why build the image once and promote it, rather than build again for production?",
      options: ["So that what reaches production is exactly the thing that was tested", "So that the second build does not use up any of the storage space", "So that production never needs any configuration of its own at all", "So that the tests can be skipped when a release is in a great hurry"],
      answer: [0], why: "A rebuild can differ." },
    { kind: "python", prompt: "Write `can_merge(checks, approvals)`: true only when every check is `\"success\"`, there is at least one check, and approvals is at least 1.",
      starter: r`def can_merge(checks, approvals):
    return True`,
      solution: r`def can_merge(checks, approvals):
    return bool(checks) and all(v == 'success' for v in checks.values()) and approvals >= 1`,
      tests: r`assert can_merge({'t': 'success'}, 1)
assert not can_merge({}, 1)
assert not can_merge({'t': 'success', 'l': 'failure'}, 2)
assert not can_merge({'t': 'skipped'}, 1)
assert not can_merge({'t': 'success'}, 0)` },
    { kind: "python", prompt: "This gate passes a change whose evaluation score fell. Fix `passes`: each metric must be at least the baseline minus `slack`.", bug: true,
      starter: r`def passes(scores, baseline, slack):
    return sum(scores.values()) >= sum(baseline.values()) - slack`,
      solution: r`def passes(scores, baseline, slack):
    return all(scores.get(k, 0) >= v - slack for k, v in baseline.items())`,
      tests: r`base = {'accuracy': 0.9, 'safety': 0.99}
assert passes({'accuracy': 0.89, 'safety': 0.99}, base, 0.02)
assert not passes({'accuracy': 0.99, 'safety': 0.95}, base, 0.02)
assert not passes({'accuracy': 0.95}, base, 0.02)` },
  ],
  held: { kind: "python", prompt: "Write `waves(jobs)`: `jobs` maps a job to the jobs it needs. Return lists of jobs that can run in parallel, each list sorted.",
      starter: r`def waves(jobs):
    return [sorted(jobs)]`,
      solution: r`def waves(jobs):
    done, out = set(), []
    while len(done) < len(jobs):
        ready = sorted(j for j, needs in jobs.items() if j not in done and set(needs) <= done)
        if not ready:
            raise ValueError('cycle')
        out.append(ready)
        done |= set(ready)
    return out`,
      tests: r`j = {'lint': [], 'test': [], 'build': ['lint', 'test'], 'deploy': ['build']}
assert waves(j) == [['lint', 'test'], ['build'], ['deploy']]` },
  interview: [
    { q: "Describe a CI/CD pipeline you would set up for a small Python service.",
      weak: "It runs the tests.",
      strong: "On each pull request: install with cache, lint, type check, tests. On merge: build one image tagged with the commit, deploy to staging, smoke test, then promote the same image with approval, and keep the previous one for rollback.",
      points: ["checks on pull request", "one image promoted", "rollback path"],
      followups: [["The pipeline takes thirty minutes.", "Measure the steps, cache dependencies, run jobs in parallel and move the slowest tests to a later stage."], ["A release must go out and a test is flaky.", "Do not silently skip it: confirm it is flaky, record the decision and fix or quarantine it with an owner."], ["What changes for a model feature?", "An evaluation set with thresholds, pinned model and prompt versions, and monitoring after release."]] },
    { q: "What should block a merge?",
      weak: "Nothing, to move fast.",
      strong: "Failing tests, lint or type errors, evaluation below threshold, and no review. Advisory checks report without blocking.",
      points: ["failing checks", "review"] },
  ],
  checked: {"source": "GitHub documentation: Understanding GitHub Actions", "url": "https://docs.github.com/en/actions/get-started/understand-github-actions", "date": "24 December 2026"},
});
