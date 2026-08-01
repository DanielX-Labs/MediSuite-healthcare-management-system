import { auth } from "@clerk/nextjs/server";
import { format } from "date-fns";
import {
  AlertCircle,
  CalendarDays,
  Clock3,
  Eye,
  MapPin,
  NotebookText,
  Phone,
  Stethoscope,
} from "lucide-react";

import { calculateAge, formatDateTime } from "@/utils";
import { checkRole } from "@/utils/roles";
import { getAppointmentById } from "@/utils/services/appointment";
import { AppointmentAction } from "./appointment-action";
import { AppointmentStatusIndicator } from "./appointment-status-indicator";
import { ProfileImage } from "./profile-image";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

export const ViewAppointment = async ({ id }: { id: string | undefined }) => {
  if (!id) return null;

  const [{ data }, { userId }, isAdmin] = await Promise.all([
    getAppointmentById(id),
    auth(),
    checkRole("ADMIN"),
  ]);

  if (!data) return null;

  const patientName = `${data.patient.first_name} ${data.patient.last_name}`;
  const canManage = isAdmin || data.doctor_id === userId;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 rounded-lg border-slate-200 px-2.5 text-xs font-bold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
        >
          <Eye className="size-3.5" />
          <span className="hidden sm:inline">View</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="flex max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-2xl flex-col gap-0 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-0 shadow-2xl shadow-slate-950/20 sm:max-h-[90vh] [&>button]:right-5 [&>button]:top-5 [&>button]:z-20 [&>button]:rounded-full [&>button]:bg-white/10 [&>button]:p-2 [&>button]:text-white [&>button]:opacity-100 [&>button]:ring-0 [&>button]:hover:bg-white/20">
        <header className="relative shrink-0 overflow-hidden bg-slate-950 px-5 pb-5 pt-6 text-white sm:px-7 sm:py-6">
          <div className="absolute -right-16 -top-20 size-56 rounded-full bg-blue-500/25 blur-3xl" />
          <DialogHeader className="relative pr-8">
            <div className="mb-3 flex items-center justify-between gap-4">
              <span className="grid size-10 place-items-center rounded-2xl bg-white/10 text-cyan-300">
                <CalendarDays className="size-[18px]" />
              </span>
              <AppointmentStatusIndicator status={data.status} />
            </div>
            <DialogTitle className="text-xl font-black tracking-[-.035em] text-white sm:text-2xl">
              Appointment details
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs font-semibold leading-5 text-slate-400">
              Booked {formatDateTime(data.created_at.toString())}
            </DialogDescription>
          </DialogHeader>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-slate-50 px-4 py-4 sm:px-7 sm:py-6">
          {data.status === "CANCELLED" && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-100 bg-rose-50 p-4">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-rose-500" />
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-rose-800">Appointment cancelled</p>
                <p className="mt-1 whitespace-pre-wrap break-words text-xs font-semibold leading-5 text-rose-600">
                  {data.reason || "No cancellation reason was provided."}
                </p>
              </div>
            </div>
          )}

          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex min-w-0 items-center gap-4">
              <ProfileImage
                url={data.patient.img ?? undefined}
                name={patientName}
                className="size-14 shrink-0 ring-4 ring-blue-50"
                textClassName="text-lg"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-black uppercase tracking-[.16em] text-blue-600">Patient</p>
                <h2 className="mt-1 break-words text-lg font-black leading-6 text-slate-900">{patientName}</h2>
                <p className="mt-0.5 break-words text-xs font-semibold capitalize text-slate-400">
                  {calculateAge(data.patient.date_of_birth)} years · {data.patient.gender.toLowerCase()}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5">
                <Phone className="size-4 shrink-0 text-blue-600" />
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Phone</p>
                  <p className="break-all text-sm font-bold leading-5 text-slate-700">{data.patient.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5">
                <MapPin className="size-4 shrink-0 text-blue-600" />
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Address</p>
                  <p className="break-words text-sm font-bold capitalize leading-5 text-slate-700">{data.patient.address || "Not provided"}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-3 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <CalendarDays className="size-[18px] text-blue-600" />
              <p className="mt-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Date</p>
              <p className="mt-1 text-sm font-black text-slate-800">{format(data.appointment_date, "MMM d, yyyy")}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <Clock3 className="size-[18px] text-violet-600" />
              <p className="mt-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Time</p>
              <p className="mt-1 text-sm font-black text-slate-800">{data.time}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <Stethoscope className="size-[18px] text-emerald-600" />
              <p className="mt-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Visit</p>
              <p className="mt-1 break-words text-sm font-black capitalize leading-5 text-slate-800">{data.type}</p>
            </div>
          </section>

          <section className="mt-3 flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <ProfileImage
              url={data.doctor.img ?? undefined}
              name={data.doctor.name}
              bgColor={data.doctor.colorCode ?? undefined}
              className="size-12 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[.16em] text-slate-400">Physician</p>
              <p className="mt-1 break-words font-black leading-5 text-slate-900">Dr. {data.doctor.name}</p>
              <p className="break-words text-xs font-semibold capitalize leading-5 text-slate-400">{data.doctor.specialization}</p>
            </div>
          </section>

          {data.note && (
            <section className="mt-3 flex min-w-0 items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
              <NotebookText className="mt-0.5 size-[18px] shrink-0 text-amber-600" />
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-wider text-amber-700">Patient note</p>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold leading-6 text-amber-950/75">{data.note}</p>
              </div>
            </section>
          )}

          {canManage && (
            <section className="mt-3 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-extrabold text-slate-800">Manage appointment</p>
                <p className="text-xs font-semibold text-slate-400">Update the current booking status.</p>
              </div>
              <div className="min-w-0 sm:shrink-0">
                <AppointmentAction id={data.id} status={data.status} />
              </div>
            </section>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
