"use client";

import { Suspense, use } from "react";
import { DealDetail } from "@/components/deal/deal-detail";
import { Loader2 } from "lucide-react";

export default function DealPage({ params }: PageProps<"/dashboard/deals/[address]">) {
  return (
    <Suspense fallback={<div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted" /></div>}>
      <Inner params={params} />
    </Suspense>
  );
}

function Inner({ params }: { params: PageProps<"/dashboard/deals/[address]">["params"] }) {
  const { address } = use(params);
  const id = Number(address);
  if (!Number.isInteger(id) || id < 0) {
    return <p className="text-sm text-danger">Invalid deal id.</p>;
  }
  return <DealDetail id={id} />;
}
