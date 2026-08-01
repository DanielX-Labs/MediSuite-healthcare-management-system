"use client";

import { createNewAppointment } from "@/app/actions/appointment";
import { AppointmentSchema } from "@/lib/schema";
import { generateTimes } from "@/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Doctor, Patient } from "@prisma/client";
import { CalendarDays, CheckCircle2, ChevronRight, Clock3, FileText, Loader2, ShieldCheck, Stethoscope, UserPen } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { CustomInput } from "../custom-input";
import { ProfileImage } from "../profile-image";
import { Button } from "../ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "../ui/sheet";

const TYPES = [
  { label: "General consultation", value: "General Consultation" },
  { label: "General check-up", value: "General Check Up" },
  { label: "Antenatal care", value: "Antenatal" },
  { label: "Maternity", value: "Maternity" },
  { label: "Laboratory test", value: "Lab Test" },
  { label: "ANT", value: "ANT" },
];

type BookingValues = z.infer<typeof AppointmentSchema>;

export const BookAppointment = ({ data, doctors }: { data: Patient; doctors: Doctor[] }) => {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const appointmentTimes = generateTimes(8, 17, 30);
  const patientName = `${data.first_name} ${data.last_name}`;
  const form = useForm<BookingValues>({ resolver: zodResolver(AppointmentSchema), defaultValues: { doctor_id: "", appointment_date: "", time: "", type: "", note: "" } });

  const onSubmit: SubmitHandler<BookingValues> = async (values) => {
    try {
      setIsSubmitting(true);
      const res = await createNewAppointment({ ...values, patient_id: data.id });
      if (res.success) {
        form.reset();
        setOpen(false);
        router.refresh();
        toast.success("Appointment booked successfully");
      } else toast.error(res.msg || "Could not book appointment");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong. Please try again.");
    } finally { setIsSubmitting(false); }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild><Button variant="ghost" className="w-full justify-center gap-2 bg-blue-600 text-sm font-extrabold text-white hover:bg-blue-700 hover:text-white"><UserPen className="size-4" />Book appointment</Button></SheetTrigger>
      <SheetContent className="w-full overflow-hidden border-0 bg-[#f7fafc] p-0 sm:max-w-xl">
        <div className="flex h-full flex-col">
          <div className="relative overflow-hidden bg-slate-950 px-6 pb-7 pt-8 text-white sm:px-8">
            <div className="absolute -right-16 -top-20 size-56 rounded-full bg-blue-500/30 blur-3xl" />
            <SheetHeader className="relative pr-10"><div className="mb-4 grid size-11 place-items-center rounded-2xl bg-white/10 text-cyan-300"><CalendarDays className="size-5" /></div><SheetTitle className="text-2xl font-black tracking-[-.035em] text-white sm:text-3xl">Book an appointment</SheetTitle><SheetDescription className="max-w-md leading-6 text-slate-300">Choose the type of care, your preferred physician, and a convenient time.</SheetDescription></SheetHeader>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-7">
            <div className="mb-5 flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <ProfileImage url={data.img ?? undefined} name={patientName} className="size-12 shrink-0 ring-4 ring-blue-50" bgColor={data.colorCode ?? undefined} />
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-black text-slate-900">{patientName}</p><p className="mt-0.5 text-xs font-bold capitalize tracking-wide text-slate-400">Patient · {data.gender.toLowerCase()}</p></div>
              <span className="grid size-8 place-items-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 className="size-4" /></span>
            </div>

            <Form {...form}><form id="appointment-booking-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 [&_button[role=combobox]]:h-12 [&_button[role=combobox]]:rounded-xl [&_button[role=combobox]]:border-slate-200 [&_button[role=combobox]]:bg-white [&_input]:h-12 [&_input]:rounded-xl [&_input]:border-slate-200 [&_textarea]:min-h-24 [&_textarea]:rounded-xl [&_textarea]:border-slate-200">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-5 flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-blue-50 text-blue-600"><Stethoscope className="size-[18px]" /></span><div><h3 className="text-sm font-black text-slate-900">Care details</h3><p className="text-xs text-slate-400">What kind of care do you need?</p></div></div><div className="space-y-5"><CustomInput type="select" selectList={TYPES} control={form.control} name="type" label="Appointment type" placeholder="Choose appointment type" required />
                <FormField control={form.control} name="doctor_id" render={({ field }) => <FormItem><FormLabel>Physician <span className="text-red-500">*</span></FormLabel><Select onValueChange={field.onChange} value={field.value ?? ""} disabled={isSubmitting}><FormControl><SelectTrigger className="px-3"><SelectValue placeholder="Choose a physician" /></SelectTrigger></FormControl><SelectContent position="popper" sideOffset={6} className="max-h-80 p-1">{doctors.length ? doctors.map((doctor) => <SelectItem key={doctor.id} value={doctor.id} textValue={`Dr. ${doctor.name}, ${doctor.specialization}`} className="my-1 cursor-pointer rounded-xl py-2.5 pl-10 pr-3 focus:bg-blue-50"><div className="flex min-w-0 items-center gap-3"><ProfileImage url={doctor.img ?? undefined} name={doctor.name} bgColor={doctor.colorCode ?? undefined} className="size-9 shrink-0" textClassName="text-xs" /><div className="min-w-0 text-left"><p className="truncate text-sm font-extrabold text-slate-800">Dr. {doctor.name}</p><p className="truncate text-xs font-semibold capitalize text-slate-400">{doctor.specialization}</p></div></div></SelectItem>) : <div className="p-5 text-center text-sm font-semibold text-slate-400">No physicians available</div>}</SelectContent></Select><FormMessage /></FormItem>} />
              </div></section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-5 flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-violet-50 text-violet-600"><Clock3 className="size-[18px]" /></span><div><h3 className="text-sm font-black text-slate-900">Date & time</h3><p className="text-xs text-slate-400">Select a convenient visit slot.</p></div></div><div className="grid gap-5 sm:grid-cols-2"><CustomInput type="input" control={form.control} name="appointment_date" label="Date" inputType="date" required /><CustomInput type="select" control={form.control} name="time" placeholder="Choose a time" label="Time" selectList={appointmentTimes} required /></div></section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-amber-50 text-amber-600"><FileText className="size-[18px]" /></span><div><h3 className="text-sm font-black text-slate-900">Additional note</h3><p className="text-xs text-slate-400">Optional information for your care team.</p></div></div><CustomInput type="textarea" control={form.control} name="note" placeholder="Briefly describe your symptoms or reason for the visit…" /></section>
            </form></Form>
          </div>

          <div className="border-t border-slate-200 bg-white px-4 py-4 sm:px-8"><div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-400"><ShieldCheck className="size-4 text-emerald-500" />Your appointment information is private.</div><Button form="appointment-booking-form" disabled={isSubmitting} type="submit" className="h-12 w-full rounded-xl bg-blue-600 font-extrabold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700">{isSubmitting ? <><Loader2 className="mr-2 size-4 animate-spin" />Booking appointment</> : <>Confirm appointment<ChevronRight className="ml-1 size-4" /></>}</Button></div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
