# GateLink

> **The permission layer for onchain delegation on X Layer.** Grant scoped access to AI agents, family members, or team operators with token allowlists, protocol restrictions, spending limits, and automatic expiration — all enforced at the smart contract level.

<p align="center">
  <a href="https://gatelinkos.vercel.app">
    <img src="https://img.shields.io/badge/Website-gatelinkos.vercel.app-cyan" alt="Website">
  </a>
  <a href="https://deepwiki.com/0xshikhar/GateLink">
    <img src="https://img.shields.io/badge/Documentation-GateLink%20DeepWiki-blue" alt="Docs">
  </a>
  <a href="https://explorer.xlayer.network/address/0xb44751B5Cc0d193Be5f8eCf13cc2d508ca7A52A4">
    <img src="https://img.shields.io/badge/Explorer-X%20Layer%20Testnet-green" alt="Explorer">
  </a>
  <a href="https://github.com/0xshikhar/GateLink">
    <img src="https://img.shields.io/badge/GitHub-0xshikhar%2FGateLink-orange" alt="GitHub">
  </a>
  <a href="https://onchainos.com/skills/gatelink">
    <img src="https://img.shields.io/badge/OnchainOS-2%20Skills-purple" alt="OnchainOS Skills">
  </a>
  <a href="https://github.com/0xshikhar/GateLink/tree/main/mcp-server">
    <img src="https://img.shields.io/badge/MCP%20Server-10%20Tools-red" alt="MCP Server">
  </a>
</p>

---

## 🚨 The Problem

**Crypto delegation is broken.**

Users face an impossible choice: give someone full wallet access (and risk everything) or do everything yourself (and have no automation).

**The nightmare became real when a friend lost $250,000.** Their AI trading bot was hacked and drained their entire portfolio in minutes. The bot had unrestricted access. No safeguards. No limits. Just complete vulnerability.

**This is happening every day.**

- **Sarah** wanted to give her son emergency crypto access but feared sharing her seed phrase
- **Mark** needed his DAO team to operate 24/7 but multi-sig created 6-hour delays  
- **Lisa** wanted to automate trading but couldn't risk giving her bot full portfolio access

**Crypto was missing the permission layer.** There was no middle ground between "full access" and "no access." No way to say "you can do this, but not that."

---


## 🔧 X Layer Ecosystem Positioning

### The Critical Gap

X Layer's OnchainOS enables powerful AI agent capabilities, but lacks **permission primitives** for safe delegation. Agents currently have full wallet access with no granular controls.

### GateLink's Strategic Role

**Provides the missing permission layer:**

- **For AI Agents** → Bounded risk with token allowlists, protocol controls, spending limits
- **For Users** → Peace of mind, delegate without fear of drain attacks  
- **For X Layer** → Complete agent infrastructure: identity + permissions + execution

**We position GateLink as essential infrastructure for any agentic wallet deployment on X Layer.**

---

## 💡 Our Solution

**GateLink is the missing permission layer for safe delegation.**

We built the infrastructure that lets wallets say:
- ✅ "You can only use these specific tokens"
- ✅ "You can only interact with these approved protocols"  
- ✅ "You can only spend this much per transaction and per day"
- ✅ "This permission expires automatically"
- ✅ "I can revoke access instantly with one click"

**This isn't just code. It's about trust.**

It's enabling a world where:
- Grandmothers give grandsons emergency access without sharing seed phrases
- DAO teams operate at startup speed with enterprise security
- AI agents trade autonomously within protective boundaries
- Every delegation is safe, controlled, and reversible

---


## 🤖 Agentic Wallet Identity

GateLink uses an Agentic Wallet as the on-chain identity for AI agent interactions:

### Primary Agents

| Agent | Role | Permissions |
|-------|------|-------------|
| **Treasury Bot Alpha** | Primary trading agent | USDC only, max $500/tx, $1,000/day |
| **Operations Agent** | Team operations | Whitelisted DeFi protocols, $5,000/day budget |
| **Family Delegate** | Emergency access | Limited tokens, strict spending caps |

Each agent operates within policy-defined boundaries enforced by smart contracts. The Agentic Wallet enables autonomous operations while maintaining complete owner control.

---

## 🏗️ Architecture Overview

