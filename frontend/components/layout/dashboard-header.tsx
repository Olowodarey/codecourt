"use client";

import { useState } from "react";
import { Menu, Bell, Copy, Check, Wallet } from "lucide-react";
import { useWallet } from "@/hooks/use-wallet";
import { shortAddr } from "@/lib/utils/cn";
import { MobileSidebar } from "./sidebar";

export function DashboardHeader() {
  const { address, network } = useWallet();
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!address) return;
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border/60 bg-background/80 px-4 backdrop-blur-xl sm:px-6">
        <button className="lg:hidden" onClick={() => setMenuOpen(true)}>
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden items-center gap-2 text-sm text-muted lg:flex">
          <span className="flex h-2 w-2 rounded-full bg-success" />
          <span>{network}</span>
          <span className="text-border">·</span>
          <span className="font-mono text-xs">chain 61997</span>
        </div>
        <div className="flex items-center gap-3">
          <button className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground">
            <Bell className="h-4 w-4" />
          </button>
          <button
            onClick={copy}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm transition-colors hover:border-primary/40"
          >
            <Wallet className="h-4 w-4 text-primary" />
            <span className="font-mono text-xs">{shortAddr(address)}</span>
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5 text-muted" />}
          </button>
        </div>
      </header>
      <MobileSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
