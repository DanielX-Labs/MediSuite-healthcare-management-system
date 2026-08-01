import { Doctor, Patient } from "@prisma/client";
import { calculateAge } from "@/utils";
import { AlertTriangle, Mail, MapPin, Phone, Stethoscope } from "lucide-react";
import { ProfileImage } from "../profile-image";

export const PatientDetailsCard = ({
  data,
  doctor,
}: {
  data: Patient;
  doctor: Pick<Doctor, "name" | "specialization" | "img" | "colorCode">;
}) => {
  const name = `${data.first_name} ${data.last_name}`;
  const details = [
    { label: "Phone", value: data.phone || "Not provided", icon: Phone },
    { label: "Email", value: data.email || "Not provided", icon: Mail },
    { label: "Address", value: data.address || "Not provided", icon: MapPin },
  ];

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="bg-slate-950 p-5 text-white">
        <p className="text-[10px] font-black uppercase tracking-[.18em] text-cyan-300">Patient snapshot</p>
        <div className="mt-4 flex min-w-0 items-center gap-4">
          <ProfileImage url={data.img ?? undefined} name={name} bgColor={data.colorCode ?? undefined} className="size-14 shrink-0 ring-4 ring-white/10" textClassName="text-lg" />
          <div className="min-w-0"><h2 className="break-words text-lg font-black leading-6">{name}</h2><p className="mt-1 text-xs font-semibold capitalize text-slate-400">{calculateAge(data.date_of_birth)} years · {data.gender.toLowerCase()} · {data.blood_group || "Blood group not set"}</p></div>
        </div>
      </div>

      <div className="space-y-2 p-4">
        {details.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex min-w-0 items-start gap-3 rounded-2xl bg-slate-50 p-3">
            <Icon className="mt-0.5 size-4 shrink-0 text-blue-600" />
            <div className="min-w-0"><p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{label}</p><p className="break-words text-xs font-bold leading-5 text-slate-700">{value}</p></div>
          </div>
        ))}

        <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-3.5">
          <ProfileImage url={doctor.img ?? undefined} name={doctor.name} bgColor={doctor.colorCode ?? undefined} className="size-9 shrink-0" textClassName="text-xs" />
          <div className="min-w-0 flex-1"><p className="text-[10px] font-black uppercase tracking-wider text-blue-500">Physician</p><p className="break-words text-sm font-extrabold text-slate-800">Dr. {doctor.name}</p><p className="text-xs font-semibold capitalize text-slate-500">{doctor.specialization}</p></div>
          <Stethoscope className="size-4 shrink-0 text-blue-600" />
        </div>

        <div className="grid gap-2 pt-1 sm:grid-cols-2 xl:grid-cols-1">
          <div className="rounded-2xl border border-slate-100 p-3"><p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Conditions</p><p className="mt-1 break-words text-xs font-semibold leading-5 text-slate-600">{data.medical_conditions || "None recorded"}</p></div>
          <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-3"><p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-rose-500"><AlertTriangle className="size-3" />Allergies</p><p className="mt-1 break-words text-xs font-semibold leading-5 text-slate-600">{data.allergies || "None recorded"}</p></div>
        </div>
      </div>
    </section>
  );
};
