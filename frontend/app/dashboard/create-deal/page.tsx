"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Loader2, Plus, X, Rocket, ChevronLeft, ChevronRight, Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/misc";
import { cn } from "@/lib/utils/cn";
import { codecourt } from "@/lib/services/codecourt";

const STEPS = ["Mandate", "Rubric", "Escrow", "Review"];

export default function CreateDeal() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [deploying, setDeploying] = useState(false);

  const [brief, setBrief] = useState("");
  const [seller, setSeller] = useState("");
  const [amount, setAmount] = useState("1000");
  const [criteria, setCriteria] = useState<string[]>(["", ""]);

  useEffect(() => { setSeller(codecourt.sellerAgent()); }, []);

  const cleanCriteria = criteria.map((c) => c.trim()).filter(Boolean);
  const validSeller = /^0x[a-fA-F0-9]{40}$/.test(seller.trim());
  const canStep = [
    brief.trim().length > 0 && validSeller,
    cleanCriteria.length > 0,
    Number(amount) > 0,
    true,
  ];

  const submit = async () => {
    setDeploying(true);
    const t = toast.loading("Creating the deal on-chain…");
    try {
      const before = await codecourt.count();
      await codecourt.createDeal(seller.trim(), BigInt(amount), brief.trim(), cleanCriteria);
      toast.success("Deal created", { id: t });
      router.push(`/dashboard/deals/${before}`);
    } catch (e) {
      toast.error((e as Error)?.message ?? "Failed to create deal", { id: t });
      setDeploying(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Create a deal</h1>
        <p className="text-sm text-muted">Define the work, the rubric, and the escrow. You become the buyer.</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center">
        {STEPS.map((s, i) => (
          <div key={s} className="flex flex-1 items-center last:flex-none">
            <div className="flex items-center gap-2">
              <div className={cn("flex h-7 w-7 items-center justify-center rounded-full border text-xs font-medium",
                i < step ? "border-primary bg-primary/15 text-primary" : i === step ? "border-primary text-primary ring-2 ring-primary/25" : "border-border text-muted")}>
                {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <span className={cn("hidden text-sm sm:block", i <= step ? "text-foreground" : "text-muted")}>{s}</span>
            </div>
            {i < STEPS.length - 1 && <div className="mx-2 h-px flex-1 bg-border" />}
          </div>
        ))}
      </div>

      <Card>
        <CardContent className="pt-5">
          <motion.div key={step} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
            {step === 0 && (
              <div className="space-y-4">
                <Field label="Deal title / brief">
                  <Input placeholder="Fix the off-by-one in paginate()" value={brief} onChange={(e) => setBrief(e.target.value)} />
                </Field>
                <Field label="Seller agent address" hint="Defaults to your in-browser seller agent so you can run the full flow.">
                  <Input className="font-mono text-xs" value={seller} onChange={(e) => setSeller(e.target.value)} />
                  {!validSeller && seller && <p className="mt-1 text-xs text-danger">Not a valid 0x address.</p>}
                </Field>
              </div>
            )}
            {step === 1 && (
              <div className="space-y-3">
                <label className="text-sm font-medium">Acceptance criteria</label>
                <p className="text-xs text-muted">The adjudicator scores the delivery against each of these.</p>
                {criteria.map((c, i) => (
                  <div key={i} className="flex gap-2">
                    <Input placeholder={`Criterion ${i + 1}`} value={c}
                      onChange={(e) => setCriteria((p) => p.map((x, j) => (j === i ? e.target.value : x)))} />
                    <Button variant="ghost" size="icon" onClick={() => setCriteria((p) => p.filter((_, j) => j !== i))}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="subtle" size="sm" onClick={() => setCriteria((p) => [...p, ""])}>
                  <Plus className="h-4 w-4" /> Add criterion
                </Button>
              </div>
            )}
            {step === 2 && (
              <div className="space-y-4">
                <Field label="Escrow amount" hint="In base units of the reward token. Payment settles via x402 USDC in the lab.">
                  <Input type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} className="font-mono" />
                  {Number(amount) > 0 && <p className="mt-1 text-xs text-muted">= {Number(amount).toLocaleString()} base units</p>}
                </Field>
              </div>
            )}
            {step === 3 && (
              <div className="space-y-4 text-sm">
                <Row label="Brief" value={brief} />
                <Row label="Seller" value={shortMono(seller)} />
                <Row label="Escrow" value={`${Number(amount).toLocaleString()} base units`} />
                <div>
                  <div className="mb-1 text-xs text-muted">Acceptance criteria</div>
                  <ul className="space-y-1">
                    {cleanCriteria.map((c, i) => <li key={i} className="flex gap-2"><span className="text-muted">{i + 1}.</span>{c}</li>)}
                  </ul>
                </div>
                <p className="rounded-lg border border-border bg-background p-3 text-xs text-muted">
                  Creating the deal sends a transaction from your burner account on GenLayer Studio Next.
                </p>
              </div>
            )}
          </motion.div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <Button variant="ghost" disabled={step === 0 || deploying} onClick={() => setStep((s) => s - 1)}>
          <ChevronLeft className="h-4 w-4" /> Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button disabled={!canStep[step]} onClick={() => setStep((s) => s + 1)}>
            Next <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button disabled={deploying} onClick={submit}>
            {deploying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
            Create deal
          </Button>
        )}
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>
      {hint && <p className="mb-1.5 mt-0.5 text-xs text-muted">{hint}</p>}
      <div className={hint ? "" : "mt-1.5"}>{children}</div>
    </div>
  );
}
function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-4"><span className="text-muted">{label}</span><span className="text-right">{value}</span></div>;
}
function shortMono(a: string) { return a.length > 14 ? `${a.slice(0, 8)}…${a.slice(-6)}` : a; }
