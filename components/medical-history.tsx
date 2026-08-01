import { Diagnosis, LabTest, MedicalRecords, Patient } from "@prisma/client";
import { CalendarDays, FlaskConical, Stethoscope } from "lucide-react";
import { Table } from "./tables/table";
import { ProfileImage } from "./profile-image";
import { format } from "date-fns";
import { ViewAction } from "./action-options";

export interface ExtendedMedicalHistory extends MedicalRecords {
  patient?: Patient;
  diagnosis: Diagnosis[];
  lab_test: LabTest[];
  index?: number;
}

export const MedicalHistory = ({ data, isShowProfile }: { data: ExtendedMedicalHistory[]; isShowProfile?: boolean }) => {
  const columns = [
    { header: "Patient", key: "patient", className: isShowProfile ? "" : "hidden" },
    { header: "Visit", key: "visit" },
    { header: "Clinical activity", key: "activity", className: "hidden md:table-cell" },
    { header: "", key: "action" },
  ];
  const row = (item: ExtendedMedicalHistory) => {
    const name = item.patient ? `${item.patient.first_name} ${item.patient.last_name}` : "Patient";
    return <tr key={item.id} className="group border-b border-slate-100 text-sm transition last:border-0 hover:bg-blue-50/40">{isShowProfile && <td><div className="flex items-center gap-3"><ProfileImage url={item.patient?.img || undefined} name={name} className="size-10 ring-4 ring-slate-50 group-hover:ring-blue-100" /><div><p className="font-extrabold text-slate-900">{name}</p><p className="mt-1 text-xs font-semibold capitalize text-slate-400">{item.patient?.gender.toLowerCase()}</p></div></div></td>}<td><p className="flex items-center gap-2 font-extrabold text-slate-700"><CalendarDays className="size-4 text-blue-600" />{format(item.created_at,"MMM d, yyyy")}</p><p className="mt-1 text-xs font-semibold text-slate-400">{format(item.created_at,"h:mm a")}</p></td><td className="hidden md:table-cell"><div className="flex flex-wrap gap-2"><span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold ${item.diagnosis.length ? "bg-violet-50 text-violet-700" : "bg-slate-50 text-slate-400"}`}><Stethoscope className="size-3.5" />{item.diagnosis.length} diagnoses</span><span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold ${item.lab_test.length ? "bg-amber-50 text-amber-700" : "bg-slate-50 text-slate-400"}`}><FlaskConical className="size-3.5" />{item.lab_test.length} lab tests</span></div></td><td><ViewAction href={`/record/appointments/${item.appointment_id}`} /></td></tr>;
  };
  return <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4"><h2 className="text-lg font-black text-slate-900">Medical history</h2><p className="text-xs font-semibold text-slate-400">{data.length} recorded visit{data.length === 1 ? "" : "s"}</p></div><Table columns={columns} renderRow={row} data={data} /></section>;
};
