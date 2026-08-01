import { AvailableDoctors } from "@/components/available-doctor";
import { AppointmentChart } from "@/components/charts/appointment-chart";
import { RecentAppointments } from "@/components/tables/recent-appointment";
import { formatNumber } from "@/utils";
import { getAdminDashboardStats } from "@/utils/services/admin";
import { currentUser } from "@clerk/nextjs/server";
import { Activity, ArrowRight, CalendarDays, CheckCircle2, Clock3, Sparkles, Stethoscope, UsersRound, XCircle } from "lucide-react";
import Link from "next/link";

export default async function AdminDashboard() {
  const user = await currentUser();
  const { availableDoctors, last5Records, appointmentCounts, monthlyData, totalDoctors, totalPatient, totalAppointments } = await getAdminDashboardStats();
  const total = totalAppointments || 0;
  const scheduled = (appointmentCounts?.PENDING || 0) + (appointmentCounts?.SCHEDULED || 0);
  const completed = appointmentCounts?.COMPLETED || 0;
  const cancelled = appointmentCounts?.CANCELLED || 0;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;

  const metrics = [
    { label: "Patients", value: totalPatient || 0, note: "Registered profiles", icon: UsersRound, tone: "bg-blue-50 text-blue-600", href: "/record/patients" },
    { label: "Doctors", value: totalDoctors || 0, note: "Clinical team", icon: Stethoscope, tone: "bg-violet-50 text-violet-600", href: "/record/doctors" },
    { label: "Appointments", value: total, note: "Total bookings", icon: CalendarDays, tone: "bg-amber-50 text-amber-600", href: "/record/appointments" },
    { label: "Completion", value: `${completionRate}%`, note: `${completed} consultations`, icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-600", href: "/record/appointments" },
  ];
  const statuses = [
    { label: "Upcoming", value: scheduled, icon: Clock3, color: "bg-blue-500", iconTone: "bg-blue-50 text-blue-600" },
    { label: "Completed", value: completed, icon: CheckCircle2, color: "bg-emerald-500", iconTone: "bg-emerald-50 text-emerald-600" },
    { label: "Cancelled", value: cancelled, icon: XCircle, color: "bg-rose-500", iconTone: "bg-rose-50 text-rose-600" },
  ];

  return (
    <div className="animate-rise space-y-6 pb-8">
      <section className="flex flex-col justify-between gap-6 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:flex-row lg:items-center">
        <div><span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.18em] text-blue-600"><Sparkles className="size-3.5" />Operations overview</span><h2 className="mt-3 text-3xl font-black tracking-[-.045em] text-slate-950 sm:text-4xl">Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, {user?.firstName || "Admin"}.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">A clear view of patient activity, appointments, and your clinical team.</p></div>
        <div className="flex flex-wrap gap-2"><Link href="/record/appointments" className="inline-flex h-11 items-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-extrabold text-white shadow-lg shadow-slate-950/15 transition hover:-translate-y-0.5 hover:bg-blue-700"><CalendarDays className="size-4" />Manage appointments</Link><Link href="/record/patients" className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-extrabold text-slate-700 transition hover:-translate-y-0.5 hover:border-slate-300"><UsersRound className="size-4" />View patients</Link></div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({label,value,note,icon:Icon,tone,href}) => <Link href={href} key={label} className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-950/5 sm:p-5"><span className={`grid size-12 shrink-0 place-items-center rounded-2xl transition duration-300 group-hover:scale-105 ${tone}`}><Icon className="size-5" /></span><div className="min-w-0 flex-1"><p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-slate-400">{label}</p><p className="mt-0.5 text-2xl font-black tracking-[-.035em] text-slate-900">{typeof value === "number" ? formatNumber(value) : value}</p><p className="truncate text-xs font-semibold text-slate-400">{note}</p></div><ArrowRight className="size-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-500" /></Link>)}</section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,.75fr)]">
        <div className="h-[430px] overflow-hidden rounded-[1.75rem] [&>div]:rounded-[1.75rem]"><AppointmentChart data={monthlyData || []} /></div>
        <article className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center justify-between"><div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-slate-400">Appointment flow</p><h3 className="mt-1 text-xl font-black tracking-tight text-slate-900">Current status</h3></div><span className="grid size-10 place-items-center rounded-2xl bg-slate-100 text-slate-600"><Activity className="size-[18px]" /></span></div><div className="mt-6 rounded-2xl bg-slate-950 p-5 text-white"><div className="flex items-end justify-between"><div><p className="text-xs font-bold text-slate-400">Completion rate</p><p className="mt-1 text-4xl font-black tracking-[-.05em]">{completionRate}%</p></div><p className="text-xs font-bold text-emerald-300">{completed} of {total}</p></div><div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-300" style={{ width: `${completionRate}%` }} /></div></div><div className="mt-5 space-y-3">{statuses.map(({label,value,icon:Icon,color,iconTone}) => { const percent = total ? Math.round((value / total) * 100) : 0; return <div key={label} className="rounded-2xl border border-slate-100 p-3.5"><div className="flex items-center gap-3"><span className={`grid size-9 place-items-center rounded-xl ${iconTone}`}><Icon className="size-4" /></span><div className="flex-1"><div className="flex items-center justify-between"><p className="text-sm font-extrabold text-slate-700">{label}</p><p className="text-sm font-black text-slate-900">{value}</p></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${color}`} style={{ width: `${percent}%` }} /></div></div><span className="ml-1 text-[10px] font-bold text-slate-400">{percent}%</span></div></div>})}</div><Link href="/record/appointments" className="mt-5 flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-100 text-xs font-extrabold text-slate-700 transition hover:bg-slate-950 hover:text-white">Open appointment records <ArrowRight className="size-3.5" /></Link></article>
      </section>

      <section className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,.75fr)]"><div className="min-w-0"><RecentAppointments data={last5Records || []} /></div><div className="overflow-hidden rounded-[1.75rem] [&>div]:rounded-[1.75rem]"><AvailableDoctors data={(availableDoctors || []) as any} /></div></section>
    </div>
  );
}