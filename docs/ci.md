# Continuous integration

Look for existing app workflows and required checks. Extend the app’s pipeline with missing verification. If the app has no CI, create its own workflow, such as `.github/workflows/ci.yml`, using the project’s verification commands.

- Read the lockfile, build files, and project instructions. Install dependencies reproducibly and run the same commands in CI that developers run locally. Include the applicable build, lint, formatter check, static analysis such as type checking, and tests. Keep local exploratory browser checks in the test specification.
- Use a stable job name for the aggregate required check. Keep the job reporting a result on every relevant PR. A required step fails the job when its check fails.
- Check the run for the proposed PR commit (or GitHub’s corresponding merge commit). Address failed checks and wait for pending checks before marking the PR ready.

## Shamu template checks

The [template workflow](../.github/workflows/shamu-template-checks.yml) checks patch whitespace and local documentation links. In Shamu, it runs on pull requests, merge queues, and default-branch pushes. In a new project created from the template, the check job runs on the initial push that creates the default branch. Later events can appear as skipped entries in Actions. [GitHub push event](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#push)

The README badge reports the upstream Shamu workflow. Require your app’s own checks for app pull requests.

## Enforce the checks on GitHub

After the job runs once, require it in the ruleset or branch protection for each branch that receives feature PRs. Require a pull request and passing status checks. Select the project’s mandatory jobs and restrict bypass where permissions allow it. Before merging, verify the rule covers the PR’s actual base branch. Ask a maintainer with settings access to enable or verify the rule when needed.

Configure repository rules in the project’s own GitHub settings. If a target branch uses a merge queue, make sure every required workflow also runs on `merge_group`.

[GitHub rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets#require-status-checks-to-pass-before-merging) · [Required check troubleshooting](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/troubleshooting-required-status-checks)
