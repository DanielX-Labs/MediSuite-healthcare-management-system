import { availableDays } from "@/components/available-doctor";
import { ProfileImage } from "@/components/profile-image";
import { RatingContainer } from "@/components/rating-container";
import { RecentAppointments } from "@/components/tables/recent-appointment";
import { getDoctorById } from "@/utils/services/doctor";
import { format } from "date-fns";
import { CalendarDays, Clock3, Mail, MapPin, Phone, ShieldCheck, Stethoscope } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { checkRole } from "@/utils/roles";
import { EditDoctorSchedule } from "@/components/forms/edit-doctor-schedule";
import { DoctorAvailabilityToggle } from "@/components/forms/doctor-availability-toggle";

export default async function DoctorProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data, totalAppointment } = await getDoctorById(id);
  if (!data) notFound();
  const { userId } = await auth();
  const canEditSchedule = userId === id || await checkRole("ADMIN");
  const stats = [
    { label: "Appointments", value: totalAppointment, icon: CalendarDays },
    { label: "Working days", value: data.working_days.length, icon: Stethoscope },
    { label: "Working hours", value: availableDays({ data: data.working_days }), icon: Clock3 },
    { label: "Joined", value: format(data.created_at, "MMM yyyy"), icon: ShieldCheck },
    ...(canEditSchedule ? [{ label: "Schedule settings", value: <EditDoctorSchedule doctorId={id} initial={data.working_days} />, icon: Clock3 }] : []),
    ...(canEditSchedule ? [{ label: "Booking availability", value: <DoctorAvailabilityToggle doctorId={id} initial={data.availability_status !== "INACTIVE"} />, icon: CalendarDays }] : []),
  ];
  return <div className="space-y-6 pb-8"><section className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-7 text-white shadow-xl sm:p-9"><div className="absolute -right-20 -top-24 size-72 rounded-full bg-blue-500/25 blur-3xl" /><div className="relative flex flex-col justify-between gap-7 lg:flex-row lg:items-end"><div className="flex flex-col gap-5 sm:flex-row sm:items-center"><ProfileImage url={data.img || undefined} name={data.name} bgColor={data.colorCode || undefined} className="size-24 ring-4 ring-white/10" textClassName="text-3xl" /><div><span className="inline-flex rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-black uppercase tracking-wider text-cyan-300">{data.specialization}</span><h2 className="mt-3 text-3xl font-black tracking-tight">Dr. {data.name}</h2><p className="mt-2 flex items-center gap-2 text-sm text-slate-300"><MapPin className="size-4" />{data.address || "Address not provided"}</p></div></div><Link href={`/record/appointments?id=${data.id}`} className="inline-flex h-11 items-center justify-center rounded-xl bg-white px-5 text-sm font-extrabold text-slate-950 transition hover:-translate-y-0.5">View appointments</Link></div></section><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(({label,value,icon:Icon}) => <div key={label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><span className="grid size-10 place-items-center rounded-2xl bg-blue-50 text-blue-700"><Icon className="size-[18px]" /></span><p className="mt-5 text-xl font-black text-slate-950">{value}</p><p className="mt-1 text-xs font-bold text-slate-400">{label}</p></div>)}</section><div className="grid gap-6 xl:grid-cols-[1.4fr_.6fr]"><section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="text-lg font-black text-slate-950">Recent appointments</h3><div className="mt-4"><RecentAppointments data={data.appointments} /></div></section><div className="space-y-6"><section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="font-black text-slate-950">Professional details</h3><div className="mt-5 space-y-4 text-sm"><p className="flex items-center gap-3 text-slate-600"><Mail className="size-4 text-blue-600" /><span className="break-all font-semibold">{data.email}</span></p><p className="flex items-center gap-3 text-slate-600"><Phone className="size-4 text-blue-600" /><span className="font-semibold">{data.phone}</span></p><div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-black uppercase tracking-wider text-slate-400">License</p><p className="mt-1 font-extrabold text-slate-800">{data.license_number}</p></div></div></section><RatingContainer id={id} /></div></div></div>;
}
