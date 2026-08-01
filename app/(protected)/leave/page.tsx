import db from "@/lib/db";
import { LeaveRequestForm, LeaveReviewActions } from "@/components/leave-manager";
import { checkRole } from "@/utils/roles";
import { auth } from "@clerk/nextjs/server";
import { CalendarRange } from "lucide-react";
import { format } from "date-fns";

export default async function LeavePage() {
  const { userId } = await auth();
  const isAdmin = await checkRole("ADMIN");
  const requests = await db.leaveRequest.findMany({ where: isAdmin ? {} : { requester_id: userId! }, orderBy: { created_at: "desc" }, take: 100 });
  return <div className="grid gap-6 xl:grid-cols-[.8fr_1.2fr]">{!isAdmin && <LeaveRequestForm />}<section className={`rounded-3xl border border-slate-200 bg-white p-6 shadow-sm ${isAdmin ? "xl:col-span-2" : ""}`}><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-2xl bg-violet-50 text-violet-700"><CalendarRange className="size-5" /></span><div><h2 className="font-black text-slate-950">{isAdmin ? "Leave approvals" : "My requests"}</h2><p className="text-sm text-slate-500">{isAdmin ? "Review team availability requests." : "Track approval progress."}</p></div></div><div className="mt-6 space-y-3">{requests.map(request => <article key={request.id} className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex flex-wrap items-center gap-2"><p className="font-extrabold text-slate-900">{request.requester}</p><span className="rounded-lg bg-white px-2 py-1 text-[10px] font-black uppercase text-slate-500">{request.role.replace("_", " ")}</span></div><p className="mt-2 text-sm font-semibold text-slate-600">{format(request.start_date, "MMM d")} – {format(request.end_date, "MMM d, yyyy")}</p><p className="mt-1 text-xs text-slate-500">{request.reason}</p></div><div className="flex items-center gap-3"><span className={`rounded-xl px-3 py-2 text-xs font-black ${request.status === "APPROVED" ? "bg-emerald-50 text-emerald-700" : request.status === "REJECTED" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}>{request.status}</span>{isAdmin && request.status === "PENDING" && <LeaveReviewActions id={request.id} />}</div></article>)}{!requests.length && <p className="rounded-2xl border border-dashed border-slate-200 py-12 text-center text-sm font-semibold text-slate-400">No leave requests found.</p>}</div></section></div>;
}
