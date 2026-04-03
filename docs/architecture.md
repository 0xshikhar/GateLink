# Architecture

## Summary

Agent Delegation Registry is a permission layer for autonomous wallets.
It gives a human owner a way to publish scoped, revocable rules for an Agentic Wallet and lets any agent or tool check those rules before execution.

The project has four main surfaces:

- Onchain policy registry on X Layer
- Onchain OS skill for pre-execution checks and policy management
- MCP server for conversational access and automation
- Minimal dashboard for humans to inspect policy state and audit logs

## Goals

- Bound agent behavior with explicit user-defined permissions
- Keep policy state onchain and auditable
- Make the agent explain allow/deny decisions in plain language
- Use X Layer as the primary deployment chain
- Integrate with at least one core Onchain OS skill module

## Non-Goals

- Replacing OKX Agentic Wallet security
- Building a general purpose wallet UI
- Supporting every chain on day one
- Creating a full permission standard for all ecosystems

## System Diagram

```mermaid
flowchart LR
  User[Human owner] -->|creates policy| UI[Dashboard or MCP]
  UI -->|writes policy| REG[DelegationRegistry.sol on X Layer]
  User -->|authorizes agent wallet| AW[OKX Agentic Wallet]
  AW --> AG[Agent runtime]
  AG -->|pre-flight query| SKILL[delegation-check skill]
  SKILL -->|reads policy| REG
  REG -->|allow / deny + reason| SKILL
  SKILL -->|approved context| EXEC[Onchain OS execution skill]
  SKILL -->|blocked response| AG
  EXEC -->|tx hash / result| REG
  REG --> AUD[Audit log + event stream]
  AUD --> DASH[Dashboard]
  AUD --> MCP[MCP server]
```

## Core Components

### 1. `DelegationRegistry.sol`

The registry stores the policy and audit metadata.
It is intentionally small and opinionated:

- policy ownership is tied to a human wallet
- a policy is bound to a specific Agentic Wallet address
- checks are deterministic and onchain-verifiable
- revocation is immediate

### 2. `delegation-check` skill

This is the enforcement entry point for agents.
It receives a proposed action, calls the registry, and returns either:

- approved, with remaining allowance and execution context
- denied, with a human readable reason

### 3. `delegation-manage` skill

This is the natural-language control surface for humans.
It creates, updates, pauses, and revokes policies.

### 4. MCP server

The MCP layer exposes policy reads, audit views, and controlled updates to any compatible assistant.
This makes the project usable from chat, IDE, or agent workflows.

### 5. Dashboard

The dashboard is deliberately minimal.
It exists to show:

- current policy status
- spend consumed vs remaining
- recent allowed and blocked actions
- revocation and pause controls

## Trust Boundaries

- The registry contract is the source of truth for policy state.
- The agent runtime is not trusted to self-enforce.
- The skill layer must always query the registry before execution.
- The MCP server is a convenience interface and must not bypass the registry.

## Enforcement Model

Hackathon version:

- The registry is a pre-flight policy gate
- The agent must call the skill before using execution tools
- Any bypass is visible in the audit trail

Post-hackathon direction:

- Move checks deeper into execution flow
- Integrate with wallet validation or transaction validation hooks
- Make the registry a harder enforcement point, not only a policy oracle

## Primary Data Flow

1. Human creates a policy for an Agentic Wallet.
2. Policy is stored onchain.
3. Agent receives a task from a human or another agent.
4. Agent sends the proposed action to `delegation-check`.
5. Skill reads policy and computes allowance.
6. If approved, the agent continues through the Onchain OS execution flow.
7. If denied, the agent explains why and stops.
8. Execution results and audit events are appended to the registry.

## Recommended Tech Stack

- Solidity for the registry contract
- Foundry for tests and deployment
- TypeScript for the skill server and MCP server
- Next.js or similar for the dashboard
- X Layer testnet first, then mainnet verification for submission

## Security Principles

- Default deny
- Least privilege by policy design
- Explicit revocation
- Transparent audit logs
- No secret policy logic in the agent runtime

