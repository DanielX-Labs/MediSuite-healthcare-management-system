"use server";

import {
  ReviewFormValues,
  reviewSchema,
} from "@/components/dialogs/review-form";
import db from "@/lib/db";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { checkRole } from "@/utils/roles";
import { recordAudit } from "@/lib/activity";

export async function deleteDataById(
  id: string,

  deleteType: "doctor" | "staff" | "patient" | "payment" | "bill"
) {
  try {
    const { userId } = await auth();
    if (!userId || !(await checkRole("ADMIN"))) {
      return { success: false, message: "Unauthorized", status: 403 };
    }

    switch (deleteType) {
      case "doctor":
        await db.doctor.delete({ where: { id: id } });
        break;
      case "staff":
        await db.staff.delete({ where: { id: id } });
        break;
      case "patient":
        await db.patient.delete({ where: { id: id } });
        break;
      case "payment":
        await db.payment.delete({ where: { id } });
        break;
      case "bill":
        await db.patientBills.delete({ where: { id } });
        break;
    }

    if (
      deleteType === "staff" ||
      deleteType === "patient" ||
      deleteType === "doctor"
    ) {
      const client = await clerkClient();
      await client.users.deleteUser(id);
    }
    await recordAudit(userId, "DELETE", deleteType, id, `Deleted ${deleteType} record`);

    return {
      success: true,
      message: "Data deleted successfully",
      status: 200,
    };
  } catch (error) {
    console.log(error);

    return {
      success: false,
      message: "Internal Server Error",
      status: 500,
    };
  }
}

export async function createReview(values: ReviewFormValues) {
  try {
    const { userId } = await auth();
    if (!userId || userId !== values.patient_id) {
      return { success: false, message: "Unauthorized", status: 403 };
    }
    const validatedFields = reviewSchema.parse(values);

    const rating = await db.rating.create({
      data: {
        ...validatedFields,
      },
    });
    await recordAudit(userId, "CREATE", "Rating", rating.id, `Rated doctor ${rating.staff_id}`);

    return {
      success: true,
      message: "Review created successfully",
      status: 200,
    };
  } catch (error) {
    console.log(error);

    return {
      success: false,
      message: "Internal Server Error",
      status: 500,
    };
  }
}
