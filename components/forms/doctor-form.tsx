"use client";

import { createNewDoctor } from "@/app/actions/admin";
import { DoctorSchema } from "@/lib/schema";
import { SPECIALIZATION } from "@/utils/seetings";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarClock, Check, ChevronRight, Clock3, Loader2, LockKeyhole, Mail, Plus, ShieldCheck, Stethoscope, UserRound, UsersRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { CustomInput } from "../custom-input";
import { Button } from "../ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "../ui/sheet";
import { Switch } from "../ui/switch";

const TYPES = [{ label: "Full-time", value: "FULL", note: "Standard weekly schedule" }, { label: "Part-time", value: "PART", note: "Reduced weekly schedule" }];
const WORKING_DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
type Day = { day: string; start_time?: string; close_time?: string };
type DoctorValues = z.infer<typeof DoctorSchema>;

export const DoctorForm = () => {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [workSchedule, setWorkSchedule] = useState<Day[]>([]);
  const router = useRouter();
  const form = useForm<DoctorValues>({ resolver: zodResolver(DoctorSchema), defaultValues: { name: "", email: "", phone: "", specialization: "", address: "", type: "FULL", department: "", img: "", password: "", license_number: "" } });
  const specialization = useWatch({ control: form.control, name: "specialization" });

  useEffect(() => {
    const selected = SPECIALIZATION.find((item) => item.value === specialization);
    if (selected) form.setValue("department", selected.department, { shouldValidate: true });
  }, [specialization, form]);

  const toggleDay = (day: string, enabled: boolean) => setWorkSchedule(current => enabled ? [...current.filter(item => item.day !== day), { day, start_time: "09:00", close_time: "17:00" }] : current.filter(item => item.day !== day));
  const updateTime = (day: string, field: "start_time" | "close_time", value: string) => setWorkSchedule(current => current.map(item => item.day === day ? { ...item, [field]: value } : item));

  const handleSubmit = async (values: DoctorValues) => {
    if (!workSchedule.length) { toast.error("Select at least one working day"); return; }
    try {
      setIsLoading(true);
      const response = await createNewDoctor({ ...values, work_schedule: workSchedule });
      if (response.success) { toast.success("Doctor added successfully"); form.reset(); setWorkSchedule([]); setOpen(false); router.refresh(); }
      else toast.error(response.message || "Could not add doctor");
    } catch (error) { console.error(error); toast.error("Something went wrong"); }
    finally { setIsLoading(false); }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild><Button className="h-11 gap-2 rounded-xl bg-blue-600 px-4 font-extrabold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"><Plus className="size-4" />Add doctor</Button></SheetTrigger>
      <SheetContent className="w-full overflow-hidden border-0 bg-[#f7fafc] p-0 sm:max-w-2xl">
        <div className="flex h-full flex-col">
          <div className="relative overflow-hidden bg-slate-950 px-6 pb-7 pt-8 text-white sm:px-8"><div className="absolute -right-16 -top-20 size-56 rounded-full bg-blue-500/30 blur-3xl" /><SheetHeader className="relative pr-10"><div className="mb-4 grid size-11 place-items-center rounded-2xl bg-white/10 text-cyan-300"><Stethoscope className="size-5" /></div><SheetTitle className="text-2xl font-black tracking-[-.04em] text-white sm:text-3xl">Add a new doctor</SheetTitle><SheetDescription className="max-w-lg leading-6 text-slate-300">Create the clinician profile and set their regular weekly availability.</SheetDescription></SheetHeader></div>
          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-7"><Form {...form}><form id="doctor-create-form" onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5 [&_button[role=combobox]]:h-12 [&_button[role=combobox]]:rounded-xl [&_button[role=combobox]]:border-slate-200 [&_input]:h-12 [&_input]:rounded-xl [&_input]:border-slate-200">
            <section className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-2xl bg-blue-50 text-blue-600"><UsersRound className="size-[18px]" /></span><div><h3 className="font-black text-slate-900">Employment type</h3><p className="text-xs font-semibold text-slate-400">Choose the doctor’s engagement.</p></div></div><FormField control={form.control} name="type" render={({ field }) => <FormItem><FormControl><RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-3 sm:grid-cols-2">{TYPES.map(type => <label key={type.value} htmlFor={`doctor-${type.value}`} className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition ${field.value === type.value ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200 hover:border-slate-300"}`}><RadioGroupItem id={`doctor-${type.value}`} value={type.value} /><div className="flex-1"><p className="text-sm font-extrabold text-slate-800">{type.label}</p><p className="text-xs font-semibold text-slate-400">{type.note}</p></div>{field.value === type.value && <Check className="size-4 text-blue-600" />}</label>)}</RadioGroup></FormControl><FormMessage /></FormItem>} /></section>

            <section className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-2xl bg-violet-50 text-violet-600"><UserRound className="size-[18px]" /></span><div><h3 className="font-black text-slate-900">Professional information</h3><p className="text-xs font-semibold text-slate-400">Identity, specialty, and licensing details.</p></div></div><div className="grid gap-5 sm:grid-cols-2"><div className="sm:col-span-2"><CustomInput type="input" control={form.control} name="name" placeholder="Dr. Jane Smith" label="Full name" required /></div><CustomInput type="select" control={form.control} name="specialization" placeholder="Choose specialization" label="Specialization" selectList={SPECIALIZATION} required /><FormField control={form.control} name="department" render={({ field }) => <FormItem><FormLabel>Department <span className="text-red-500">*</span></FormLabel><FormControl><Input {...field} value={field.value ?? ""} readOnly className="bg-slate-50 text-slate-500" placeholder="Selected automatically" /></FormControl><FormMessage /></FormItem>} /><div className="sm:col-span-2"><CustomInput type="input" control={form.control} name="license_number" placeholder="Medical license number" label="License number" required /></div></div></section>

            <section className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-2xl bg-emerald-50 text-emerald-600"><Mail className="size-[18px]" /></span><div><h3 className="font-black text-slate-900">Contact & account</h3><p className="text-xs font-semibold text-slate-400">Contact details and secure sign-in.</p></div></div><div className="grid gap-5 sm:grid-cols-2"><CustomInput type="input" control={form.control} name="email" placeholder="doctor@example.com" label="Email address" inputType="email" required /><CustomInput type="input" control={form.control} name="phone" placeholder="10-digit phone number" label="Contact number" required /><div className="sm:col-span-2"><CustomInput type="input" control={form.control} name="address" placeholder="Current residential or practice address" label="Address" required /></div><div className="sm:col-span-2"><CustomInput type="input" control={form.control} name="password" placeholder="Minimum 8 characters" label="Temporary password" inputType="password" required /></div></div><div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs font-semibold leading-5 text-amber-800"><LockKeyhole className="mt-0.5 size-4 shrink-0" />Share the temporary password securely. The doctor should change it after signing in.</div></section>

            <section className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-2xl bg-amber-50 text-amber-600"><CalendarClock className="size-[18px]" /></span><div><h3 className="font-black text-slate-900">Weekly availability</h3><p className="text-xs font-semibold text-slate-400">Enable working days and set consultation hours.</p></div></div><div className="space-y-2">{WORKING_DAYS.map(day => { const schedule = workSchedule.find(item => item.day === day); const enabled = Boolean(schedule); return <div key={day} className={`rounded-2xl border p-3 transition ${enabled ? "border-blue-200 bg-blue-50/60" : "border-slate-200 bg-slate-50/60"}`}><div className="flex items-center gap-3"><Switch checked={enabled} onCheckedChange={checked => toggleDay(day, checked)} className="data-[state=checked]:bg-blue-600" /><div className="min-w-20"><p className="text-sm font-extrabold capitalize text-slate-700">{day}</p></div>{enabled ? <div className="ml-auto flex items-center gap-2"><Clock3 className="hidden size-4 text-blue-500 sm:block" /><Input aria-label={`${day} start time`} type="time" value={schedule?.start_time || "09:00"} onChange={event => updateTime(day,"start_time",event.target.value)} className="h-9 w-[112px] bg-white px-2 text-xs" /><span className="text-xs font-bold text-slate-400">to</span><Input aria-label={`${day} close time`} type="time" value={schedule?.close_time || "17:00"} onChange={event => updateTime(day,"close_time",event.target.value)} className="h-9 w-[112px] bg-white px-2 text-xs" /></div> : <span className="ml-auto text-xs font-bold text-slate-400">Not working</span>}</div></div>})}</div></section>
          </form></Form></div>
          <div className="border-t border-slate-200 bg-white px-4 py-4 sm:px-8"><div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-400"><ShieldCheck className="size-4 text-emerald-500" />The doctor receives role-based clinical access.</div><Button form="doctor-create-form" type="submit" disabled={isLoading} className="h-12 w-full rounded-xl bg-blue-600 font-extrabold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700">{isLoading ? <><Loader2 className="mr-2 size-4 animate-spin" />Creating doctor</> : <>Create doctor profile<ChevronRight className="ml-1 size-4" /></>}</Button></div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
