"use client";

import Link from "next/link";
import { useAccount } from "wagmi";
import { ArrowLeft, ArrowRight, Plus, Shield } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BrandMark } from "@/components/brand-mark";

const mockPolicies = [
  {
    agentWallet: "0x742d35Cc6634C0532925a3b844Bc9e7595f2b123",
    protocols: ["Uniswap V3", "Aave"],
    tokens: ["USDC", "ETH", "OKB"],
    dailyCap: 500,
    maxPerTx: 200,
    validUntil: 1767225600,
    active: true,
    spendUsed: 152,
  },
];

export default function PoliciesPage() {
  const { isConnected } = useAccount();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
            <BrandMark className="h-7 w-7" />
          </div>
          <div>
            <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45">Policy workspace</p>
            <h1 className="text-3xl font-semibold text-white">Delegation policies</h1>
          </div>
        </div>
        <Button asChild className="bg-white text-slate-950 hover:bg-slate-100">
          <Link href="/policies/create">
            <Plus className="mr-2 h-4 w-4" />
            New policy
          </Link>
        </Button>
      </div>

      {!isConnected ? (
        <div className="glass-panel rounded-[2rem] p-8 text-center">
          <Shield className="mx-auto h-12 w-12 text-cyan-200" />
          <h2 className="mt-4 text-2xl font-semibold text-white">Connect your wallet to view policies</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">
            The workspace is keyed to your connected wallet so the policy list stays scoped to the owner.
          </p>
          <div className="mt-6 flex justify-center">
            <Button asChild className="bg-white text-slate-950 hover:bg-slate-100">
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to dashboard
              </Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="glass-panel rounded-[2rem] p-6">
            <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45">Scope</p>
                <p className="mt-2 text-lg text-white/80">Owner-bound policies, live onchain, and readable at a glance.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.24em] text-white/45">Open policies</p>
                  <p className="mt-2 text-xl font-semibold text-white">{mockPolicies.length}</p>
                </div>
                <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.24em] text-white/45">Today used</p>
                  <p className="mt-2 text-xl font-semibold text-cyan-200">152 USDC</p>
                </div>
              </div>
            </div>
          </div>

          {mockPolicies.map((policy) => (
            <div key={policy.agentWallet} className="glass-panel rounded-[2rem] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45">Agent wallet</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">
                    {policy.agentWallet.slice(0, 6)}…{policy.agentWallet.slice(-4)}
                  </h2>
                  <p className="mt-2 text-sm text-slate-300">Created to keep treasury actions inside a strict policy boundary.</p>
                </div>
                <Badge className={policy.active ? "bg-emerald-400/15 text-emerald-100" : "bg-rose-400/15 text-rose-100"}>
                  {policy.active ? "Active" : "Revoked"}
                </Badge>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[
                  { label: "Daily cap", value: `${policy.dailyCap} USDC` },
                  { label: "Per tx", value: `${policy.maxPerTx} USDC` },
                  { label: "Expires", value: new Date(policy.validUntil * 1000).toLocaleDateString() },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                    <p className="text-xs uppercase tracking-[0.24em] text-white/45">{item.label}</p>
                    <p className="mt-2 text-sm font-medium text-white">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <p className="mb-2 text-xs uppercase tracking-[0.24em] text-white/45">Protocols</p>
                  <div className="flex flex-wrap gap-2">
                    {policy.protocols.map((protocol) => (
                      <Badge key={protocol} variant="outline" className="border-white/10 bg-white/5 text-white/75">
                        {protocol}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs uppercase tracking-[0.24em] text-white/45">Tokens</p>
                  <div className="flex flex-wrap gap-2">
                    {policy.tokens.map((token) => (
                      <Badge key={token} variant="outline" className="border-white/10 bg-white/5 text-white/75">
                        {token}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/8 bg-black/20 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/55">Spend progress</span>
                    <span className="font-mono text-white">{policy.spendUsed} / {policy.dailyCap} USDC</span>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-white/8">
                    <div className="h-full w-[30%] rounded-full bg-gradient-to-r from-cyan-400 to-lime-300" />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-white/8 pt-5">
                <Button variant="outline" className="border-white/10 bg-white/5 text-white hover:bg-white/10">
                  Edit policy
                </Button>
                <Button variant="outline" className="border-white/10 bg-white/5 text-white hover:bg-white/10">
                  Revoke
                </Button>
                <Button asChild className="bg-white text-slate-950 hover:bg-slate-100">
                  <Link href="/policies/create">
                    Duplicate
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
