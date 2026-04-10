---
name: delegation-manage
description: "Use this skill to create, update, pause, revoke, and inspect delegation policies in natural language. It converts user intent into safe onchain policy changes and previews writes before submitting them."
license: MIT
metadata:
  author: x-layer-hackathon
  version: "0.1.0"
---

# Delegation Manage

This skill is the human control surface for delegation policies.

## Purpose

- convert natural language into policy fields
- propose safe defaults
- preview the onchain write before mutation
- create, update, pause, revoke, and list policies

## Required Behavior

- ask for confirmation before any onchain write
- show a preview of the policy diff
- use the registry as the source of truth
- keep the policy model simple and auditable

## Supported Commands

- create policy
- update policy
- pause policy
- revoke policy
- list policies
- show policy details

## Recommended Tooling

Use the MCP server tools:

- `policy_list`
- `policy_get`
- `policy_create`
- `policy_update`
- `policy_pause`
- `policy_revoke`
- `audit_list`

## Write Flow

1. Parse the user request.
2. Convert it into policy fields.
3. Show a preview.
4. Ask for explicit confirmation.
5. Submit the onchain transaction through the MCP server.
6. Surface the resulting transaction hash and policy summary.

## Safe Defaults

When the user does not specify details, default conservatively:

- narrow token allowlist
- narrow protocol allowlist
- low per-transaction cap
- low daily spend cap
- explicit expiry
- no sub-delegation unless requested

## Important Constraints

- never bypass `delegation-check`
- never store private keys in skill code
- never invent policy state outside the registry
- never perform hidden writes

## Example User Requests

- "Create a policy for my trading agent to swap only USDC and ETH on Uniswap, 200 USDC per trade, 500 USDC per day."
- "Pause the policy for agent wallet 0x..."
- "Show me what my agent spent today."
