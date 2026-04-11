# Skill Tool Map

This document maps the project skills to the MCP server surface they depend on.
Use it as the source of truth when updating `SKILL.md` files.

## Shared Rules

- Skills never read contracts directly unless they are being implemented inside the MCP server.
- Skills never invent policy state.
- Skills always treat the registry contract as authoritative.
- Skills only call the MCP tools listed here.

## `delegation-check`

Purpose: pre-flight policy evaluation before execution.

Tools:

- `policy_validate`
- `policy_get`
- `registry_status`

Input shape:

- `agentWallet`
- `token`
- `target`
- `actionSelector`
- `amount`

Required output fields:

- `approved`
- `reason`
- `remainingDailyAllowance`
- `remainingTxAllowance`
- `registry`
- `policyGate`

Decision rule:

- `approved = true` means execution may proceed to `PolicyGate.executeIfAllowed`
- `approved = false` means execution must stop

## `delegation-manage`

Purpose: policy lifecycle management.

Tools:

- `policy_get`
- `policy_list`
- `policy_create`
- `policy_update`
- `policy_pause`
- `policy_revoke`
- `audit_list`
- `audit_get`
- `registry_status`

Input shape:

- `owner`
- `agentWallet`
- `tokenAllowlist`
- `protocolAllowlist`
- `allowedActions`
- `maxAmountPerTx`
- `dailySpendCap`
- `validUntil`
- `subDelegationAllowed`

Required output fields:

- `transactionHash` for writes
- `status`
- `registry`
- `policyGate`

Write rule:

- preview first
- request explicit confirmation
- then submit the write

## Suggested Flow

```text
delegation-check -> policy_validate -> PolicyGate.executeIfAllowed
delegation-manage -> policy_get/policy_list -> preview -> confirm -> policy_create/update/pause/revoke
```

