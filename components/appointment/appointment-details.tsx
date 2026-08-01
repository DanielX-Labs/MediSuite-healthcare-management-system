import { format } from "date-fns";
import { CalendarDays, Clock3, FileText, Hash } from "lucide-react";

interface AppointmentDetailsProps {
  id: number | string;
  patient_id: string;
  appointment_date: Date;
  time: string;
  notes?: string;
}

export const AppointmentDetails = ({
  id,
  appointment_date,
  time,
  notes,
}: AppointmentDetailsProps) => (
  <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
    <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
      <span className="grid size-10 place-items-center rounded-2xl bg-blue-50 text-blue-600">
        <CalendarDays className="size-[18px]" />
      </span>
      <div>
        <h2 className="font-black text-slate-950">Visit information</h2>
        <p className="text-xs font-semibold text-slate-400">Schedule and patient-provided context</p>
      </div>
    </div>
    <div className="grid gap-3 p-4 sm:grid-cols-3 sm:p-6">
      {[
        { label: "Reference", value: `#${String(id).slice(-8).toUpperCase()}`, icon: Hash, tone: "bg-slate-100 text-slate-600" },
        { label: "Date", value: format(appointment_date, "EEE, MMM d, yyyy"), icon: CalendarDays, tone: "bg-blue-50 text-blue-600" },
        { label: "Time", value: time, icon: Clock3, tone: "bg-violet-50 text-violet-600" },
      ].map(({ label, value, icon: Icon, tone }) => (
        <div key={label} className="flex min-w-0 items-center gap-3 rounded-2xl bg-slate-50 p-3.5">
          <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${tone}`}><Icon className="size-4" /></span>
          <div className="min-w-0"><p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{label}</p><p className="break-words text-sm font-extrabold text-slate-800">{value}</p></div>
        </div>
      ))}
    </div>
    <div className="mx-4 mb-4 flex min-w-0 items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50/60 p-4 sm:mx-6 sm:mb-6">
      <FileText className="mt-0.5 size-4 shrink-0 text-amber-600" />
      <div className="min-w-0"><p className="text-[10px] font-black uppercase tracking-wider text-amber-700">Patient note</p><p className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold leading-6 text-slate-600">{notes || "No additional note was provided."}</p></div>
    </div>
  </section>
);
