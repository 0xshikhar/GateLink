# API Spec

## Purpose

The API sits between the registry contract, the skill layer, the dashboard, and any local automation.

It should remain thin and mostly read/write policy metadata, not duplicate onchain truth.

## API Principles

- Onchain state is authoritative
- API responses should be derived from contract state plus indexed events
- Policy mutations must emit onchain transactions
- Reads may be cached, but cache state must not be treated as final

## Proposed Endpoints

### `GET /health`

Returns service status.

### `GET /policies`

Lists policies for the current user or filtered by agent wallet.

### `GET /policies/:agentWallet`

Returns the active policy and a computed summary.

### `POST /policies`

Creates a new policy draft and submits the onchain transaction.

### `PATCH /policies/:agentWallet`

Updates the policy.

### `POST /policies/:agentWallet/pause`

Pauses the policy.

### `POST /policies/:agentWallet/revoke`

Revokes the policy.

### `POST /validate`

Checks whether an action is allowed.

This endpoint is useful for:

- dashboard preview
- agent pre-flight checks
- MCP-backed policy simulation

### `GET /audit`

Returns recent policy and action events.

### `GET /audit/:agentWallet`

Returns the audit trail for a single agent wallet.

## Validation Request Shape

```json
{
  "agentWallet": "0x...",
  "token": "0x...",
  "protocol": "0x...",
  "amount": "200000000000000000",
  "action": "swap",
  "chainId": 196
}
```

## Validation Response Shape

```json
{
  "approved": false,
  "reason": "Daily cap exceeded",
  "remainingDailyAllowance": "147.00",
  "remainingTxAllowance": "200.00",
  "policyActive": true,
  "policyExpiresAt": 1767225600
}
```

## Indexing Strategy

The simplest implementation can read direct contract state and events.

If indexing is needed later, add:

- contract event ingestion
- a lightweight event store
- optional block range backfill

## Authorization

Only the policy owner or an approved operator may mutate policy state.
Read endpoints can be public if they only expose non-sensitive policy fields.

