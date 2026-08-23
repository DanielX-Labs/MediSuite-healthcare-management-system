"use server";

import db from "@/lib/db";
import { PatientFormSchema } from "@/lib/schema";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { checkRole } from "@/utils/roles";
import { randomBytes } from "crypto";
import { createNotification, recordAudit } from "@/lib/activity";

export async function updatePatient(data: any, pid: string) {
  try {
    const { userId } = await auth();
    if (!userId || (userId !== pid && !(await checkRole("ADMIN")))) {
      return { success: false, error: true, msg: "Unauthorized" };
    }

    const validateData = PatientFormSchema.safeParse(data);

    if (!validateData.success) {
      return {
        success: false,
        error: true,
        msg: "Provide all required fields",
      };
    }

    const patientData = validateData.data;

    const client = await clerkClient();
    await client.users.updateUser(pid, {
      firstName: patientData.first_name,
      lastName: patientData.last_name,
    });

    await db.patient.update({
      data: {
        ...patientData,
      },
      where: { id: pid },
    });
    await recordAudit(userId, "UPDATE", "Patient", pid, "Updated patient profile");

    return {
      success: true,
      error: false,
      msg: "Patient info updated successfully",
    };
  } catch (error: any) {
    console.error(error);
    return { success: false, error: true, msg: error?.message };
  }
}
export async function createNewPatient(data: any, pid: string) {
  let createdUserId: string | null = null;
  try {
    const { userId } = await auth();
    if (!userId) return { success: false, error: true, msg: "Unauthorized" };
    const isAdmin = await checkRole("ADMIN");
    if ((pid === "new-patient" && !isAdmin) || (pid !== "new-patient" && pid !== userId && !isAdmin)) {
      return { success: false, error: true, msg: "Unauthorized" };
    }

    const validateData = PatientFormSchema.safeParse(data);

    if (!validateData.success) {
      return {
        success: false,
        error: true,
        msg: "Provide all required fields",
      };
    }

    const patientData = validateData.data;
    let patient_id = pid;

    const client = await clerkClient();
    if (pid === "new-patient") {
      const user = await client.users.createUser({
        emailAddress: [patientData.email],
        password: `${randomBytes(18).toString("base64url")}A1!`,
        firstName: patientData.first_name,
        lastName: patientData.last_name,
        publicMetadata: { role: "patient" },
      });

      patient_id = user?.id;
      createdUserId = user.id;
    } else {
      await client.users.updateUser(pid, {
        publicMetadata: { role: "patient" },
      });
    }

    const patient = await db.patient.create({
      data: {
        ...patientData,
        id: patient_id,
      },
    });
    await recordAudit(userId, "CREATE", "Patient", patient.id, "Completed patient registration");
    await createNotification(patient.id, "Registration complete", "Your patient profile is ready.", "INFO", "/patient");

    return { success: true, error: false, msg: "Patient created successfully" };
  } catch (error: any) {
    if (createdUserId) {
      await db.patient.deleteMany({ where: { id: createdUserId } }).catch(() => undefined);
      const client = await clerkClient();
      await client.users.deleteUser(createdUserId).catch(() => undefined);
    }
    console.error(error);
    return { success: false, error: true, msg: error?.message };
  }
}
