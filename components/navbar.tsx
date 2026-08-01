"use client";

import { useUser, UserButton } from "@clerk/nextjs";
import { Bell, CalendarDays, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const Navbar = () => {
  const pathname = usePathname();
  const { user } = useUser();
  const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date());

  const segment = pathname.split("/").filter(Boolean).at(-1) || "overview";
  const title = /^[a-z0-9]{20,}$/i.test(segment)
    ? "Record details"
    : segment.replace(/-/g, " ").replace(/\b\w/g, char => char.toUpperCase());

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-[#f7fafc]/85 backdrop-blur-xl">
      <div className="flex h-[76px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="min-w-0"><div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.18em] text-blue-600"><Sparkles className="size-3" />Healthcare workspace</div><h1 className="mt-1 truncate text-xl font-black tracking-[-.035em] text-slate-950 sm:text-2xl">{title}</h1></div>
        <div className="flex items-center gap-2 sm:gap-3">
          <form action="/search" className="hidden h-10 items-center rounded-xl border border-slate-200 bg-white px-3 shadow-sm transition focus-within:border-blue-300 focus-within:ring-4 focus-within:ring-blue-100 md:flex"><Search className="size-4 text-slate-400" /><input name="q" aria-label="Search all records" placeholder="Search all records" className="w-40 bg-transparent px-2 text-sm font-semibold text-slate-700 outline-none placeholder:text-slate-400 lg:w-52" /></form>
          <div className="hidden h-10 items-center gap-2 rounded-xl bg-white px-3 text-xs font-bold text-slate-500 shadow-sm sm:flex"><CalendarDays className="size-4 text-blue-500" />{date}</div>
          <Link href="/notifications" aria-label="Notifications" className="grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:-translate-y-0.5 hover:text-blue-600"><Bell className="size-[18px]" /></Link>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-1 pr-2 shadow-sm"><UserButton appearance={{ elements: { avatarBox: "size-8" } }} /><div className="hidden max-w-28 sm:block"><p className="truncate text-xs font-extrabold text-slate-800">{user?.firstName || "Account"}</p><p className="truncate text-[10px] font-bold uppercase tracking-wider text-slate-400">{String(user?.publicMetadata?.role || "patient")}</p></div></div>
        </div>
      </div>
    </header>
  );
};
