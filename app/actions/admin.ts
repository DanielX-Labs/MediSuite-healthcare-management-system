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

export async function createNewStaff(data: any) {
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
    await recordAudit(userId, "CREATE", "Staff", staff.id, `Created ${staff.role.toLowerCase()} account`);
    await createNotification(staff.id, "Welcome to MediSuite", "Your staff account is ready.", "SECURITY", "/staff");

    return {
      success: true,
      message: "Staff member added successfully",
      error: false,
    };
  } catch (error) {
    console.log(error);
    return { error: true, success: false, message: "Something went wrong" };
  }
}
export async function createNewDoctor(data: any) {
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
