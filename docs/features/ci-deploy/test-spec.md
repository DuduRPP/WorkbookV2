# Slice 4 test specification: CI and GitHub Pages deploy

Requirements: [issue #1](https://github.com/DuduRPP/WorkbookV2/issues/1), revision 1. Architecture: [architecture.md](architecture.md), revision 1. Test spec revision: 1.

## Scenarios

| Criterion | Scenario and setup | Action | Expected result | Level and owning test |
| --- | --- | --- | --- | --- |
| AC-8 | Both workflow files | Parse YAML in a test | `ci.yml` has `workflow_call` and `pull_request`. Its steps include lint, check, test, validate, build, build:fixture. | Unit, `tests/workflows.test.ts` |
| AC-8 | `deploy.yml` | Parse | Triggers are exactly `push` on `main` and `workflow_dispatch`. Deploy job `needs` the verify job. Permissions are `pages: write`, `id-token: write`, `contents: read`. | Unit, same file |
| AC-8 | Fixture build | `npm run build:fixture` | Writes outside `dist/`. `dist/` is untouched. | Integration, local command, recorded in PR |
| AC-8 | Draft PR on the slice branch | Push | `verify` runs and passes on GitHub. | CI evidence in PR |
| AC-8 | A deliberate failing test on a throwaway branch | Push | `verify` fails and the deploy job does not run. Not merged. | Manual, recorded by the implementer |
| AC-8 | After merge to `main` by the maintainer | Observe Actions | `deploy` runs and publishes `https://dudurpp.github.io/WorkbookV2/`. The home page loads and links work. | Manual post-merge check, reported by the maintainer |
| AC-8 | Manual dispatch on `main` | Run workflow | Deploy runs the same path. | Manual post-merge |

## Boundaries and fixtures

- GitHub Actions and Pages are external. They are verified only by the pushed branch run and the post-merge deploy. Local tests cover the file structure only.
- Required access: push to the repo, and Pages source set to "GitHub Actions" (maintainer action if the worker lacks permission).

## Test-first sequence

1. `tests/workflows.test.ts` for `ci.yml`. Fails: no `workflow_call` or missing steps. Passes after the edit.
2. `deploy.yml` tests. Fails: file missing.
3. Push and read the run.

## Exploratory and automated verification

- `npm run lint`, `check`, `test`, `build`, `build:fixture`, `validate`.
- Review the Actions run for the head commit and record the run URL.
