import { SignIn } from "@clerk/nextjs";
import { ArrowLeft, HeartPulse, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function SignInPage() {
  return <div className="w-full"><Link href="/" className="mb-7 inline-flex items-center gap-2 text-xs font-extrabold text-slate-500 transition hover:-translate-x-1 hover:text-blue-700 lg:hidden"><ArrowLeft className="size-4" />Back to MediSuite</Link><div className="mb-7 text-center"><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-600/25"><HeartPulse className="size-6" /></span><p className="mt-5 text-[10px] font-black uppercase tracking-[.2em] text-blue-600">Welcome back</p><h1 className="mt-2 text-3xl font-black tracking-[-.05em] text-slate-950 sm:text-4xl">Sign in to your workspace</h1><p className="mx-auto mt-3 max-w-sm text-sm font-medium leading-6 text-slate-500">Continue securely to your appointments, records, care team, and daily operations.</p></div><div className="relative"><div className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-blue-200/50 via-white to-cyan-100/50 blur-2xl" /><SignIn appearance={{ elements: {
    rootBox: "w-full",
    cardBox: "w-full shadow-none",
    card: "w-full rounded-[1.75rem] border border-white/90 bg-white/95 px-5 py-6 shadow-[0_30px_90px_-38px_rgba(15,23,42,.42)] backdrop-blur-2xl sm:px-8 sm:py-8",
    header: "hidden",
    main: "gap-5",
    socialButtons: "gap-3",
    socialButtonsBlockButton: "h-12 rounded-xl border-slate-200 bg-white font-extrabold text-slate-700 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50/50 hover:shadow-md",
    socialButtonsBlockButtonText: "font-extrabold",
    dividerRow: "my-1",
    dividerLine: "bg-slate-200",
    dividerText: "text-[10px] font-black uppercase tracking-[.18em] text-slate-400",
    form: "gap-5",
    formFieldRow: "gap-2",
    formFieldLabel: "text-xs font-extrabold text-slate-700",
    formFieldInput: "h-12 rounded-xl border-slate-200 bg-slate-50/80 px-4 font-semibold text-slate-900 shadow-none transition duration-300 placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100",
    formFieldInputShowPasswordButton: "text-slate-400 transition hover:text-blue-600",
    formButtonPrimary: "h-12 rounded-xl bg-blue-600 text-sm font-black shadow-lg shadow-blue-600/25 transition duration-300 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-600/25",
    formFieldAction: "text-xs font-extrabold text-blue-600 hover:text-blue-700",
    footer: "border-0 bg-transparent pt-2",
    footerActionText: "font-semibold text-slate-500",
    footerActionLink: "font-black text-blue-600 transition hover:text-blue-700",
    identityPreview: "rounded-xl border border-slate-200 bg-slate-50",
    formResendCodeLink: "font-black text-blue-600",
    alert: "rounded-xl border-rose-100 bg-rose-50 text-rose-700",
  } }} /></div><div className="mt-6 flex items-center justify-center gap-2 text-xs font-bold text-slate-400"><ShieldCheck className="size-4 text-emerald-600" />Encrypted and protected access</div></div>;
}
