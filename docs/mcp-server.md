# MCP Decision

## Purpose

This document explains the MCP choice for Agent Delegation Registry:

- what kind of MCP we are building
- why we chose this shape
- how it differs from generic OKX MCP repos
- how it fits the registry, skill, and dashboard layers

## Decision Summary

We are building a **registry-first MCP server**.

That means:

- the MCP server reads policy state from `DelegationRegistry.sol`
- it previews policy decisions without changing state
- it can submit policy lifecycle mutations only when a signing key is available
- it does **not** become a separate source of truth
- it does **not** replace the contract or the Onchain OS skill

In short: the MCP layer is the conversational and automation surface for the registry, not the execution engine.

## Why We Chose This

### 1. Judges need a clear MCP story

For the hackathon, MCP is valuable when it gives agents or humans a useful interface to the project’s real primitive.
Our primitive is onchain delegation policy, so the MCP server should expose policy reads, validation previews, and audit reads.

### 2. The contract must remain authoritative

The registry contract is the source of truth.
If the MCP server duplicates policy logic, it creates drift and weakens the trust model.
So the MCP server should read from chain, write to chain, and avoid hidden business logic.

### 3. The project needs both read and write access patterns

Different users need different MCP behavior:

- an agent wants to ask “is this action allowed?”
- a human owner wants to create or update a policy
- a reviewer wants to inspect audit history

One server can serve all three if it is kept thin and contract-driven.

### 4. The app already has a dashboard

The web app covers the visual product experience.
The MCP server covers the assistant-driven experience.
That separation keeps the codebase clean and avoids turning the Next app into an API kitchen sink.

## What Kind of MCP This Is

This is **not** a market-data MCP.
This is **not** a generic DEX execution MCP.
This is **not** a wallet clone.

It is a **delegation policy MCP** with four jobs:

1. read policy state
2. simulate policy decisions
3. expose audit history
4. optionally submit policy writes with a signer

## What We Are Building

The current MCP package is [`mcp-server/`](../mcp-server).

It exposes tools such as:

- `policy_get`
- `policy_list`
- `policy_validate`
- `policy_create`
- `policy_update`
- `policy_pause`
- `policy_revoke`
- `audit_list`
- `audit_get`
- `registry_status`

The server is intentionally narrow.
It should help a client answer:

- what policy exists
- what would happen if an action were attempted
- what actions already happened
- how to mutate a policy safely

## What We Are Not Building

We are not building:

- an OKX exchange data feed
- a swap execution bot
- a bridge execution bot
- a wallet management replacement
- a second policy engine in parallel with the contract

Those can exist elsewhere in the ecosystem.
They are not the MCP layer this project needs.

## How This Differs From Generic OKX MCP Repos

### Generic OKX MCP repos

The common patterns in the OKX MCP ecosystem are:

- market data access
- DEX execution
- bridge execution
- wallet operations

Those are useful, but they solve a different problem.

### Our MCP server

Our server is about **policy control**:

- it reads `DelegationRegistry.sol`
- it validates proposed actions against policy
- it exposes audit state
- it can write policy changes when authorized

The difference is not cosmetic.
It changes the MCP server from a trading surface into a governance surface.

## Architecture Boundary

The division of responsibility is:

```text
User or agent
  -> MCP server
  -> DelegationRegistry.sol
  -> PolicyGate.sol
  -> execution or audit result
```

The important rule is:

- MCP can preview or mutate policy state
- skill can preflight a proposed action
- `PolicyGate` enforces approved execution onchain

So the MCP layer is useful, but it is not trusted to enforce policy by itself.

## Decision Process

This is the reasoning that led to the current design:

1. Identify the project primitive.
2. Keep policy truth onchain.
3. Make agent checks deterministic and readable.
4. Give humans an assistant-friendly interface.
5. Keep execution and policy management separate.
6. Avoid a generic MCP server that does not strengthen the demo.

That sequence led to a registry-first MCP package rather than a market-data or DEX-wrapper MCP.

## Integration Flow

### Read flow

1. A client asks the MCP server for policy data.
2. The MCP server reads the registry contract.
3. The response returns the policy and allowance snapshot.

### Validation flow

1. A client proposes an action.
2. The MCP server calls `validateAction()`.
3. The server returns approved or denied with a reason.

### Write flow

1. A human owner or trusted operator submits a policy mutation.
2. The MCP server submits the onchain transaction with a signing key.
3. The registry remains the source of truth.

## Why This Matters for the Hackathon

This MCP design improves the project in three ways:

- it gives the judges a clear assistant interface
- it keeps policy control grounded in the contract
- it supports both human and agent interactions without inventing another trust layer

That makes the MCP contribution understandable, auditable, and demoable.

## Related Docs

- [Architecture](./architecture.md)
- [Skill Integration](./skill-integration.md)
- [Contract Spec](./contract-spec.md)
- [MCP Research Note](./ref/mcp.md)
