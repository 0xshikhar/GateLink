"use client";

import type { Dispatch, SetStateAction } from "react";
import { useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import { ArrowLeft, CheckCircle2, Plus, Shield, Sparkles, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { BrandMark } from "@/components/brand-mark";

export default function CreatePolicyPage() {
  const { isConnected } = useAccount();
  const [formData, setFormData] = useState({
    agentWallet: "",
    dailySpendCap: "500",
    maxAmountPerTx: "200",
    validUntil: "",
    subDelegationAllowed: false,
  });
  const [tokenAllowlist, setTokenAllowlist] = useState<string[]>(["USDC", "ETH", "OKB"]);
  const [protocolAllowlist, setProtocolAllowlist] = useState<string[]>(["Uniswap", "Aave"]);

  const addField = (setter: Dispatch<SetStateAction<string[]>>) => setter((current) => [...current, ""]);
  const removeField = (
    setter: Dispatch<SetStateAction<string[]>>,
    list: string[],
    index: number,
  ) => {
    if (list.length > 1) {
      setter(list.filter((_, i) => i !== index));
    }
  };

  const updateField = (
    setter: Dispatch<SetStateAction<string[]>>,
    list: string[],
    index: number,
    value: string,
  ) => {
    const next = [...list];
    next[index] = value;
    setter(next);
  };

  if (!isConnected) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-[2rem] p-8 text-center">
          <Shield className="mx-auto h-12 w-12 text-cyan-200" />
          <h1 className="mt-4 text-3xl font-semibold text-white">Connect your wallet first</h1>
          <p className="mt-2 text-sm text-slate-300">
            The policy creator is scoped to the connected wallet and writes delegation settings for the Agentic Wallet you own.
          </p>
          <div className="mt-6">
            <Button asChild className="bg-white text-slate-950 hover:bg-slate-100">
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to dashboard
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Button asChild variant="ghost" className="mb-6 text-white/65 hover:bg-white/5 hover:text-white">
        <Link href="/policies">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to policies
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="glass-panel rounded-[2rem] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
              <BrandMark className="h-7 w-7" />
            </div>
            <div>
              <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45">Policy builder</p>
              <h1 className="text-3xl font-semibold text-white">Create delegation policy</h1>
            </div>
          </div>

          <form className="mt-8 space-y-8">
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-white">
                <Shield className="h-5 w-5 text-cyan-200" />
                <h2 className="text-lg font-semibold">Agent wallet</h2>
              </div>
              <div className="space-y-2">
                <Label htmlFor="agentWallet" className="text-white/70">Agent wallet address</Label>
                <Input
                  id="agentWallet"
                  placeholder="0x..."
                  value={formData.agentWallet}
                  onChange={(e) => setFormData({ ...formData, agentWallet: e.target.value })}
                  className="border-white/10 bg-black/20 text-white placeholder:text-white/30"
                />
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2 text-white">
                <Sparkles className="h-5 w-5 text-lime-200" />
                <h2 className="text-lg font-semibold">Spending limits</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="dailySpendCap" className="text-white/70">Daily spend cap</Label>
                  <Input
                    id="dailySpendCap"
                    type="number"
                    placeholder="500"
                    value={formData.dailySpendCap}
                    onChange={(e) => setFormData({ ...formData, dailySpendCap: e.target.value })}
                    className="border-white/10 bg-black/20 text-white placeholder:text-white/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxAmountPerTx" className="text-white/70">Max per transaction</Label>
                  <Input
                    id="maxAmountPerTx"
                    type="number"
                    placeholder="200"
                    value={formData.maxAmountPerTx}
                    onChange={(e) => setFormData({ ...formData, maxAmountPerTx: e.target.value })}
                    className="border-white/10 bg-black/20 text-white placeholder:text-white/30"
                  />
                </div>
              </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-white">Token allowlist</h2>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addField(setTokenAllowlist)}
                    className="border-white/10 bg-white/5 text-white hover:bg-white/10"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add
                  </Button>
                </div>
                <div className="space-y-3">
                  {tokenAllowlist.map((token, index) => (
                    <div key={`token-${index}`} className="flex gap-2">
                      <Input
                        value={token}
                        onChange={(e) => updateField(setTokenAllowlist, tokenAllowlist, index, e.target.value)}
                        className="border-white/10 bg-black/20 text-white placeholder:text-white/30"
                        placeholder="USDC, ETH, OKB..."
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeField(setTokenAllowlist, tokenAllowlist, index)}
                        className="text-white/50 hover:bg-white/5 hover:text-white"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-white">Protocol allowlist</h2>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addField(setProtocolAllowlist)}
                    className="border-white/10 bg-white/5 text-white hover:bg-white/10"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add
                  </Button>
                </div>
                <div className="space-y-3">
                  {protocolAllowlist.map((protocol, index) => (
                    <div key={`protocol-${index}`} className="flex gap-2">
                      <Input
                        value={protocol}
                        onChange={(e) => updateField(setProtocolAllowlist, protocolAllowlist, index, e.target.value)}
                        className="border-white/10 bg-black/20 text-white placeholder:text-white/30"
                        placeholder="Uniswap, Aave..."
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeField(setProtocolAllowlist, protocolAllowlist, index)}
                        className="text-white/50 hover:bg-white/5 hover:text-white"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="flex items-center justify-between rounded-2xl border border-white/8 bg-black/20 px-4 py-4">
              <div>
                <h2 className="text-sm font-medium text-white">Allow sub-delegation</h2>
                <p className="text-xs text-white/45">Let this agent delegate part of its scope to another agent.</p>
              </div>
              <Switch
                checked={formData.subDelegationAllowed}
                onCheckedChange={(checked) => setFormData({ ...formData, subDelegationAllowed: checked })}
              />
            </section>
          </form>
        </div>

        <aside className="space-y-6">
          <div className="glass-panel rounded-[2rem] p-6">
            <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45">Preview</p>
            <div className="mt-4 space-y-3 text-sm text-white/80">
              <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                <p className="text-white/45">Agent</p>
                <p className="mt-1 font-mono text-xs">{formData.agentWallet || "0x…"}</p>
              </div>
              <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                <p className="text-white/45">Limits</p>
                <p className="mt-1">{formData.maxAmountPerTx} USDC / tx, {formData.dailySpendCap} USDC / day</p>
              </div>
              <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                <p className="text-white/45">Scope</p>
                <p className="mt-1">Token and protocol allowlists, wired through PolicyGate on X Layer.</p>
              </div>
            </div>
            <Button className="mt-6 w-full bg-white text-slate-950 hover:bg-slate-100">
              Create policy
              <CheckCircle2 className="ml-2 h-4 w-4" />
            </Button>
          </div>

          <div className="glass-panel rounded-[2rem] p-6">
            <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45">What happens next</p>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">The policy is written onchain.</li>
              <li className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">The agent checks the registry before execution.</li>
              <li className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">PolicyGate forwards only approved calls.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
