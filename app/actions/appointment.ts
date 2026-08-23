"use server";

import { VitalSignsFormData } from "@/components/dialogs/add-vital-signs";
import db from "@/lib/db";
import { AppointmentSchema, VitalSignsSchema } from "@/lib/schema";
import { auth, currentUser } from "@clerk/nextjs/server";
import { AppointmentStatus, Prisma } from "@prisma/client";
import { checkRole } from "@/utils/roles";
import { createNotification, recordAudit } from "@/lib/activity";
import {
  getAppointmentSlotKey,
  getReleasedAppointmentSlotKey,
  timeToMinutes,
} from "@/lib/appointment-slot";

export async function createNewAppointment(data: any) {
  try {
    const { userId } = await auth();
    if (!userId) return { success: false, msg: "Unauthorized" };

    const validatedData = AppointmentSchema.safeParse(data);

    if (!validatedData.success) {
      return { success: false, msg: "Invalid data" };
    }
    const validated = validatedData.data;
    const appointmentDate = new Date(validated.appointment_date);
    if (Number.isNaN(appointmentDate.getTime())) {
      return { success: false, msg: "Invalid appointment date" };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (appointmentDate < today) {
      return { success: false, msg: "Appointment date cannot be in the past" };
    }
    const canCreateForOthers =
      (await checkRole("ADMIN")) ||
      (await checkRole("DOCTOR")) ||
      (await checkRole("NURSE"));
    if (data.patient_id !== userId && !canCreateForOthers) {
      return { success: false, msg: "Unauthorized" };
    }

    const day = appointmentDate
      .toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" })
      .toLowerCase();
    const doctor = await db.doctor.findUnique({
      where: { id: validated.doctor_id },
      include: { working_days: { where: { day } } },
    });
    const schedule = doctor?.working_days[0];
    const selectedMinutes = timeToMinutes(validated.time);
    const startMinutes = schedule ? timeToMinutes(schedule.start_time) : null;
    const closeMinutes = schedule ? timeToMinutes(schedule.close_time) : null;
    if (!doctor || doctor.availability_status === "INACTIVE") {
      return { success: false, msg: "This doctor is currently unavailable" };
    }
    const leave = await db.leaveRequest.findFirst({
      where: {
        requester_id: doctor.id,
        status: "APPROVED",
        start_date: { lte: appointmentDate },
        end_date: { gte: appointmentDate },
      },
      select: { id: true },
    });
    if (leave) return { success: false, msg: "This doctor is on approved leave on the selected date" };
    if (
      !schedule ||
      selectedMinutes === null ||
      startMinutes === null ||
      closeMinutes === null ||
      selectedMinutes < startMinutes ||
      selectedMinutes >= closeMinutes
    ) {
      return { success: false, msg: "The selected time is outside this doctor's working hours" };
    }

    const appointment = await db.appointment.create({
      data: {
        patient_id: data.patient_id,
        doctor_id: validated.doctor_id,
        time: validated.time,
        slot_key: getAppointmentSlotKey(
          validated.doctor_id,
          appointmentDate,
          validated.time
        ),
        type: validated.type,
        appointment_date: appointmentDate,
        note: validated.note,
      },
    });
    await recordAudit(userId, "CREATE", "Appointment", appointment.id, `Booked ${appointment.type}`);
    await Promise.all([
      createNotification(appointment.patient_id, "Appointment requested", "Your appointment request was submitted.", "APPOINTMENT", `/record/appointments/${appointment.id}`),
      createNotification(appointment.doctor_id, "New appointment request", "A patient requested an appointment.", "APPOINTMENT", `/record/appointments/${appointment.id}`),
    ]);

    return {
      success: true,
      message: "Appointment booked successfully",
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        success: false,
        msg: "This doctor is already booked for the selected date and time.",
      };
    }
    console.log(error);
    return { success: false, msg: "Internal Server Error" };
  }
}

