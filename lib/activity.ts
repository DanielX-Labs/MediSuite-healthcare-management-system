import db from "@/lib/db";
import { NotificationType } from "@prisma/client";

export async function recordAudit(userId: string, action: string, model: string, recordId: string, details?: string) {
  try {
    await db.auditLog.create({ data: { user_id: userId, action, model, record_id: recordId, details } });
  } catch (error) {
    console.error("Audit log failed", error);
  }
}

export async function createNotification(recipientId: string, title: string, message: string, type: NotificationType = "INFO", link?: string) {
  try {
    await db.notification.create({ data: { recipient_id: recipientId, title, message, type, link } });
  } catch (error) {
    console.error("Notification creation failed", error);
  }
}
