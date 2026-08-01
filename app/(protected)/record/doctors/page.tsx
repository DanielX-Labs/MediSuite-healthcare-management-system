import { ActionDialog } from "@/components/action-dialog";
import { ViewAction } from "@/components/action-options";
import { DoctorForm } from "@/components/forms/doctor-form";
import { Pagination } from "@/components/pagination";
import { ProfileImage } from "@/components/profile-image";
import SearchInput from "@/components/search-input";
import { Table } from "@/components/tables/table";
import { SearchParamsProps } from "@/types";
import { checkRole } from "@/utils/roles";
import { DATA_LIMIT } from "@/utils/seetings";
import { getAllDoctors } from "@/utils/services/doctor";
import { Doctor } from "@prisma/client";
import { BadgeCheck, Mail, Sparkles, Stethoscope, UsersRound } from "lucide-react";

const columns = [
  { header: "Doctor", key: "name" },
  { header: "License", key: "license", className: "hidden md:table-cell" },
  { header: "Contact", key: "contact", className: "hidden lg:table-cell" },
  { header: "Actions", key: "action" },
];

export default async function DoctorsList(props: SearchParamsProps) {
  const searchParams = await props.searchParams;
  const page = (searchParams?.p || "1") as string;
  const search = (searchParams?.q || "") as string;
  const { data, totalPages, totalRecords, currentPage } = await getAllDoctors({ page, search });
  const isAdmin = await checkRole("ADMIN");
  if (!data) throw new Error("Doctors could not be loaded");

  const renderRow = (doctor: Doctor) => (
    <tr key={doctor.id} className="group border-b border-slate-100 text-sm transition-colors last:border-0 hover:bg-blue-50/40">
      <td className="py-4 pr-3"><div className="flex items-center gap-3"><ProfileImage url={doctor.img ?? undefined} name={doctor.name} bgColor={doctor.colorCode ?? undefined} className="size-11 shrink-0 ring-4 ring-slate-50 transition group-hover:ring-blue-100" textClassName="text-sm" /><div className="min-w-0"><div className="flex items-center gap-1.5"><h3 className="truncate font-extrabold text-slate-900">Dr. {doctor.name}</h3><BadgeCheck className="size-3.5 shrink-0 text-blue-500" /></div><div className="mt-1 flex flex-wrap items-center gap-2"><span className="text-xs font-semibold capitalize text-slate-400">{doctor.specialization}</span><span className={`rounded-md px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${doctor.type === "FULL" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{doctor.type === "FULL" ? "Full-time" : "Part-time"}</span></div></div></div></td>
      <td className="hidden md:table-cell"><span className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-600"><BadgeCheck className="size-3.5 text-slate-400" />{doctor.license_number}</span></td>
      <td className="hidden lg:table-cell"><div className="space-y-1"><p className="font-bold text-slate-700">{doctor.phone}</p><p className="flex items-center gap-1.5 text-xs font-semibold text-slate-400"><Mail className="size-3" />{doctor.email}</p></div></td>
      <td><div className="flex items-center gap-1"><ViewAction href={`/record/doctors/${doctor.id}`} />{isAdmin && <ActionDialog type="delete" id={doctor.id} deleteType="doctor" />}</div></td>
    </tr>
  );

  return (
    <div className="animate-rise space-y-6 pb-8">
      <section className="relative overflow-hidden rounded-[1.75rem] bg-slate-950 p-6 text-white shadow-xl shadow-slate-950/10 sm:p-8"><div className="absolute -right-20 -top-24 size-72 rounded-full bg-blue-500/25 blur-3xl" /><div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end"><div><span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.06] px-3 py-1.5 text-xs font-extrabold uppercase tracking-[.16em] text-cyan-300"><Sparkles className="size-3.5" />Clinical directory</span><h2 className="mt-4 text-3xl font-black tracking-[-.045em] sm:text-4xl">Your medical team.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">Manage clinician profiles, specialties, credentials, and schedules from one clear directory.</p></div><div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.06] p-3 pr-5"><span className="grid size-11 place-items-center rounded-xl bg-white/10 text-cyan-300"><UsersRound className="size-5" /></span><div><p className="text-2xl font-black leading-none">{totalRecords || 0}</p><p className="mt-1 text-xs font-bold text-slate-400">Doctors registered</p></div></div></div></section>

      <section className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:p-6 lg:flex-row lg:items-center"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-2xl bg-blue-50 text-blue-600"><Stethoscope className="size-[18px]" /></span><div><h3 className="text-lg font-black tracking-tight text-slate-900">All doctors</h3><p className="text-xs font-semibold text-slate-400">Search and manage the clinical team.</p></div></div><div className="flex flex-col gap-2 sm:flex-row"><SearchInput className="w-full sm:w-auto" />{isAdmin && <DoctorForm />}</div></div>
        {data.length ? <div className="overflow-x-auto px-4 pb-2 sm:px-6 [&_table]:mt-2 [&_thead_tr]:h-12 [&_th]:text-[10px] [&_th]:font-extrabold [&_th]:tracking-[.14em] [&_th]:text-slate-400"><Table columns={columns} data={data} renderRow={renderRow} /></div> : <div className="flex flex-col items-center px-6 py-20 text-center"><span className="grid size-14 place-items-center rounded-2xl bg-slate-100 text-slate-400"><Stethoscope className="size-6" /></span><h3 className="mt-4 font-black text-slate-800">No doctors found</h3><p className="mt-1 text-sm text-slate-400">Try a different search or add the first doctor.</p></div>}
        {totalPages && <div className="border-t border-slate-100"><Pagination totalPages={totalPages} currentPage={currentPage} totalRecords={totalRecords} limit={DATA_LIMIT} /></div>}
      </section>
    </div>
  );
}
