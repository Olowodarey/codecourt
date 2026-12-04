"use client";

import { Suspense, use } from "react";
import { Loader2 } from "lucide-react";
import { AdjudicationView } from "@/components/adjudication/adjudication-view";

export default function AdjudicationPage({ params }: PageProps<"/dashboard/disputes/[address]">) {
  return (
    <Suspense fallback={<div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted" /></div>}>
      <Inner params={params} />
    </Suspense>
  );
}

function Inner({ params }: { params: PageProps<"/dashboard/disputes/[address]">["params"] }) {
  const { address } = use(params);
  const id = Number(address);
  if (!Number.isInteger(id) || id < 0) return <p className="text-sm text-danger">Invalid deal id.</p>;
  return <AdjudicationView id={id} />;
}
