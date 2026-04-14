"use client";

import Link from "next/link";
import { useAccount } from "wagmi";
import {
  ArrowRight,
  Ban,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Globe,
  Lock,
  Shield,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const problemScenarios = [
  {
    title: "Your AI agent drains your portfolio",
    problem: "One bad trade or hack, your life savings are gone",
    solution: "Token allowlists: Only approved tokens can be used",
    icon: TrendingUp,
  },
  {
    title: "Your mom needs emergency funds",
    problem: "She doesn't understand private keys or seed phrases",
    solution: "Spending limits: Set daily caps, auto-expire access",
    icon: Users,
  },
  {
    title: "Your DAO needs operators",
    problem: "Multi-sig is too slow, keys are too risky",
    solution: "Protocol control: Whitelist specific DeFi protocols",
    icon: Globe,
  },
];

const featureCards = [
  {
    title: "Token Allowlists",
    desc: "Control exactly which tokens your delegate can access. USDC only? No problem. Everything else is blocked.",
    example: "Agent can use: USDC, USDT | Agent blocked from: All other tokens",
  },
  {
    title: "Protocol Control",
    desc: "Whitelist specific DeFi protocols. Your agent can trade on Uniswap but not interact with unknown contracts.",
    example: "Allowed: Uniswap, Aave, Curve | Blocked: Random new contracts",
  },
  {
    title: "Spending Limits",
    desc: "Hard caps on per-transaction and daily spending. Enforced at the smart contract level — no bypasses.",
    example: "Max $500/tx, $1,000/day. Agent tries $5,000 → BLOCKED",
  },
  {
    title: "Auto-Expiration",
    desc: "Set policies to automatically expire. Temporary access for contractors or seasonal tasks.",
    example: "30-day access → Auto-revoke. No manual intervention needed.",
  },
  {
    title: "One-Click Revocation",
    desc: "Revoke access instantly. The delegate is immediately blocked from any further actions.",
    example: "Suspect activity? Click revoke → Access gone immediately",
  },
  {
    title: "Onchain Audit Trail",
    desc: "Every action logged on-chain. Full transparency for compliance and peace of mind.",
    example: "Who did what, when, and why. All visible in real-time.",
  },
];

const comparisonTable = [
  {
    approach: "Give private key",
    tokenControl: "❌ None",
    protocolControl: "❌ None",
    spendingLimits: "❌ None",
    expiration: "❌ None",
    verdict: "Dangerous",
  },
  {
    approach: "Multi-sig",
    tokenControl: "❌ None",
    protocolControl: "❌ None",
    spendingLimits: "⚠️ Partial",
    expiration: "⚠️ Manual",
    verdict: "Too slow",
  },
  {
    approach: "Allowlist contract",
    tokenControl: "✅ Basic",
    protocolControl: "❌ None",
    spendingLimits: "❌ None",
    expiration: "❌ None",
    verdict: "Incomplete",
  },
  {
    approach: "GateLink",
    tokenControl: "✅ Full",
    protocolControl: "✅ Full",
    spendingLimits: "✅ Full",
    expiration: "✅ Auto",
    verdict: "Complete",
  },
];

const stats = [
  { value: "$50B+", label: "USDC in circulation" },
  { value: "$500B", label: "Addressable market" },
  { value: "0", label: "Major exploits yet" },
  { value: "100%", label: "Enforcement onchain" },
];

const techCredibility = [
  { label: "Contracts Deployed", value: "✅ Live on X Layer Testnet" },
  { label: "PolicyGate", value: "✅ Enforces at execution" },
  { label: "MCP Server", value: "✅ AI agent integration ready" },
  { label: "Web App", value: "✅ Create, edit, revoke policies" },
  { label: "Audit Trail", value: "✅ Every action logged on-chain" },
  { label: "Skills Bundle", value: "✅ Onchain OS compatible" },
];

export default function Home() {
  const { address, isConnected } = useAccount();

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="hero-grid relative min-h-[calc(100svh-5rem)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-7">
              <div className="animate-rise inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[0.7rem] uppercase tracking-[0.32em] text-white/65">
                <BrandMark className="h-5 w-5" />
                GateLink — Permission layer on X Layer
              </div>

              <div className="space-y-4">
                <h1 className="animate-rise text-5xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
                  The missing{" "}
                  <span className="gradient-text">permission layer</span>
                  <br />
                  for onchain delegation
                </h1>
                <p className="animate-rise delay-150 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                  Give AI agents, family members, or team operators scoped access to your wallet — 
                  with token allowlists, protocol controls, and spending limits enforced at the smart contract level.
                </p>
              </div>

              <div className="animate-rise delay-300 flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-white text-slate-950 hover:bg-slate-100">
                  <Link href="/policies/create">
                    Try the demo
                    <Sparkles className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-white/12 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                >
                  <Link href="/policies">
                    View policies
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="animate-rise delay-450 flex flex-wrap items-center gap-3 text-sm text-slate-400">
                <Badge className="border border-cyan-400/20 bg-cyan-400/10 text-cyan-100">
                  <Lock className="mr-1 h-3 w-3" />
                  Smart contract enforcement
                </Badge>
                <Badge className="border border-lime-400/20 bg-lime-400/10 text-lime-100">
                  X Layer Testnet
                </Badge>
                <Badge className="border border-white/10 bg-white/5 text-white/70">
                  MCP + AI ready
                </Badge>
              </div>

              {isConnected && address ? (
                <div className="glass-panel animate-rise delay-450 flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3 text-sm text-white/80">
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-emerald-100">
                    <Wallet className="h-4 w-4" />
                    Wallet connected
                  </span>
                  <span className="font-mono text-xs tracking-[0.18em] text-white/70">
                    {address.slice(0, 6)}…{address.slice(-4)}
                  </span>
                </div>
              ) : (
                <div className="glass-panel animate-rise delay-450 rounded-2xl px-4 py-3 text-sm text-white/70">
                  Connect your wallet from the top-right to start creating policies.
                </div>
              )}
            </div>

            {/* Live Demo Card */}
            <div className="relative">
              <div className="animate-float absolute -left-8 top-8 h-32 w-32 rounded-full bg-cyan-400/20 blur-3xl" />
              <div className="animate-drift absolute -right-8 bottom-10 h-40 w-40 rounded-full bg-lime-400/15 blur-3xl" />

              <div className="glass-panel glow-border relative overflow-hidden rounded-[2rem] p-6">
                <div className="absolute inset-0 hero-grid opacity-30" />
                <div className="relative space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.32em] text-white/45">
                        <BrandMark className="h-4 w-4" />
                        Live GateLink Policy
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold text-white">Treasury Bot Alpha</h2>
                    </div>
                    <Badge className="bg-emerald-400/15 text-emerald-100">
                      Active
                    </Badge>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      { label: "Daily cap", value: "$1,000", tone: "text-cyan-200" },
                      { label: "Per tx", value: "$500", tone: "text-white" },
                      { label: "Tokens", value: "USDC only", tone: "text-lime-200" },
                      { label: "Protocols", value: "Uniswap", tone: "text-emerald-200" },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="rounded-2xl border border-white/8 bg-black/20 p-4"
                      >
                        <p className="text-xs uppercase tracking-[0.24em] text-white/45">{row.label}</p>
                        <p className={cn("mt-2 text-lg font-medium", row.tone)}>{row.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-white/8 bg-black/25 p-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-white/60">Today&apos;s spend</span>
                      <span className="font-mono text-white">$200 / $1,000</span>
                    </div>
                    <div className="mt-3 h-2 rounded-full bg-white/8">
                      <div className="h-full w-[20%] rounded-full bg-gradient-to-r from-cyan-400 to-lime-300" />
                    </div>
                    <div className="mt-4 grid gap-2 text-sm text-white/70">
                      <div className="flex items-center justify-between rounded-xl bg-emerald-400/10 px-3 py-2">
                        <span className="inline-flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                          Swap USDC → ETH
                        </span>
                        <span>$200 — APPROVED</span>
                      </div>
                      <div className="flex items-center justify-between rounded-xl bg-rose-400/10 px-3 py-2">
                        <span className="inline-flex items-center gap-2">
                          <Ban className="h-4 w-4 text-rose-300" />
                          Transfer 50,000 USDC
                        </span>
                        <span>BLOCKED</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.26em] text-white/45">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2">
                      <Shield className="h-3.5 w-3.5 text-cyan-300" />
                      Enforced onchain
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2">
                      <Clock3 className="h-3.5 w-3.5 text-lime-300" />
                      Real-time
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-[0.65rem] uppercase tracking-[0.32em] text-cyan-200 mb-4">
            The Problem
          </p>
          <h2 className="text-4xl font-semibold text-white">
            Three scenarios, one solution needed
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {problemScenarios.map((scenario) => {
            const Icon = scenario.icon;
            return (
              <div key={scenario.title} className="glass-panel rounded-3xl p-6">
                <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 p-3 w-fit">
                  <Icon className="h-6 w-6 text-rose-300" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white">{scenario.title}</h3>
                <p className="mt-2 text-sm text-slate-300">{scenario.problem}</p>
                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="text-xs text-emerald-200 mb-1">GateLink solves it:</p>
                  <p className="text-sm text-white/70">{scenario.solution}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Market Opportunity */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-[2rem] p-8 md:p-12">
          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <p className="text-[0.65rem] uppercase tracking-[0.32em] text-cyan-200 mb-4">
                The Opportunity
              </p>
              <h2 className="text-3xl font-semibold text-white">
                The $50 Billion Problem
              </h2>
              <p className="mt-4 text-slate-300">
                There&apos;s over <span className="text-white font-semibold">$50 billion in USDC</span> sitting in wallets doing nothing. 
                Why? Because there&apos;s no way to safely delegate access.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "No delegation tools exist",
                  "No spending controls",
                  "No token-level allowlists",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-slate-300">
                    <Ban className="h-4 w-4 text-rose-300" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat) => (
                <div key={stat.label} className="glass-panel rounded-2xl p-4 text-center">
                  <p className="text-3xl font-bold text-cyan-200">{stat.value}</p>
                  <p className="mt-1 text-xs text-white/60">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-[0.65rem] uppercase tracking-[0.32em] text-lime-200 mb-4">
            What GateLink Does
          </p>
          <h2 className="text-4xl font-semibold text-white">
            Complete permission control
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-slate-300">
            Every feature enforced at the smart contract level. No application-level 
            workarounds. No bypasses. The blockchain enforces your rules.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featureCards.map((feature) => (
            <div key={feature.title} className="glass-panel rounded-3xl p-5">
              <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
              <p className="mt-2 text-sm text-slate-300">{feature.desc}</p>
              <div className="mt-4 rounded-xl bg-white/5 px-3 py-2 text-xs text-emerald-100">
                {feature.example}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison Table */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45 mb-4">
            Why GateLink Wins
          </p>
          <h2 className="text-4xl font-semibold text-white">
            vs. The Alternatives
          </h2>
        </div>

        <div className="glass-panel rounded-[2rem] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left p-4 text-xs uppercase tracking-[0.24em] text-white/45">Approach</th>
                  <th className="text-center p-4 text-xs uppercase tracking-[0.24em] text-white/45">Token Control</th>
                  <th className="text-center p-4 text-xs uppercase tracking-[0.24em] text-white/45">Protocol Control</th>
                  <th className="text-center p-4 text-xs uppercase tracking-[0.24em] text-white/45">Spending Limits</th>
                  <th className="text-center p-4 text-xs uppercase tracking-[0.24em] text-white/45">Expiration</th>
                  <th className="text-center p-4 text-xs uppercase tracking-[0.24em] text-white/45">Verdict</th>
                </tr>
              </thead>
              <tbody>
                {comparisonTable.map((row) => (
                  <tr key={row.approach} className="border-b border-white/5">
                    <td className="p-4 text-white font-medium">{row.approach}</td>
                    <td className="p-4 text-center">{row.tokenControl}</td>
                    <td className="p-4 text-center">{row.protocolControl}</td>
                    <td className="p-4 text-center">{row.spendingLimits}</td>
                    <td className="p-4 text-center">{row.expiration}</td>
                    <td className="p-4 text-center">
                      <span className={cn(
                        "px-2 py-1 rounded-full text-xs",
                        row.verdict === "Complete" && "bg-emerald-400/20 text-emerald-200",
                        row.verdict === "Dangerous" && "bg-rose-400/20 text-rose-200",
                        row.verdict === "Too slow" && "bg-amber-400/20 text-amber-200",
                        row.verdict === "Incomplete" && "bg-cyan-400/20 text-cyan-200",
                      )}>
                        {row.verdict}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Technical Credibility */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="glass-panel rounded-[2rem] p-6">
            <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45 mb-4">
              What We&apos;ve Built
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-white">Real. Deployed. Working.</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
              GateLink isn&apos;t a concept or a whitepaper. It&apos;s deployed on X Layer testnet with 
              live smart contracts that enforce your policies at execution time. We&apos;re not here 
              to talk — we&apos;re here to ship.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {techCredibility.map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3 text-sm text-white/75 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  <span className="text-white/90">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-[2rem] p-6">
            <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45 mb-4">
              Deployed Contracts
            </p>
            <div className="space-y-4">
              {[
                { name: "DelegationRegistry", address: "0xb44751B5Cc0d193Be5f8eCf13cc2d508ca7A52A4" },
                { name: "PolicyGate", address: "0x7Eac8e6B55ABE8fbbE6a2B70A4745902ebfd80dC" },
                { name: "MockUSDC", address: "0x221692546b425535acB24F3C29640c03C3Ba2B55" },
                { name: "MockProtocol", address: "0x3BEb7421106921DD21DFE1B276489e5797AD7223" },
              ].map((contract) => (
                <div key={contract.name} className="flex items-center justify-between rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                  <span className="text-sm text-white/55">{contract.name}</span>
                  <span className="font-mono text-xs text-cyan-200">
                    {contract.address.slice(0, 6)}…{contract.address.slice(-4)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-2xl bg-cyan-400/10 border border-cyan-400/20 p-4">
              <p className="text-sm text-cyan-100">
                <strong>Explorer:</strong>{" "}
                <a 
                  href="https://xlayer.calldev.click" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="underline hover:text-cyan-200"
                >
                  xlayer.calldev.click
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45 mb-4">
            How It Works
          </p>
          <h2 className="text-4xl font-semibold text-white">
            Three steps to secure delegation
          </h2>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {[
            {
              step: "01",
              title: "Create Policy",
              desc: "Define what your delegate can do: which tokens, which protocols, spending limits, and expiration.",
              icon: Shield,
            },
            {
              step: "02",
              title: "Delegate Submits",
              desc: "Before any action, the agent asks GateLink for approval with full transaction context.",
              icon: Target,
            },
            {
              step: "03",
              title: "Enforce Onchain",
              desc: "PolicyGate validates against your rules — approved transactions execute, blocked ones revert.",
              icon: Zap,
            },
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="glass-panel rounded-3xl p-6 relative">
                <span className="absolute -top-3 -left-3 text-6xl font-bold text-white/5">{item.step}</span>
                <div className="rounded-2xl border border-white/10 bg-white/5 w-fit p-3">
                  <Icon className="h-6 w-6 text-cyan-200" />
                </div>
                <h3 className="mt-4 text-xl font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-300">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-semibold text-white">Ready to see it in action?</h2>
        <p className="mt-4 text-slate-300">
          Connect your wallet and create your first policy. Watch as agents try to exceed limits and get blocked onchain.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="bg-white text-slate-950 hover:bg-slate-100">
            <Link href="/policies/create">
              Try the demo now
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      <footer className="mx-auto max-w-7xl border-t border-white/5 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <BrandMark className="h-5 w-5" />
            <span className="text-sm font-medium text-white">GateLink</span>
          </div>
          <p className="text-xs text-white/40">
            Built at X Layer Hackathon 2026 — The permission layer for onchain delegation
          </p>
        </div>
      </footer>
    </div>
  );
}