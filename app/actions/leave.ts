"use server";

import db from "@/lib/db";
import { recordAudit, createNotification } from "@/lib/activity";
import { checkRole, getRole } from "@/utils/roles";
import { auth, clerkClient, currentUser } from "@clerk/nextjs/server";
import { LeaveStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const leaveSchema = z.object({
  start_date: z.coerce.date(),
  end_date: z.coerce.date(),
  reason: z.string().trim().min(10).max(500),
}).refine(value => value.end_date >= value.start_date, { message: "End date must be after the start date" });

export async function createLeaveRequest(data: unknown) {
  const { userId } = await auth();
  const user = await currentUser();
  if (!userId || !user) return { success: false, message: "Unauthorized" };
  const role = await getRole();
  if (!["doctor", "nurse", "lab_technician", "cashier"].includes(role)) return { success: false, message: "Your role cannot request leave" };
  const parsed = leaveSchema.safeParse(data);
  if (!parsed.success) return { success: false, message: parsed.error.issues[0]?.message || "Invalid leave request" };
  const requester = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username || "Staff member";
  const request = await db.leaveRequest.create({ data: { requester_id: userId, requester, role, ...parsed.data } });
  await recordAudit(userId, "CREATE", "LeaveRequest", request.id, "Submitted leave request");
  const clerk = await clerkClient();
  const users = await clerk.users.getUserList({ limit: 100 });
  const adminIds = users.data.filter(item => item.publicMetadata.role === "admin").map(item => item.id);
  await Promise.all(adminIds.map(adminId => createNotification(adminId, "New leave request", `${requester} submitted a leave request.`, "LEAVE", "/leave")));
  revalidatePath("/leave");
  return { success: true, message: "Leave request submitted" };
}

export async function reviewLeaveRequest(id: string, status: LeaveStatus, note?: string) {
  const { userId } = await auth();
  if (!userId || !(await checkRole("ADMIN")) || !["APPROVED", "REJECTED"].includes(status)) return { success: false, message: "Unauthorized" };
  const request = await db.leaveRequest.update({ where: { id }, data: { status, review_note: note, reviewed_by: userId } });
  await recordAudit(userId, status, "LeaveRequest", id, note);
  await createNotification(request.requester_id, `Leave request ${status.toLowerCase()}`, note || `Your leave request was ${status.toLowerCase()}.`, "LEAVE", "/leave");
  revalidatePath("/leave");
  return { success: true, message: `Request ${status.toLowerCase()}` };
}
