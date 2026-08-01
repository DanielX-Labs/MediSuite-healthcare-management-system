import { Navbar } from "@/components/navbar";
import { Sidebar } from "@/components/sidebar";
import { getRole } from "@/utils/roles";
import React from "react";
export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const role = await getRole();
  return <div className="flex h-screen overflow-hidden bg-[#f7fafc]"><div className="w-[72px] shrink-0 lg:w-[272px]"><Sidebar role={role} /></div><div className="flex min-w-0 flex-1 flex-col"><Navbar /><main className="min-h-0 flex-1 overflow-y-auto"><div className="mx-auto w-full max-w-[1600px] px-3 py-4 sm:px-6 sm:py-6 lg:px-8">{children}</div></main></div></div>;
}