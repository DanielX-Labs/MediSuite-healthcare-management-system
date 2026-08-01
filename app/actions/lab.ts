"use server";

import db from "@/lib/db";
import { createNotification, recordAudit } from "@/lib/activity";
import { checkRole } from "@/utils/roles";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const labSchema = z.object({
  service_id: z.string().min(1),
  result: z.string().trim().min(2).max(1000),
  status: z.enum(["REQUESTED", "IN_PROGRESS", "COMPLETED"]),
  notes: z.string().trim().max(1000).optional(),
});

export async function addLabTest(appointmentId: string, data: unknown) {
  const { userId } = await auth();
  const isAdmin = await checkRole("ADMIN");
  const isDoctor = await checkRole("DOCTOR");
  const isLab = await checkRole("LAB_TECHNICIAN");
  if (!userId || (!isAdmin && !isDoctor && !isLab)) return { success: false, message: "Unauthorized" };
  const parsed = labSchema.safeParse(data);
  if (!parsed.success) return { success: false, message: parsed.error.issues[0]?.message || "Invalid lab result" };
  const appointment = await db.appointment.findUnique({ where: { id: appointmentId }, include: { medical: { take: 1 } } });
  if (!appointment || (isDoctor && appointment.doctor_id !== userId)) return { success: false, message: "Appointment not found" };
  const medical = appointment.medical[0] || await db.medicalRecords.create({ data: { appointment_id: appointment.id, patient_id: appointment.patient_id, doctor_id: appointment.doctor_id } });
  const test = await db.labTest.create({ data: { record_id: medical.id, service_id: parsed.data.service_id, result: parsed.data.result, status: parsed.data.status, notes: parsed.data.notes, test_date: new Date() } });
  await recordAudit(userId, "CREATE", "LabTest", test.id, `Lab result recorded with status ${test.status}`);
  await createNotification(appointment.patient_id, "Lab result updated", "A laboratory result was added to your visit.", "CLINICAL", `/record/appointments/${appointment.id}?cat=lab-test`);
  revalidatePath(`/record/appointments/${appointment.id}`);
  return { success: true, message: "Lab result saved" };
}
