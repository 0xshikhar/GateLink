import { registryToolNames } from "../src/server";

const expectedTools = [
  "policy_get",
  "policy_list",
  "policy_validate",
  "policy_create",
  "policy_update",
  "policy_pause",
  "policy_revoke",
  "audit_list",
  "audit_get",
  "registry_status",
] as const;

function main() {
  const actual = [...registryToolNames];
  const missing = expectedTools.filter((tool) => !actual.includes(tool));
  const extra = actual.filter((tool) => !expectedTools.includes(tool as (typeof expectedTools)[number]));

  if (missing.length || extra.length) {
    throw new Error(`Skill tool map mismatch. Missing: ${missing.join(", ") || "none"}; Extra: ${extra.join(", ") || "none"}`);
  }

  console.log("Skill tool map matches the live MCP tool surface.");
}

main();
