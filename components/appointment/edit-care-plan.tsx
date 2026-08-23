"use client";
import { updateMedicalRecordPlan } from "@/app/actions/medical";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { FilePenLine } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
type Values = { treatment_plan: string; prescriptions: string; lab_request: string; notes: string };
export function EditCarePlan({ appointmentId, initial }: { appointmentId: string; initial: Values }) {
  const [values, setValues] = useState(initial); const [loading, setLoading] = useState(false); const router = useRouter();
  const field = (key: keyof Values, label: string) => <label className="block text-sm font-bold">{label}<Textarea className="mt-2" value={values[key]} onChange={event => setValues(current => ({ ...current, [key]: event.target.value }))} /></label>;
  async function save() { setLoading(true); const result = await updateMedicalRecordPlan(appointmentId, values); setLoading(false); if (!result.success) return toast.error(result.msg); toast.success(result.msg); router.refresh(); }
  return <Dialog><DialogTrigger asChild><Button size="sm"><FilePenLine className="size-4" />Edit care plan</Button></DialogTrigger><DialogContent className="max-h-[85vh] overflow-y-auto"><DialogHeader><DialogTitle>Treatment and follow-up plan</DialogTitle></DialogHeader><div className="space-y-4">{field("treatment_plan", "Treatment plan")}{field("prescriptions", "Prescriptions")}{field("lab_request", "Laboratory request")}{field("notes", "Clinical notes")}<Button className="w-full" disabled={loading} onClick={save}>{loading ? "Saving…" : "Save plan"}</Button></div></DialogContent></Dialog>;
}
