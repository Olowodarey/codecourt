"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FileText, Lock, Gavel, CheckCircle2, PlusCircle, ArrowRight } from "lucide-react";
import { StatCard } from "@/components/shared/stat-card";
import { DealTable } from "@/components/deal/deal-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { useDeals } from "@/hooks/use-deals";
import { StatusDonut } from "@/components/shared/status-donut";

export default function Overview() {
  const { deals, error } = useDeals();

  const active = deals?.filter((d) => d.status === "open" || d.status === "delivered").length ?? 0;
  const disputes = deals?.filter((d) => d.status === "disputed").length ?? 0;
  const done = deals?.filter((d) => d.status === "judged" || d.status === "accepted").length ?? 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
          <p className="text-sm text-muted">Agent-to-agent deals adjudicated by the Internet Court.</p>
        </div>
        <Link href="/dashboard/create-deal">
          <Button><PlusCircle className="h-4 w-4" /> Create Deal</Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={FileText} label="Total deals" value={deals?.length ?? 0} delay={0} />
        <StatCard icon={Lock} label="Active escrows" value={active} accent="primary" delay={0.05} />
        <StatCard icon={Gavel} label="Open disputes" value={disputes} accent="warning" delay={0.1} />
        <StatCard icon={CheckCircle2} label="Adjudicated" value={done} accent="success" delay={0.15} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent deals</CardTitle>
              <Link href="/dashboard/deals" className="flex items-center gap-1 text-sm text-muted hover:text-primary">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent>
              {deals === null && !error ? (
                <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : deals && deals.length > 0 ? (
                <DealTable deals={deals.slice(0, 5)} />
              ) : (
                <EmptyState
                  icon={<FileText className="h-6 w-6" />}
                  title="No deals yet"
                  subtitle="Create the first deal to see it adjudicated on-chain."
                  action={<Link href="/dashboard/create-deal"><Button size="sm">Create Deal</Button></Link>}
                />
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card className="h-full">
            <CardHeader><CardTitle>Deal status</CardTitle></CardHeader>
            <CardContent>
              <StatusDonut deals={deals ?? []} />
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {error && (
        <p className="text-sm text-danger">
          Couldn&apos;t reach the contract: {error}
        </p>
      )}
    </div>
  );
}
