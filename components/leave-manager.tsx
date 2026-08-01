"use client";

import { createLeaveRequest, reviewLeaveRequest } from "@/app/actions/leave";
import { LeaveRequest } from "@prisma/client";
import { CalendarRange, Check, Loader2, Plus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export function LeaveRequestForm() {
  const [loading, setLoading] = useState(false);
  async function submit(formData: FormData) {
    setLoading(true);
    const result = await createLeaveRequest({ start_date: formData.get("start_date"), end_date: formData.get("end_date"), reason: formData.get("reason") });
    setLoading(false);
    result.success ? toast.success(result.message) : toast.error(result.message);
  }
  return <form action={submit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-2xl bg-blue-50 text-blue-700"><Plus className="size-5" /></span><div><h2 className="font-black text-slate-950">Request leave</h2><p className="text-sm text-slate-500">Submit dates for administrator review.</p></div></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><label className="text-sm font-bold text-slate-700">Start date<input name="start_date" type="date" required className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-semibold" /></label><label className="text-sm font-bold text-slate-700">End date<input name="end_date" type="date" required className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 font-semibold" /></label><label className="sm:col-span-2 text-sm font-bold text-slate-700">Reason<textarea name="reason" required minLength={10} maxLength={500} className="mt-2 min-h-28 w-full rounded-xl border border-slate-200 p-3 font-medium" placeholder="Provide enough detail for the reviewer." /></label></div><button disabled={loading} className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-extrabold text-white disabled:opacity-60">{loading && <Loader2 className="size-4 animate-spin" />}Submit request</button></form>;
}

export function LeaveReviewActions({ id }: { id: string }) {
  const [loading, setLoading] = useState(false);
  async function review(status: "APPROVED" | "REJECTED") {
    setLoading(true);
    const result = await reviewLeaveRequest(id, status);
    setLoading(false);
    result.success ? toast.success(result.message) : toast.error(result.message);
  }
  return <div className="flex gap-2"><button disabled={loading} onClick={() => review("APPROVED")} aria-label="Approve leave" className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Check className="size-4" /></button><button disabled={loading} onClick={() => review("REJECTED")} aria-label="Reject leave" className="grid size-9 place-items-center rounded-xl bg-rose-50 text-rose-700"><X className="size-4" /></button></div>;
}
