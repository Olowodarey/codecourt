"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, PlusCircle, FileText } from "lucide-react";
import { DealTable } from "@/components/deal/deal-table";
import { Button } from "@/components/ui/button";
import { Input, EmptyState, Skeleton } from "@/components/ui/misc";
import { cn } from "@/lib/utils/cn";
import { useDeals } from "@/hooks/use-deals";
import { STATUS_META } from "@/lib/utils/status";
import type { DealStatus } from "@/lib/services/codecourt";

const FILTERS: (DealStatus | "all")[] = ["all", "open", "delivered", "disputed", "judged", "accepted"];

export default function DealsPage() {
  const { deals, error } = useDeals();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<DealStatus | "all">("all");

  const filtered = useMemo(() => {
    if (!deals) return [];
    return deals.filter((d) => {
      if (filter !== "all" && d.status !== filter) return false;
      if (!q) return true;
      const hay = `${d.id} ${d.brief} ${d.buyer} ${d.seller}`.toLowerCase();
      return hay.includes(q.toLowerCase());
    });
  }, [deals, q, filter]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Deals</h1>
          <p className="text-sm text-muted">Every escrowed deal on the CodeCourt contract.</p>
        </div>
        <Link href="/dashboard/create-deal">
          <Button><PlusCircle className="h-4 w-4" /> Create Deal</Button>
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input placeholder="Search by id, brief, address…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs capitalize transition-colors",
                filter === f ? "border-primary/40 bg-primary/10 text-primary" : "border-border text-muted hover:text-foreground"
              )}
            >
              {f === "all" ? "All" : STATUS_META[f].label}
            </button>
          ))}
        </div>
      </div>

      {deals === null && !error ? (
        <div className="space-y-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
      ) : filtered.length > 0 ? (
        <DealTable deals={filtered} />
      ) : (
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title={deals && deals.length ? "No deals match your filters" : "No deals yet"}
          subtitle={deals && deals.length ? "Try a different search or status." : "Create the first deal to get started."}
          action={!deals?.length ? <Link href="/dashboard/create-deal"><Button size="sm">Create Deal</Button></Link> : undefined}
        />
      )}

      {error && <p className="text-sm text-danger">Couldn&apos;t reach the contract: {error}</p>}
    </div>
  );
}
