# Onchain OS Skill Bundle

This folder packages the project-specific skill docs into a single bundle for the Onchain OS workflow.

## Contents

- [`manifest.json`](./manifest.json)
- `skills/delegation-check/SKILL.md`
- `skills/delegation-manage/SKILL.md`
- `skills/tool-map.md`
- `docs/skill-integration.md`
- `docs/skill-e2e.md`
- `docs/mcp-server.md`

## Purpose

Use this bundle when you want to:

- publish the skills into a plugin-store-style workflow
- hand the skill contract to a reviewer
- keep the skill layer aligned with the live MCP server

## How To Read It

- The manifest is the machine-readable summary.
- The README is the human-readable summary.
- The linked docs remain the canonical source of truth.

## Live Preview

The bundle is designed to be used with the live preview command in `mcp-server`:

```bash
cd mcp-server
pnpm preview:validate
```

You must provide `PREVIEW_AGENT_WALLET`, `PREVIEW_TOKEN`, `PREVIEW_TARGET`, `PREVIEW_ACTION_SELECTOR`, and `PREVIEW_AMOUNT` for a real run.