export async function getUnavailableAppointmentTimes(
  doctorId: string,
  appointmentDate: string
) {
  const { userId } = await auth();
  if (!userId) return { success: false, times: [] as string[], unavailable: false };
  const date = new Date(appointmentDate);
  if (!doctorId || Number.isNaN(date.getTime())) {
    return { success: false, times: [] as string[], unavailable: false };
  }
  const leave = await db.leaveRequest.findFirst({ where: { requester_id: doctorId, status: "APPROVED", start_date: { lte: date }, end_date: { gte: date } }, select: { id: true } });
  const appointments = await db.appointment.findMany({
    where: {
      doctor_id: doctorId,
      appointment_date: date,
      status: { not: "CANCELLED" },
    },
    select: { time: true },
  });
  return { success: true, times: appointments.map((item) => item.time), unavailable: Boolean(leave) };
}
export async function appointmentAction(
  id: string,

  status: AppointmentStatus,
  reason: string
) {
  try {
    const { userId } = await auth();
    if (!userId) return { success: false, msg: "Unauthorized" };

    const appointment = await db.appointment.findUnique({
      where: { id },
      select: {
        patient_id: true,
        doctor_id: true,
        appointment_date: true,
        time: true,
      },
    });
    if (!appointment) return { success: false, msg: "Appointment not found" };

    const isAdmin = await checkRole("ADMIN");
    const isNurse = await checkRole("NURSE");
    const isAssignedDoctor = appointment.doctor_id === userId;
    const isOwningPatient = appointment.patient_id === userId;
    if (isOwningPatient && status === "CANCELLED") {
      const settings = await db.appSettings.findUnique({ where: { id: "system" }, select: { minimum_cancellation_hours: true } });
      const appointmentTime = timeToMinutes(appointment.time);
      const startsAt = new Date(appointment.appointment_date);
      if (appointmentTime !== null) startsAt.setUTCHours(Math.floor(appointmentTime / 60), appointmentTime % 60, 0, 0);
      const noticeHours = (startsAt.getTime() - Date.now()) / 3_600_000;
      if (noticeHours < (settings?.minimum_cancellation_hours || 0)) {
        return { success: false, msg: `Appointments require at least ${settings?.minimum_cancellation_hours || 0} hours cancellation notice` };
      }
    }
    const allowed =
      isAdmin ||
      isNurse ||
      isAssignedDoctor ||
      (isOwningPatient && status === "CANCELLED");
    if (!allowed) return { success: false, msg: "Unauthorized" };

    await db.appointment.update({
      where: { id },
      data: {
        status,
        reason,
        slot_key:
          status === "CANCELLED"
            ? getReleasedAppointmentSlotKey(id)
            : getAppointmentSlotKey(
                appointment.doctor_id,
                appointment.appointment_date,
                appointment.time
              ),
      },
    });
    await recordAudit(userId, status, "Appointment", id, reason);
    await createNotification(appointment.patient_id, `Appointment ${status.toLowerCase()}`, reason, "APPOINTMENT", `/record/appointments/${id}`);

    return {
      success: true,
      error: false,
      msg: `Appointment ${status.toLowerCase()} successfully`,
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        success: false,
        msg: "This doctor is already booked for that date and time.",
      };
    }
    console.log(error);
    return { success: false, msg: "Internal Server Error" };
  }
}

export async function addVitalSigns(
  data: VitalSignsFormData,
  appointmentId: string,
  doctorId: string
) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return { success: false, msg: "Unauthorized" };
    }
    const canRecordVitals =
      (await checkRole("ADMIN")) ||
      (await checkRole("DOCTOR")) ||
      (await checkRole("NURSE"));
    if (!canRecordVitals) return { success: false, msg: "Unauthorized" };

    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
      select: { doctor_id: true, patient_id: true },
    });
    if (
      !appointment ||
      appointment.doctor_id !== doctorId ||
      appointment.patient_id !== data.patient_id ||
      ((await checkRole("DOCTOR")) && appointment.doctor_id !== userId)
    ) {
      return { success: false, msg: "Invalid appointment information" };
    }

    const validatedData = VitalSignsSchema.parse(data);

    if (validatedData.medical_id) {
      const medical = await db.medicalRecords.findUnique({
        where: { id: validatedData.medical_id },
        select: { appointment_id: true, patient_id: true },
      });
      if (
        !medical ||
        medical.appointment_id !== appointmentId ||
        medical.patient_id !== validatedData.patient_id
      ) {
        return { success: false, msg: "Invalid medical record" };
      }
    }

    let medicalRecord = null;

    if (!validatedData.medical_id) {
      medicalRecord = await db.medicalRecords.create({
        data: {
          patient_id: validatedData.patient_id,
          appointment_id: appointmentId,
          doctor_id: doctorId,
        },
      });
    }

    const med_id = validatedData.medical_id || medicalRecord?.id;

    const vital = await db.vitalSigns.create({
      data: {
        ...validatedData,
        medical_id: med_id!,
      },
    });
    await recordAudit(userId, "CREATE", "VitalSigns", vital.id, `Recorded vitals for appointment ${appointmentId}`);
    await createNotification(appointment.patient_id, "Vital signs recorded", "New vital signs were added to your health record.", "CLINICAL", `/record/appointments/${appointmentId}?cat=appointments`);

    return {
      success: true,
      msg: "Vital signs added successfully",
    };
  } catch (error) {
    console.log(error);
    return { success: false, msg: "Internal Server Error" };
  }
}
