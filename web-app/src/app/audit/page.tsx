"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock3, Shield, Slash } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const events = [
  { time: "09:12", title: "Policy created", detail: "Treasury bot armed with a 500 USDC daily cap.", tone: "text-emerald-200", icon: CheckCircle2 },
  { time: "09:38", title: "Swap approved", detail: "78 USDC routed through PolicyGate to Uniswap.", tone: "text-cyan-200", icon: Shield },
  { time: "10:05", title: "Blocked action", detail: "Protocol call denied because it exceeded the per-tx limit.", tone: "text-rose-200", icon: Slash },
];

export default function AuditPage() {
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

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="glass-panel rounded-[2rem] p-6">
          <p className="text-[0.65rem] uppercase tracking-[0.32em] text-white/45">Summary</p>
          <div className="mt-4 space-y-3">
            {[
              { label: "Approved actions", value: "12", tone: "text-emerald-200" },
              { label: "Blocked actions", value: "3", tone: "text-rose-200" },
              { label: "Remaining headroom", value: "348 USDC", tone: "text-cyan-200" },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.24em] text-white/45">{item.label}</p>
                <p className={`mt-2 text-xl font-semibold ${item.tone}`}>{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-white/8 bg-black/20 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/55">Daily spend</span>
              <span className="font-mono text-white">152 / 500 USDC</span>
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
              <h2 className="mt-2 text-2xl font-semibold text-white">Recent policy events</h2>
            </div>
            <Badge className="border border-white/10 bg-white/5 text-white/75">Live demo data</Badge>
          </div>

          <div className="mt-6 space-y-4">
            {events.map((event) => {
              const Icon = event.icon;
              return (
                <div key={event.title} className="flex gap-4 rounded-2xl border border-white/8 bg-black/20 p-4">
                  <div className="flex w-16 shrink-0 flex-col items-center gap-2 text-white/45">
                    <Clock3 className="h-4 w-4" />
                    <span className="font-mono text-sm">{event.time}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-white">{event.title}</h3>
                        <p className="mt-1 text-sm text-slate-300">{event.detail}</p>
                      </div>
                      <Icon className={`h-5 w-5 ${event.tone}`} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
