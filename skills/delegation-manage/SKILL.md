---
name: delegation-manage
description: "Create, update, pause, revoke, and inspect delegation policies in natural language. Converts user intent into safe onchain policy changes and previews writes before submitting them."
license: MIT
metadata:
  author: x-layer-hackathon
  version: "0.2.0"
  scope: lifecycle-management
---

# Delegation Manage

This skill is the human control surface for delegation policies.

## What It Does

- converts natural language into policy fields
- proposes safe defaults
- previews the onchain write before mutation
- creates, updates, pauses, revokes, and lists policies

## Required Behavior

- ask for confirmation before any onchain write
- show a policy preview or diff before submission
- use the registry as the source of truth
- keep the policy model simple and auditable

## Supported Commands

- create policy
- update policy
- pause policy
- revoke policy
- list policies
- show policy details

## Tool Contract

Use the MCP server as the only policy interface.

Read tools:

- `policy_get`
- `policy_list`
- `audit_list`
- `audit_get`
- `registry_status`

Write tools:

- `policy_create`
- `policy_update`
- `policy_pause`
- `policy_revoke`

Expected write result:

```json
{
  "transactionHash": "0x...",
  "status": "success",
  "registry": "0x...",
  "policyGate": "0x..."
}
```

## Write Flow

1. Parse the user request.
2. Convert it into policy fields.
3. Query the current policy if one exists.
4. Show a preview or diff.
5. Ask for explicit confirmation.
6. Submit the onchain transaction through the MCP server.
7. Surface the resulting transaction hash and policy summary.

## Safe Defaults

When the user does not specify details, default conservatively:

- narrow token allowlist
- narrow protocol allowlist
- low per-transaction cap
- low daily spend cap
- explicit expiry
- no sub-delegation unless requested

## Preview Contract

Before writing, show:

- owner wallet
- agent wallet
- token allowlist
- protocol allowlist
- allowed actions
- max amount per tx
- daily spend cap
- expiry
- sub-delegation flag

## Important Constraints

- never bypass `delegation-check`
- never store private keys in skill code
- never invent policy state outside the registry
- never perform hidden writes

## Example User Requests

- "Create a policy for my trading agent to swap only USDC and ETH on Uniswap, 200 USDC per trade, 500 USDC per day."
- "Pause the policy for agent wallet 0x..."
- "Show me what my agent spent today."

