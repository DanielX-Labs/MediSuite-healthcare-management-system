import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return <SignUp appearance={{ elements: {
    rootBox: "w-full",
    cardBox: "w-full shadow-none",
    card: "w-full rounded-[2rem] border border-white/90 bg-white/90 px-5 py-6 shadow-[0_35px_100px_-40px_rgba(15,23,42,.38)] backdrop-blur-2xl sm:px-8 sm:py-8",
    header: "gap-2 text-center",
    headerTitle: "text-3xl font-black tracking-[-.045em] text-slate-950",
    headerSubtitle: "text-sm font-medium leading-6 text-slate-500",
    socialButtonsBlockButton: "h-12 rounded-xl border-slate-200 bg-white font-extrabold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50/40",
    socialButtonsBlockButtonText: "font-extrabold",
    dividerLine: "bg-slate-200",
    dividerText: "text-[10px] font-black uppercase tracking-[.16em] text-slate-400",
    formFieldLabel: "text-xs font-extrabold text-slate-700",
    formFieldInput: "h-12 rounded-xl border-slate-200 bg-slate-50/80 px-4 font-semibold text-slate-800 shadow-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100",
    formFieldInputShowPasswordButton: "text-slate-400 hover:text-blue-600",
    formButtonPrimary: "h-12 rounded-xl bg-blue-600 text-sm font-black shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700",
    footer: "pt-1",
    footerActionText: "font-semibold text-slate-500",
    footerActionLink: "font-black text-blue-600 hover:text-blue-700",
    formResendCodeLink: "font-black text-blue-600",
  } }} />;
}
