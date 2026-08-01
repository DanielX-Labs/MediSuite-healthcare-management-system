import { FileQuestion } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return <div className="grid min-h-[55vh] place-items-center"><div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm"><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-slate-100 text-slate-500"><FileQuestion /></span><h2 className="mt-5 text-xl font-black text-slate-950">Record not found</h2><p className="mt-2 text-sm text-slate-500">This record may have been removed or you may not have permission to view it.</p><Link href="/" className="mt-6 inline-flex h-11 items-center rounded-xl bg-slate-950 px-5 text-sm font-extrabold text-white">Return home</Link></div></div>;
}
