import { AppointmentDetails } from "@/components/appointment/appointment-details";
import AppointmentQuickLinks from "@/components/appointment/appointment-quick-links";
import { BillsContainer } from "@/components/appointment/bills-container";
import ChartContainer from "@/components/appointment/chart-container";
import { DiagnosisContainer } from "@/components/appointment/diagnosis-container";
import { PatientDetailsCard } from "@/components/appointment/patient-details-card";
import { PaymentsContainer } from "@/components/appointment/payment-container";
import { VitalSigns } from "@/components/appointment/vital-signs";
import { MedicalHistoryContainer } from "@/components/medical-history-container";
import { getAppointmentWithMedicalRecordsById } from "@/utils/services/appointment";
import { ArrowLeft, CalendarDays, Clock3, FlaskConical, Stethoscope } from "lucide-react";
import { auth } from "@clerk/nextjs/server";
import { getRole } from "@/utils/roles";
import { notFound } from "next/navigation";
import db from "@/lib/db";
import { LabTestForm } from "@/components/lab-test-form";
import Link from "next/link";
import { format } from "date-fns";
import { AppointmentStatusIndicator } from "@/components/appointment-status-indicator";

const AppointmentDetailsPage = async ({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  const { id } = await params;
  const search = await searchParams;
  const requestedCategory = search?.cat as string | undefined;

  const { data } = await getAppointmentWithMedicalRecordsById(id);
  if (!data) notFound();

  const { userId } = await auth();
  const role = await getRole();
  const cat = requestedCategory || (role === "cashier" || role === "lab_technician" ? "appointments" : "charts");
  const allowedCategories: Record<string, string[]> = {
    admin: ["charts", "appointments", "diagnosis", "medical-history", "billing", "payments", "lab-test"],
    doctor: ["charts", "appointments", "diagnosis", "medical-history", "billing", "payments", "lab-test"],
    patient: ["charts", "appointments", "diagnosis", "medical-history", "billing", "payments", "lab-test"],
    nurse: ["charts", "appointments", "diagnosis", "medical-history", "lab-test"],
    lab_technician: ["appointments", "lab-test"],
    cashier: ["appointments", "billing", "payments"],
  };
  const canView =
    role === "admin" ||
    role === "nurse" ||
    (role === "lab_technician" && data.medical.some(record => record.lab_test.length > 0)) ||
    (role === "cashier" && data.bills.length > 0) ||
    (role === "patient" && data.patient_id === userId) ||
    (role === "doctor" && data.doctor_id === userId);
  if (!canView || !allowedCategories[role]?.includes(cat)) notFound();
  const canManageLab = ["admin", "doctor", "lab_technician"].includes(role);
  const labServices = canManageLab ? await db.services.findMany({ select: { id: true, service_name: true }, orderBy: { service_name: "asc" } }) : [];

  const patientName = `${data.patient.first_name} ${data.patient.last_name}`;

  return (
    <div className="animate-rise space-y-5 pb-10">
      <section className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-5 py-6 text-white shadow-xl shadow-slate-950/10 sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-blue-500/25 blur-3xl" />
        <div className="relative">
          <Link href="/record/appointments" className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-400 transition hover:-translate-x-0.5 hover:text-white"><ArrowLeft className="size-3.5" />Appointments</Link>
          <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2"><AppointmentStatusIndicator status={data.status} /><span className="text-xs font-bold text-slate-400">Visit #{data.id.slice(-8).toUpperCase()}</span></div>
              <h1 className="mt-3 break-words text-2xl font-black tracking-[-.04em] sm:text-3xl">{data.type}</h1>
              <p className="mt-2 text-sm font-semibold text-slate-300">{patientName} with Dr. {data.doctor.name}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.07] px-3.5 py-2.5 text-xs font-extrabold"><CalendarDays className="size-4 text-cyan-300" />{format(data.appointment_date, "EEE, MMM d, yyyy")}</span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.07] px-3.5 py-2.5 text-xs font-extrabold"><Clock3 className="size-4 text-violet-300" />{data.time}</span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.07] px-3.5 py-2.5 text-xs font-extrabold capitalize"><Stethoscope className="size-4 text-emerald-300" />{data.doctor.specialization}</span>
            </div>
          </div>
        </div>
      </section>

      <AppointmentQuickLinks staffId={data.doctor_id} active={cat} />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <main className="min-w-0 space-y-5">
        {cat === "charts" && <ChartContainer id={data?.patient_id!} />}
        {cat === "appointments" && (
          <>
            <AppointmentDetails
              id={data?.id!}
              patient_id={data?.patient_id!}
              appointment_date={data?.appointment_date!}
              time={data?.time!}
              notes={data?.note!}
            />

            <VitalSigns
              id={id}
              patientId={data?.patient_id!}
              doctorId={data?.doctor_id!}
            />
          </>
        )}
        {cat === "diagnosis" && (
          <DiagnosisContainer
            id={id}
            patientId={data?.patient_id!}
            doctorId={data?.doctor_id!}
          />
        )}
        {cat === "medical-history" && (
          <MedicalHistoryContainer id={id!} patientId={data?.patient_id!} />
        )}
        {cat === "billing" && <BillsContainer id={id} />}
        {cat === "payments" && (
          <PaymentsContainer patientId={data?.patient_id!} />
        )}
        {cat === "lab-test" && (
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-2xl bg-violet-100 text-violet-700"><FlaskConical className="size-5" /></span><div><h2 className="text-lg font-black text-slate-950">Lab results</h2><p className="text-sm text-slate-500">Tests recorded for this visit</p></div></div>{canManageLab && <LabTestForm appointmentId={id} services={labServices} />}</div>
            <div className="mt-6 space-y-3">
              {data?.medical.flatMap(record => record.lab_test).map(test => <article key={test.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-4"><div className="flex items-center justify-between gap-3"><p className="font-extrabold text-slate-900">{test.result}</p><span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-violet-700">{test.status}</span></div>{test.notes && <p className="mt-2 text-sm text-slate-500">{test.notes}</p>}</article>)}
              {!data?.medical.some(record => record.lab_test.length) && <p className="rounded-2xl border border-dashed border-slate-200 py-10 text-center text-sm font-semibold text-slate-400">No lab results have been recorded.</p>}
            </div>
          </section>
        )}
      </main>
      <aside className="xl:sticky xl:top-24">
        <PatientDetailsCard data={data.patient} doctor={data.doctor} />
      </aside>
      </div>
    </div>
  );
};

export default AppointmentDetailsPage;
