"use client";

import { recordPayment } from "@/app/actions/medical";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreditCard } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export function RecordPayment({ paymentId, balance }: { paymentId: string; balance: number }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"CASH" | "CARD">("CASH");
  const router = useRouter();
  async function submit() {
    setLoading(true);
    const result = await recordPayment({ payment_id: paymentId, amount, payment_method: method });
    setLoading(false);
    if (!result.success) return toast.error(result.msg);
    toast.success(result.msg);
    setOpen(false);
    setAmount("");
    router.refresh();
  }
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button disabled={balance <= 0} size="sm"><CreditCard className="size-4" />Record payment</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Record payment</DialogTitle></DialogHeader><div className="space-y-4"><p className="text-sm font-semibold text-slate-500">Outstanding balance: ₦{balance.toFixed(2)}</p><Input type="number" min="0.01" step="0.01" max={balance} value={amount} onChange={event => setAmount(event.target.value)} placeholder="Amount received" /><Select value={method} onValueChange={value => setMethod(value as "CASH" | "CARD")}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="CASH">Cash</SelectItem><SelectItem value="CARD">Card</SelectItem></SelectContent></Select><Button className="w-full" disabled={loading || !amount} onClick={submit}>{loading ? "Recording…" : "Confirm payment"}</Button></div></DialogContent></Dialog>;
}
