"use client";

import { addLabTest } from "@/app/actions/lab";
import { FlaskConical, Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";

export function LabTestForm({ appointmentId, services }: { appointmentId: string; services: { id: string; service_name: string }[] }) {
  const [open,setOpen] = useState(false);
  const [loading,setLoading] = useState(false);
  async function submit(formData: FormData) {
    setLoading(true);
    const result = await addLabTest(appointmentId, { service_id: formData.get("service_id"), status: formData.get("status"), result: formData.get("result"), notes: formData.get("notes") });
    setLoading(false);
    if (result.success) { toast.success(result.message); setOpen(false); } else toast.error(result.message);
  }
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="gap-2 rounded-xl bg-violet-600 text-white hover:bg-violet-700"><Plus className="size-4" />Add lab result</Button></DialogTrigger><DialogContent className="max-w-lg"><DialogHeader><DialogTitle className="flex items-center gap-2"><FlaskConical className="size-5 text-violet-600" />Record lab result</DialogTitle><DialogDescription>Add a requested, in-progress, or completed laboratory result.</DialogDescription></DialogHeader><form action={submit} className="space-y-4"><label className="block text-sm font-bold text-slate-700">Test service<select name="service_id" required className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3">{services.map(service => <option key={service.id} value={service.id}>{service.service_name}</option>)}</select></label><label className="block text-sm font-bold text-slate-700">Status<select name="status" className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3"><option value="REQUESTED">Requested</option><option value="IN_PROGRESS">In progress</option><option value="COMPLETED">Completed</option></select></label><label className="block text-sm font-bold text-slate-700">Result<textarea name="result" required minLength={2} className="mt-2 min-h-24 w-full rounded-xl border border-slate-200 p-3" /></label><label className="block text-sm font-bold text-slate-700">Notes<textarea name="notes" className="mt-2 min-h-20 w-full rounded-xl border border-slate-200 p-3" /></label><Button disabled={loading || !services.length} className="w-full rounded-xl">{loading && <Loader2 className="mr-2 size-4 animate-spin" />}Save result</Button></form></DialogContent></Dialog>;
}
