"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  Loader2, ArrowLeft, ShieldCheck, ListChecks, Gavel, Coins, Check, Circle, Hourglass,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/misc";
import { VerdictCard, RubricScores } from "@/components/adjudication/verdict";
import { useDeal } from "@/hooks/use-deals";
import { codecourt } from "@/lib/services/codecourt";
import { cn, fmtUnits, shortAddr } from "@/lib/utils/cn";

type StageState = "done" | "active" | "pending";

export function AdjudicationView({ id }: { id: number }) {
  const { deal, loading, error, reload } = useDeal(id);
  const [busy, setBusy] = useState(false);

  const adjudicate = async () => {
    setBusy(true);
    const t = toast.loading("Validators are adjudicating… this can take a moment");
    try {
      await codecourt.adjudicate(id);
      toast.success("Verdict reached", { id: t });
      await reload();
    } catch (e) {
      toast.error((e as Error)?.message ?? "Adjudication failed", { id: t });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="mx-auto max-w-3xl space-y-4"><Skeleton className="h-10 w-48" /><Skeleton className="h-96 w-full" /></div>;
  if (error || !deal) {
    return <div className="mx-auto max-w-2xl py-16 text-center"><h1 className="text-xl font-semibold">Not found</h1><p className="mt-2 text-sm text-muted">{error ?? "No deal at this id."}</p></div>;
  }

  const v = deal.verdict;
  const judged = deal.status === "judged";
  const processing = busy;
  // Stage states derived from real contract state (no fabrication).
  const st = (done: boolean, active: boolean): StageState => (done ? "done" : active ? "active" : "pending");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/dashboard/disputes" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Disputes
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-primary"><Gavel className="h-4 w-4" /> Adjudication</div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Deal #{deal.id}</h1>
          <p className="mt-1 max-w-xl text-muted">{deal.brief}</p>
        </div>
        <Card className="px-4 py-3 text-right">
          <div className="text-xs text-muted">Escrow at stake</div>
          <div className="font-mono text-lg font-semibold">{fmtUnits(deal.amount)}</div>
        </Card>
      </div>

      {/* Stage 1 — Objective gate */}
      <Stage n={1} title="Objective gate" icon={ListChecks}
        state={st(deal.status !== "disputed" || processing, deal.status === "disputed" && !processing)}>
        <p className="text-sm text-muted">
          Deterministic pre-check: was a deliverable submitted? {deal.delivery?.trim()
            ? <span className="text-success">Yes — proceeding to review.</span>
            : <span className="text-danger">No — auto-refund without consulting the LLM.</span>}
        </p>
        {v?.gate && <p className="mt-2 text-xs text-muted">Settled at the gate: <span className="font-mono">{v.gate}</span></p>}
      </Stage>

      {/* Stage 2 — Intelligent contract review */}
      <Stage n={2} title="Intelligent contract review" icon={ShieldCheck}
        state={judged ? "done" : processing ? "active" : "pending"}>
        <p className="text-sm text-muted">
          GenLayer validators independently read the deliverable (wrapped as untrusted input) and evaluate it against
          the acceptance rubric, then must agree on a verdict by consensus.
        </p>
        {processing && (
          <div className="mt-3 flex items-center gap-2 text-sm text-primary">
            <Loader2 className="h-4 w-4 animate-spin" /> Validators deliberating…
          </div>
        )}
      </Stage>

      {/* Stage 3 — Rubric scoring */}
      <Stage n={3} title="Rubric scoring" icon={ListChecks} state={v ? "done" : processing ? "active" : "pending"}>
        {v ? <RubricScores verdict={v} /> : <p className="text-sm text-muted">Per-criterion pass/fail with written reasons appears here after adjudication.</p>}
      </Stage>

      {/* Stage 4 — Verdict */}
      <Stage n={4} title="Final verdict" icon={Gavel} state={v ? "done" : processing ? "active" : "pending"}>
        {v ? <VerdictCard verdict={v} /> : <p className="text-sm text-muted">The DELIVERED / NOT_DELIVERED verdict and overall score appear here.</p>}
      </Stage>

      {/* Stage 5 — Settlement */}
      <Stage n={5} title="Settlement" icon={Coins} state={judged ? "done" : "pending"} last>
        {judged && v ? (
          <div className={cn("rounded-lg border p-3 text-sm", v.verdict === "DELIVERED" ? "border-success/25 bg-success/5" : "border-danger/25 bg-danger/5")}>
            <p className="font-medium">
              {v.verdict === "DELIVERED" ? "Escrow released to the seller." : "Escrow refunded to the buyer."}
            </p>
            <p className="mt-1 text-muted">
              {v.verdict === "DELIVERED" ? shortAddr(deal.seller) : shortAddr(deal.buyer)} credited {fmtUnits(deal.amount)} in the on-chain ledger.
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted">The verdict settles the escrow ledger on-chain.</p>
        )}
      </Stage>

      {/* Action */}
      {deal.status === "disputed" && (
        <div className="sticky bottom-4">
          <Button className="w-full" size="lg" disabled={busy} onClick={adjudicate}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gavel className="h-4 w-4" />}
            Adjudicate this dispute
          </Button>
        </div>
      )}
    </div>
  );
}

function Stage({
  n, title, icon: Icon, state, last, children,
}: {
  n: number; title: string; icon: React.ElementType; state: StageState; last?: boolean; children: React.ReactNode;
}) {
  const badge = state === "done" ? <Check className="h-4 w-4" /> : state === "active" ? <Hourglass className="h-4 w-4" /> : <Circle className="h-3 w-3" />;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: n * 0.05 }} className="relative pl-12">
      <div className={cn(
        "absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border",
        state === "done" ? "border-success/40 bg-success/10 text-success"
          : state === "active" ? "border-primary/40 bg-primary/10 text-primary"
            : "border-border text-muted"
      )}>
        {badge}
      </div>
      {!last && <div className="absolute left-[17px] top-9 h-full w-px bg-border" />}
      <Card className="mb-5">
        <CardContent className="pt-5">
          <div className="mb-3 flex items-center gap-2">
            <Icon className="h-4 w-4 text-primary" />
            <span className="text-xs font-mono text-muted">Stage {n}</span>
            <h3 className="font-semibold">{title}</h3>
          </div>
          {children}
        </CardContent>
      </Card>
    </motion.div>
  );
}
