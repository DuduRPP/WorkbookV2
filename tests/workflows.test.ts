import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { describe, expect, it } from "vitest";

describe("delivery workflows", () => {
  it("runs all checks and makes verification reusable", () => {
    const workflow = parse(readFileSync(".github/workflows/ci.yml", "utf8"));
    expect(workflow.on).toHaveProperty("workflow_call");
    const runs = workflow.jobs.verify.steps
      .map((step: { run?: string }) => step.run)
      .filter(Boolean)
      .join("\n");
    for (const command of [
      "npm run lint",
      "npm run check",
      "npm test",
      "npm run validate",
      "npm run build",
      "npm run build:fixture",
      "npm run test:e2e",
    ])
      expect(runs).toContain(command);
  });
  it("deploys only after the reusable checks on main or manual dispatch", () => {
    const workflow = parse(
      readFileSync(".github/workflows/deploy.yml", "utf8"),
    );
    expect(workflow.on.push.branches).toEqual(["main"]);
    expect(workflow.on).toHaveProperty("workflow_dispatch");
    expect(workflow.jobs.verify.uses).toBe("./.github/workflows/ci.yml");
    expect(workflow.jobs.build.needs).toBe("verify");
    expect(workflow.jobs.deploy.needs).toBe("build");
    expect(workflow.jobs.deploy.permissions).toMatchObject({
      pages: "write",
      "id-token": "write",
    });
  });
});
