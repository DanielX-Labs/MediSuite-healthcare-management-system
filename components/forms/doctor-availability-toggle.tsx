"use client";
import { updateDoctorAvailability } from "@/app/actions/admin";
import { Switch } from "@/components/ui/switch";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
export function DoctorAvailabilityToggle({ doctorId, initial }: { doctorId: string; initial: boolean }) {
  const [available, setAvailable] = useState(initial); const router = useRouter();
  async function change(value: boolean) { const result = await updateDoctorAvailability(doctorId, value); if (!result.success) return toast.error(result.msg); setAvailable(value); toast.success(result.msg); router.refresh(); }
  return <label className="flex items-center gap-2 text-sm font-bold"><Switch checked={available} onCheckedChange={change} />{available ? "Available" : "Unavailable"}</label>;
}
