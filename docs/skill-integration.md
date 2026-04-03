# Skill Integration

## Objective

The project must use the Onchain OS ecosystem in a way that changes how agent execution works, not just how it is displayed.

The core integration points are:

- `okx-agentic-wallet` for the wallet surface and execution context
- `okx-dex-swap` for swap execution
- `okx-onchain-gateway` for simulation, broadcasting, and status tracking when raw transactions are needed
- `okx-security` as a supporting pre-flight layer for risky actions

## Skill Roles

### `delegation-check`

This skill runs before any execution tool.

Responsibilities:

- read the proposed action
- query the registry contract on X Layer
- return allow or deny
- produce a concise explanation for the user or the agent

Recommended response shape:

```json
{
  "approved": true,
  "reason": "Within daily spend cap",
  "remainingDailyAllowance": "147.00 USDC",
  "remainingTxAllowance": "200.00 USDC",
  "policyId": "0x..."
}
```

### `delegation-manage`

This skill is for policy creation and lifecycle management.

Responsibilities:

- convert natural language into policy fields
- propose safe defaults
- show a preview before writing to chain
- create, update, pause, revoke, and list policies

## Skill Flow

### Allowed action

1. Human or upstream agent requests an action.
2. `delegation-check` queries the registry.
3. Registry approves.
4. Execution skill proceeds.
5. Result is written to the audit trail.

### Blocked action

1. Human or upstream agent requests an action.
2. `delegation-check` queries the registry.
3. Registry denies.
4. The agent stops and explains the reason.
5. No execution call is made.

## MCP Surface

The MCP server should expose:

- `policy_get`
- `policy_list`
- `policy_create`
- `policy_update`
- `policy_pause`
- `policy_revoke`
- `audit_list`
- `audit_get`

## Prompt Contract

The assistant should always frame policy decisions in user-friendly language.

Examples:

- "Approved. This swap uses 32 USDC, leaving 468 USDC in today's cap."
- "Blocked. The policy only allows Uniswap and Aave, and this action targets a different protocol."
- "Blocked. The requested amount exceeds the per-transaction limit of 200 USDC."

## Integration Constraints

- Never let the execution skill run before `delegation-check`
- Never let MCP mutate policy state without the same validation as the skill
- Never store secrets or private keys in the skill server
- Keep the skill logic deterministic and auditable

## Suggested Onchain OS Usage

The minimum acceptable hackathon implementation should use:

- one wallet capability from `okx-agentic-wallet`
- one execution capability from `okx-dex-swap` or `okx-onchain-gateway`
- one supporting safety or status capability for inspection and audit

