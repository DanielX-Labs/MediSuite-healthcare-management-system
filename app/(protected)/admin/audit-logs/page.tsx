import db from "@/lib/db";
import { FileClock, ShieldCheck } from "lucide-react";
import { format } from "date-fns";

export default async function AuditLogsPage() {
  const logs = await db.auditLog.findMany({ orderBy: { created_at: "desc" }, take: 100 });
  return <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8"><div className="flex items-center gap-4"><span className="grid size-12 place-items-center rounded-2xl bg-violet-50 text-violet-700"><ShieldCheck className="size-5" /></span><div><h2 className="text-xl font-black text-slate-950">Audit trail</h2><p className="text-sm text-slate-500">Recent security and record activity</p></div></div><div className="mt-7 overflow-x-auto"><table className="w-full min-w-[680px] text-left"><thead className="text-xs uppercase tracking-wider text-slate-400"><tr><th className="pb-3">Action</th><th className="pb-3">Model</th><th className="pb-3">User</th><th className="pb-3">Date</th></tr></thead><tbody>{logs.map(log => <tr key={log.id} className="border-t border-slate-100 text-sm"><td className="py-4 font-extrabold text-slate-900">{log.action}</td><td className="py-4 text-slate-600">{log.model}</td><td className="py-4 font-mono text-xs text-slate-500">{log.user_id}</td><td className="py-4 text-slate-500">{format(log.created_at, "MMM d, yyyy · h:mm a")}</td></tr>)}</tbody></table>{logs.length === 0 && <div className="py-14 text-center text-slate-400"><FileClock className="mx-auto mb-3 size-8" /><p className="font-semibold">No audit events recorded yet.</p></div>}</div></section>;
}
