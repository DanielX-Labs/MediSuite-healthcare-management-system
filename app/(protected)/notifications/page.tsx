import db from "@/lib/db";
import { auth } from "@clerk/nextjs/server";
import { Bell } from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { MarkAllReadButton, MarkReadButton } from "@/components/notification-actions";

export default async function NotificationsPage() {
  const { userId } = await auth();
  const notifications = await db.notification.findMany({ where: { recipient_id: userId! }, orderBy: { created_at: "desc" }, take: 100 });
  const unread = notifications.filter(item => !item.read).length;
  return <div className="mx-auto max-w-4xl"><section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8"><div className="flex items-center justify-between gap-4"><div className="flex items-center gap-4"><span className="grid size-12 place-items-center rounded-2xl bg-blue-50 text-blue-700"><Bell className="size-5" /></span><div><h2 className="text-xl font-black text-slate-950">Notifications</h2><p className="text-sm text-slate-500">{unread} unread update{unread === 1 ? "" : "s"}</p></div></div>{unread > 0 && <MarkAllReadButton />}</div><div className="mt-7 space-y-3">{notifications.map(item => <article key={item.id} className={`rounded-2xl border p-4 ${item.read ? "border-slate-100 bg-slate-50" : "border-blue-100 bg-blue-50/60"}`}><div className="flex items-start justify-between gap-4"><div><p className="font-extrabold text-slate-900">{item.title}</p><p className="mt-1 text-sm text-slate-600">{item.message}</p><p className="mt-2 text-xs font-semibold text-slate-400">{formatDistanceToNow(item.created_at, { addSuffix: true })}</p></div>{!item.read && <MarkReadButton id={item.id} />}</div>{item.link && <Link href={item.link} className="mt-3 inline-flex text-xs font-extrabold text-blue-700">Open details →</Link>}</article>)}{notifications.length === 0 && <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center"><p className="font-bold text-slate-700">You are all caught up</p><p className="mt-1 text-sm text-slate-400">New activity will appear here.</p></div>}</div></section></div>;
}
