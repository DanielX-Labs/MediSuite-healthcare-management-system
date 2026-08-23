import { MedicalHistoryContainer } from "@/components/medical-history-container";
import { PaymentsContainer } from "@/components/appointment/payment-container";
import { ProfileImage } from "@/components/profile-image";
import { getPatientFullDataById } from "@/utils/services/patient";
import { auth } from "@clerk/nextjs/server";
import { differenceInYears, format } from "date-fns";
import { Activity, ArrowLeft, CalendarDays, CheckCircle2, ChevronRight, CircleDollarSign, Droplets, FileHeart, HeartPulse, Mail, MapPin, Phone, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import Link from "next/link";
import { getRole } from "@/utils/roles";
import { notFound } from "next/navigation";

interface ParamsProps {
  params: Promise<{ patientId: string }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

const Detail = ({ icon: Icon, label, value }: { icon: typeof Phone; label: string; value?: string | null }) => (
  <div className="flex min-w-0 items-start gap-3 rounded-2xl bg-slate-50 p-3.5"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-slate-500 shadow-sm"><Icon className="size-4" /></span><div className="min-w-0"><p className="text-[10px] font-extrabold uppercase tracking-[.14em] text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-bold capitalize text-slate-700">{value || "Not provided"}</p></div></div>
);

export default async function PatientProfile({ params, searchParams }: ParamsProps) {
  const route = await params;
  const query = await searchParams;
  const isSelf = route.patientId === "self";
  const { userId } = await auth();
  const role = await getRole();
  const id = isSelf ? userId! : route.patientId;
  const category = Array.isArray(query?.cat) ? query?.cat[0] : query?.cat || "medical-history";
  if ((role === "patient" && id !== userId) || (role === "nurse" && category === "payments")) {
    notFound();
  }
  const { data } = await getPatientFullDataById(id);
  if (!data) return <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center"><FileHeart className="mx-auto size-10 text-slate-300" /><h2 className="mt-4 text-xl font-black">Patient record unavailable</h2></div>;

  const fullName = `${data.first_name} ${data.last_name}`;
  const age = differenceInYears(new Date(), new Date(data.date_of_birth));
  const tabs = [
    { label: "Medical history", href: "?cat=medical-history", value: "medical-history", icon: FileHeart },
    { label: "Billing", href: "?cat=payments", value: "payments", icon: CircleDollarSign },
    { label: "Appointments", href: `/record/appointments?id=${id}`, value: "appointments", icon: CalendarDays },
  ].filter(tab => role !== "nurse" || tab.value !== "payments");

  return (
    <div className="animate-rise space-y-6 pb-10">
      <section className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-6 text-white shadow-xl shadow-slate-950/10 sm:p-8">
        <div className="absolute -right-20 -top-28 size-80 rounded-full bg-blue-500/25 blur-3xl" /><div className="absolute bottom-0 right-1/3 size-48 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative"><Link href={isSelf ? "/patient" : "/record/patients"} className="mb-7 inline-flex items-center gap-2 text-xs font-extrabold text-slate-400 transition hover:text-white"><ArrowLeft className="size-4" />{isSelf ? "Back to overview" : "Back to patients"}</Link><div className="flex flex-col justify-between gap-6 md:flex-row md:items-end"><div className="flex min-w-0 items-center gap-5"><ProfileImage url={data.img ?? undefined} name={fullName} className="size-20 shrink-0 border-4 border-white/10 shadow-2xl sm:size-24" bgColor={data.colorCode ?? undefined} textClassName="text-2xl sm:text-3xl" /><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[.15em] text-emerald-300">Active patient</span><span className="text-xs font-bold text-slate-400">ID · {data.id.slice(-8).toUpperCase()}</span></div><h1 className="mt-3 truncate text-3xl font-black tracking-[-.045em] sm:text-4xl">{fullName}</h1><p className="mt-1 text-sm font-semibold text-slate-400">{age} years · {data.gender.toLowerCase()} · {data.blood_group || "Blood group not set"}</p></div></div>{isSelf && <Link href="/patient/registration" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-extrabold text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"><UserRound className="size-4" />Edit profile</Link>}</div></div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[{label:"Appointments",value:String(data.totalAppointments),note:"Total care visits",icon:CalendarDays,tone:"bg-blue-50 text-blue-600"},{label:"Last visit",value:data.lastVisit ? format(data.lastVisit,"MMM d, yyyy") : "No visits",note:"Most recent appointment",icon:Activity,tone:"bg-violet-50 text-violet-600"},{label:"Record status",value:"Up to date",note:"Securely stored",icon:CheckCircle2,tone:"bg-emerald-50 text-emerald-600"}].map(({label,value,note,icon:Icon,tone}) => <article key={label} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${tone}`}><Icon className="size-5" /></span><div><p className="text-[10px] font-extrabold uppercase tracking-[.14em] text-slate-400">{label}</p><p className="mt-0.5 text-lg font-black tracking-tight text-slate-900">{value}</p><p className="text-xs font-semibold text-slate-400">{note}</p></div></article>)}
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="space-y-5 xl:sticky xl:top-24">
          <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-2xl bg-blue-50 text-blue-600"><UserRound className="size-[18px]" /></span><div><h2 className="font-black text-slate-900">Contact details</h2><p className="text-xs font-semibold text-slate-400">Personal information</p></div></div><div className="space-y-3"><Detail icon={Mail} label="Email" value={data.email} /><Detail icon={Phone} label="Phone" value={data.phone} /><Detail icon={MapPin} label="Address" value={data.address} /></div></section>
          <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-2xl bg-rose-50 text-rose-600"><HeartPulse className="size-[18px]" /></span><div><h2 className="font-black text-slate-900">Care essentials</h2><p className="text-xs font-semibold text-slate-400">At-a-glance health context</p></div></div><div className="space-y-3"><Detail icon={Droplets} label="Blood group" value={data.blood_group} /><Detail icon={ShieldCheck} label="Allergies" value={data.allergies || "None recorded"} /><Detail icon={Activity} label="Medical conditions" value={data.medical_conditions || "None recorded"} /><Detail icon={UsersRound} label="Emergency contact" value={data.emergency_contact_name ? `${data.emergency_contact_name} · ${data.emergency_contact_number}` : null} /></div></section>
        </aside>

        <section className="min-w-0 space-y-5">
          <nav className="flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm hidden-scrollbar">{tabs.map(({label,href,value,icon:Icon}) => { const active = category === value; return <Link key={label} href={href} className={`flex h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-extrabold transition ${active ? "bg-slate-950 text-white shadow-lg shadow-slate-950/15" : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"}`}><Icon className={`size-4 ${active ? "text-cyan-300" : ""}`} />{label}{value === "appointments" && <ChevronRight className="size-3.5" />}</Link>})}</nav>
          <div className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm [&>div]:rounded-none [&>div]:border-0 [&>div]:shadow-none">{category === "medical-history" && <MedicalHistoryContainer patientId={id} />}{category === "payments" && <PaymentsContainer patientId={id} />}</div>
        </section>
      </div>
    </div>
  );
}
