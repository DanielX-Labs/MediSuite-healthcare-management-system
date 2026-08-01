import { AvailableDoctors } from "@/components/available-doctor";
import { AppointmentChart } from "@/components/charts/appointment-chart";
import { RecentAppointments } from "@/components/tables/recent-appointment";
import { formatNumber } from "@/utils";
import { getDoctorDashboardStats } from "@/utils/services/doctor";
import { currentUser } from "@clerk/nextjs/server";
import { Activity, ArrowRight, CalendarDays, CheckCircle2, Clock3, FileHeart, Sparkles, Stethoscope, UserRound, UsersRound, XCircle } from "lucide-react";
import Link from "next/link";

export default async function DoctorDashboard() {
  const user = await currentUser();
  const { totalPatient, totalNurses, totalAppointment, appointmentCounts, availableDoctors, monthlyData, last5Records } = await getDoctorDashboardStats();
  const total = totalAppointment || 0;
  const completed = appointmentCounts?.COMPLETED || 0;
  const active = (appointmentCounts?.PENDING || 0) + (appointmentCounts?.SCHEDULED || 0);
  const cancelled = appointmentCounts?.CANCELLED || 0;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;
  const firstName = user?.firstName || "Doctor";

  const metrics = [
    { label: "Patient network", value: totalPatient || 0, note: "Profiles accessible", icon: UsersRound, tone: "bg-blue-50 text-blue-600", href: "/record/patients" },
    { label: "Care visits", value: total, note: "Assigned appointments", icon: CalendarDays, tone: "bg-violet-50 text-violet-600", href: "/record/appointments" },
    { label: "Completed", value: completed, note: "Consultations closed", icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-600", href: "/record/appointments" },
    { label: "Nursing team", value: totalNurses || 0, note: "Available support", icon: UserRound, tone: "bg-amber-50 text-amber-600", href: "/record/staffs" },
  ];
  const statuses = [
    { label: "Needs attention", value: active, icon: Clock3, tone: "bg-blue-50 text-blue-600", bar: "bg-blue-500" },
    { label: "Completed", value: completed, icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-600", bar: "bg-emerald-500" },
    { label: "Cancelled", value: cancelled, icon: XCircle, tone: "bg-rose-50 text-rose-600", bar: "bg-rose-500" },
  ];

  return (
    <div className="animate-rise space-y-6 pb-8">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600 p-6 text-white shadow-xl shadow-blue-900/10 sm:p-8 lg:p-10">
        <div className="absolute -right-20 -top-24 size-72 rounded-full border-[42px] border-white/10" /><div className="absolute -bottom-24 right-1/3 size-64 rounded-full bg-cyan-300/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end"><div className="max-w-2xl"><span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-extrabold uppercase tracking-[.16em] text-cyan-100"><Sparkles className="size-3.5" />Clinical workspace</span><h2 className="mt-5 text-3xl font-black tracking-[-.045em] sm:text-4xl">Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, Dr. {firstName}.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">Your patients, consultation progress, and care team—organized for a focused clinical day.</p></div><div className="flex flex-col gap-2 sm:flex-row"><Link href="/record/appointments" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-extrabold text-blue-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"><CalendarDays className="size-4" />Open appointments</Link><Link href={`/record/doctors/${user?.id}`} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 text-sm font-extrabold backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/15"><Stethoscope className="size-4" />My profile</Link></div></div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({label,value,note,icon:Icon,tone,href}) => <Link href={href} key={label} className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-950/5 sm:p-5"><span className={`grid size-12 shrink-0 place-items-center rounded-2xl transition group-hover:scale-105 ${tone}`}><Icon className="size-5" /></span><div className="min-w-0 flex-1"><p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-slate-400">{label}</p><p className="mt-0.5 text-2xl font-black tracking-[-.035em] text-slate-900">{formatNumber(value)}</p><p className="truncate text-xs font-semibold text-slate-400">{note}</p></div><ArrowRight className="size-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-500" /></Link>)}</section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,.75fr)]">
        <div className="h-[430px] overflow-hidden rounded-[1.75rem] [&>div]:rounded-[1.75rem]"><AppointmentChart data={monthlyData || []} /></div>
        <article className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center justify-between"><div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-slate-400">Clinical workload</p><h3 className="mt-1 text-xl font-black tracking-tight text-slate-900">Care progress</h3></div><span className="grid size-10 place-items-center rounded-2xl bg-blue-50 text-blue-600"><Activity className="size-[18px]" /></span></div><div className="mt-6 rounded-2xl bg-slate-950 p-5 text-white"><div className="flex items-end justify-between"><div><p className="text-xs font-bold text-slate-400">Consultations complete</p><p className="mt-1 text-4xl font-black tracking-[-.05em]">{completionRate}%</p></div><FileHeart className="size-7 text-cyan-300" /></div><div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-300" style={{width:`${completionRate}%`}} /></div></div><div className="mt-5 space-y-3">{statuses.map(({label,value,icon:Icon,tone,bar}) => { const percent=total?Math.round((value/total)*100):0; return <div key={label} className="rounded-2xl border border-slate-100 p-3.5"><div className="flex items-center gap-3"><span className={`grid size-9 place-items-center rounded-xl ${tone}`}><Icon className="size-4" /></span><div className="flex-1"><div className="flex justify-between"><p className="text-sm font-extrabold text-slate-700">{label}</p><p className="text-sm font-black text-slate-900">{value}</p></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${bar}`} style={{width:`${percent}%`}} /></div></div><span className="text-[10px] font-bold text-slate-400">{percent}%</span></div></div>})}</div><Link href="/record/medical-records" className="mt-5 flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-100 text-xs font-extrabold text-slate-700 transition hover:bg-slate-950 hover:text-white">Open medical records <ArrowRight className="size-3.5" /></Link></article>
      </section>

      <section className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,.75fr)]"><div className="min-w-0"><RecentAppointments data={last5Records || []} /></div><div className="overflow-hidden rounded-[1.75rem] [&>div]:rounded-[1.75rem]"><AvailableDoctors data={(availableDoctors || []) as any} /></div></section>
    </div>
  );
}