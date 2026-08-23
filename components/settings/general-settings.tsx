"use client";
import { updateAppSettings } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { AppSettings } from "@prisma/client";
import { useState } from "react";
import { toast } from "sonner";
export function GeneralSettings({ initial }: { initial: AppSettings }) {
  const [values, setValues] = useState(initial); const [loading, setLoading] = useState(false);
  const update = (key: keyof AppSettings, value: string | number | boolean) => setValues(current => ({ ...current, [key]: value }));
  async function save() { setLoading(true); const result = await updateAppSettings(values); setLoading(false); result.success ? toast.success(result.msg) : toast.error(result.msg); }
  return <div className="space-y-5 p-6"><div><h2 className="text-xl font-black">General settings</h2><p className="text-sm text-slate-500">Facility identity, booking policy, and operational controls.</p></div><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-bold">Facility name<Input className="mt-2" value={values.facility_name} onChange={e => update("facility_name", e.target.value)} /></label><label className="text-sm font-bold">Currency<Input className="mt-2" maxLength={3} value={values.currency} onChange={e => update("currency", e.target.value)} /></label><label className="text-sm font-bold">Support email<Input className="mt-2" type="email" value={values.support_email} onChange={e => update("support_email", e.target.value)} /></label><label className="text-sm font-bold">Support phone<Input className="mt-2" value={values.support_phone} onChange={e => update("support_phone", e.target.value)} /></label><label className="text-sm font-bold">Appointment interval (minutes)<Input className="mt-2" type="number" min={5} max={120} value={values.appointment_interval} onChange={e => update("appointment_interval", Number(e.target.value))} /></label><label className="text-sm font-bold">Minimum cancellation notice (hours)<Input className="mt-2" type="number" min={0} max={168} value={values.minimum_cancellation_hours} onChange={e => update("minimum_cancellation_hours", Number(e.target.value))} /></label></div><label className="flex items-center justify-between rounded-xl border p-4"><span><span className="block font-bold">Maintenance mode</span><span className="text-xs text-slate-500">Store an operational maintenance flag for deployment controls.</span></span><Switch checked={values.maintenance_mode} onCheckedChange={value => update("maintenance_mode", value)} /></label><Button disabled={loading} onClick={save}>{loading ? "Saving…" : "Save settings"}</Button></div>;
}
