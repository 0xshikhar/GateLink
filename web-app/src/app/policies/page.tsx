"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAccount, useChainId, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { ArrowLeft, ArrowRight, Loader2, Plus, Shield } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { contractAddresses, contractABIs } from "@/lib/contracts";
import { xLayerTestnet } from "@/lib/customChain";

type Policy = {
  agentWallet: string;
  tokenLabels: string[];
  protocolLabels: string[];
  dailySpendCap: string;
  maxAmountPerTx: string;
  validUntil: string;
  currentDaySpend: string;
  active: boolean;
  exists: boolean;
};

const LOAD_TIMEOUT_MS = 30_000;

export default function PoliciesPage() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { writeContractAsync, data: txHash } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  const [policies, setPolicies] = useState<Policy[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);
  const [activeAction, setActiveAction] = useState<string | null>(null);

  const isOnTestnet = chainId === xLayerTestnet.id;

  const loadPolicies = useMemo(
    () => async (controller?: AbortController) => {
      if (!isConnected || !address) {
        setPolicies([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);
      setWarning(null);

      let timedOut = false;
      const timeoutId = window.setTimeout(() => {
        timedOut = true;
        controller?.abort();
      }, LOAD_TIMEOUT_MS);

      try {
        const response = await fetch(`/api/policies?owner=${address}`, {
          signal: controller?.signal,
        });

        if (!response.ok) {
          throw new Error(`Failed to load policies (${response.status})`);
        }

        const data = (await response.json()) as { policies: Policy[]; warning?: string };
        setWarning(data.warning ?? null);
        setPolicies(data.policies || []);
      } catch (fetchError) {
        if ((fetchError as Error).name !== "AbortError") {
          setError(fetchError instanceof Error ? fetchError.message : "Failed to load policies");
        } else if (timedOut) {
          setError("Policy loading timed out while querying the deployed registry.");
        }
      } finally {
        window.clearTimeout(timeoutId);
        setIsLoading(false);
      }
    },
    [address, isConnected]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadPolicies(controller);
    return () => controller.abort();
  }, [loadPolicies, refreshTick]);

  useEffect(() => {
    if (isSuccess) {
      setStatusMessage("Policy transaction confirmed onchain.");
      setActiveAction(null);
      setRefreshTick((current) => current + 1);
    }
  }, [isSuccess]);

  const openPolicies = policies.length;
  const todayUsed = policies.reduce((sum, policy) => sum + Number(policy.currentDaySpend || 0), 0);

  const formatDate = (value: string) => {
    const timestamp = Number(value);
    if (!Number.isFinite(timestamp)) {
      return "Unknown";
    }
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  async function handlePolicyAction(agentWallet: string, method: "pausePolicy" | "revokePolicy") {
    if (!isOnTestnet) {
      setError("Switch to X Layer Testnet before sending policy writes.");
      return;
    }

    setStatusMessage("");
    setError(null);
    setActiveAction(`${method}:${agentWallet}`);

    try {
      const hash = await writeContractAsync({
        address: contractAddresses.delegationRegistry as `0x${string}`,
        abi: contractABIs.delegationRegistry,
        functionName: method,
        args: [agentWallet as `0x${string}`],
      });
      setStatusMessage(`Transaction submitted: ${hash}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : `Failed to ${method}`);
      setActiveAction(null);
    }
  }

  if (!isConnected) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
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
      </div>
    );
  }

  if (!isOnTestnet) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-[2rem] p-8 text-center">
          <Shield className="mx-auto h-12 w-12 text-cyan-200" />
          <h2 className="mt-4 text-2xl font-semibold text-white">Switch to X Layer Testnet</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">
            The policy workspace reads and writes the deployed X Layer testnet contracts.
          </p>
        </div>
      </div>
    );
  }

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

      {isLoading ? (
        <div className="glass-panel rounded-[2rem] p-8 text-center text-white/70">
          Loading policies from the deployed registry...
        </div>
      ) : warning ? (
        <div className="glass-panel rounded-[2rem] p-8 text-center">
          <Shield className="mx-auto h-12 w-12 text-amber-200" />
          <h2 className="mt-4 text-2xl font-semibold text-white">Policies are temporarily unavailable</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">{warning}</p>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400">
            The page stayed functional, but the live X Layer RPC could not be reached from this environment.
          </p>
        </div>
      ) : error ? (
        <div className="glass-panel rounded-[2rem] p-8 text-center">
          <Shield className="mx-auto h-12 w-12 text-rose-300" />
          <h2 className="mt-4 text-2xl font-semibold text-white">Could not load policies</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">{error}</p>
        </div>
      ) : policies.length === 0 ? (
        <div className="glass-panel rounded-[2rem] p-8 text-center">
          <Shield className="mx-auto h-12 w-12 text-cyan-200" />
          <h2 className="mt-4 text-2xl font-semibold text-white">No onchain policies found</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">
            This view only shows policies owned by the connected wallet. If a policy was created from a different wallet, connect that wallet to see it.
          </p>
          <div className="mt-6 flex justify-center">
            <Button asChild className="bg-white text-slate-950 hover:bg-slate-100">
              <Link href="/policies/create">
                <Plus className="mr-2 h-4 w-4" />
                Create the first policy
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
                  <p className="mt-2 text-xl font-semibold text-white">{openPolicies}</p>
                </div>
                <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.24em] text-white/45">Today used</p>
                  <p className="mt-2 text-xl font-semibold text-cyan-200">{todayUsed} USDC</p>
                </div>
              </div>
            </div>
          </div>

          {statusMessage ? (
            <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-100">
              {statusMessage}
            </div>
          ) : null}

          {policies.map((policy) => (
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
                  { label: "Daily cap", value: `${policy.dailySpendCap} USDC` },
                  { label: "Per tx", value: `${policy.maxAmountPerTx} USDC` },
                  { label: "Expires", value: formatDate(policy.validUntil) },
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
                    {policy.protocolLabels.map((protocol) => (
                      <Badge key={protocol} variant="outline" className="border-white/10 bg-white/5 text-white/75">
                        {protocol}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs uppercase tracking-[0.24em] text-white/45">Tokens</p>
                  <div className="flex flex-wrap gap-2">
                    {policy.tokenLabels.map((token) => (
                      <Badge key={token} variant="outline" className="border-white/10 bg-white/5 text-white/75">
                        {token}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/8 bg-black/20 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/55">Spend progress</span>
                    <span className="font-mono text-white">
                      {policy.currentDaySpend} / {policy.dailySpendCap} USDC
                    </span>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-white/8">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-lime-300"
                      style={{
                        width: `${Math.min(
                          100,
                          (Number(policy.currentDaySpend || 0) / Math.max(Number(policy.dailySpendCap || 1), 1)) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-white/8 pt-5">
                <Button asChild variant="outline" className="border-white/10 bg-white/5 text-white hover:bg-white/10">
                  <Link href={`/policies/create?agentWallet=${policy.agentWallet}`}>
                    Edit policy
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="border-white/10 bg-white/5 text-white hover:bg-white/10"
                  onClick={() => void handlePolicyAction(policy.agentWallet, policy.active ? "pausePolicy" : "revokePolicy")}
                  disabled={Boolean(activeAction) && activeAction !== `pausePolicy:${policy.agentWallet}` && activeAction !== `revokePolicy:${policy.agentWallet}` && isConfirming}
                >
                  {activeAction && activeAction.includes(policy.agentWallet) ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {policy.active ? "Pause" : "Revoke"}
                </Button>
                <Button asChild className="bg-white text-slate-950 hover:bg-slate-100">
                  <Link href="/policies/create">
                    New policy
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
