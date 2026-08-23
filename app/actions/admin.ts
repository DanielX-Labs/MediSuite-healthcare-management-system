"use server";

import db from "@/lib/db";
import {
  DoctorSchema,
  ServicesSchema,
  StaffSchema,
  WorkingDaysSchema,
} from "@/lib/schema";
import { generateRandomColor } from "@/utils";
import { checkRole } from "@/utils/roles";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { createNotification, recordAudit } from "@/lib/activity";
import { revalidatePath } from "next/cache";
import { timeToMinutes } from "@/lib/appointment-slot";
import { z } from "zod";

export async function createNewStaff(data: any) {
  let createdUserId: string | null = null;
  try {
    const { userId } = await auth();

    if (!userId) {
      return { success: false, msg: "Unauthorized" };
    }

    const isAdmin = await checkRole("ADMIN");

    if (!isAdmin) {
      return { success: false, msg: "Unauthorized" };
    }

    const values = StaffSchema.safeParse(data);

    if (!values.success) {
      return {
        success: false,
        errors: true,
        message: "Please provide all required info",
      };
    }

    const validatedValues = values.data;

    const client = await clerkClient();

    const user = await client.users.createUser({
      emailAddress: [validatedValues.email],
      password: validatedValues.password,
      firstName: validatedValues.name.split(" ")[0],
      lastName: validatedValues.name.split(" ")[1],
      publicMetadata: { role: validatedValues.role.toLowerCase() },
    });

    const staff = await db.staff.create({
      data: {
        name: validatedValues.name,
        phone: validatedValues.phone,
        email: validatedValues.email,
        address: validatedValues.address,
        role: validatedValues.role,
        license_number: validatedValues.license_number,
        department: validatedValues.department,
        colorCode: generateRandomColor(),
        id: user.id,
        status: "ACTIVE",
      },
    });
    createdUserId = user.id;
    await recordAudit(userId, "CREATE", "Staff", staff.id, `Created ${staff.role.toLowerCase()} account`);
    await createNotification(staff.id, "Welcome to MediSuite", "Your staff account is ready.", "SECURITY", "/staff");

    return {
      success: true,
      message: "Staff member added successfully",
      error: false,
    };
  } catch (error) {
    if (createdUserId) {
      await db.staff.deleteMany({ where: { id: createdUserId } }).catch(() => undefined);
      const client = await clerkClient();
      await client.users.deleteUser(createdUserId).catch(() => undefined);
    }
    console.log(error);
    return { error: true, success: false, message: "Something went wrong" };
  }
}
export async function createNewDoctor(data: any) {
  let createdUserId: string | null = null;
  try {
    const { userId } = await auth();
    if (!userId || !(await checkRole("ADMIN"))) {
      return { success: false, message: "Unauthorized", error: true };
    }

    const values = DoctorSchema.safeParse(data);

    const workingDaysValues = WorkingDaysSchema.safeParse(data?.work_schedule);

    if (!values.success || !workingDaysValues.success) {
      return {
        success: false,
        errors: true,
        message: "Please provide all required info",
      };
    }

    const validatedValues = values.data;
    const workingDayData = workingDaysValues.data!;

    const client = await clerkClient();

    const user = await client.users.createUser({
      emailAddress: [validatedValues.email],
      password: validatedValues.password,
      firstName: validatedValues.name.split(" ")[0],
      lastName: validatedValues.name.split(" ")[1],
      publicMetadata: { role: "doctor" },
    });
    createdUserId = user.id;

    const { password: _password, ...doctorData } = validatedValues;

    const doctor = await db.doctor.create({
      data: {
        ...doctorData,
        id: user.id,
      },
    });

    await Promise.all(
      workingDayData?.map((el) =>
        db.workingDays.create({
          data: { ...el, doctor_id: doctor.id },
        })
      )
    );
    await recordAudit(userId, "CREATE", "Doctor", doctor.id, "Created doctor account");
    await createNotification(doctor.id, "Welcome to MediSuite", "Your doctor account is ready.", "SECURITY", "/doctor");

    return {
      success: true,
      message: "Doctor added successfully",
      error: false,
    };
  } catch (error) {
    if (createdUserId) {
      await db.doctor.deleteMany({ where: { id: createdUserId } }).catch(() => undefined);
      const client = await clerkClient();
      await client.users.deleteUser(createdUserId).catch(() => undefined);
    }
    console.log(error);
    return { error: true, success: false, message: "Something went wrong" };
  }
}

