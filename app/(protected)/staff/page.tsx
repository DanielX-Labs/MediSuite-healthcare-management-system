import db from "@/lib/db";
import { getRole } from "@/utils/roles";
import { CalendarDays, ClipboardList, CreditCard, FlaskConical, HeartPulse, LucideIcon, UsersRound } from "lucide-react";
import Link from "next/link";

export default async function StaffOverview() {
  const role = await getRole();
  const start = new Date(new Date().setHours(0, 0, 0, 0));
  const [appointments, patients, records, unpaid, labTests] = await Promise.all([
    db.appointment.count({ where: { appointment_date: { gte: start } } }),
    role === "nurse" ? db.patient.count() : Promise.resolve(0),
    ["nurse", "lab_technician"].includes(role) ? db.medicalRecords.count() : Promise.resolve(0),
    role === "cashier" ? db.payment.count({ where: { status: { in: ["UNPAID", "PART"] } } }) : Promise.resolve(0),
    role === "lab_technician" ? db.labTest.count({ where: { status: { not: "COMPLETED" } } }) : Promise.resolve(0),
  ]);
  const byRole: Record<string, { label: string; value: number; icon: LucideIcon; href: string; color: string }[]> = {
    nurse: [
      { label: "Upcoming visits", value: appointments, icon: CalendarDays, href: "/record/appointments", color: "bg-blue-50 text-blue-700" },
      { label: "Patients", value: patients, icon: UsersRound, href: "/record/patients", color: "bg-emerald-50 text-emerald-700" },
      { label: "Clinical records", value: records, icon: ClipboardList, href: "/record/medical-records", color: "bg-violet-50 text-violet-700" },
    ],
    lab_technician: [
      { label: "Upcoming visits", value: appointments, icon: CalendarDays, href: "/record/appointments", color: "bg-blue-50 text-blue-700" },
      { label: "Pending lab tests", value: labTests, icon: FlaskConical, href: "/record/medical-records", color: "bg-amber-50 text-amber-700" },
      { label: "Clinical records", value: records, icon: ClipboardList, href: "/record/medical-records", color: "bg-violet-50 text-violet-700" },
    ],
    cashier: [
      { label: "Upcoming visits", value: appointments, icon: CalendarDays, href: "/record/appointments", color: "bg-blue-50 text-blue-700" },
      { label: "Bills requiring payment", value: unpaid, icon: CreditCard, href: "/record/billing", color: "bg-rose-50 text-rose-700" },
    ],
  };
  const cards = byRole[role] || [];
  return <div className="space-y-6"><section className="overflow-hidden rounded-[2rem] bg-slate-950 p-7 text-white sm:p-9"><div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.18em] text-cyan-300"><HeartPulse className="size-4" />Care operations</div><h2 className="mt-4 text-3xl font-black tracking-tight">Good day, {role.replace("_", " ")} team.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">Review today&apos;s assigned work and continue from one focused workspace.</p></section><section className={`grid gap-4 ${cards.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>{cards.map(({label,value,icon:Icon,href,color}) => <Link key={label} href={href} className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"><span className={`grid size-11 place-items-center rounded-2xl ${color}`}><Icon className="size-5" /></span><p className="mt-6 text-3xl font-black text-slate-950">{value}</p><p className="mt-1 text-sm font-bold text-slate-500">{label}</p></Link>)}</section></div>;
}
