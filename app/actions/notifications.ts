"use server";

import db from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function markNotificationRead(id: string) {
  const { userId } = await auth();
  if (!userId) return { success: false };
  const result = await db.notification.updateMany({ where: { id, recipient_id: userId }, data: { read: true } });
  revalidatePath("/notifications");
  return { success: result.count === 1 };
}

export async function markAllNotificationsRead() {
  const { userId } = await auth();
  if (!userId) return { success: false };
  await db.notification.updateMany({ where: { recipient_id: userId, read: false }, data: { read: true } });
  revalidatePath("/notifications");
  return { success: true };
}
