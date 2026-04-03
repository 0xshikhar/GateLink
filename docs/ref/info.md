
## Canonical Docs

The working plan now lives in:

- [Docs Index](./README.md)
- [Architecture](./architecture.md)
- [Contract Spec](./contract-spec.md)
- [Skill Integration](./skill-integration.md)
- [API Spec](./api-spec.md)
- [Roadmap](./roadmap.md)
- [Demo Plan](./demo-plan.md)

Use this file as the project rationale and research note. Use the linked docs as the implementation source of truth.

Onchain Agent Delegation Registry (most needed)
What it is: A smart contract + Onchain OS skill that lets a human user define scoped, revocable permissions for their agent wallet. Think: “My agent can swap up to $500/day on Uniswap, use Aave only for lending, and cannot touch cold wallet funds.” These rules are stored onchain, signed, and checkable by any protocol.
Why it lasts: This is literally described as “the missing infrastructure layer” by multiple 2026 researchers.  Right now every team building agents has to build their own ad-hoc permission system. This would be a shared primitive — like ERC-20 was for tokens.
Hackathon fit: Mandatory Agentic Wallet + Onchain OS skill usage + X Layer deployment + novel use case + MCP integration. Strong candidate for Best MCP Integration or Most Innovative. You’d likely get PR attention from OKX because it complements their whole Onchain OS narrative.

This is a genuinely important finding. Let me break it down completely.

***

## The confirmed gap: No scoped delegation exists

After going through all official OKX docs, this is what the Agentic Wallet **actually has**:[1][2][3]

- TEE-secured private key storage
- Risk simulation + blacklist blocking before every tx
- Multi-chain execution across ~20 chains
- Up to 50 sub-wallets per account
- Zero gas on X Layer
- Natural language instruction execution

What it **does NOT have**:[2][3][4][1]

