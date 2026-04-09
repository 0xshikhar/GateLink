"use client";

import Link from "next/link";
import { useAccount } from "wagmi";
import {
  ArrowRight,
  Ban,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Shield,
  Sparkles,
  Wallet,
} from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const policyRows = [
  { label: "Daily cap", value: "500 USDC", tone: "text-cyan-200" },
  { label: "Per tx", value: "200 USDC", tone: "text-white" },
  { label: "Allowlist", value: "Uniswap + Aave", tone: "text-lime-200" },
  { label: "Status", value: "Armed", tone: "text-emerald-200" },
];

const flowSteps = [
  {
    title: "Define scope",
    copy: "Create a permission policy for an Agentic Wallet with token, protocol, and spend limits.",
    icon: Shield,
  },
  {
    title: "Check intent",
    copy: "The agent asks the registry before any execution and gets a plain-English allow or deny.",
    icon: CheckCircle2,
  },
  {
    title: "Route through gate",
    copy: "Approved actions pass through PolicyGate on X Layer so execution stays auditable.",
    icon: ArrowRight,
  },
];

export default function Home() {
  const { address, isConnected } = useAccount();

  return (
    <div className="relative overflow-hidden">
      <section className="hero-grid relative min-h-[calc(100svh-5rem)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-7">
              <div className="animate-rise inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[0.7rem] uppercase tracking-[0.32em] text-white/65">
                <BrandMark className="h-5 w-5" />
                Policy Gate on X Layer
              </div>

              <div className="space-y-4">
                <h1 className="animate-rise text-5xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
                  A control surface for{" "}
                  <span className="gradient-text">agentic wallets</span>
                </h1>
                <p className="animate-rise delay-150 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                  Policy Gate gives AI agents scoped, revocable permissions. Define who can trade, where they can trade, and how much they can spend without losing the wallet to all-or-nothing access.
                </p>
              </div>

              <div className="animate-rise delay-300 flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-white text-slate-950 hover:bg-slate-100">
                  <Link href="/policies/create">
                    Build a policy
                    <ArrowRight className="ml-2 h-4 w-4" />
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
                <Badge className="border border-cyan-400/20 bg-cyan-400/10 text-cyan-100 hover:bg-cyan-400/10">
                  RainbowKit + Wagmi + viem
                </Badge>
                <Badge className="border border-lime-400/20 bg-lime-400/10 text-lime-100 hover:bg-lime-400/10">
                  X Layer native
                </Badge>
                <Badge className="border border-white/10 bg-white/5 text-white/70 hover:bg-white/5">
                  Onchain OS skill flow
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
                  Connect a wallet from the top-right corner to start building and testing policies.
                </div>
              )}
            </div>

            <div className="relative">
              <div className="animate-float absolute -left-8 top-8 h-32 w-32 rounded-full bg-cyan-400/20 blur-3xl" />
              <div className="animate-drift absolute -right-8 bottom-10 h-40 w-40 rounded-full bg-lime-400/15 blur-3xl" />

              <div className="glass-panel glow-border relative overflow-hidden rounded-[2rem] p-6">
                <div className="absolute inset-0 hero-grid opacity-30" />
                <div className="relative space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45">Policy snapshot</p>
                      <h2 className="mt-2 text-2xl font-semibold text-white">Treasury Bot #03</h2>
                    </div>
                    <Badge className="bg-emerald-400/15 text-emerald-100 hover:bg-emerald-400/15">
                      Active
                    </Badge>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {policyRows.map((row) => (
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
                      <span className="text-white/60">Today’s spend</span>
                      <span className="font-mono text-white">152 / 500 USDC</span>
                    </div>
                    <div className="mt-3 h-2 rounded-full bg-white/8">
                      <div className="h-full w-[30%] rounded-full bg-gradient-to-r from-cyan-400 to-lime-300" />
                    </div>
                    <div className="mt-4 grid gap-2 text-sm text-white/70">
                      <div className="flex items-center justify-between rounded-xl bg-emerald-400/10 px-3 py-2">
                        <span className="inline-flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                          Approved swap
                        </span>
                        <span>78 USDC</span>
                      </div>
                      <div className="flex items-center justify-between rounded-xl bg-rose-400/10 px-3 py-2">
                        <span className="inline-flex items-center gap-2">
                          <Ban className="h-4 w-4 text-rose-300" />
                          Blocked call
                        </span>
                        <span>Limit exceeded</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.26em] text-white/45">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2">
                      <Clock3 className="h-3.5 w-3.5 text-cyan-300" />
                      Check before execution
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2">
                      <Shield className="h-3.5 w-3.5 text-lime-300" />
                      Gate onchain
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {flowSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="glass-panel animate-rise rounded-3xl p-5"
                  style={{ animationDelay: `${index * 120}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                      <Icon className="h-5 w-5 text-cyan-200" />
                    </div>
                    <div>
                      <p className="text-[0.65rem] uppercase tracking-[0.28em] text-white/45">
                        Step {index + 1}
                      </p>
                      <h3 className="text-lg font-semibold text-white">{step.title}</h3>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-slate-300">{step.copy}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="glass-panel rounded-[2rem] p-6">
            <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45">Why it matters</p>
            <h2 className="mt-3 text-3xl font-semibold text-white">The missing permission layer for autonomous wallets.</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
              OKX Agentic Wallet gives agents a powerful execution surface. Policy Gate adds the missing owner-controlled boundary so teams can safely delegate trading, treasury, and task-specific actions.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "Scoped token and protocol allowlists",
                "Per-transaction and daily spend limits",
                "Onchain enforcement with PolicyGate",
                "RainbowKit wallet connect + SIWE login",
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3 text-sm text-white/75">
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-[2rem] p-6">
            <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45">Built for the demo</p>
            <div className="mt-4 space-y-4">
              {[
                { label: "Agentic Wallet", value: "Onchain identity", tone: "text-cyan-200" },
                { label: "Execution", value: "PolicyGate + registry", tone: "text-lime-200" },
                { label: "Wallet stack", value: "RainbowKit / Wagmi / viem", tone: "text-white" },
                { label: "Chain", value: "X Layer", tone: "text-emerald-200" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                  <span className="text-sm text-white/55">{item.label}</span>
                  <span className={cn("text-sm font-medium", item.tone)}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
