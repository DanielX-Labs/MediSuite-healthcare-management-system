"use client";
import { LogoutButton } from "./logout-button";
import { Activity, Bell, CalendarDays, ClipboardList, CreditCard, FileClock, HeartPulse, LayoutDashboard, LucideIcon, Settings, Stethoscope, UserRound, UsersRound, CalendarOff } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const all = ["admin","doctor","nurse","lab technician","lab_technician","patient","cashier"];
const links: {label:string; href:string; access:string[]; icon:LucideIcon}[] = [
  { label:"Overview", href:"dashboard", access:all, icon:LayoutDashboard },
  { label:"Doctors", href:"/record/doctors", access:["admin","doctor"], icon:Stethoscope },
  { label:"Staff", href:"/record/staffs", access:["admin","doctor"], icon:UserRound },
  { label:"Patients", href:"/record/patients", access:["admin","doctor","nurse"], icon:UsersRound },
  { label:"Appointments", href:"/record/appointments", access:all, icon:CalendarDays },
  { label:"Medical records", href:"/record/medical-records", access:["admin","doctor","nurse","lab technician","lab_technician"], icon:ClipboardList },
  { label:"Billing", href:"/record/billing", access:["admin","doctor","cashier"], icon:CreditCard },
  { label:"My health record", href:"/patient/self", access:["patient"], icon:Activity },
  { label:"Notifications", href:"/notifications", access:all, icon:Bell },
  { label:"Profile & image", href:"/profile", access:all, icon:UserRound },
  { label:"Leave", href:"/leave", access:["admin","doctor","nurse","lab technician","lab_technician","cashier"], icon:CalendarOff },
  { label:"Audit logs", href:"/admin/audit-logs", access:["admin"], icon:FileClock },
  { label:"Settings", href:"/admin/system-settings", access:["admin"], icon:Settings },
];

export const Sidebar = ({ role }: { role: string }) => {
  const pathname = usePathname();
  const dashboard = `/${role === "lab technician" || role === "lab_technician" || role === "cashier" || role === "nurse" ? "staff" : role}`;
  const visible = links.filter(link => link.access.includes(role)).map(link => link.href === "dashboard" ? {...link, href:dashboard} : link);
  return <aside className="flex h-full w-full flex-col border-r border-slate-200/80 bg-white px-3 py-4 lg:px-4 lg:py-5">
    <Link href="/" className="mb-8 flex h-12 items-center justify-center gap-3 lg:justify-start lg:px-2"><span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-slate-950 text-white shadow-lg shadow-slate-950/20"><HeartPulse className="size-5" /></span><span className="hidden text-xl font-black tracking-[-.04em] text-slate-950 lg:block">MediSuite</span></Link>
    <div className="mb-3 hidden px-3 text-[10px] font-extrabold uppercase tracking-[.2em] text-slate-400 lg:block">Workspace</div>
    <nav className="flex-1 space-y-1 overflow-y-auto hidden-scrollbar">{visible.map(({label,href,icon:Icon}) => { const active = pathname === href || (href !== dashboard && pathname.startsWith(`${href}/`)); return <Link key={`${label}-${href}`} href={href} title={label} className={cn("group relative flex h-11 items-center justify-center gap-3 rounded-xl text-sm font-bold transition-all duration-300 lg:justify-start lg:px-3", active ? "bg-slate-950 text-white shadow-lg shadow-slate-950/15" : "text-slate-500 hover:translate-x-0.5 hover:bg-slate-100 hover:text-slate-950")}><Icon className={cn("size-[18px] shrink-0 transition-transform duration-300 group-hover:scale-110", active && "text-cyan-300")} /><span className="hidden truncate lg:block">{label}</span>{active && <span className="absolute -right-3 size-1.5 rounded-full bg-blue-500 lg:-right-4" />}</Link>})}</nav>
    <div className="mt-4 rounded-2xl bg-slate-50 p-2 lg:p-3"><div className="mb-3 hidden items-center gap-2 lg:flex"><span className="grid size-8 place-items-center rounded-xl bg-emerald-100 text-emerald-700"><Activity className="size-4" /></span><div><p className="text-xs font-extrabold text-slate-700">System online</p><p className="text-[10px] font-semibold text-slate-400">Secure connection</p></div></div><LogoutButton /></div>
  </aside>;
};
