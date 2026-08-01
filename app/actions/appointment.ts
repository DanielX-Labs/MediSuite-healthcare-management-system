"use server";

import { VitalSignsFormData } from "@/components/dialogs/add-vital-signs";
import db from "@/lib/db";
import { AppointmentSchema, VitalSignsSchema } from "@/lib/schema";
import { auth, currentUser } from "@clerk/nextjs/server";
import { AppointmentStatus } from "@prisma/client";
import { checkRole } from "@/utils/roles";
import { createNotification, recordAudit } from "@/lib/activity";

export async function createNewAppointment(data: any) {
  try {
    const { userId } = await auth();
    if (!userId) return { success: false, msg: "Unauthorized" };

    const validatedData = AppointmentSchema.safeParse(data);

    if (!validatedData.success) {
      return { success: false, msg: "Invalid data" };
    }
    const validated = validatedData.data;
    const canCreateForOthers =
      (await checkRole("ADMIN")) ||
      (await checkRole("DOCTOR")) ||
      (await checkRole("NURSE"));
    if (data.patient_id !== userId && !canCreateForOthers) {
      return { success: false, msg: "Unauthorized" };
    }

    const appointment = await db.appointment.create({
      data: {
        patient_id: data.patient_id,
        doctor_id: validated.doctor_id,
        time: validated.time,
        type: validated.type,
        appointment_date: new Date(validated.appointment_date),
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
    console.log(error);
    return { success: false, msg: "Internal Server Error" };
  }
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
      select: { patient_id: true, doctor_id: true },
    });
    if (!appointment) return { success: false, msg: "Appointment not found" };

    const isAdmin = await checkRole("ADMIN");
    const isNurse = await checkRole("NURSE");
    const isAssignedDoctor = appointment.doctor_id === userId;
    const isOwningPatient = appointment.patient_id === userId;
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
      appointment.patient_id !== data.patient_id
    ) {
      return { success: false, msg: "Invalid appointment information" };
    }

    const validatedData = VitalSignsSchema.parse(data);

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
