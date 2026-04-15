"use client";

import Link from "next/link";
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Shield,
  Clock,
  Lock,
  Key,
  Zap,
  Globe,
  BarChart3,
  FileCheck,
  Users,
  Bot,
  Terminal,
  Rocket,
  ChevronRight,
  Hexagon,
  Layers,
  Network,
  Cpu,
} from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AuthButton } from "@/components/AuthButton";

const solutions = [
  {
    scenario: "AI Agent Drains Portfolio",
    problem: "One bad trade, hack, or buggy algorithm and your entire life savings are gone",
    icon: Bot,
    features: [
      { label: "Token Allowlists", desc: "Agent can ONLY use approved tokens" },
      { label: "Per-Transaction Limits", desc: "Hard cap per transaction" },
      { label: "Daily Spend Caps", desc: "Rolling 24-hour limits" },
    ],
  },
  {
    scenario: "Family Needs Access",
    problem: "Your mom wants to use crypto but doesn't understand private keys or seed phrases",
    icon: Users,
    features: [
      { label: "Spending Limits", desc: "Set caps on what can be spent" },
      { label: "Auto-Expiration", desc: "Permissions auto-revoke after time" },
      { label: "Instant Revocation", desc: "One-click to block access" },
    ],
  },
  {
    scenario: "DAO Operator Control",
    problem: "Multi-sig is too slow for day-to-day ops, but giving keys is too risky",
    icon: Shield,
    features: [
      { label: "Protocol Control", desc: "Operators can ONLY use whitelisted protocols" },
      { label: "Address Whitelisting", desc: "Limit to specific recipient addresses" },
      { label: "On-Chain Audit", desc: "Full transaction history on-chain" },
    ],
  },
];

const features = [
  {
    category: "Access Control",
    items: [
      { name: "Token Allowlists", desc: "Restrict to approved ERC-20 tokens only" },
      { name: "Protocol Restrictions", desc: "Whitelist specific contract addresses" },
      { name: "Address Whitelisting", desc: "Limit delegate to specific addresses" },
    ],
  },
  {
    category: "Spending Controls",
    items: [
      { name: "Per-Transaction Limits", desc: "Hard cap per transaction" },
      { name: "Daily Spend Caps", desc: "Rolling 24-hour limits" },
      { name: "Periodic Allowances", desc: "Weekly/monthly budgets" },
    ],
  },
  {
    category: "Security",
    items: [
      { name: "Auto-Expiration", desc: "Time-based policy revocation" },
      { name: "Instant Revocation", desc: "One-click immediate block" },
      { name: "On-Chain Audit", desc: "Full transaction history" },
    ],
  },
];

const metrics = [
  { value: "100%", label: "On-Chain Enforcement" },
  { value: "$0", label: "Protocol Fees" },
  { value: "<1s", label: "Validation Time" },
  { value: "24/7", label: "Active Monitoring" },
];

const integrations = [
  { name: "MCP Server", desc: "10+ tools for AI agents", status: "Live" },
  { name: "OnchainOS", desc: "Natural language control", status: "Live" },
  { name: "Wallet Connect", desc: "RainbowKit integration", status: "Live" },
  { name: "X Layer", desc: "Testnet deployed", status: "Live" },
];

