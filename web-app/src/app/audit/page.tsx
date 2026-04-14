"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock3, Shield, Slash } from "lucide-react";
import { useAccount } from "wagmi";

import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type AuditEvent = {
  event: string;
  agentWallet?: string;
  owner?: string;
  previousGate?: string;
  newGate?: string;
  actionHash?: string;
  reason?: string;
  amount?: string;
  txHash: string;
  blockNumber: string;
  timestamp?: string;
};

export default function AuditPage() {
  const { address, isConnected } = useAccount();
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scope, setScope] = useState<"registry" | "wallet">("registry");

  const LOAD_TIMEOUT_MS = 30_000;

  useEffect(() => {
    const controller = new AbortController();

    async function loadAudit() {
      setIsLoading(true);
      setError(null);

      let timedOut = false;
      const timeoutId = window.setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, LOAD_TIMEOUT_MS);

      try {
        const url =
          scope === "wallet" && isConnected && address
            ? `/api/audit?agentWallet=${address}&limit=10`
            : "/api/audit?limit=10";

        const response = await fetch(url, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Failed to load audit trail (${response.status})`);
        }

        const data = (await response.json()) as { events: AuditEvent[] };
        setEvents(data.events || []);
      } catch (fetchError) {
        if ((fetchError as Error).name !== "AbortError") {
          setError(fetchError instanceof Error ? fetchError.message : "Failed to load audit trail");
        } else if (timedOut) {
          setError("Audit loading timed out while querying the deployed registry.");
        }
      } finally {
        window.clearTimeout(timeoutId);
        setIsLoading(false);
      }
    }

    void loadAudit();

    return () => controller.abort();
  }, [address, isConnected, scope]);

  useEffect(() => {
    if (scope === "wallet" && (!isConnected || !address)) {
      setScope("registry");
    }
  }, [address, isConnected, scope]);

  const scopeLabel = useMemo(
    () => (scope === "wallet" ? "Connected wallet activity" : "Registry activity"),
    [scope]
  );

  const walletScopeUnavailable = scope === "wallet" && (!isConnected || !address);
  const approvedCount = events.filter((event) => event.event === "ActionValidated" || event.event === "PolicyCreated" || event.event === "PolicyUpdated").length;
  const blockedCount = events.filter((event) => event.event === "ActionBlocked").length;

  const eventMeta = (event: AuditEvent) => {
    if (event.event === "ActionBlocked") {
      return {
        icon: Slash,
        tone: "text-rose-200",
        title: "Blocked action",
        detail: event.reason || "Denied by policy gate",
      };
    }

    if (event.event === "ActionValidated") {
      return {
        icon: Shield,
        tone: "text-cyan-200",
        title: "Action approved",
        detail: event.amount ? `${event.amount} units routed through PolicyGate.` : "Policy approved the action.",
      };
    }

    if (event.event === "PolicyCreated") {
      return {
        icon: CheckCircle2,
        tone: "text-emerald-200",
        title: "Policy created",
        detail: "A delegation policy was created on X Layer testnet.",
      };
    }

    if (event.event === "PolicyUpdated") {
      return {
        icon: CheckCircle2,
        tone: "text-emerald-200",
        title: "Policy updated",
        detail: "A delegation policy was updated onchain.",
      };
    }

    if (event.event === "PolicyGateUpdated") {
      return {
        icon: Shield,
        tone: "text-cyan-200",
        title: "Policy gate updated",
        detail: event.newGate ? `Registry gate updated to ${event.newGate}.` : "The registry gate configuration changed.",
      };
    }

    if (event.event === "PolicyPaused") {
      return {
        icon: Slash,
        tone: "text-rose-200",
        title: "Policy paused",
        detail: "The policy was temporarily disabled.",
      };
    }

    if (event.event === "DailyCapReset") {
      return {
        icon: Clock3,
        tone: "text-cyan-200",
        title: "Daily cap reset",
        detail: event.amount ? `The day spend reset to ${event.amount}.` : "The daily spend window rolled over.",
      };
    }

    return {
      icon: Clock3,
      tone: "text-white/70",
      title: event.event,
      detail: event.txHash,
    };
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
            <BrandMark className="h-7 w-7" />
          </div>
          <div>
            <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45">Audit trail</p>
            <h1 className="text-3xl font-semibold text-white">Execution history</h1>
          </div>
        </div>
        <Button asChild variant="outline" className="border-white/10 bg-white/5 text-white hover:bg-white/10">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back home
          </Link>
        </Button>
      </div>

      {walletScopeUnavailable ? (
        <div className="glass-panel rounded-[2rem] p-8 text-center">
          <Shield className="mx-auto h-12 w-12 text-cyan-200" />
          <h2 className="mt-4 text-2xl font-semibold text-white">Connect your wallet to see wallet-only events</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">
            Wallet filtering is optional, but connecting lets you switch between registry-wide and wallet-specific history.
          </p>
        </div>
      ) : isLoading ? (
        <div className="glass-panel rounded-[2rem] p-8 text-center text-white/70">
          Loading audit history from the deployed registry...
        </div>
      ) : error ? (
        <div className="glass-panel rounded-[2rem] p-8 text-center">
          <Shield className="mx-auto h-12 w-12 text-rose-300" />
          <h2 className="mt-4 text-2xl font-semibold text-white">Could not load audit history</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">{error}</p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="glass-panel rounded-[2rem] p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45">Summary</p>
              <div className="flex rounded-full border border-white/10 bg-white/5 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setScope("registry")}
                  className={`rounded-full px-3 py-1 transition ${scope === "registry" ? "bg-white text-slate-950" : "text-white/65 hover:text-white"}`}
                >
                  Registry
                </button>
                <button
                  type="button"
                  onClick={() => setScope("wallet")}
                  disabled={!isConnected || !address}
                  className={`rounded-full px-3 py-1 transition ${
                    scope === "wallet"
                      ? "bg-white text-slate-950"
                      : "text-white/65 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  }`}
                >
                  Wallet
                </button>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {[
                { label: "Approved actions", value: String(approvedCount), tone: "text-emerald-200" },
                { label: "Blocked actions", value: String(blockedCount), tone: "text-rose-200" },
                { label: "View mode", value: scopeLabel, tone: "text-cyan-200" },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.24em] text-white/45">{item.label}</p>
                  <p className={`mt-2 text-xl font-semibold ${item.tone}`}>{item.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-white/8 bg-black/20 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/55">Event volume</span>
                <span className="font-mono text-white">{events.length} events</span>
              </div>
              <div className="mt-3 h-2 rounded-full bg-white/8">
                <div className="h-full w-[30%] rounded-full bg-gradient-to-r from-cyan-400 to-lime-300" />
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-[2rem] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45">Timeline</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">
                  {scope === "wallet" ? "Recent wallet events" : "Recent registry events"}
                </h2>
              </div>
              <Badge className="border border-white/10 bg-white/5 text-white/75">{scopeLabel}</Badge>
            </div>

            <div className="mt-6 space-y-4">
              {events.length === 0 ? (
                <div className="rounded-2xl border border-white/8 bg-black/20 p-6 text-sm text-slate-300">
                  {scope === "wallet"
                    ? "No events were found for the connected wallet yet."
                    : "No registry events were found yet."}
                </div>
              ) : (
                events.map((event) => {
                  const meta = eventMeta(event);
                  const Icon = meta.icon;
                  return (
                    <div key={`${event.txHash}-${event.blockNumber}`} className="flex gap-4 rounded-2xl border border-white/8 bg-black/20 p-4">
                      <div className="flex w-16 shrink-0 flex-col items-center gap-2 text-white/45">
                        <Clock3 className="h-4 w-4" />
                        <span className="font-mono text-sm">{event.blockNumber}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-base font-semibold text-white">{meta.title}</h3>
                            <p className="mt-1 text-sm text-slate-300">{meta.detail}</p>
                            {event.newGate ? <p className="mt-2 font-mono text-xs text-white/55">{event.newGate}</p> : null}
                          </div>
                          <Icon className={`h-5 w-5 ${meta.tone}`} />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
