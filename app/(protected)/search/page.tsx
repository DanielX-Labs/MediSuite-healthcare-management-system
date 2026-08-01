import db from "@/lib/db";
import { getRole } from "@/utils/roles";
import { auth } from "@clerk/nextjs/server";
import { CalendarDays, FileHeart, Search, Stethoscope, UserRound, UsersRound } from "lucide-react";
import Link from "next/link";

export default async function GlobalSearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const term = q.trim();
  const role = await getRole();
  const { userId } = await auth();
  if (term.length < 2) return <div className="grid min-h-[50vh] place-items-center text-center"><div><Search className="mx-auto size-10 text-slate-300" /><h2 className="mt-4 text-xl font-black text-slate-900">Search the healthcare workspace</h2><p className="mt-2 text-sm text-slate-500">Enter at least two characters in the header search.</p></div></div>;
  const canSeePatients = ["admin", "doctor", "nurse"].includes(role);
  const canSeeStaff = ["admin", "doctor"].includes(role);
  const canSeeRecords = ["admin", "doctor", "nurse", "lab_technician"].includes(role);
  const [doctors, patients, staff, appointments, records] = await Promise.all([
    db.doctor.findMany({ where: { OR: [{ name: { contains: term, mode: "insensitive" } }, { specialization: { contains: term, mode: "insensitive" } }] }, take: 8 }),
    canSeePatients ? db.patient.findMany({ where: { OR: [{ first_name: { contains: term, mode: "insensitive" } }, { last_name: { contains: term, mode: "insensitive" } }, { email: { contains: term, mode: "insensitive" } }] }, take: 8 }) : [],
    canSeeStaff ? db.staff.findMany({ where: { OR: [{ name: { contains: term, mode: "insensitive" } }, { email: { contains: term, mode: "insensitive" } }] }, take: 8 }) : [],
    db.appointment.findMany({ where: { AND: [{ ...(role === "patient" ? { patient_id: userId! } : role === "doctor" ? { doctor_id: userId! } : {}) }, { OR: [{ type: { contains: term, mode: "insensitive" } }, { patient: { first_name: { contains: term, mode: "insensitive" } } }, { patient: { last_name: { contains: term, mode: "insensitive" } } }, { doctor: { name: { contains: term, mode: "insensitive" } } }] }] }, include: { patient: true, doctor: true }, take: 8 }),
    canSeeRecords ? db.medicalRecords.findMany({ where: { OR: [{ treatment_plan: { contains: term, mode: "insensitive" } }, { notes: { contains: term, mode: "insensitive" } }] }, include: { patient: true }, take: 8 }) : [],
  ]);
  const groups = [
    { title: "Doctors", icon: Stethoscope, items: doctors.map(item => ({ id: item.id, title: item.name, detail: item.specialization, href: `/record/doctors/${item.id}` })) },
    { title: "Patients", icon: UsersRound, items: patients.map(item => ({ id: item.id, title: `${item.first_name} ${item.last_name}`, detail: item.email, href: `/patient/${item.id}` })) },
    { title: "Staff", icon: UserRound, items: staff.map(item => ({ id: item.id, title: item.name, detail: item.role.replace("_", " "), href: "/record/staffs" })) },
    { title: "Appointments", icon: CalendarDays, items: appointments.map(item => ({ id: item.id, title: `${item.patient.first_name} ${item.patient.last_name}`, detail: `${item.type} · Dr. ${item.doctor.name}`, href: `/record/appointments/${item.id}` })) },
    { title: "Medical records", icon: FileHeart, items: records.map(item => ({ id: item.id, title: `${item.patient.first_name} ${item.patient.last_name}`, detail: item.treatment_plan || item.notes || "Clinical record", href: `/record/appointments/${item.appointment_id}` })) },
  ].filter(group => group.items.length);
  return <div className="space-y-6"><div><p className="text-xs font-black uppercase tracking-[.18em] text-blue-600">Global search</p><h2 className="mt-2 text-3xl font-black text-slate-950">Results for “{term}”</h2></div>{groups.map(({title,icon:Icon,items}) => <section key={title} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-2 font-black text-slate-900"><Icon className="size-5 text-blue-600" />{title}<span className="text-sm text-slate-400">{items.length}</span></div><div className="mt-4 grid gap-3 md:grid-cols-2">{items.map(item => <Link key={item.id} href={item.href} className="rounded-2xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50"><p className="font-extrabold text-slate-900">{item.title}</p><p className="mt-1 truncate text-xs font-semibold capitalize text-slate-500">{item.detail}</p></Link>)}</div></section>)}{!groups.length && <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-16 text-center"><p className="font-black text-slate-800">No matching records</p><p className="mt-1 text-sm text-slate-400">Try a name, specialty, visit type, or clinical term.</p></div>}</div>;
}
