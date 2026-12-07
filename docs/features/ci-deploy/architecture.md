# Slice 4 architecture: CI and GitHub Pages deploy

Requirements: [issue #1](https://github.com/DuduRPP/WorkbookV2/issues/1), revision 1. Matching [test-spec.md](test-spec.md). Architecture revision: 1. Depends on [slice 1](../content-core/architecture.md). Covers AC-8.

## Proposed design

**Review question.** What must pass before Pages publishes, and what triggers a publish?

```mermaid
flowchart TD
    accTitle: CI and deploy pipeline
    accDescr: A pull request or push runs the verify job. A push to main or a manual dispatch then builds the production site and deploys it to GitHub Pages only if verify passed.
    PR["Trigger · pull_request"] --> Ver["Job · verify"]
    Push["Trigger · push to main"] --> Ver
    Man["Trigger · workflow_dispatch"] --> Ver
    Ver --> Build["Job · build, upload Pages artifact"]
    Build --> Dep["Job · deploy-pages"]
    Dep --> Pages[("GitHub Pages · /WorkbookV2")]
    Ver -.->|failure| Stop["Stops · no deploy"]
    classDef logic fill:#ede9fe,stroke:#6d28d9,color:#2e1065
    classDef data fill:#dcfce7,stroke:#15803d,color:#143621
    classDef ui fill:#e0f2fe,stroke:#0369a1,color:#0c2d48
    class PR,Push,Man ui
    class Ver,Build,Dep,Stop logic
    class Pages data
```

| Symbol | Path and status | What to inspect |
| --- | --- | --- |
| `verify` | `.github/workflows/ci.yml` (existing, extended) | Runs `npm ci`, `lint`, `check`, `test`, `validate`, `build`, `build:fixture`. Runs on pull requests and pushes. |
| `build` and `deploy` | `.github/workflows/deploy.yml` (proposed) | Triggers `push` to `main` and `workflow_dispatch`. Needs `verify` logic repeated or called via `workflow_call`. Uses `actions/configure-pages`, `upload-pages-artifact`, `deploy-pages`. |
| Pages permissions | `deploy.yml` (proposed) | `pages: write`, `id-token: write`, `contents: read`. Concurrency group `pages`, no cancel of in-progress deploys. |
| Pages setting | Repository settings (external) | Source must be "GitHub Actions". The implementer reports it as a blocker if the repository setting cannot be read or set. |

- **Decisions.**
  - `ci.yml` becomes reusable (`workflow_call`) and `deploy.yml` calls it as a `needs` job. One definition of "quality checks".
  - The fixture build writes to a separate `outDir` so it never lands in the Pages artifact.
  - Deploy artifact is `dist/` from the production build, which uses the empty production content.
  - Node 26 and npm cache stay as in the current workflow. Actions stay pinned to the major versions already used.
  - Browser tests (Playwright) are added by slice 2 as an extra step in `verify`. Slice 4 leaves a clearly named step list so that edit is small.

## Application-wide impact

- The `main` branch gains a publish side effect. First deploy happens when the first slice reaches `main` if slice 4 is merged, so slice 4 merges after slice 1.
- Updates [docs/ci.md](../../ci.md) references to list the verification commands. No other shared contract changes.

## Implementation order

1. Extend `ci.yml` with `test`, `validate`, `build:fixture` and `workflow_call`.
2. Add `deploy.yml`.
3. Document the Pages setting in the README and authoring `checks` page.