export async function addNewService(data: any) {
  try {
    const { userId } = await auth();
    if (!userId || !(await checkRole("ADMIN"))) {
      return { success: false, msg: "Unauthorized" };
    }

    const isValidData = ServicesSchema.safeParse(data);
    if (!isValidData.success) {
      return { success: false, msg: "Invalid service information" };
    }

    const validatedData = isValidData.data;

    const service = await db.services.create({
      data: { ...validatedData!, price: Number(data.price!) },
    });
    await recordAudit(userId, "CREATE", "Services", service.id, `Created service ${service.service_name}`);

    return {
      success: true,
      error: false,
      msg: `Service added successfully`,
    };
  } catch (error) {
    console.log(error);
    return { success: false, msg: "Internal Server Error" };
  }
}

export async function updateDoctorSchedule(doctorId: string, data: unknown) {
  const { userId } = await auth();
  if (!userId || (userId !== doctorId && !(await checkRole("ADMIN")))) {
    return { success: false, msg: "Unauthorized" };
  }
  const parsed = WorkingDaysSchema.safeParse(data);
  if (!parsed.success || !parsed.data?.length) {
    return { success: false, msg: "Select at least one valid working day" };
  }
  const uniqueDays = new Set(parsed.data.map(item => item.day));
  if (uniqueDays.size !== parsed.data.length || parsed.data.some(item => {
    const start = timeToMinutes(item.start_time);
    const close = timeToMinutes(item.close_time);
    return start === null || close === null || start >= close;
  })) return { success: false, msg: "Working hours are invalid" };

  await db.workingDays.deleteMany({ where: { doctor_id: doctorId } });
  await Promise.all(parsed.data.map(item => db.workingDays.create({ data: { ...item, doctor_id: doctorId } })));
  await recordAudit(userId, "UPDATE", "WorkingDays", doctorId, "Updated doctor working schedule");
  revalidatePath(`/record/doctors/${doctorId}`);
  return { success: true, msg: "Schedule updated" };
}

export async function updateDoctorAvailability(doctorId: string, available: boolean) {
  const { userId } = await auth();
  if (!userId || (userId !== doctorId && !(await checkRole("ADMIN")))) return { success: false, msg: "Unauthorized" };
  await db.doctor.update({ where: { id: doctorId }, data: { availability_status: available ? "ACTIVE" : "INACTIVE" } });
  await recordAudit(userId, "UPDATE", "Doctor", doctorId, available ? "Marked available" : "Marked unavailable");
  revalidatePath(`/record/doctors/${doctorId}`);
  return { success: true, msg: available ? "Doctor is available for booking" : "Doctor is unavailable for booking" };
}

const appSettingsSchema = z.object({
  facility_name: z.string().trim().min(2).max(100),
  support_email: z.string().trim().email().or(z.literal("")),
  support_phone: z.string().trim().max(30),
  currency: z.string().trim().length(3).transform(value => value.toUpperCase()),
  appointment_interval: z.coerce.number().int().min(5).max(60).refine(value => 60 % value === 0, "Interval must divide evenly into one hour"),
  minimum_cancellation_hours: z.coerce.number().int().min(0).max(168),
  maintenance_mode: z.coerce.boolean(),
});

export async function updateAppSettings(data: unknown) {
  const { userId } = await auth();
  if (!userId || !(await checkRole("ADMIN"))) return { success: false, msg: "Unauthorized" };
  const parsed = appSettingsSchema.safeParse(data);
  if (!parsed.success) return { success: false, msg: parsed.error.issues[0]?.message || "Invalid settings" };
  await db.appSettings.upsert({ where: { id: "system" }, update: parsed.data, create: { id: "system", ...parsed.data } });
  await recordAudit(userId, "UPDATE", "AppSettings", "system", "Updated facility settings");
  revalidatePath("/admin/system-settings");
  return { success: true, msg: "System settings saved" };
}
