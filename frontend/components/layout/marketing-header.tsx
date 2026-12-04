"use client";

import Link from "next/link";
import { Scale } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

const LINKS = [
  { label: "How it works", href: "#how" },
  { label: "Architecture", href: "#architecture" },
  { label: "Features", href: "#features" },
];

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15">
            <Scale className="h-5 w-5 text-primary" />
          </span>
          <span className="text-lg font-semibold tracking-tight">CodeCourt</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-muted transition-colors hover:text-foreground">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Dashboard
          </Link>
          <Link href="/dashboard" className={buttonVariants({ size: "sm" })}>
            Launch App
          </Link>
        </div>
      </div>
    </header>
  );
}
