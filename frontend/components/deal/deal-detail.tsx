"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Loader2, ArrowLeft, Gavel, Upload, Check, AlertTriangle, ExternalLink, FileCode2, Scale,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea, StatusBadge, Skeleton } from "@/components/ui/misc";
import { Timeline } from "@/components/adjudication/timeline";
import { VerdictCard, RubricScores } from "@/components/adjudication/verdict";
import { useDeal } from "@/hooks/use-deals";
import { codecourt } from "@/lib/services/codecourt";
import { shortAddr, fmtUnits } from "@/lib/utils/cn";
import { STATUS_META } from "@/lib/utils/status";

export function DealDetail({ id }: { id: number }) {
  const { deal, loading, error, reload } = useDeal(id);
  const [busy, setBusy] = useState<string | null>(null);
  const [delivery, setDelivery] = useState("");
  const [reason, setReason] = useState("");

  const me = codecourt.me();
  const sellerAgent = codecourt.sellerAgent();

  const run = async (label: string, fn: () => Promise<unknown>) => {
    setBusy(label);
    const t = toast.loading(`${label}…`);
    try {
      await fn();
      toast.success(`${label} confirmed`, { id: t });
      await reload();
    } catch (e) {
      toast.error((e as Error)?.message ?? `${label} failed`, { id: t });
    } finally {
      setBusy(null);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-4xl space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-40 w-full" /><Skeleton className="h-60 w-full" /></div>;
  }
  if (error || !deal) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <h1 className="text-xl font-semibold">Deal not found</h1>
        <p className="mt-2 text-sm text-muted">{error ?? "No deal at this id."}</p>
        <Link href="/dashboard/deals" className="mt-4 inline-block text-sm text-primary">← Back to deals</Link>
      </div>
    );
  }

  const isBuyer = me.toLowerCase() === deal.buyer.toLowerCase();
  const controlsSeller = sellerAgent.toLowerCase() === deal.seller.toLowerCase();
  const v = deal.verdict;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link href="/dashboard/deals" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Deals
      </Link>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">Deal #{deal.id}</h1>
            <StatusBadge status={deal.status} />
          </div>
          <p className="mt-1 max-w-xl text-muted">{deal.brief}</p>
        </div>
        <Card className="px-4 py-3">
          <div className="text-xs text-muted">Escrow</div>
          <div className="font-mono text-lg font-semibold">{fmtUnits(deal.amount)}</div>
          <div className="text-[11px] text-muted">base units</div>
        </Card>
      </div>

      <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
        <Meta label="Buyer" value={shortAddr(deal.buyer)} tag={isBuyer ? "you" : undefined} />
        <Meta label="Seller" value={shortAddr(deal.seller)} tag={controlsSeller ? "your agent" : undefined} />
        <Meta label="Stage" value={STATUS_META[deal.status].hint} />
      </div>

      {/* Timeline */}
      <Card className="p-6">
        <div className="mb-5 flex items-center gap-2 text-sm font-medium text-muted">
          <Scale className="h-4 w-4 text-primary" /> Internet Court progress
        </div>
        <Timeline status={deal.status} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Left: rubric + evidence */}
        <div className="space-y-6 lg:col-span-3">
          <Card>
            <CardHeader><CardTitle>Acceptance rubric</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {deal.rubric.map((c, i) => (
                  <li key={i} className="flex gap-2 text-sm">
                    <span className="text-muted">{i + 1}.</span>{c}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><FileCode2 className="h-4 w-4 text-primary" /> Evidence</CardTitle></CardHeader>
            <CardContent>
              {deal.delivery ? (
                <pre className="max-h-80 overflow-auto rounded-lg border border-border bg-background p-4 text-xs leading-relaxed text-foreground/90">
                  {deal.delivery}
                </pre>
              ) : (
                <p className="text-sm text-muted">No deliverable submitted yet.</p>
              )}
              {deal.dispute_reason && (
                <div className="mt-4 rounded-lg border border-warning/25 bg-warning/5 p-3 text-sm">
                  <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-warning">
                    <AlertTriangle className="h-3.5 w-3.5" /> Dispute
                  </div>
                  <p className="text-muted">{deal.dispute_reason}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Verdict + rubric scores */}
          {v && (
            <div className="space-y-4">
              <VerdictCard verdict={v} />
              <div>
                <h3 className="mb-3 text-sm font-medium text-muted">Per-criterion scoring</h3>
                <RubricScores verdict={v} />
              </div>
            </div>
          )}
        </div>

        {/* Right: actions */}
        <div className="lg:col-span-2">
          <Card className="sticky top-20">
            <CardHeader><CardTitle>Actions</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {/* open -> seller delivers */}
              {deal.status === "open" && controlsSeller && (
                <div className="space-y-2">
                  <label className="text-xs text-muted">Deliverable (acting as seller agent)</label>
                  <Textarea rows={6} value={delivery} onChange={(e) => setDelivery(e.target.value)} placeholder="Paste the code / fix the seller delivers…" className="font-mono text-xs" />
                  <Button
                    className="w-full"
                    disabled={!!busy || !delivery.trim()}
                    onClick={() => run("Submit delivery", () => codecourt.submitDelivery(deal.id, delivery))}
                  >
                    {busy === "Submit delivery" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    Submit delivery
                  </Button>
                </div>
              )}
              {deal.status === "open" && !controlsSeller && (
                <p className="text-sm text-muted">Waiting for the seller to submit a delivery.</p>
              )}

              {/* delivered -> buyer accepts or disputes */}
              {deal.status === "delivered" && isBuyer && (
                <div className="space-y-3">
                  <Button variant="success" className="w-full" disabled={!!busy}
                    onClick={() => run("Accept", () => codecourt.accept(deal.id))}>
                    {busy === "Accept" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    Accept & pay seller
                  </Button>
                  <div className="space-y-2">
                    <Textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why dispute this delivery?" className="text-xs" />
                    <Button variant="danger" className="w-full" disabled={!!busy || !reason.trim()}
                      onClick={() => run("Raise dispute", () => codecourt.dispute(deal.id, reason))}>
                      {busy === "Raise dispute" ? <Loader2 className="h-4 w-4 animate-spin" /> : <AlertTriangle className="h-4 w-4" />}
                      Raise dispute
                    </Button>
                  </div>
                </div>
              )}
              {deal.status === "delivered" && !isBuyer && (
                <p className="text-sm text-muted">Delivered — the buyer can accept or dispute.</p>
              )}

              {/* disputed -> adjudicate */}
              {deal.status === "disputed" && (
                <div className="space-y-3">
                  <p className="text-sm text-muted">This deal is in dispute. Send it to the Internet Court for a verdict.</p>
                  <Button className="w-full" disabled={!!busy}
                    onClick={() => run("Adjudicate", () => codecourt.adjudicate(deal.id))}>
                    {busy === "Adjudicate" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gavel className="h-4 w-4" />}
                    Adjudicate
                  </Button>
                  <Link href={`/dashboard/disputes/${deal.id}`} className="block text-center text-xs text-primary hover:underline">
                    Open the adjudication view →
                  </Link>
                </div>
              )}

              {/* terminal */}
              {(deal.status === "judged" || deal.status === "accepted") && (
                <div className="rounded-lg border border-success/25 bg-success/5 p-3 text-sm">
                  <div className="flex items-center gap-2 font-medium text-success">
                    <Check className="h-4 w-4" /> Settled
                  </div>
                  <p className="mt-1 text-muted">
                    {deal.status === "accepted"
                      ? "Buyer accepted — escrow released to the seller."
                      : v?.verdict === "DELIVERED"
                        ? "Verdict DELIVERED — escrow released to the seller."
                        : "Verdict NOT_DELIVERED — escrow refunded to the buyer."}
                  </p>
                  {deal.status === "judged" && (
                    <Link href={`/dashboard/disputes/${deal.id}`} className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline">
                      View adjudication <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              )}

              <p className="border-t border-border/60 pt-3 text-[11px] text-muted">
                Signed on-chain by your burner account on GenLayer Studio Next.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Meta({ label, value, tag }: { label: string; value: string; tag?: string }) {
  return (
    <div>
      <div className="text-xs text-muted">{label}</div>
      <div className="flex items-center gap-1.5 font-mono text-sm">
        {value}
        {tag && <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-sans text-primary">{tag}</span>}
      </div>
    </div>
  );
}