### Smart Contracts (Deployed on X Layer Testnet)

| Contract | Purpose | Address |
|----------|---------|---------|
| `DelegationRegistry` | Policy storage and management | `0xb44751B5Cc0d193Be5f8eCf13cc2d508ca7A52A4` |
| `PolicyGate` | Transaction validation and enforcement | `0x7Eac8e6B55ABE8fbbE6a2B70A4745902ebfd80dC` |

### Core Data Structure

```solidity
struct DelegationPolicy {
    address owner;              // Policy creator
    address delegate;           // Agent/team member wallet
    address[] tokenAllowlist;   // Approved ERC-20 tokens
    address[] protocolAllowlist; // Approved protocol addresses
    uint256 maxAmountPerTx;     // Per-transaction limit
    uint256 dailySpendCap;      // 24-hour rolling limit
    uint256 currentDaySpend;    // Today's spending
    uint256 lastResetTimestamp; // Daily reset checkpoint
    uint256 validUntil;         // Expiration timestamp
    bool active;                // Policy status
}
```

### Validation Flow

1. **Policy Check** — Delegate submits transaction
2. **GateLink Validates:**
   - Token in allowlist? ✓
   - Protocol in allowlist? ✓
   - Under per-tx limit? ✓
   - Under daily cap? ✓
   - Not expired? ✓
   - Policy active? ✓
3. **Execution** — Approved → Proceed | Blocked → Revert

---

## ⚡ OnchainOS Skills Integration

### Two Core Skills

| Skill | Description | How It Works |
|-------|-------------|--------------|
| **`delegation-check`** | Pre-flight validation | AI agents query before executing transactions. GateLink validates against policies in real-time. Returns approve/block decision. |
| **`delegation-manage`** | Natural language policy control | Agents can create, update, pause, or revoke policies using natural language commands. Full lifecycle management. |

### MCP Server (10 Tools)

Comprehensive toolkit for AI agent integration:
- Policy creation and management
- Real-time delegation validation
- Audit trail monitoring
- Automated compliance checking
- Transaction pre-flight checks

---

## 🎮 Working Mechanics

### How GateLink Works in Practice

**Scenario 1: AI Trading Bot**
1. Owner creates policy: "Bot can trade USDC on Uniswap, max $1,000/tx, $5,000/day"
2. Bot submits trade transaction
3. PolicyGate validates: USDC ✓, Uniswap ✓, $800 < $1,000 ✓, daily total $3,200 < $5,000 ✓
4. Transaction proceeds. Bot executes trade.
5. Bot tries to trade $2,000 → BLOCKED. Exceeds per-tx limit.

**Scenario 2: DAO Treasury Operations**
1. Treasury lead creates policy: "Operations team can use USDC/USDT on Aave/Uniswap, $10,000/day"
2. Team member submits lending transaction
3. PolicyGate validates all constraints
4. Transaction proceeds automatically
5. Team tries to use unknown protocol → BLOCKED immediately

**Scenario 3: Family Emergency Access**
1. Parent creates policy: "Son can access $200/day, USDC only, expires in 30 days"
2. Son tries to send $500 to friend → BLOCKED
3. Son tries to send $100 → APPROVED
4. After 30 days, policy auto-expires. Access revoked.

---

## 🚀 Quick Start

```bash
# Clone repository
git clone https://github.com/0xshikhar/GateLink.git
cd GateLink/web-app

# Install and run
pnpm install
pnpm dev
```

Visit `http://localhost:3000` — Connect wallet on X Layer Testnet — Create your first policy

**Live Demo:** [gatelinkos.vercel.app](https://gatelinkos.vercel.app)

---

## 🛡️ Security Design

| Threat | Protection |
|--------|------------|
| Wallet drain attacks | Token + protocol + amount limits enforced on-chain |
| Expired access | Auto-expiration via timestamp check |
| Unauthorized changes | Only policy owner can update |
| Daily limit breach | Rolling 24-hour counter with reset |

**Principles:** On-chain enforcement • Minimal trust • Immutable audit • Fail-safe defaults

---

<p align="center">
  <strong>Built for the delegated economy.</strong>
  <br><br>
  <em>GateLink — The permission layer for on-chain delegation on X Layer.</em>
</p>
