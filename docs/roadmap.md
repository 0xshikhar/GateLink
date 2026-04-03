# Roadmap

## Delivery Strategy

Build the project in the order that de-risks the submission fastest.

## Phase 1: Contract First

Goal: prove the registry can represent and validate a policy.

Deliverables:

- `DelegationRegistry.sol`
- tests for allowlist and spend limit logic
- deploy script for X Layer testnet
- verified contract address placeholder in docs

Exit criteria:

- a policy can be created
- a valid action passes
- an invalid action fails with a reason

## Phase 2: Skill Wiring

Goal: make the agent consult the registry before execution.

Deliverables:

- `delegation-check`
- `delegation-manage`
- typed response contract for allow/deny
- basic command routing from natural language

Exit criteria:

- the skill can block at least one out-of-bounds action
- the agent can explain the block clearly

## Phase 3: MCP Server

Goal: allow any MCP-compatible assistant to query and manage policies.

Deliverables:

- policy read tools
- policy update tools
- audit read tools
- simple auth gating

Exit criteria:

- policy state is visible through MCP
- policy updates flow through the same validation path

## Phase 4: Dashboard

Goal: present the product to judges without requiring a CLI.

Deliverables:

- policy summary
- spend meter
- action history
- pause and revoke controls

Exit criteria:

- the whole policy lifecycle can be demonstrated in a browser

## Phase 5: Demo Hardening

Goal: make the submission easy to understand in under 3 minutes.

Deliverables:

- scripted demo flow
- README with architecture and deployment details
- short video
- X post draft

Exit criteria:

- the flow is easy to explain
- the failure case is visible and understandable

## Hackathon Scope Cut Line

If time is tight, ship in this order:

1. contract
2. skill check
3. MCP read tools
4. minimal dashboard
5. manage tools

Drop only non-essential polish, not the core enforcement flow.

## Risks to Watch

- policy bypass if execution tools are called directly
- unclear chain support or RPC setup
- overbuilding the dashboard before the contract is stable
- weak explainability for blocked actions

