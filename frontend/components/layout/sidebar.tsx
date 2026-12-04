"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard, FileText, PlusCircle, Gavel, History, BookOpen, Scale, X,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

const NAV = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Deals", href: "/dashboard/deals", icon: FileText },
  { label: "Create Deal", href: "/dashboard/create-deal", icon: PlusCircle },
  { label: "Disputes", href: "/dashboard/disputes", icon: Gavel },
  { label: "History", href: "/dashboard/history", icon: History },
];

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <Link href="/" className="mb-6 flex items-center gap-2 px-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15">
          <Scale className="h-5 w-5 text-primary" />
        </span>
        <span className="text-lg font-semibold tracking-tight">CodeCourt</span>
      </Link>
      {NAV.map((item) => {
        const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
              active ? "text-foreground" : "text-muted hover:bg-elevated hover:text-foreground"
            )}
          >
            {active && (
              <motion.span
                layoutId="sidebar-active"
                className="absolute inset-0 rounded-lg border border-primary/25 bg-primary/10"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <item.icon className="relative h-4 w-4" />
            <span className="relative">{item.label}</span>
          </Link>
        );
      })}
      <div className="mt-auto border-t border-border/60 pt-4">
        <a
          href="https://github.com/Olowodarey/codecourt"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-elevated hover:text-foreground"
        >
          <BookOpen className="h-4 w-4" /> Documentation
        </a>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 border-r border-border/60 bg-surface/40 lg:block">
      <div className="sticky top-0 h-screen">
        <SidebarContent />
      </div>
    </aside>
  );
}

export function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <motion.div
        initial={{ x: "-100%" }}
        animate={{ x: 0 }}
        exit={{ x: "-100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 240 }}
        className="absolute left-0 top-0 h-full w-64 border-r border-border bg-surface"
      >
        <button onClick={onClose} className="absolute right-3 top-4 text-muted hover:text-foreground">
          <X className="h-5 w-5" />
        </button>
        <SidebarContent onNavigate={onClose} />
      </motion.div>
    </div>
  );
}
