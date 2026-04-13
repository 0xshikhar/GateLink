"use client";

import { useEffect, useMemo, useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccount, useChainId, usePublicClient, useSwitchChain, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { encodeFunctionData, isAddress, parseUnits, type Hex } from "viem";
import { ArrowLeft, CheckCircle2, Plus, Shield, Sparkles, Trash2, Wallet } from "lucide-react";

import deployment from "@/deployments/xlayerTestnet.json";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { contractAddresses, contractABIs } from "@/lib/contracts";
import { xLayerTestnet } from "@/lib/customChain";

type PolicyPreview = {
  exists: boolean;
  agentWallet?: string;
  tokenAllowlist?: string[];
  protocolAllowlist?: string[];
  allowedActions?: string[];
  dailySpendCap?: string;
  maxAmountPerTx?: string;
  validUntil?: string;
  subDelegationAllowed?: boolean;
};

type FormState = {
  agentWallet: string;
  dailySpendCap: string;
  maxAmountPerTx: string;
  validUntil: string;
  subDelegationAllowed: boolean;
};

const defaultSelector = encodeFunctionData({
  abi: [
    {
      type: "function",
      name: "execute",
      stateMutability: "payable",
      inputs: [{ name: "amount", type: "uint256" }],
      outputs: [{ name: "", type: "uint256" }],
    },
  ],
  functionName: "execute",
  args: [BigInt(0)],
}).slice(0, 10) as Hex;

function normalizeList(values: string[]) {
  return values
    .map((value) => value.trim())
    .filter(Boolean);
}

function formatDateInput(timestampSeconds: string) {
  const timestamp = Number(timestampSeconds);
  if (!Number.isFinite(timestamp) || timestamp <= 0) {
    return "";
  }

  return new Date(timestamp * 1000).toISOString().slice(0, 10);
}

function toUnixSeconds(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 0 : Math.floor(date.getTime() / 1000);
}

export default function CreatePolicyPage() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const router = useRouter();
  const publicClient = usePublicClient();
  const { switchChain, isPending: isSwitching } = useSwitchChain();
  const { writeContractAsync, data: txHash } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  const [formData, setFormData] = useState<FormState>({
    agentWallet: "",
    dailySpendCap: "500",
    maxAmountPerTx: "200",
    validUntil: "",
    subDelegationAllowed: false,
  });
  const [tokenAllowlist, setTokenAllowlist] = useState<string[]>([deployment.mockUSDC]);
  const [protocolAllowlist, setProtocolAllowlist] = useState<string[]>([deployment.mockProtocol]);
  const [allowedActions, setAllowedActions] = useState<string[]>([defaultSelector]);
  const [mode, setMode] = useState<"create" | "update">("create");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isLoadingPolicy, setIsLoadingPolicy] = useState(false);
  const [queryAgentWallet, setQueryAgentWallet] = useState("");

  const isOnTestnet = chainId === xLayerTestnet.id;
  const preview = useMemo<PolicyPreview>(
    () => ({
      exists: mode === "update",
      agentWallet: formData.agentWallet,
      tokenAllowlist,
      protocolAllowlist,
      allowedActions,
      dailySpendCap: formData.dailySpendCap,
      maxAmountPerTx: formData.maxAmountPerTx,
      validUntil: formData.validUntil,
      subDelegationAllowed: formData.subDelegationAllowed,
    }),
    [allowedActions, formData, mode, protocolAllowlist, tokenAllowlist]
  );

  useEffect(() => {
    setQueryAgentWallet(new URLSearchParams(window.location.search).get("agentWallet") ?? "");
  }, []);

  useEffect(() => {
    if (!isConnected || !address) {
      return;
    }

    let cancelled = false;

    async function loadExistingPolicy() {
      setIsLoadingPolicy(true);
      setError("");

      try {
        const response = await fetch(`/api/policies?owner=${address}`);
        if (!response.ok) {
          throw new Error(`Failed to load existing policies (${response.status})`);
        }

        const data = (await response.json()) as { policies?: PolicyPreview[] };
        const existing = data.policies?.find((policy) => policy.agentWallet?.toLowerCase() === queryAgentWallet?.toLowerCase());

        if (!cancelled && queryAgentWallet) {
          setFormData((current) => ({
            ...current,
            agentWallet: queryAgentWallet,
            dailySpendCap: existing?.dailySpendCap ? String(Number(existing.dailySpendCap) / 1_000_000) : current.dailySpendCap,
            maxAmountPerTx: existing?.maxAmountPerTx ? String(Number(existing.maxAmountPerTx) / 1_000_000) : current.maxAmountPerTx,
            validUntil: existing?.validUntil ? formatDateInput(existing.validUntil) : current.validUntil,
            subDelegationAllowed: existing?.subDelegationAllowed ?? current.subDelegationAllowed,
          }));
          if (existing) {
            setMode("update");
            setTokenAllowlist(existing.tokenAllowlist?.length ? existing.tokenAllowlist : [deployment.mockUSDC]);
            setProtocolAllowlist(existing.protocolAllowlist?.length ? existing.protocolAllowlist : [deployment.mockProtocol]);
            setAllowedActions(existing.allowedActions?.length ? existing.allowedActions : [defaultSelector]);
          }
        }
      } catch (fetchError) {
        if (!cancelled) {
          setError(fetchError instanceof Error ? fetchError.message : "Failed to load policy state");
        }
      } finally {
        if (!cancelled) {
          setIsLoadingPolicy(false);
        }
      }
    }

    void loadExistingPolicy();

    return () => {
      cancelled = true;
    };
  }, [address, isConnected, queryAgentWallet]);

  useEffect(() => {
    if (isSuccess) {
      setStatusMessage(mode === "update" ? "Policy updated onchain." : "Policy created onchain.");
    }
  }, [isSuccess, mode]);

  const addField = (setter: Dispatch<SetStateAction<string[]>>) => setter((current) => [...current, ""]);
  const removeField = (setter: Dispatch<SetStateAction<string[]>>, list: string[], index: number) => {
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

  const reportIssue = (stage: string, details: Record<string, unknown>) => {
    console.error("[CreatePolicy]", stage, details);
  };

  const toReadableError = (value: unknown) => {
    if (value instanceof Error) {
      return value.message || value.name;
    }

    if (typeof value === "string") {
      return value;
    }

    return "Unknown policy submission error";
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setStatusMessage("");

    if (!isConnected || !address) {
      setError("Connect your wallet first.");
      return;
    }

    if (!isOnTestnet) {
      setError("Switch to X Layer Testnet before writing a policy.");
      return;
    }

    const agentWallet = formData.agentWallet.trim();
    const tokens = normalizeList(tokenAllowlist);
    const protocols = normalizeList(protocolAllowlist);
    const actions = normalizeList(allowedActions) as Hex[];

    if (!isAddress(agentWallet)) {
      reportIssue("validation", { field: "agentWallet", value: formData.agentWallet });
      setError("Enter a valid agent wallet address.");
      return;
    }

    if (tokens.length === 0 || protocols.length === 0 || actions.length === 0) {
      reportIssue("validation", {
        field: "allowlists",
        tokenAllowlist: tokens,
        protocolAllowlist: protocols,
        allowedActions: actions,
      });
      setError("Token, protocol, and action allowlists cannot be empty.");
      return;
    }

    if (!tokens.every((value) => isAddress(value)) || !protocols.every((value) => isAddress(value))) {
      reportIssue("validation", {
        field: "allowlist-addresses",
        tokenAllowlist: tokens,
        protocolAllowlist: protocols,
      });
      setError("Allowlists must contain valid contract addresses.");
      return;
    }

    if (!actions.every((selector) => /^0x[0-9a-fA-F]{8}$/.test(selector))) {
      reportIssue("validation", { field: "allowedActions", value: actions });
      setError("Actions must be 4-byte selectors like 0x12345678.");
      return;
    }

    const maxAmountPerTx = parseUnits(formData.maxAmountPerTx || "0", 6);
    const dailySpendCap = parseUnits(formData.dailySpendCap || "0", 6);
    const validUntil = toUnixSeconds(formData.validUntil);

    if (maxAmountPerTx === BigInt(0) || dailySpendCap === BigInt(0) || validUntil === 0) {
      reportIssue("validation", {
        field: "limits",
        maxAmountPerTx: formData.maxAmountPerTx,
        dailySpendCap: formData.dailySpendCap,
        validUntil: formData.validUntil,
      });
      setError("Set a valid max amount, daily cap, and expiry date.");
      return;
    }

    try {
      if (!publicClient) {
        reportIssue("simulation", { reason: "publicClient unavailable" });
        setError("Wallet client is still initializing. Try again in a moment.");
        return;
      }

      const config = {
        agentWallet,
        tokenAllowlist: tokens as `0x${string}`[],
        protocolAllowlist: protocols as `0x${string}`[],
        allowedActions: actions,
        maxAmountPerTx,
        dailySpendCap,
        validUntil,
        subDelegationAllowed: formData.subDelegationAllowed,
      } as const;

      await publicClient.simulateContract({
        address: contractAddresses.delegationRegistry as `0x${string}`,
        abi: contractABIs.delegationRegistry,
        account: address,
        functionName: mode === "update" ? "updatePolicy" : "createPolicy",
        args: [config],
      });

      const hash = await writeContractAsync({
        address: contractAddresses.delegationRegistry as `0x${string}`,
        abi: contractABIs.delegationRegistry,
        functionName: mode === "update" ? "updatePolicy" : "createPolicy",
        args: [config],
      });

      setStatusMessage(`Transaction submitted: ${hash}`);
    } catch (submitError) {
      const rawMessage = toReadableError(submitError);
      const message =
        rawMessage === "fetch failed"
          ? "The X Layer testnet RPC could not be reached from this environment."
          : rawMessage.includes("User rejected")
            ? "Transaction was rejected in your wallet."
            : rawMessage;

      reportIssue("submission", {
        error: submitError,
        message,
        agentWallet,
        tokenAllowlist: tokens,
        protocolAllowlist: protocols,
        allowedActions: actions,
        maxAmountPerTx: maxAmountPerTx.toString(),
        dailySpendCap: dailySpendCap.toString(),
        validUntil,
      });
      setError(message);
    }
  }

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

  if (!isOnTestnet) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-[2rem] p-8 text-center">
          <Wallet className="mx-auto h-12 w-12 text-cyan-200" />
          <h1 className="mt-4 text-3xl font-semibold text-white">Switch to X Layer Testnet</h1>
          <p className="mt-2 text-sm text-slate-300">
            Policy writes are configured for the deployed X Layer testnet contracts.
          </p>
          <Button
            onClick={() => switchChain({ chainId: xLayerTestnet.id })}
            disabled={isSwitching}
            className="mt-6 bg-white text-slate-950 hover:bg-slate-100"
          >
            {isSwitching ? "Switching..." : "Switch network"}
          </Button>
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
              <h1 className="text-3xl font-semibold text-white">
                {mode === "update" ? "Update delegation policy" : "Create delegation policy"}
              </h1>
            </div>
          </div>

          {isLoadingPolicy ? (
            <div className="mt-6 rounded-2xl border border-white/8 bg-black/20 p-4 text-sm text-white/70">
              Loading existing onchain policy state...
            </div>
          ) : null}

          <form className="mt-8 space-y-8" onSubmit={handleSubmit}>
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-white">
                <Shield className="h-5 w-5 text-cyan-200" />
                <h2 className="text-lg font-semibold">Agent wallet</h2>
              </div>
              <div className="space-y-2">
                <Label htmlFor="agentWallet" className="text-white/70">
                  Agent wallet address
                </Label>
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
                  <Label htmlFor="dailySpendCap" className="text-white/70">
                    Daily spend cap
                  </Label>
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
                  <Label htmlFor="maxAmountPerTx" className="text-white/70">
                    Max per transaction
                  </Label>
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

            <section className="space-y-4">
              <div className="flex items-center gap-2 text-white">
                <CheckCircle2 className="h-5 w-5 text-cyan-200" />
                <h2 className="text-lg font-semibold">Allowed actions</h2>
              </div>
              <div className="space-y-3">
                {allowedActions.map((selector, index) => (
                  <div key={`action-${index}`} className="flex gap-2">
                    <Input
                      value={selector}
                      onChange={(e) => updateField(setAllowedActions, allowedActions, index, e.target.value)}
                      className="border-white/10 bg-black/20 text-white placeholder:text-white/30"
                      placeholder={defaultSelector}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeField(setAllowedActions, allowedActions, index)}
                      className="text-white/50 hover:bg-white/5 hover:text-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addField(setAllowedActions)}
                className="border-white/10 bg-white/5 text-white hover:bg-white/10"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add action selector
              </Button>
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
                        placeholder="0x..."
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
                        placeholder="0x..."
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

            <section className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="validUntil" className="text-white/70">
                  Expiry date
                </Label>
                <Input
                  id="validUntil"
                  type="date"
                  value={formData.validUntil}
                  onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                  className="border-white/10 bg-black/20 text-white"
                />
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

            {error ? (
              <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
                {error}
              </div>
            ) : null}

            {statusMessage ? (
              <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-100">
                {statusMessage}
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <Button type="submit" className="bg-white text-slate-950 hover:bg-slate-100" disabled={isConfirming}>
                {isConfirming ? "Waiting for confirmation..." : mode === "update" ? "Update policy" : "Create policy"}
                <CheckCircle2 className="ml-2 h-4 w-4" />
              </Button>
              <Button asChild variant="outline" className="border-white/10 bg-white/5 text-white hover:bg-white/10">
                <Link href="/policies">Cancel</Link>
              </Button>
            </div>
          </form>
        </div>

        <aside className="space-y-6">
          <div className="glass-panel rounded-[2rem] p-6">
            <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45">Preview</p>
            <div className="mt-4 space-y-3 text-sm text-white/80">
              <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                <p className="text-white/45">Agent</p>
                <p className="mt-1 font-mono text-xs">{preview.agentWallet || "0x…"}</p>
              </div>
              <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                <p className="text-white/45">Limits</p>
                <p className="mt-1">
                  {preview.maxAmountPerTx} USDC / tx, {preview.dailySpendCap} USDC / day
                </p>
              </div>
              <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                <p className="text-white/45">Scope</p>
                <p className="mt-1">{preview.tokenAllowlist?.length || 0} tokens, {preview.protocolAllowlist?.length || 0} protocols, {preview.allowedActions?.length || 0} actions.</p>
              </div>
              <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                <p className="text-white/45">Expires</p>
                <p className="mt-1">{formData.validUntil || "Select a date"}</p>
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-[2rem] p-6">
            <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45">What happens next</p>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">The policy is written onchain to the deployed registry.</li>
              <li className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">The agent checks the registry before execution.</li>
              <li className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">PolicyGate forwards only approved calls.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
