import { RecordPageShell } from "@/components/record-page-shell";
import { Table } from "@/components/tables/table";
import { clerkClient } from "@clerk/nextjs/server";
import { formatDistanceToNow } from "date-fns";
import { BriefcaseBusiness, Mail } from "lucide-react";

const columns = [{ header: "User", key: "user" }, { header: "Role", key: "role" }, { header: "Last active", key: "activity", className: "hidden md:table-cell" }];
type UserRow = { id:string; firstName:string|null; lastName:string|null; emailAddresses:{emailAddress:string}[]; publicMetadata:{role?:unknown}; lastSignInAt:number|null };

export default async function UserPage() {
  const client = await clerkClient();
  const { data, totalCount } = await client.users.getUserList({ orderBy: "-created_at", limit: 100 });
  const row = (item: UserRow) => { const name = [item.firstName,item.lastName].filter(Boolean).join(" ") || "Unnamed account"; const role = String(item.publicMetadata.role || "patient").replace("_"," "); return <tr key={item.id} className="border-b border-slate-100 text-sm transition last:border-0 hover:bg-blue-50/40"><td><p className="font-extrabold text-slate-900">{name}</p><p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-400"><Mail className="size-3" />{item.emailAddresses[0]?.emailAddress || "No email"}</p></td><td><span className="inline-flex rounded-lg bg-blue-50 px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider text-blue-700">{role}</span></td><td className="hidden md:table-cell text-xs font-bold text-slate-500">{item.lastSignInAt ? formatDistanceToNow(new Date(item.lastSignInAt), { addSuffix:true }) : "Never signed in"}</td></tr>; };
  return <RecordPageShell title="User accounts" eyebrow="Access management" description="Review account identity, assigned role, and recent activity." count={totalCount} countLabel="User accounts" icon={BriefcaseBusiness} empty={!data.length}><div className="px-4 pb-3 pt-3 sm:px-6"><Table columns={columns} data={data} renderRow={row} /></div></RecordPageShell>;
}
