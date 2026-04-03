# Contract Spec

## Purpose

`DelegationRegistry.sol` stores permission policies for an Agentic Wallet and exposes read and write functions for policy lifecycle management and action validation.

## Design Principles

- Keep the policy model simple enough to audit
- Use explicit allowlists instead of implicit trust
- Make policy changes and blocks observable through events
- Avoid storing unnecessary execution data onchain

## Policy Model

```solidity
struct DelegationPolicy {
    address owner;
    address agentWallet;
    address[] tokenAllowlist;
    address[] protocolAllowlist;
    uint256 maxAmountPerTx;
    uint256 dailySpendCap;
    uint256 currentDaySpend;
    uint256 lastResetTimestamp;
    bytes4[] allowedActions;
    uint256 validUntil;
    bool subDelegationAllowed;
    bool active;
}
```

## Storage Model

Recommended storage layout:

- `mapping(address => DelegationPolicy) policiesByAgent`
- `mapping(address => uint256[]) policyActionHistory`
- `mapping(bytes32 => bool) usedReceipts` for replay resistance if receipts are introduced
- `mapping(address => uint256) ownerNonce` for policy updates if signed messages are used

## Core Functions

### `createPolicy`

Creates a new policy for an agent wallet.

Inputs:

- owner
- agent wallet
- allowlists
- spend limits
- expiry
- active flag

Constraints:

- only one active policy per agent wallet in the MVP
- owner must match the signer
- policy must be valid on creation

### `updatePolicy`

Updates an existing policy.

Constraints:

- only the owner can update
- updates must preserve safety invariants
- policy changes should emit a full diff event where practical

### `pausePolicy`

Temporarily disables execution without deleting state.

### `revokePolicy`

Permanently disables the policy until recreated.

### `validateAction`

Checks whether a proposed action fits the policy.

Inputs:

- agent wallet
- token address
- protocol address
- amount
- action selector or action type
- timestamp

Checks:

- policy exists and is active
- policy is not expired
- token is allowlisted
- protocol is allowlisted
- action is allowed
- amount is within max per transaction
- daily spend does not exceed cap
- optional sub-delegation rules

Outputs:

- `approved`
- `reason`
- `remainingDailyAllowance`
- `remainingTxAllowance`

## Events

Recommended event set:

```solidity
event PolicyCreated(address indexed owner, address indexed agentWallet);
event PolicyUpdated(address indexed owner, address indexed agentWallet);
event PolicyPaused(address indexed owner, address indexed agentWallet);
event PolicyRevoked(address indexed owner, address indexed agentWallet);
event ActionValidated(address indexed agentWallet, bytes32 indexed actionHash, uint256 amount);
event ActionBlocked(address indexed agentWallet, bytes32 indexed actionHash, string reason);
event DailyCapReset(address indexed agentWallet, uint256 newDaySpend);
```

## Validation Rules

### Allowlist checks

- Token must be on the policy token allowlist
- Protocol must be on the protocol allowlist
- Action selector must be on the allowed action list

### Spending checks

- Per-tx amount must not exceed `maxAmountPerTx`
- Running daily spend must not exceed `dailySpendCap`
- Daily spend should reset on a fixed UTC boundary or a deterministic 24-hour window

### Time checks

- `validUntil` must be in the future
- optional future work can add weekday and session windows

## Audit Design

Every approved or denied action should be traceable through:

- the action hash
- the agent wallet
- the policy owner
- the reason string
- the timestamp

The audit trail should be queryable from both the MCP server and the dashboard.

## MVP Contract Scope

The first implementation should include:

- create
- update
- pause
- revoke
- validate
- events
- basic spend tracking

The first implementation should not include:

- NFT representations
- complex delegation graphs
- offchain signature aggregation
- multi-owner governance

