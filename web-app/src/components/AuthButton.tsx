"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AuthButton() {
  return (
    <ConnectButton.Custom>
      {({ account, chain, mounted, openAccountModal, openChainModal, openConnectModal }) => {
        const ready = mounted;
        const connected = ready && account && chain;

        if (!ready) {
          return (
            <Button
              variant="outline"
              className="border-white/10 bg-white/5 text-white/50"
              disabled
            >
              Loading wallet
            </Button>
          );
        }

        if (!connected) {
          return (
            <Button
              onClick={openConnectModal}
              className="bg-[linear-gradient(135deg,#e2e8f0_0%,#a3e635_100%)] text-slate-950 hover:opacity-95"
            >
              <Wallet className="mr-2 h-4 w-4" />
              Connect wallet
            </Button>
          );
        }

        if (chain?.unsupported) {
          return (
            <Button
              onClick={openChainModal}
              className="border border-amber-400/30 bg-amber-400/10 text-amber-100 hover:bg-amber-400/15"
            >
              Wrong network
            </Button>
          );
        }

        return (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              onClick={openChainModal}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium tracking-[0.18em] text-white/75 transition hover:border-white/20 hover:bg-white/10"
            >
              {chain.name}
            </button>
            <button
              onClick={openAccountModal}
              className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-2 text-sm font-medium text-white transition hover:border-cyan-300/30 hover:bg-cyan-300/15"
            >
              <span className="font-mono text-xs tracking-[0.18em] text-white/85">
                {account.address.slice(0, 6)}…{account.address.slice(-4)}
              </span>
            </button>
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
}
