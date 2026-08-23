"use server";

import { DiagnosisFormData } from "@/components/dialogs/add-diagnosis";
import db from "@/lib/db";
import {
  DiagnosisSchema,
  PatientBillSchema,
  PaymentSchema,
  RecordPaymentSchema,
  MedicalRecordPlanSchema,
} from "@/lib/schema";
import { checkRole } from "@/utils/roles";
import { auth } from "@clerk/nextjs/server";
import { createNotification, recordAudit } from "@/lib/activity";
import { revalidatePath } from "next/cache";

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

    if (validatedData.medical_id) {
      const existingRecord = await db.medicalRecords.findUnique({
        where: { id: validatedData.medical_id },
        select: { appointment_id: true, patient_id: true, doctor_id: true },
      });
      if (
        !existingRecord ||
        existingRecord.appointment_id !== appointmentId ||
        existingRecord.patient_id !== validatedData.patient_id ||
        existingRecord.doctor_id !== validatedData.doctor_id
      ) {
        return { error: "Invalid medical record" };
      }
    }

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
    if (!isValidData.success) {
      return { success: false, msg: "Invalid bill information" };
    }
    const validatedData = isValidData.data;
    const appointment = await db.appointment.findUnique({
      where: { id: validatedData.appointment_id },
      select: { id: true, patient_id: true, doctor_id: true },
    });
    if (!appointment || (isDoctor && appointment.doctor_id !== userId)) {
      return { success: false, msg: "Appointment not found or unauthorized" };
    }
    const service = await db.services.findUnique({
      where: { id: validatedData.service_id },
      select: { price: true },
    });
    const quantity = Number(validatedData.quantity);
    if (!service || !Number.isInteger(quantity) || quantity < 1) {
      return { success: false, msg: "Invalid service or quantity" };
    }
    let bill_info = null;

    if (!validatedData.bill_id || validatedData.bill_id === "undefined") {
      const info = await db.appointment.findUnique({
        where: { id: validatedData.appointment_id },
        select: {
          id: true,
          patient_id: true,
          bills: {
            where: {
              appointment_id: validatedData.appointment_id,
            },
          },
        },
      });

      if (!info?.bills?.length) {
        bill_info = await db.payment.create({
          data: {
            appointment_id: validatedData.appointment_id,
            patient_id: appointment.patient_id,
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
      bill_info = await db.payment.findFirst({
        where: {
          id: validatedData.bill_id,
          appointment_id: validatedData.appointment_id,
          patient_id: appointment.patient_id,
        },
        select: { id: true },
      });
      if (!bill_info) return { success: false, msg: "Invalid bill for appointment" };
    }

    const bill = await db.patientBills.create({
      data: {
        bill_id: bill_info?.id,
        service_id: validatedData?.service_id!,
        service_date: new Date(validatedData?.service_date!),
        quantity,
        unit_cost: service.price,
        total_cost: service.price * quantity,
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

    const payment = await db.payment.findUnique({
      where: { id: validatedData.id },
      include: {
        appointment: { select: { doctor_id: true } },
        bills: { select: { total_cost: true } },
      },
    });
    if (!payment || (isDoctor && payment.appointment.doctor_id !== userId)) {
      return { success: false, msg: "Bill not found or unauthorized" };
    }
    const billTotal = payment.bills.reduce((sum, item) => sum + item.total_cost, 0);
    const discountPercent = Number(validatedData.discount);
    if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100) {
      return { success: false, msg: "Discount must be between 0 and 100" };
    }

    const discountAmount =
      (discountPercent / 100) * billTotal;

    const res = await db.payment.update({
      data: {
        bill_date: validatedData?.bill_date,
        discount: discountAmount,
        total_amount: billTotal,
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

export async function recordPayment(data: unknown) {
  try {
    const { userId } = await auth();
    const isAdmin = await checkRole("ADMIN");
    const isCashier = await checkRole("CASHIER");
    if (!userId || (!isAdmin && !isCashier)) {
      return { success: false, msg: "Unauthorized" };
    }
    const parsed = RecordPaymentSchema.safeParse(data);
    if (!parsed.success) {
      return { success: false, msg: parsed.error.issues[0]?.message || "Invalid payment" };
    }
    const payment = await db.payment.findUnique({ where: { id: parsed.data.payment_id } });
    if (!payment) return { success: false, msg: "Bill not found" };
    const payable = Math.max(payment.total_amount - payment.discount, 0);
    const balance = Math.max(payable - payment.amount_paid, 0);
    if (parsed.data.amount > balance) {
      return { success: false, msg: `Payment exceeds the outstanding balance of ₦${balance.toFixed(2)}` };
    }
    const amountPaid = payment.amount_paid + parsed.data.amount;
    const status = amountPaid <= 0 ? "UNPAID" : amountPaid >= payable ? "PAID" : "PART";
    const updated = await db.payment.update({
      where: { id: payment.id },
      data: {
        amount_paid: amountPaid,
        payment_method: parsed.data.payment_method,
        payment_date: new Date(),
        status,
      },
    });
    await recordAudit(userId, "PAYMENT", "Payment", updated.id, `Recorded ₦${parsed.data.amount.toFixed(2)} by ${parsed.data.payment_method}`);
    await createNotification(updated.patient_id, "Payment recorded", `A payment of ₦${parsed.data.amount.toFixed(2)} was recorded.`, "BILLING", `/record/appointments/${updated.appointment_id}?cat=billing`);
    revalidatePath(`/record/appointments/${updated.appointment_id}`);
    revalidatePath("/record/billing");
    return { success: true, msg: `Payment recorded; bill is now ${status.toLowerCase()}` };
  } catch (error) {
    console.log(error);
    return { success: false, msg: "Internal Server Error" };
  }
}

export async function updateMedicalRecordPlan(appointmentId: string, data: unknown) {
  const { userId } = await auth();
  const isAdmin = await checkRole("ADMIN");
  const isDoctor = await checkRole("DOCTOR");
  if (!userId || (!isAdmin && !isDoctor)) return { success: false, msg: "Unauthorized" };
  const parsed = MedicalRecordPlanSchema.safeParse(data);
  if (!parsed.success) return { success: false, msg: "Invalid clinical plan" };
  const appointment = await db.appointment.findUnique({ where: { id: appointmentId }, select: { id: true, patient_id: true, doctor_id: true } });
  if (!appointment || (isDoctor && appointment.doctor_id !== userId)) return { success: false, msg: "Appointment not found or unauthorized" };
  let medical = await db.medicalRecords.findFirst({ where: { appointment_id: appointmentId }, select: { id: true } });
  if (!medical) medical = await db.medicalRecords.create({ data: { appointment_id: appointmentId, patient_id: appointment.patient_id, doctor_id: appointment.doctor_id }, select: { id: true } });
  await db.medicalRecords.update({ where: { id: medical.id }, data: parsed.data });
  await recordAudit(userId, "UPDATE", "MedicalRecords", medical.id, "Updated treatment plan, prescriptions, and lab request");
  await createNotification(appointment.patient_id, "Care plan updated", "Your treatment plan or prescription was updated.", "CLINICAL", `/record/appointments/${appointmentId}?cat=diagnosis`);
  revalidatePath(`/record/appointments/${appointmentId}`);
  return { success: true, msg: "Clinical plan updated" };
}