export default function Home() {
  const copyContracts = () => {
    navigator.clipboard.writeText(
      "DelegationRegistry: 0xb44751B5Cc0d193Be5f8eCf13cc2d508ca7A52A4\nPolicyGate: 0x7Eac8e6B55ABE8fbbE6a2B70A4745902ebfd80dC"
    );
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-cyan-500/8 rounded-full blur-[120px] animate-drift" />
        <div className="absolute bottom-1/3 -right-24 w-80 h-80 bg-lime-500/6 rounded-full blur-[100px] animate-drift delay-300" />
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-cyan-400/4 rounded-full blur-[80px] animate-float" />
      </div>

      {/* Grid overlay */}
      <div className="fixed inset-0 pointer-events-none bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black_40%,transparent_100%)]" />

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.06] bg-black/50 backdrop-blur-2xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg">
                <BrandMark className="h-7 w-7" />
              </div>
              <span className="text-lg font-semibold text-white tracking-tight">GateLink</span>
            </div>
            <nav className="hidden md:flex items-center gap-1">
              {["Solutions", "Features", "Integrations", "Contracts"].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  className="px-4 py-2 text-sm text-white/50 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-200"
                >
                  {item}
                </a>
              ))}
            </nav>
            <div className="flex items-center gap-3">
              <AuthButton />
              <Button asChild size="sm" className="bg-white text-black hover:bg-white/90 shadow-lg shadow-white/10">
                <Link href="/policies">Dashboard</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-44 lg:pb-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-16 lg:grid-cols-2 lg:gap-12">
            <div className="relative space-y-8">
              {/* Animated badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-white/60 backdrop-blur-sm animate-rise">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Deployed on X Layer Testnet
              </div>
              
              {/* Hero text with gradient accent */}
              <div className="space-y-6">
                <h1 className="text-5xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl leading-[1.1]">
                  The missing <span className="relative">
                    <span className="relative z-10 bg-gradient-to-r from-cyan-400 via-cyan-300 to-lime-400 bg-clip-text text-transparent">
                      permission layer
                    </span>
                    <span className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-lime-400/20 blur-2xl" />
                  </span> for on-chain delegation
                </h1>
                <p className="max-w-xl text-lg leading-relaxed text-white/50 font-light">
                  Grant scoped access to AI agents, family members, or team operators with 
                  token allowlists, protocol controls, and spending limits — enforced at the smart contract level.
                </p>
              </div>

              <div className="flex flex-wrap gap-4">
                <Button asChild size="lg" className="bg-gradient-to-r from-cyan-400 to-cyan-300 text-black hover:from-cyan-300 hover:to-cyan-200 shadow-lg shadow-cyan-500/25 border-0">
                  <Link href="/policies/create">
                    Create Policy
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-white/15 text-white/80 hover:bg-white/[0.06] hover:border-white/20 hover:text-white">
                  <Link href="/policies">
                    View Policies
                  </Link>
                </Button>
              </div>

              {/* Metrics with stagger effect */}
              <div className="flex flex-wrap gap-8 pt-6 border-t border-white/8">
                {metrics.map((metric, i) => (
                  <div key={metric.label} className="animate-rise" style={{ animationDelay: `${i * 100}ms` }}>
                    <p className="text-2xl font-bold text-white">{metric.value}</p>
                    <p className="text-xs text-white/40 mt-1">{metric.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/8 to-lime-500/8 rounded-3xl blur-3xl" />
              <div className="relative rounded-2xl border border-white/[0.08] bg-black/60 backdrop-blur-2xl p-6 shadow-2xl shadow-black/40">
                {/* Terminal header */}
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 text-xs text-white/30 font-mono">policy-demo.tsx</span>
                </div>
                
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-xs text-white/40">Active Policy</p>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Treasury Bot Alpha</h3>
                  </div>
                  <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.2)]">Active</Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  {[
                    { label: "Daily Cap", value: "$1,000" },
                    { label: "Per Transaction", value: "$500" },
                    { label: "Allowed Tokens", value: "USDC" },
                    { label: "Protocols", value: "Uniswap" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 hover:bg-white/[0.04] transition-colors">
                      <p className="text-xs text-white/35">{item.label}</p>
                      <p className="text-sm font-semibold text-white mt-1">{item.value}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4 mb-4">
                  <div className="flex items-center justify-between text-sm mb-3">
                    <span className="text-white/50">Today&apos;s Usage</span>
                    <span className="text-white font-mono text-sm">$200 / $1,000</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <div className="h-full w-[20%] rounded-full bg-gradient-to-r from-cyan-400 to-lime-400 shadow-[0_0_12px_rgba(34,211,238,0.4)]" />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between rounded-lg bg-emerald-500/[0.08] border border-emerald-500/20 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span className="text-sm text-white/90">Swap USDC → ETH</span>
                    </div>
                    <span className="text-xs text-emerald-400 font-medium">Approved</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-rose-500/[0.08] border border-rose-500/20 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                      <span className="text-sm text-white/90">Transfer 50,000 USDC</span>
                    </div>
                    <span className="text-xs text-rose-400 font-medium">Blocked</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3 text-xs text-white/40">
                  <span className="flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5" />
                    On-chain enforcement
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    Real-time validation
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solutions */}
      <section className="relative py-24 border-t border-white/[0.06]">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/[0.02] to-transparent" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium mb-4">
              <Layers className="w-3.5 h-3.5" />
              Use Cases
            </div>
            <h2 className="text-4xl font-bold text-white tracking-tight">Built for every delegation scenario</h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {solutions.map((solution, i) => {
              const Icon = solution.icon;
              return (
                <div 
                  key={solution.scenario} 
                  className="group relative rounded-2xl border border-white/[0.08] bg-white/[0.02] p-8 hover:bg-white/[0.04] hover:border-white/15 transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-500/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative">
                    <div className="mb-6">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium mb-4">
                        Scenario {i + 1}
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">{solution.scenario}</h3>
                      <p className="text-sm text-white/45 leading-relaxed">{solution.problem}</p>
                    </div>
                    
                    <div className="pt-6 border-t border-white/[0.06]">
                      <p className="text-xs font-semibold text-cyan-400 mb-4 uppercase tracking-wider">GateLink solves it:</p>
                      <ul className="space-y-3">
                        {solution.features.map((feature) => (
                          <li key={feature.label} className="flex items-start gap-3">
                            <Check className="h-4 w-4 text-lime-400 shrink-0 mt-0.5" />
                            <div>
                              <p className="text-sm text-white font-medium">{feature.label}</p>
                              <p className="text-xs text-white/40">{feature.desc}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative py-24 border-t border-white/[0.06] bg-white/[0.01]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(34,211,238,0.04),transparent_60%)]" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium mb-4">
              <Cpu className="w-3.5 h-3.5" />
              Capabilities
            </div>
            <h2 className="text-4xl font-bold text-white tracking-tight">Complete access control</h2>
            <p className="mt-4 max-w-2xl mx-auto text-white/45 font-light">
              Every rule enforced at the smart contract level. No application-layer workarounds. 
              The blockchain is the source of truth.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {features.map((category, idx) => (
              <div key={category.category} className="relative rounded-2xl border border-white/[0.08] bg-black/30 backdrop-blur-xl p-8 hover:bg-black/40 transition-all duration-300 group">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-500/[0.03] via-transparent to-lime-500/[0.03] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-lime-500/20 flex items-center justify-center border border-white/[0.08]">
                      {idx === 0 && <Lock className="h-5 w-5 text-cyan-400" />}
                      {idx === 1 && <BarChart3 className="h-5 w-5 text-cyan-400" />}
                      {idx === 2 && <Shield className="h-5 w-5 text-cyan-400" />}
                    </div>
                    <h3 className="text-xl font-semibold text-white">{category.category}</h3>
                  </div>
                  <ul className="space-y-4">
                    {category.items.map((item) => (
                      <li key={item.name} className="flex items-start gap-3">
                        <div className="mt-0.5 w-5 h-5 rounded-full bg-gradient-to-br from-cyan-400 to-lime-400 flex items-center justify-center shrink-0">
                          <Check className="h-3 w-3 text-black" />
                        </div>
                        <div>
                          <p className="text-sm text-white font-medium">{item.name}</p>
                          <p className="text-xs text-white/35 mt-0.5">{item.desc}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section className="relative py-24 border-t border-white/[0.06]">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-lime-500/[0.02] to-transparent" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
          <div className="grid gap-12 lg:grid-cols-2">
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium mb-4">
                <Network className="w-3.5 h-3.5" />
                Developer Platform
              </div>
              <h2 className="text-4xl font-bold text-white tracking-tight mb-4">Built for AI agents</h2>
              <p className="text-white/45 leading-relaxed mb-8 font-light">
                GateLink provides a complete developer toolkit for integrating delegation 
                permissions into AI agent workflows. MCP server, OnchainOS skills, and 
                straightforward API access.
              </p>

              <div className="space-y-3">
                {integrations.map((integration) => (
                  <div key={integration.name} className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-5 py-4 hover:bg-white/[0.04] hover:border-white/12 transition-all duration-200">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-white/[0.03] flex items-center justify-center border border-white/[0.06]">
                        <Terminal className="h-4 w-4 text-white/50" />
                      </div>
                      <div>
                        <p className="text-sm text-white font-medium">{integration.name}</p>
                        <p className="text-xs text-white/35">{integration.desc}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 text-xs bg-emerald-500/10">
                      {integration.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/8 to-lime-500/8 rounded-3xl blur-3xl" />
              <div className="relative rounded-2xl border border-white/[0.08] bg-black/60 backdrop-blur-2xl p-6 font-mono text-sm overflow-hidden">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 text-xs text-white/30">gatelink-mcp.ts</span>
                </div>
                <p className="text-white/30 mb-4 text-xs">{/* Create a policy via MCP */}</p>
                <div className="space-y-2 text-white/70">
                  <p><span className="text-cyan-400">await</span> gateLink.createPolicy(&#123;</p>
                  <p className="pl-4">delegate: <span className="text-lime-400">&quot;0xAgent...&quot;</span>,</p>
                  <p className="pl-4">tokens: [<span className="text-lime-400">&quot;USDC&quot;</span>, <span className="text-lime-400">&quot;USDT&quot;</span>],</p>
                  <p className="pl-4">maxPerTx: <span className="text-cyan-400">500</span>,</p>
                  <p className="pl-4">maxDaily: <span className="text-cyan-400">1000</span>,</p>
                  <p className="pl-4">expiresAt: <span className="text-cyan-400">Date.now()</span> + <span className="text-cyan-400">30</span> * <span className="text-cyan-400">24</span> * <span className="text-cyan-400">60</span> * <span className="text-cyan-400">60</span></p>
                  <p>&#125;);</p>
                </div>
                <div className="mt-6 pt-4 border-t border-white/[0.06]">
                  <p className="text-white/30 text-xs mb-3">{/* AI agent submits transaction */}</p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-emerald-400 text-xs">
                      <Check className="h-3.5 w-3.5" />
                      Policy validated on-chain
                    </div>
                    <div className="flex items-center gap-2 text-emerald-400 text-xs">
                      <Check className="h-3.5 w-3.5" />
                      Within limits — transaction proceeds
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contracts */}
      <section className="relative py-24 border-t border-white/[0.06] bg-white/[0.01]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.03),transparent_70%)]" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
          <div className="rounded-3xl border border-white/[0.08] bg-black/40 backdrop-blur-2xl p-8 overflow-hidden relative">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
            
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium mb-3">
                  <Hexagon className="w-3.5 h-3.5" />
                  Deployed On
                </div>
                <h3 className="text-2xl font-bold text-white">X Layer Testnet</h3>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={copyContracts} 
                className="border-white/[0.12] text-white/70 hover:bg-white/[0.06] hover:border-white/20 hover:text-white transition-all duration-200"
              >
                <Copy className="mr-2 h-3.5 w-3.5" />
                Copy Addresses
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {[
                { name: "DelegationRegistry", address: "0xb44751B5Cc0d193Be5f8eCf13cc2d508ca7A52A4" },
                { name: "PolicyGate", address: "0x7Eac8e6B55ABE8fbbE6a2B70A4745902ebfd80dC" },
              ].map((contract) => (
                <div key={contract.name} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-5 py-4 hover:bg-white/[0.04] transition-colors">
                  <span className="text-sm text-white/50">{contract.name}</span>
                  <span className="font-mono text-sm text-cyan-400 bg-cyan-500/10 px-2 py-1 rounded">{contract.address.slice(0, 10)}...{contract.address.slice(-8)}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center gap-6 text-sm">
              <a 
                href="https://xlayer.calldev.click" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors group"
              >
                <span>View in Explorer</span>
                <ExternalLink className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </a>
              <div className="flex items-center gap-2 text-white/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs">Live</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-32 border-t border-white/[0.06]">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/[0.04] to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-500/10 border border-lime-500/20 text-lime-400 text-xs font-medium mb-6">
            <Rocket className="w-3.5 h-3.5" />
            Get Started
          </div>
          <h2 className="text-4xl font-bold text-white tracking-tight mb-4">Start building with GateLink</h2>
          <p className="text-white/45 mb-10 font-light text-lg">
            Create your first delegation policy and experience the future of secure on-chain access control.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild size="lg" className="bg-gradient-to-r from-cyan-400 to-cyan-300 text-black hover:from-cyan-300 hover:to-cyan-200 shadow-lg shadow-cyan-500/25 border-0 px-8">
              <Link href="/policies/create">
                Create Policy
                <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/15 text-white/80 hover:bg-white/[0.06] hover:border-white/25 hover:text-white px-8">
              <Link href="/policies">
                View Dashboard
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-8 relative">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg">
                <BrandMark className="h-6 w-6" />
              </div>
              <span className="text-sm font-medium text-white">GateLink</span>
            </div>
            <p className="text-xs text-white/35">Permission layer for on-chain delegation</p>
            <div className="flex items-center gap-4 text-xs text-white/35">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                X Layer Testnet
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}