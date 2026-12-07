<p align="center">
  <img src="docs/assets/shamu-mascot.png" width="224" alt="Shamu, a smiling navy and cream orca with teal bubbles">
</p>

<h1 align="center">Shamu</h1>

<p align="center">A GitHub template for teams building features with Orca and coding agents.</p>

<p align="center">
  <a href="https://github.com/DuduRPP/shamu/actions/workflows/shamu-template-checks.yml"><img src="https://github.com/DuduRPP/shamu/actions/workflows/shamu-template-checks.yml/badge.svg?branch=main&amp;event=push" alt="Shamu template checks"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-086a6f" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://github.com/DuduRPP/shamu/generate"><strong>Use this template</strong></a>
  ·
  <a href="docs/workflow.md">Read the workflow</a>
</p>

## Quick start

Install Git, Orca, and Codex. Select **Use this template** on GitHub, or create and clone a private project with an authenticated GitHub CLI. [Orca installation](https://orca.dev/docs/install) · [Codex in Orca](https://orca.dev/docs/agents/codex) · [GitHub CLI reference](https://cli.github.com/manual/gh_repo_create)

```sh
gh repo create my-app --template DuduRPP/shamu --private --clone
cd my-app
```

1. Add your app’s install and verification commands to [`AGENTS.md`](AGENTS.md). Keep or set up CI for your app. [App and template CI](docs/ci.md)
2. Open the checkout in Orca and start Codex Chat at the project root.
3. Ask for your first feature.

> Develop Create Task.

For an existing project, bring in Shamu’s workflow files in a pull request and incorporate the relevant guidance into your existing `AGENTS.md`.


### Run WorkbookV2 locally

From the repository root, run these commands with Node.js 26 and npm.

```sh
npm ci
npm run dev
```

Run `npm run lint`, `npm run check`, and `npm run build` before submitting changes. The app uses Astro, React, strict TypeScript, Oxlint, Tailwind CSS, and shadcn/ui.

## How a feature moves

1. **Settle requirements.** The coordinator uses short question rounds to explore the app, user journeys, and failure cases before opening or reusing issues. For UI work, put reference images in `inspirations/` at the repo root or in the affected package. The interview asks which traits should guide the feature.
2. **Approve the design.** An agent prepares an architecture proposal with Mermaid diagrams mapped to planned files and symbols and a test specification in a separate Orca worktree. Approve both together in Orca before implementation starts. [Architecture template](templates/architecture.md) · [Test specification](templates/test-spec.md)
3. **Implement and verify.** Workers start in the assigned package when the work is contained there. They work test-first and record verified commits. Codex handles coordination and review, and Antigravity is available for frontend implementation. [Worker launches](docs/orca.md#choose-the-workers-starting-folder) · [Model routing](AGENTS.md#model-routing)
4. **Review on GitHub.** After independent review and required checks pass, Shamu updates the issue and marks the pull request ready. UI changes include one or two focused screenshots when available. You decide when to merge. [Maintainer handoff](docs/workflow.md#hand-off-for-maintainer-review)

## Optional frontend skills

Ask **“Install frontend skills in `client/`”** for a monorepo package or **“Install frontend skills in the project root”** for a flat app. The pack goes into the selected folder’s `.agents/skills/`. Then ask for a feature as usual. Shamu uses the pack for design direction, polish, usability checks, and browser verification. [Frontend pack install guide](docs/install-frontend-skills.md) · [Frontend workflow](docs/frontend-workflow.md)

## Reference

- [Feature progress](docs/progress.md) covers commits, issue updates, and GitHub Projects.
- [Orca coordination](docs/orca.md) covers worktrees, approval prompts, and supervised workers.
- [README maintenance](.agents/skills/readme-maintenance/SKILL.md) explains how to keep your project README in sync.

## License

[MIT](LICENSE)
