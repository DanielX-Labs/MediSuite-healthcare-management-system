import { AppointmentContainer } from "@/components/appointment-container";
import { AvailableDoctors } from "@/components/available-doctor";
import { RecentAppointments } from "@/components/tables/recent-appointment";
import { AvailableDoctorProps } from "@/types/data-types";
import { getPatientDashboardStatistics } from "@/utils/services/patient";
import { currentUser } from "@clerk/nextjs/server";
import { format } from "date-fns";
import { Activity, ArrowRight, CalendarCheck2, CheckCircle2, Clock3, FileHeart, HeartPulse, ShieldCheck, Sparkles, Stethoscope } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function PatientDashboard() {
  const user = await currentUser();
  const result = await getPatientDashboardStatistics(user?.id!);
  const { data, appointmentCounts, last5Records, totalAppointments, availableDoctor, upcomingAppointment } = result;
  if (user && !data) redirect("/patient/registration");
  if (!data) throw new Error("Patient overview could not be loaded");

  const firstName = data.first_name || user?.firstName || "there";
  const pending = (appointmentCounts?.PENDING || 0) + (appointmentCounts?.SCHEDULED || 0);
  const completed = appointmentCounts?.COMPLETED || 0;
  const healthItems = [
    { label: "Blood group", value: data.blood_group || "Not added", icon: HeartPulse, tone: "bg-rose-50 text-rose-600" },
    { label: "Allergies", value: data.allergies || "None recorded", icon: ShieldCheck, tone: "bg-amber-50 text-amber-600" },
    { label: "Conditions", value: data.medical_conditions || "None recorded", icon: Activity, tone: "bg-violet-50 text-violet-600" },
  ];

  return (
    <div className="animate-rise space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600 p-6 text-white shadow-xl shadow-blue-900/10 sm:p-8 lg:p-10">
        <div className="absolute -right-20 -top-24 size-72 rounded-full border-[40px] border-white/10" />
        <div className="absolute -bottom-24 right-1/3 size-64 rounded-full bg-cyan-300/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl"><span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-extrabold uppercase tracking-[.16em] text-cyan-100"><Sparkles className="size-3.5" />Your care, in one place</span><h2 className="mt-5 text-3xl font-black tracking-[-.045em] sm:text-4xl">Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, {firstName}.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">Everything important about your care—appointments, records and your care team—without the clutter.</p></div>
          <div className="flex flex-col gap-2 sm:flex-row"><div className="min-w-48 [&_button]:h-12 [&_button]:rounded-xl [&_button]:bg-white [&_button]:px-5 [&_button]:font-extrabold [&_button]:text-blue-700 [&_button]:shadow-lg [&_button]:transition [&_button]:hover:-translate-y-0.5 [&_button]:hover:bg-blue-50"><AppointmentContainer id={data.id} /></div><Link href="/patient/self" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 text-sm font-extrabold backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/15"><FileHeart className="size-4" />View health record</Link></div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(320px,.75fr)]">
        <article className="relative overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex items-center justify-between"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-2xl bg-blue-50 text-blue-600"><CalendarCheck2 className="size-5" /></span><div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-slate-400">Up next</p><h3 className="text-lg font-black text-slate-900">Your next appointment</h3></div></div><Link href="/record/appointments" className="hidden items-center gap-1 text-xs font-extrabold text-blue-600 transition hover:gap-2 sm:flex">All appointments <ArrowRight className="size-3.5" /></Link></div>
          {upcomingAppointment ? <div className="mt-6 grid gap-5 sm:grid-cols-[1fr_auto] sm:items-end"><div><div className="flex flex-wrap items-center gap-2"><span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-700">{upcomingAppointment.status.toLowerCase()}</span><span className="text-sm font-semibold text-slate-400">{upcomingAppointment.type}</span></div><p className="mt-4 text-2xl font-black tracking-tight text-slate-900">{format(new Date(upcomingAppointment.appointment_date), "EEEE, MMMM d")}</p><div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-slate-500"><span className="flex items-center gap-2"><Clock3 className="size-4 text-blue-500" />{upcomingAppointment.time}</span><span className="flex items-center gap-2"><Stethoscope className="size-4 text-blue-500" />Dr. {upcomingAppointment.doctor.name}</span></div></div><Link href={`/record/appointments/${upcomingAppointment.id}`} className="inline-flex h-10 items-center justify-center rounded-xl bg-slate-950 px-4 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-blue-700">View details</Link></div> : <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center"><p className="font-bold text-slate-700">No upcoming appointment</p><p className="mt-1 text-sm text-slate-400">Book a visit whenever you need care.</p></div>}
        </article>
        <article className="grid grid-cols-3 divide-x divide-slate-100 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-3 shadow-sm lg:grid-cols-1 lg:divide-x-0 lg:divide-y">
          {[{label:"Upcoming",value:pending,color:"text-blue-600"},{label:"Completed",value:completed,color:"text-emerald-600"},{label:"All visits",value:totalAppointments||0,color:"text-slate-900"}].map(item => <div key={item.label} className="flex flex-col items-center justify-center px-3 py-4 lg:flex-row lg:justify-between lg:px-5"><span className="text-xs font-bold text-slate-400 lg:text-sm">{item.label}</span><strong className={`mt-1 text-2xl font-black ${item.color} lg:mt-0`}>{item.value}</strong></div>)}
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(340px,.7fr)]">
        <div className="min-w-0"><RecentAppointments data={last5Records || []} /></div>
        <div className="space-y-6"><article className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-center justify-between"><div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-slate-400">Health snapshot</p><h3 className="mt-1 text-xl font-black tracking-tight text-slate-900">The essentials</h3></div><Link href="/patient/registration" className="text-xs font-extrabold text-blue-600">Update</Link></div><div className="mt-5 space-y-3">{healthItems.map(({label,value,icon:Icon,tone}) => <div key={label} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3"><span className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}><Icon className="size-[18px]" /></span><div className="min-w-0"><p className="text-xs font-bold text-slate-400">{label}</p><p className="truncate text-sm font-extrabold text-slate-700">{value}</p></div></div>)}</div><div className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700"><CheckCircle2 className="size-4" />Your profile is securely stored</div></article></div>
      </section>

      <section className="overflow-hidden rounded-[1.75rem] [&>div]:border-0 [&>div]:shadow-none"><AvailableDoctors data={(availableDoctor || []) as AvailableDoctorProps} /></section>
    </div>
  );
}