- Spend limits per day/week/session (the $500/day cap you'd want to give your trading agent)
- Protocol whitelists ("only interact with Uniswap and Aave, nothing else")
- Token whitelists ("only trade ETH, USDC, OKB")
- Time-bounded permissions ("active only Mon–Fri 9am–5pm")
- Action-type restrictions ("can swap but cannot transfer to external wallets")
- Multi-sig approval thresholds ("any tx >$1000 requires human confirmation")
- Delegation chains ("agent A can delegate a subset of its permissions to agent B")
- Revocable permission receipts stored onchain

The security that exists is OKX's **platform-level risk scoring** — a black-box system that blocks obviously malicious transactions.  That is fundamentally different from **user-defined, programmable, onchain-verifiable permissions**. Right now a user literally just "authorizes the agent to complete transactions autonomously without user confirmation for each transaction."  It's all or nothing.[4][5]

***

## Why this is a serious infrastructure gap

Think of it this way. You have three different agents you might deploy:

| Agent | What you want it to do | What Agentic Wallet gives you today |
|---|---|---|
| DCA bot | Swap max $50/day into ETH, nothing else | Full wallet access, all or nothing [1][4] |
| Treasury manager | Use Aave for lending only, no withdrawals to external | Full wallet access, all or nothing [2] |
| Sub-agent hired via A2A | Execute one approved trade, then permissions expire | Full wallet access, permanent until revoked [2] |

The only layer between those agents and your entire wallet is OKX's own risk engine — which you don't control, can't customize, and doesn't reflect your business logic.[5][4]

***

## The Agent Delegation Registry — Full Architecture

### Core concept

A **smart contract on X Layer** that stores signed, structured permission policies, and an **Onchain OS Skill** that any agent can call to check if a proposed action is within its allowed scope before executing. The policy lives onchain. The check is trustless. Revocation is instant.

### How it works — the full flow

```
Human owner
    │
    ▼
Creates a DelegationPolicy NFT (or mapping)
    • Token allowlist: [ETH, USDC, OKB]
    • Protocol allowlist: [Uniswap router, Aave v3]
    • Max spend/tx: 200 USDC
    • Daily cap: 500 USDC
    • Time window: valid until Unix timestamp T
    • Action types: [swap, lend] — no [transfer, bridge, approve new contract]
    • Sub-delegation: disabled
    │
    ▼
Policy is stored onchain on X Layer
Policy ID is linked to the Agentic Wallet address
    │
    ▼
Agent (via Onchain OS Skill: checkDelegation)
    receives user instruction: "Swap 300 USDC for ETH"
    │
    ▼
Skill calls Registry contract:
  validateAction(agentWallet, action, amount, targetProtocol)
    │
    ├─ Returns: APPROVED → agent executes via Onchain OS trade skill
    │
    └─ Returns: DENIED (exceeds daily cap) → agent responds in natural language
       "Your daily cap is 500 USDC and you've used 350 today. This action would exceed it."
    │
    ▼
Execution receipt written back to Registry
    • Running spend total updated
    • Tx hash logged against policy
    │
    ▼
Human can monitor, pause, update, or revoke policy at any time
```

### Smart contract design (3 core components)

**1. `DelegationRegistry.sol`** — the core contract on X Layer
```
struct DelegationPolicy {
    address owner;           // human wallet
    address agentWallet;     // OKX Agentic Wallet address
    address[] tokenAllowlist;
    address[] protocolAllowlist;
    uint256 maxAmountPerTx;
    uint256 dailySpendCap;
    uint256 currentDaySpend;
    uint256 lastResetTimestamp;
    bytes4[] allowedActions;  // function selectors
    uint256 validUntil;
    bool subDelegationAllowed;
    bool active;
}

mapping(address => DelegationPolicy) public policies;
mapping(address => uint256[]) public txLog; // spend history per agent
```

**2. `validateAction()` function** — called by the Onchain OS skill
- Takes: agentWallet, targetToken, targetProtocol, amount, actionType
- Checks: allowlist membership, daily cap, time window, action type
- Updates: running daily spend counter
- Emits: `ActionValidated(agentWallet, txHash, amount, timestamp)`
- Returns: bool + reason string (human readable for agent to explain to user)

**3. `PolicyManager` events** — for auditability
- `PolicyCreated`, `PolicyUpdated`, `PolicyRevoked`, `DailyCapReset`, `ActionBlocked`

### The Onchain OS Skill layer

Two skills published to the Onchain OS Plugin Store:

**`delegation-check` skill** — called before any execution skill
```
Input: proposed action details
→ Queries DelegationRegistry.validateAction()
→ Returns: approved / denied + reason + remaining headroom
→ If approved: passes context to execution skill
→ If denied: returns plain language explanation to user
```

**`delegation-manage` skill** — for the human owner to manage policies
```
Natural language commands:
"Set my trading agent to a max $100/day on Uniswap only"
"Revoke all permissions for agent wallet 0x..."
"Show me what my agent has spent this week"
"Extend my DCA agent's permissions for another 30 days"
```

### MCP server integration
The Registry also runs as an MCP server endpoint. Any Claude/Cursor/OpenClaw session can:
- Install the skill with one command
- Query delegation status inline
- Modify policies through conversation
- Get a human-readable audit log of what the agent did and why it was allowed

***

## Why this specifically wins on the scoring rubric

| Judging criterion (25% each) | How this project scores |
|---|---|
| **Onchain OS/Uniswap integration & innovation** | Novel Onchain OS skill with direct Registry contract interaction — not just wrapping existing tools, actually extending the ecosystem's capability layer |
| **X Layer ecosystem integration** | Contract deployed on X Layer, zero-gas checks enable high-frequency pre-flight validation that would be uneconomical on mainnet ETH |
| **AI interactive experience** | Natural language policy creation + agent explains in plain English why an action was blocked — "You've hit your daily cap, 147 USDC remaining resets at midnight" |
| **Product completeness** | Full stack: contract + skill + MCP server + dashboard UI + demo with real txns |

Special prizes it contests:
- **Best MCP Integration** — Registry + Skill + MCP server is exactly this
- **Most Innovative** (Skills Arena) — Permission primitives for agents don't exist on Onchain OS today[1][2]

***

## Competitive moat analysis

### Why it won't be a one-off hackathon project

1. **Every agent project that comes after needs this.** DCA bots, treasury managers, yield routers, A2A protocols — all of them hit the "all-or-nothing permission" wall. Your contract becomes a dependency.[4][1]

2. **OKX has strong incentive to adopt or integrate it natively.** The Agentic Wallet docs say "purpose-built for autonomous operation"  but the missing piece is programmable limits. This is the natural v2 of their wallet product. If you build it well, there's a real collaboration path.[3]

3. **It's chain-agnostic at the logic layer.** The Registry pattern can be deployed to any EVM chain. X Layer is the primary deployment (zero gas = free policy checks), but the same contracts work on Ethereum, Base, Arbitrum.[2]

4. **EIP/ERC path.** This is the kind of primitive that, if it gains traction, becomes a standard proposal. There's no existing ERC specifically for agent-scoped delegation — the closest is ERC-4337 (account abstraction) but that operates at execution level, not permission/policy level.[6][7][8]

### How it compares to existing solutions

| Solution | What it does | Gap vs. Agent Delegation Registry |
|---|---|---|
| OKX Agentic Wallet TEE | Protects private key from the agent itself | Doesn't let the *owner* constrain the agent's action scope [1][2] |
| ERC-4337 (Account Abstraction) | Custom validation logic at execution | Complex, expensive, no natural language layer, no MCP skill |
| Safe Multisig | Requires M-of-N signatures on every tx | Breaks autonomous agent flow — defeats the purpose |
| Coinbase Agentic Wallets | Similar to OKX — autonomous execution, OAuth-based | No onchain-verifiable policy, no user-defined scope [9] |
| WorkOS FGA | Authorization for web2 agents | Not onchain, no wallet binding, no DeFi protocol awareness [10] |

None of them solve the specific problem: **a human owner publishing a machine-readable, onchain-verifiable, revocable permission policy for their agent**, queryable by any skill before execution.

***

## MVP scope for a 48-hour build

**Day 1 (contract + skill):**
- Deploy `DelegationRegistry.sol` to X Layer testnet
- Implement `validateAction()` with 4 basic checks: token allowlist, protocol allowlist, per-tx max, daily cap
- Build `delegation-check` Onchain OS skill
- Wire skill into a simple DCA agent demo that calls Registry before every swap

**Day 2 (UX + polish + demo):**
- Build `delegation-manage` skill with natural language policy creation
- Add MCP server wrapper
- Build a minimal dashboard showing policy status, spend history, and agent action log
- Record demo: human creates policy in plain language → agent tries an in-bounds swap (approved) → agent tries an out-of-bounds swap (blocked with explanation) → human sees audit log
- Deploy to X Layer mainnet, verify txns

**GitHub README must-haves:**
- Architecture diagram showing Owner → Policy → Registry → Skill → Agent → Execution flow
- Agentic Wallet deployment address
- Which Onchain OS modules used
- Explicit problem statement: "OKX Agentic Wallet has no user-defined permission scope today"
- Positioning: "The permission primitive that the X Layer agentic ecosystem needs to scale safely"

***

## The one honest risk

The contract `validateAction()` is a **pre-flight check, not an enforcement layer**. A misconfigured or malicious agent could skip calling the Registry and go directly to the Onchain OS trade skill. Mitigation options:

1. **Short term (hackathon scope):** Document this clearly and position it as "policy + social layer" — the agent's code always calls Registry, and the Registry's audit log makes violations visible and attributable.
2. **Medium term:** Work toward integrating with a smart contract wallet (Safe module or ERC-4337 UserOp validator) so the policy check happens at the execution level, not the application level, making it truly unbypassable.
3. **Long term:** Propose it as an extension to OKX's own Agentic Wallet TEE logic, where the TEE itself checks a Registry before signing.

The 48-hour build handles option 1 cleanly. Options 2 and 3 become the post-hackathon roadmap — which is exactly the kind of "lasting infrastructure" framing you want in the README.[3][1][2]

Sources
[1] Introducing OKX Agentic Wallet https://www.okx.com/learn/agentic-wallet
[2] Agentic Wallet | DEX API https://web3.okx.com/onchainos/dev-docs/wallet/agentic-wallet
[3] What is Onchain OS - DEX API Docs https://web3.okx.com/onchainos/dev-docs/home/what-is-onchainos
[4] OKX Onchain OS launches Agentic Wallet, balancing ease of ... https://www.mexc.co/en-IN/news/954172
[5] OKX Onchain OS Launches Agentic Wallet, Enhancing ... https://www.binance.com/en-IN/square/post/302834695613025
[6] Agent Identity: How AI Wallets Inherit Credentials - Para Blog https://blog.getpara.com/agent-identity-how-agent-wallets-inherit-credentials-in-2026/
[7] The Missing Identity Layer for AI Agents (And Why OAuth and KYA ... https://www.dock.io/post/the-missing-identity-layer-for-ai-agents-and-why-oauth-and-kya-arent-enough
[8] The Missing Protocol for AI Agent Authorization - DEV Community https://dev.to/chudah1/the-missing-protocol-for-ai-agent-authorization-2532
[9] A collection of practical OpenClaw skills for Web3 players - PANews https://www.panewslab.com/en/articles/019cb841-1775-76f1-b26a-ff330a1be1ab
[10] WorkOS FGA: The authorization layer for AI agents https://workos.com/blog/agents-need-authorization-not-just-authentication
[11] OKX Wallet officially launches Agentic Wallet https://www.okx.com/help/okx-wallet-officially-launches-agentic-wallet
[12] In-depth comparison of 6 major exchange Skills, teaching you step ... https://www.binance.com/en-IN/square/post/305283322230705
[13] What spending limits apply to my OKX Card? (EEA) https://www.okx.com/help/what-spending-limits-apply-to-my-card
[14] CLAUDE.md - okx/onchainos-skills - GitHub https://github.com/okx/onchainos-skills/blob/main/CLAUDE.md
[15] What spending limits apply to my OKX Card? https://www.okx.com/help/what-spending-limits-apply-to-my-okx-card
[16] u/okx_ai https://www.moltbook.com/u/okx_ai
[17] What spending limits apply to my OKX Card? https://www.okx.com/en-sg/help/what-spending-limits-apply-to-my-okx-card-sg
[18] Install Your Agentic Wallet | DEX API https://web3.okx.com/ru/onchainos/dev-docs/home/install-your-agentic-wallet
[19] Give AI a cheat, a collection of OpenClaw installation skills for Web3 ... https://www.binance.com/en/square/post/297879100917058
