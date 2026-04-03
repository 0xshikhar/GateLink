Good. Now I have real data on all four. Here are honest, complete answers — no hand-waving.

***

## 1. The bypass vulnerability — a real answer for judges

The bypass is real, but **"it's a pre-flight check" is not a weakness unique to this project — it's the current state of the entire Onchain OS skills architecture.** Every skill in the OKX ecosystem is application-level code. There is no onchain enforcement gate in front of `swap` or `transfer` skills today either. The judge probing you on bypass is implicitly applying a standard that no other hackathon project meets either.[1][2]

The real answer has three parts:

### Part A — The actual threat model is realistic, not catastrophic

The bypass only matters if:
- The agent running your code is **malicious** (i.e., someone deliberately wrote an agent to circumvent the Registry), OR
- There is a **bug** in the agent code that skips the check

If you trust the agent code (which you do — it's your own), the Registry check always runs. The pre-flight model works identically to how **ERC-20 `allowance()` checks** worked before ERC-4337 — not enforced at the EVM level, but the application layer always called `approve` first. That pattern secured hundreds of billions of dollars for years.[3][4]

### Part B — There IS an enforcement path, and it fits the 48-hour scope

The real enforcement answer is **EIP-7702 + session keys**, which ERC-4337 docs explicitly call the correct pattern for "time-boxed, scope-limited permissions."[4][5][3]

Here's what you can actually ship in 48 hours that closes the bypass:

```solidity
// Instead of just a Registry lookup, wrap the agent's
// execution through a PolicyGate contract:

contract PolicyGate {
    DelegationRegistry public registry;

    function executeIfAllowed(
        address agentWallet,
        address target,       // e.g. Uniswap router
        bytes calldata data,  // the actual calldata
        uint256 value
    ) external {
        require(
            registry.validateAction(agentWallet, target, value, bytes4(data)),
            "PolicyGate: action not permitted"
        );
        (bool success,) = target.call{value: value}(data);
        require(success, "PolicyGate: execution failed");
    }
}
```

The agent **never calls Uniswap directly** — it calls `PolicyGate.executeIfAllowed()`. The gate is the enforcement point. Now bypass is impossible unless the agent skips the gate entirely — which means you just don't give the agent the raw Uniswap router address in its context.[3][4]

**This is the answer to give judges:** "The Registry is a check layer. The PolicyGate contract is the enforcement layer. Agents call the gate, not the protocol directly. The gate is onchain, not application code."

### Part C — The longer-term ERC-4337 path (say this to show vision)

For production hardening, the PolicyGate pattern migrates cleanly into an ERC-4337 `validateUserOp()` module — the check moves into the smart account itself, making it completely bypass-proof at the EVM level.  That's the post-hackathon v2 roadmap — but the PolicyGate is already meaningful enforcement for the demo.[5][3]

***

## 2. 48-hour scope — what to actually cut

The revised realistic scope based on what matters for judging:

### Day 1 — Non-negotiable core (do these in order, stop if needed)
| Priority | Task | Why non-negotiable |
|---|---|---|
| 1 | Deploy `DelegationRegistry.sol` + `PolicyGate.sol` to X Layer testnet | Hard submission requirement — need a contract address [6][7] |
| 2 | Wire the `delegation-check` skill to call `validateAction()` | This IS the project — without this it's just a contract |
| 3 | Build one live demo: DCA agent that calls PolicyGate → Uniswap swap, one approved + one blocked tx | Judges need to see real onchain txns [8] |
| 4 | MCP server smoke test (see Q3 below) | Validate early, not late |

### Day 2 — Build in priority order, drop bottom items if needed
| Priority | Task | Drop if time runs out? |
|---|---|---|
| 1 | `delegation-manage` skill (natural language policy creation) | Keep — this is the AI UX score |
| 2 | Deploy to **mainnet** (not just testnet) | Keep — submission needs mainnet address ideally |
| 3 | MCP server fully wired | Keep if test passed Day 1 |
| 4 | README + architecture diagram | Non-negotiable — judged directly |
| 5 | Dashboard UI | **DROP FIRST** — judges look at README, GitHub, txns, not UI |
| 6 | `PolicyRevoked`, `DailyCapReset` events | **DROP** — nice to have, not scoring criteria |

**Bottom line:** Ship contract + `delegation-check` skill + PolicyGate + real txns + good README. That's a complete project. Dashboard is not worth a night of CSS.

***

## 3. MCP ↔ Onchain OS integration — what's actually proven vs. assumed

This is the most important technical risk to de-risk on hour 1 of Day 1. Here's the honest state of evidence:

**What is confirmed:**[9][10][11]
- `0xobedient/okx-mcp` is a live, working MCP SSE server built entirely on `@okx-dex/okx-dex-sdk` — it wraps DEX swaps, price quotes, bridge operations as MCP tools[9]
- `badger3000/okx-mcp-server` is a working MCP server using OKX's exchange API for price data[10]
- Nokia's MCP servers repo explicitly lists an "OKX-MCP-Server" for blockchain data via OKX API[11]
- The pattern is: `okx-dex-sdk` → wrap in MCP tool schema → expose via SSE server → works with Claude/Cursor

**What is NOT confirmed:**
- Nobody has built an MCP server that combines a custom Solidity Registry contract + Onchain OS Skill + MCP interface in one project
- The `onchainos-skills` repo structure (CLAUDE.md exists ) suggests they support Claude-style tool calling but the exact integration path with a custom contract is untested[12]

**What to do at hour 1, Day 1:**

```bash
# Clone the proven working reference
git clone https://github.com/0xobedient/okx-mcp
cd okx-mcp && pnpm install

# Test it runs against X Layer testnet
RPC_ENDPOINT_URI=https://xlayer-testnet.g.alchemy.com/v2/<key>
pnpm run dev

# If it works → you have your MCP server foundation
# Your custom skill just wraps Registry.validateAction() as another MCP tool
# alongside the existing swap tools
```

The real path is: **don't build an MCP server from scratch**. Fork `0xobedient/okx-mcp`, keep the existing DEX tools, add `delegationCheck` and `delegationManage` as new tools pointing at your deployed Registry contract.  One hour to validate, not a day of uncertainty.[9]

***

## 4. X Layer contract deployment — exact steps and resources

**Testnet (do this Day 1 AM):**

| Resource | Details |
|---|---|
| RPC (Alchemy) | `https://xlayer-testnet.g.alchemy.com/v2/<api-key>` [6] |
| RPC (QuickNode) | Live on QuickNode as of March 2026 [13] |
| Chain info (Thirdweb) | Chain ID, faucet, block explorer all listed [7] |
| EVM compatibility | Full EVM equivalence — deploy with standard Hardhat/Foundry, zero modifications [14][13] |

**Deployment command (Foundry):**
```bash
forge create DelegationRegistry \
  --rpc-url https://xlayer-testnet.g.alchemy.com/v2/<key> \
  --private-key $PRIVATE_KEY \
  --verify
```

**Mainnet (do this Day 2 before deadline):**
- Same Alchemy/QuickNode endpoints, just swap testnet → mainnet URL
- Zero gas on X Layer means deployment cost is near zero[7][1]
- OKB needed for gas — get from OKX exchange if wallet is empty

**Hard dependency checklist:**
- [ ] Alchemy/QuickNode API key — get this **now, before Day 1**
- [ ] Wallet with OKB on X Layer mainnet — fund this **now**
- [ ] Etherscan-equivalent block explorer for X Layer — needed to show judges verified contract
- [ ] Contract address in README under "Deployment" — submission form requires this[8]

***

## Revised honest risk map

| Risk | Original assessment | Revised after research |
|---|---|---|
| Bypass vulnerability | "Post-hackathon problem" | **Solvable Day 1** with `PolicyGate.executeIfAllowed()` — closes the hole and strengthens the judge answer |
| 48-hour scope | Overloaded | **Manageable** if you drop dashboard, keep: contract + PolicyGate + delegation-check skill + delegation-manage + MCP server (forked) + README |
| MCP ↔ Onchain OS | Unproven | **Proven pattern exists** via `okx-mcp` — fork it, validate at hour 1 [9] |
| X Layer deployment | Mentioned but not specified | **Clear path** — Alchemy testnet RPC is live, full EVM, Foundry deploys in minutes [6][13] |

The project is buildable in 48 hours if you start with the contract + PolicyGate and validate MCP in the first two hours. The weakness everyone expects ("but it's just a pre-flight check") now has a crisp answer: "That's why we built the PolicyGate enforcement contract."

Sources
[1] Introducing OKX Agentic Wallet https://www.okx.com/learn/agentic-wallet
[2] Agentic Wallet | DEX API https://web3.okx.com/onchainos/dev-docs/wallet/agentic-wallet
[3] Session Keys And Delegation | AA docs https://docs.erc4337.io/smart-accounts/session-keys-and-delegation
[4] Smart Wallets With Passkeys: A Practical ERC-4337 Setup Guide ... https://tokentoolhub.com/smart-wallets-passkeys-erc4337-2025/
[5] Account Abstraction Hits 40M Wallets: Why ERC-4337 + EIP-7702 ... https://blockeden.xyz/blog/2026/02/10/account-abstraction-40m-wallets-erc-4337/
[6] X Layer Testnet RPC URL & devtools - Alchemy https://www.alchemy.com/rpc/xlayer-testnet
[7] X Layer Testnet - Thirdweb https://thirdweb.com/x-layer-testnet
[8] 6 days left ⏳ Build on our mainnet or ship with Onchain OS ... https://x.com/XLayerOfficial/status/2042573418055282774
[9] okx-dex-sdk mcp sse server example https://github.com/0xobedient/okx-mcp
[10] badger3000/okx-mcp-server https://github.com/badger3000/okx-mcp-server
[11] nokia/modelcontextprotocol-servers: Model Context ... https://github.com/nokia/modelcontextprotocol-servers
[12] CLAUDE.md - okx/onchainos-skills https://github.com/okx/onchainos-skills/blob/main/CLAUDE.md
[13] OKX X Layer Testnet Live on Quicknode - LinkedIn https://www.linkedin.com/posts/quicknode_testnet-is-live-on-quicknode-for-x-layer-activity-7438222934889918464-FdFR
[14] X Layer RPC - Quicknode Docs https://www.quicknode.com/docs/xlayer
[15] okx/onchainos-skills https://github.com/okx/onchainos-skills
[16] modelcontextprotocol/servers: Model Context Protocol ... https://github.com/modelcontextprotocol/servers
[17] okx-mcp https://classic.yarnpkg.com/en/package/okx-mcp
[18] okx · GitHub Topics https://github.com/topics/okx?l=javascript&s=forks
