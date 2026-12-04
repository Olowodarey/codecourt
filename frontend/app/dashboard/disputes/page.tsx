"use client";

import Link from "next/link";
import { Gavel, ArrowRight, Scale } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge, EmptyState, Skeleton, StatusBadge } from "@/components/ui/misc";
import { useDeals } from "@/hooks/use-deals";
import { shortAddr, fmtUnits } from "@/lib/utils/cn";
import type { Deal } from "@/lib/services/codecourt";

export default function Disputes() {
  const { deals, error } = useDeals();
  const active = deals?.filter((d) => d.status === "disputed") ?? [];
  const resolved = deals?.filter((d) => d.status === "judged") ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Disputes</h1>
        <p className="text-sm text-muted">Deals in the Internet Court, awaiting or holding a verdict.</p>
      </div>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-warning">
          <Gavel className="h-4 w-4" /> Active disputes {active.length > 0 && <Badge tone="warning">{active.length}</Badge>}
        </h2>
        {deals === null && !error ? (
          <Skeleton className="h-24 w-full" />
        ) : active.length ? (
          <div className="grid gap-3 sm:grid-cols-2">{active.map((d) => <DisputeCard key={d.id} deal={d} />)}</div>
        ) : (
          <EmptyState icon={<Scale className="h-6 w-6" />} title="No active disputes" subtitle="Disputed deals awaiting adjudication will appear here." />
        )}
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-muted">Resolved {resolved.length > 0 && <Badge tone="success">{resolved.length}</Badge>}</h2>
        {resolved.length ? (
          <div className="grid gap-3 sm:grid-cols-2">{resolved.map((d) => <DisputeCard key={d.id} deal={d} />)}</div>
        ) : (
          <p className="text-sm text-muted">No resolved disputes yet.</p>
        )}
      </section>

      {error && <p className="text-sm text-danger">Couldn&apos;t reach the contract: {error}</p>}
    </div>
  );
}

function DisputeCard({ deal }: { deal: Deal }) {
  return (
    <Link href={`/dashboard/disputes/${deal.id}`}>
      <Card className="transition-colors hover:border-primary/40">
        <CardContent className="space-y-3 pt-5">
          <div className="flex items-center justify-between">
            <span className="font-medium">Deal #{deal.id}</span>
            <StatusBadge status={deal.status} />
          </div>
          <p className="line-clamp-1 text-sm text-muted">{deal.brief}</p>
          {deal.dispute_reason && <p className="line-clamp-2 text-xs text-muted">“{deal.dispute_reason}”</p>}
          <div className="flex items-center justify-between border-t border-border/60 pt-3 text-xs text-muted">
            <span className="font-mono">{shortAddr(deal.buyer)} → {shortAddr(deal.seller)}</span>
            <span className="flex items-center gap-1 text-primary">
              {deal.verdict ? "View verdict" : "Adjudicate"} <ArrowRight className="h-3 w-3" />
            </span>
          </div>
          <div className="text-xs"><span className="text-muted">Escrow</span> <span className="font-mono">{fmtUnits(deal.amount)}</span></div>
        </CardContent>
      </Card>
    </Link>
  );
}
