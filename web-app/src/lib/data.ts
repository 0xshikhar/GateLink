import {
  ArrowRight,
  Ban,
  BarChart3,
  Bot,
  CheckCircle2,
  Clock3,
  Code2,
  Copy,
  Cpu,
  ExternalLink,
  FileText,
  Globe,
  Handshake,
  Hexagon,
  Layers,
  Lock,
  MapPin,
  MessageSquare,
  Rocket,
  Shield,
  Sparkles,
  Target,
  Terminal,
  Users,
  Wallet,
  Webhook,
  Zap,
} from "lucide-react";

export const problemScenarios = [
  {
    title: "AI Agent Drains Portfolio",
    problem: "One bad trade, hack, or buggy algorithm and your entire life savings are gone",
    solution: "Token allowlists: Agent can ONLY use approved tokens",
    icon: Bot,
  },
  {
    title: "Family Needs Access",
    problem: "Your mom wants to use crypto but doesn't understand private keys or seed phrases",
    solution: "Spending limits + Auto-expiration: Set caps and they auto-revoke",
    icon: Users,
  },
  {
    title: "DAO Operator Control",
    problem: "Multi-sig is too slow for day-to-day ops, but giving keys is too risky",
    solution: "Protocol control: Operators can ONLY interact with whitelisted protocols",
    icon: Handshake,
  },
];

export const keyFeatures = [
  {
    title: "Token Allowlists",
    desc: "Whitelist specific tokens your delegate can access. Everything else is blocked.",
    icon: Layers,
    examples: ["USDC + USDT only", "No random tokens"],
  },
  {
    title: "Protocol Control",
    desc: "Control which DeFi protocols your delegate can interact with.",
    icon: Globe,
    examples: ["Uniswap ✓", "Unknown contracts ✗"],
  },
  {
    title: "Spending Limits",
    desc: "Hard caps enforced at smart contract level. No workarounds.",
    icon: BarChart3,
    examples: ["$500/tx max", "$1,000/day cap"],
  },
  {
    title: "Auto-Expiration",
    desc: "Policies auto-revoke after your set date. No manual cleanup needed.",
    icon: Clock3,
    examples: ["30-day temp access", "Contractor expires"],
  },
  {
    title: "One-Click Revocation",
    desc: "Revoke access instantly. Delegate is immediately blocked.",
    icon: Ban,
    examples: ["Suspect activity?", "Click revoke → done"],
  },
  {
    title: "Onchain Audit Trail",
    desc: "Every action logged on-chain. Full transparency, compliance-ready.",
    icon: FileText,
    examples: ["Who did what", "When and why"],
  },
];

export const techStack = [
  { category: "Contracts", items: ["Solidity", "Hardhat", "PolicyGate"], icon: Code2 },
  { category: "Frontend", items: ["Next.js 14", "Wagmi", "RainbowKit"], icon: Webhook },
  { category: "Verification", items: ["viem", "On-chain reads", "Real-time"], icon: Cpu },
  { category: "AI Integration", items: ["MCP Server", "10 tools", "AI-ready"], icon: Bot },
  { category: "Skills", items: ["Onchain OS", "delegation-check", "delegation-manage"], icon: Terminal },
  { category: "Deployment", items: ["X Layer Testnet", "Live contracts", "Explorer"], icon: Rocket },
];

export const comparisonTable = [
  {
    approach: "Give private key",
    tokenControl: "❌ None",
    protocolControl: "❌ None",
    spendingLimits: "❌ None",
    expiration: "❌ None",
    verdict: "Dangerous",
    color: "rose",
  },
  {
    approach: "Multi-sig",
    tokenControl: "❌ None",
    protocolControl: "❌ None",
    spendingLimits: "⚠️ Manual",
    expiration: "⚠️ Manual",
    verdict: "Too slow",
    color: "amber",
  },
  {
    approach: "Allowlist contract",
    tokenControl: "✅ Basic",
    protocolControl: "❌ None",
    spendingLimits: "❌ None",
    expiration: "❌ None",
    verdict: "Incomplete",
    color: "cyan",
  },
  {
    approach: "GateLink",
    tokenControl: "✅ Full",
    protocolControl: "✅ Full",
    spendingLimits: "✅ Full",
    expiration: "✅ Auto",
    verdict: "Complete",
    color: "emerald",
  },
];

export const deliverables = [
  { label: "Smart Contracts", status: "✅ Deployed to X Layer Testnet" },
  { label: "Web App", status: "✅ Create, edit, pause, revoke policies" },
  { label: "MCP Server", status: "✅ 10 tools for AI agent integration" },
  { label: "Onchain OS Skills", status: "✅ delegation-check + delegation-manage" },
  { label: "Audit Trail", status: "✅ Every action logged on-chain" },
  { label: "PolicyGate", status: "✅ Enforces at execution time" },
];

export const contractAddresses = [
  { name: "DelegationRegistry", address: "0xb44751B5Cc0d193Be5f8eCf13cc2d508ca7A52A4" },
  { name: "PolicyGate", address: "0x7Eac8e6B55ABE8fbbE6a2B70A4745902ebfd80dC" },
  { name: "MockUSDC", address: "0x221692546b425535acB24F3C29640c03C3Ba2B55" },
  { name: "MockProtocol", address: "0x3BEb7421106921DD21DFE1B276489e5797AD7223" },
];

export const demoSteps = [
  {
    step: "01",
    title: "Connect Wallet",
    desc: "User connects via RainbowKit and switches to X Layer Testnet",
    icon: Wallet,
  },
  {
    step: "02",
    title: "Create Policy",
    desc: "Define delegate, tokens, protocols, spend limits, and expiration",
    icon: Shield,
  },
  {
    step: "03",
    title: "Delegate Acts",
    desc: "Agent submits transaction → GateLink validates against policy",
    icon: Target,
  },
  {
    step: "04",
    title: "Enforced Onchain",
    desc: "Approved txs execute, blocked txs revert. Every action logged.",
    icon: Zap,
  },
];