"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function ProtectedError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="grid min-h-[55vh] place-items-center"><div className="max-w-md rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-sm"><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-600"><AlertTriangle /></span><h2 className="mt-5 text-xl font-black text-slate-950">We could not load this page</h2><p className="mt-2 text-sm text-slate-500">Your information is safe. Try the request again or return to the overview.</p><button onClick={reset} className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-extrabold text-white"><RotateCcw className="size-4" />Try again</button></div></div>;
}
