# Project Structure

This document defines the folders and files we will create when implementation starts.
It also explains where specific details should live so the repo does not become a pile of unlabeled code.

## Root Layout

```text
agent-delegration-registry/
  README.md
  docs/
  contracts/
  app/
  packages/
  scripts/
  test/
  deployment/
  .env.example
  .gitignore
  package.json or pnpm-workspace.yaml
  tsconfig.json
  foundry.toml
```

## Folder Responsibilities

### `docs/`

Project planning, design decisions, and submission material.

Put here:

- architecture
- contract spec
- skill integration notes
- API spec
- roadmap
- demo script
- README outline
- open questions
- final reasoning for judge-facing claims

### `contracts/`

All Solidity code.

Expected files:

- `contracts/src/DelegationRegistry.sol`
- `contracts/src/PolicyGate.sol`
- `contracts/test/DelegationRegistry.t.sol`
- `contracts/script/Deploy.s.sol`
- `contracts/remappings.txt`

Put here:

- registry state and validation logic
- enforcement proxy logic
- Foundry tests
- deployment scripts

### `app/`

Human-facing product surface.

Expected files:

- `app/src/pages` or `app/src/app`
- `app/src/components`
- `app/src/lib`
- `app/src/hooks`
- `app/src/types`

Put here:

- dashboard UI
- policy summary
- audit history view
- create/update/revoke forms

### `packages/`

Shared code used by multiple surfaces.

Possible packages:

- `packages/shared-types`
- `packages/policy-sdk`
- `packages/skill-client`
- `packages/mcp-tools`

Put here:

- shared schemas
- formatting helpers
- API clients
- constants used by both app and server

### `scripts/`

Utility scripts that are not part of the runtime product.

Expected files:

- `scripts/deploy.ts`
- `scripts/seed-demo-policy.ts`
- `scripts/export-audit.ts`
- `scripts/verify-contract.ts`

Put here:

- repeatable setup commands
- test data seeding
- demo preparation
- one-off deployment helpers

### `test/`

Integration and end-to-end tests that sit outside the contract unit tests.

Expected files:

- `test/policy-flow.spec.ts`
- `test/mcp-flow.spec.ts`
- `test/demo-flow.spec.ts`

Put here:

- policy lifecycle tests
- skill routing tests
- blocked vs allowed execution tests

### `deployment/`

Deployment artifacts and chain addresses.

Expected files:

- `deployment/xlayer-testnet.json`
- `deployment/xlayer-mainnet.json`
- `deployment/addresses.md`
- `deployment/verified-contracts.md`

Put here:

- contract addresses
- chain IDs
- deployment timestamps
- verification links

## Where To Put Details

Use this rule to avoid duplication:

- If it is about the problem or product story, put it in `docs/info.md`
- If it is about system behavior, put it in `docs/architecture.md`
- If it is about Solidity state or functions, put it in `docs/contract-spec.md`
- If it is about agent or MCP routing, put it in `docs/skill-integration.md`
- If it is about endpoints, put it in `docs/api-spec.md`
- If it is about build order, put it in `docs/roadmap.md`
- If it is about demo flow, put it in `docs/demo-plan.md`
- If it is about final submission text, put it in `README.md` and `docs/readme-outline.md`
- If it is about deployment addresses or chain info, put it in `deployment/`

## Minimal First Build

The first implementation pass should create only:

- contract files
- tests
- skill server skeleton
- MCP server skeleton
- deployment placeholders
- README

Do not build the full dashboard before the contract and policy gate are stable.

