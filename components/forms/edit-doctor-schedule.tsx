"use client";
import { updateDoctorSchedule } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { WorkingDays } from "@prisma/client";
import { CalendarClock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
type Schedule = { day: string; start_time: string; close_time: string };
export function EditDoctorSchedule({ doctorId, initial }: { doctorId: string; initial: WorkingDays[] }) {
  const [schedule, setSchedule] = useState<Schedule[]>(initial.map(({ day, start_time, close_time }) => ({ day, start_time, close_time })));
  const [loading, setLoading] = useState(false); const router = useRouter();
  const toggle = (day: string, enabled: boolean) => setSchedule(current => enabled ? [...current, { day, start_time: "09:00", close_time: "17:00" }] : current.filter(item => item.day !== day));
  const update = (day: string, key: "start_time" | "close_time", value: string) => setSchedule(current => current.map(item => item.day === day ? { ...item, [key]: value } : item));
  async function save() { setLoading(true); const result = await updateDoctorSchedule(doctorId, schedule); setLoading(false); if (!result.success) return toast.error(result.msg); toast.success(result.msg); router.refresh(); }
  return <Dialog><DialogTrigger asChild><Button variant="outline"><CalendarClock className="size-4" />Edit schedule</Button></DialogTrigger><DialogContent className="max-h-[85vh] overflow-y-auto"><DialogHeader><DialogTitle>Weekly working schedule</DialogTitle></DialogHeader><div className="space-y-2">{DAYS.map(day => { const item = schedule.find(value => value.day === day); return <div key={day} className="flex flex-wrap items-center gap-3 rounded-xl border p-3"><Switch checked={Boolean(item)} onCheckedChange={value => toggle(day, value)} /><span className="w-20 text-sm font-bold capitalize">{day}</span>{item && <><Input className="w-28" type="time" value={item.start_time} onChange={event => update(day, "start_time", event.target.value)} /><span>to</span><Input className="w-28" type="time" value={item.close_time} onChange={event => update(day, "close_time", event.target.value)} /></>}</div>;})}<Button className="mt-4 w-full" disabled={loading} onClick={save}>{loading ? "Saving…" : "Save schedule"}</Button></div></DialogContent></Dialog>;
}
