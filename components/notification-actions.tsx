"use client";
import { markAllNotificationsRead, markNotificationRead } from "@/app/actions/notifications";
import { CheckCheck } from "lucide-react";
import { useTransition } from "react";

export function MarkReadButton({ id }: { id: string }) { const [pending,start] = useTransition(); return <button disabled={pending} onClick={() => start(() => void markNotificationRead(id))} className="text-xs font-extrabold text-blue-700">Mark read</button>; }
export function MarkAllReadButton() { const [pending,start] = useTransition(); return <button disabled={pending} onClick={() => start(() => void markAllNotificationsRead())} className="inline-flex h-10 items-center gap-2 rounded-xl bg-slate-950 px-4 text-xs font-extrabold text-white"><CheckCheck className="size-4" />Mark all read</button>; }
