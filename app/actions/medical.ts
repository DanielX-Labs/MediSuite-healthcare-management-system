"use server";

import { DiagnosisFormData } from "@/components/dialogs/add-diagnosis";
import db from "@/lib/db";
import {
  DiagnosisSchema,
  PatientBillSchema,
  PaymentSchema,
} from "@/lib/schema";
import { checkRole } from "@/utils/roles";
import { auth } from "@clerk/nextjs/server";
import { createNotification, recordAudit } from "@/lib/activity";

export const addDiagnosis = async (
  data: DiagnosisFormData,
  appointmentId: string
) => {
  try {
    const { userId } = await auth();
    const isAdmin = await checkRole("ADMIN");
    const isDoctor = await checkRole("DOCTOR");
    if (!userId || (!isAdmin && !isDoctor)) {
      return { error: "Unauthorized" };
    }

    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
      select: { doctor_id: true, patient_id: true },
    });
    if (
      !appointment ||
      appointment.doctor_id !== data.doctor_id ||
      appointment.patient_id !== data.patient_id ||
      (!isAdmin && appointment.doctor_id !== userId)
    ) {
      return { error: "Invalid appointment information" };
    }

    const validatedData = DiagnosisSchema.parse(data);

    let medicalRecord = null;

    if (!validatedData.medical_id) {
      medicalRecord = await db.medicalRecords.create({
        data: {
          patient_id: validatedData.patient_id,
          doctor_id: validatedData.doctor_id,
          appointment_id: appointmentId,
        },
      });
    }

    const med_id = validatedData.medical_id || medicalRecord?.id;
    const diagnosis = await db.diagnosis.create({
      data: {
        ...validatedData,
        medical_id: med_id!,
      },
    });
    await recordAudit(userId, "CREATE", "Diagnosis", diagnosis.id, `Diagnosis added for appointment ${appointmentId}`);
    await createNotification(appointment.patient_id, "Diagnosis updated", "A diagnosis was added to your medical record.", "CLINICAL", `/record/appointments/${appointmentId}?cat=diagnosis`);

    return {
      success: true,
      message: "Diagnosis added successfully",
      status: 201,
    };
  } catch (error) {
    console.log(error);
    return {
      error: "Failed to add diagnosis",
    };
  }
};

export async function addNewBill(data: any) {
  try {
    const { userId } = await auth();
    const isAdmin = await checkRole("ADMIN");
    const isDoctor = await checkRole("DOCTOR");

    if (!userId || (!isAdmin && !isDoctor)) {
      return {
        success: false,
        msg: "You are not authorized to add a bill",
      };
    }

    const isValidData = PatientBillSchema.safeParse(data);

    const validatedData = isValidData.data;
    let bill_info = null;

    if (!data?.bill_id || data?.bill_id === "undefined") {
      const info = await db.appointment.findUnique({
        where: { id: data?.appointment_id! },
        select: {
          id: true,
          patient_id: true,
          bills: {
            where: {
              appointment_id: data?.appointment_id,
            },
          },
        },
      });

      if (!info?.bills?.length) {
        bill_info = await db.payment.create({
          data: {
            appointment_id: data?.appointment_id,
            patient_id: info?.patient_id!,
            bill_date: new Date(),
            payment_date: new Date(),
            discount: 0.0,
            amount_paid: 0.0,
            total_amount: 0.0,
          },
        });
      } else {
        bill_info = info?.bills[0];
      }
    } else {
      bill_info = {
        id: data?.bill_id,
      };
    }

    const bill = await db.patientBills.create({
      data: {
        bill_id: bill_info?.id,
        service_id: validatedData?.service_id!,
        service_date: new Date(validatedData?.service_date!),
        quantity: Number(validatedData?.quantity),
        unit_cost: Number(validatedData?.unit_cost),
        total_cost: Number(validatedData?.total_cost),
      },
    });

    await recordAudit(userId, "CREATE", "PatientBills", bill.id, `Added bill item to appointment ${data.appointment_id}`);

    return {
      success: true,
      error: false,
      msg: `Bill added successfully`,
    };
  } catch (error) {
    console.log(error);
    return { success: false, msg: "Internal Server Error" };
  }
}

export async function generateBill(data: any) {
  try {
    const { userId } = await auth();
    const isAdmin = await checkRole("ADMIN");
    const isDoctor = await checkRole("DOCTOR");
    if (!userId || (!isAdmin && !isDoctor)) {
      return { success: false, msg: "Unauthorized" };
    }

    const isValidData = PaymentSchema.safeParse(data);
    if (!isValidData.success) {
      return { success: false, msg: "Invalid billing information" };
    }

    if (!isValidData.success) return { success: false, msg: "Invalid bill information" };
    const validatedData = isValidData.data;

    const discountAmount =
      (Number(validatedData?.discount) / 100) *
      Number(validatedData?.total_amount);

    const res = await db.payment.update({
      data: {
        bill_date: validatedData?.bill_date,
        discount: discountAmount,
        total_amount: Number(validatedData?.total_amount)!,
      },
      where: { id: validatedData?.id },
    });

    await db.appointment.update({
      data: {
        status: "COMPLETED",
      },
      where: { id: res.appointment_id },
    });
    await recordAudit(userId, "GENERATE", "Payment", res.id, `Generated final bill for appointment ${res.appointment_id}`);
    await createNotification(res.patient_id, "Bill ready", "Your appointment bill is ready to review.", "BILLING", `/record/appointments/${res.appointment_id}?cat=billing`);
    return {
      success: true,
      error: false,
      msg: `Bill generated successfully`,
    };
  } catch (error) {
    console.log(error);
    return { success: false, msg: "Internal Server Error" };
  }
}
