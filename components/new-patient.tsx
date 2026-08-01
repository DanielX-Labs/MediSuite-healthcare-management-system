"use client";
import { createNewPatient, updatePatient } from "@/app/actions/patient";
import { GENDER, MARITAL_STATUS, RELATION } from "@/lib";
import { PatientFormSchema } from "@/lib/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUser } from "@clerk/nextjs";
import { Patient } from "@prisma/client";
import { ArrowRight, Check, ChevronDown, HeartPulse, Loader2, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { CustomInput } from "./custom-input";
import { Button } from "./ui/button";
import { Form } from "./ui/form";

type FormValues = z.infer<typeof PatientFormSchema>;
interface DataProps { data?: Patient; type: "create" | "update"; }
const sectionClass = "rounded-[1.75rem] border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7";

export const NewPatient = ({ data, type }: DataProps) => {
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const form = useForm<FormValues>({
    resolver: zodResolver(PatientFormSchema),
    defaultValues: {
      first_name: "", last_name: "", email: "", phone: "", address: "", gender: "MALE",
      marital_status: "single", emergency_contact_name: "", emergency_contact_number: "", relation: "other",
      blood_group: "", allergies: "", medical_conditions: "", medical_history: "", insurance_number: "", insurance_provider: "",
      privacy_consent: false, service_consent: false, medical_consent: false, img: "",
    },
  });

  useEffect(() => {
    if (!user) return;
    if (type === "update" && data) {
      form.reset({ ...data, date_of_birth: new Date(data.date_of_birth), marital_status: data.marital_status as FormValues["marital_status"], relation: data.relation as FormValues["relation"], blood_group: data.blood_group ?? "", allergies: data.allergies ?? "", medical_conditions: data.medical_conditions ?? "", medical_history: data.medical_history ?? "", insurance_number: data.insurance_number ?? "", insurance_provider: data.insurance_provider ?? "", img: data.img ?? "" });
    } else {
      form.reset({ ...form.getValues(), first_name: user.firstName ?? "", last_name: user.lastName ?? "", email: user.primaryEmailAddress?.emailAddress ?? "", phone: user.primaryPhoneNumber?.phoneNumber ?? "" });
    }
  }, [user, data, type, form]);

  const onSubmit = async (values: FormValues) => {
    if (!user?.id) return;
    setLoading(true);
    const res = type === "create" ? await createNewPatient(values, user.id) : await updatePatient(values, user.id);
    setLoading(false);
    if (res?.success) { toast.success(res.msg); router.push("/patient"); router.refresh(); }
    else toast.error(res?.msg || "We could not save your profile");
  };

  return (
    <div className="animate-rise py-4 sm:py-8">
      <div className="relative mb-6 overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-8 text-white sm:px-10 sm:py-10">
        <div className="absolute -right-16 -top-20 size-64 rounded-full bg-blue-500/30 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em] text-cyan-300"><Sparkles className="size-3.5" />About 3 minutes</span><h1 className="mt-5 text-3xl font-black tracking-[-.04em] sm:text-4xl">Let’s build your care profile.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">Only the information needed to identify you and provide safe care is required. Everything else can be added now or later.</p></div><div className="flex items-center gap-2 text-xs font-bold text-slate-300"><LockKeyhole className="size-4 text-emerald-300" />Private and securely stored</div></div>
      </div>
      <Form {...form}><form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <section className={sectionClass}><div className="mb-7 flex items-start gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-600"><HeartPulse className="size-5" /></span><div><h2 className="text-xl font-black tracking-tight text-slate-900">Essential details</h2><p className="mt-1 text-sm text-slate-500">Fields marked with an asterisk are needed to use the care system.</p></div></div><div className="grid gap-5 md:grid-cols-2"><CustomInput type="input" control={form.control} name="first_name" placeholder="John" label="First name" required /><CustomInput type="input" control={form.control} name="last_name" placeholder="Doe" label="Last name" required /><CustomInput type="input" control={form.control} name="email" placeholder="john@example.com" label="Email" required inputType="email" /><CustomInput type="input" control={form.control} name="phone" placeholder="+234 800 000 0000" label="Phone" required /><CustomInput type="select" control={form.control} name="gender" placeholder="Select gender" label="Gender" required selectList={GENDER} /><CustomInput type="input" control={form.control} name="date_of_birth" label="Date of birth" required inputType="date" /></div><div className="mt-5"><CustomInput type="input" control={form.control} name="address" placeholder="Your current residential address" label="Address" required /></div></section>
        <details className={`${sectionClass} group`}><summary className="flex cursor-pointer list-none items-center justify-between"><div><h2 className="text-lg font-black text-slate-900">Additional care information <span className="ml-2 text-xs font-bold uppercase tracking-wider text-slate-400">Optional</span></h2><p className="mt-1 text-sm text-slate-500">Emergency contact, medical background and insurance.</p></div><ChevronDown className="size-5 text-slate-400 transition group-open:rotate-180" /></summary><div className="mt-7 space-y-8 border-t border-slate-100 pt-7"><div><h3 className="mb-4 text-sm font-extrabold uppercase tracking-[.14em] text-slate-400">Personal & emergency</h3><div className="grid gap-5 md:grid-cols-2"><CustomInput type="select" control={form.control} name="marital_status" placeholder="Marital status" label="Marital status" selectList={MARITAL_STATUS} /><CustomInput type="input" control={form.control} name="emergency_contact_name" placeholder="Contact name" label="Emergency contact name" /><CustomInput type="input" control={form.control} name="emergency_contact_number" placeholder="Contact phone" label="Emergency contact phone" /><CustomInput type="select" control={form.control} name="relation" placeholder="Relationship" label="Relationship" selectList={RELATION} /></div></div><div><h3 className="mb-4 text-sm font-extrabold uppercase tracking-[.14em] text-slate-400">Medical background</h3><div className="grid gap-5 md:grid-cols-2"><CustomInput type="input" control={form.control} name="blood_group" placeholder="e.g. O+" label="Blood group" /><CustomInput type="input" control={form.control} name="allergies" placeholder="None known" label="Allergies" /><CustomInput type="input" control={form.control} name="medical_conditions" placeholder="Existing conditions" label="Medical conditions" /><CustomInput type="input" control={form.control} name="medical_history" placeholder="Relevant history" label="Medical history" /></div></div><div className="grid gap-5 md:grid-cols-2"><CustomInput type="input" control={form.control} name="insurance_provider" placeholder="Provider name" label="Insurance provider" /><CustomInput type="input" control={form.control} name="insurance_number" placeholder="Policy or member number" label="Insurance number" /></div></div></details>
        {type === "create" && <section className={sectionClass}><div className="mb-6 flex items-start gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-600"><ShieldCheck className="size-5" /></span><div><h2 className="text-xl font-black tracking-tight">Consent & privacy</h2><p className="mt-1 text-sm text-slate-500">Please review and accept these required safeguards.</p></div></div><div className="space-y-5"><CustomInput name="privacy_consent" label="Privacy policy" placeholder="I agree to the secure collection and use of my personal and health information for providing care." type="checkbox" control={form.control} /><CustomInput name="service_consent" label="Terms of service" placeholder="I agree to use this healthcare platform responsibly and accept its terms." type="checkbox" control={form.control} /><CustomInput name="medical_consent" label="Consent for medical care" placeholder="I consent to receive medical services and understand I can ask questions before treatment." type="checkbox" control={form.control} /></div></section>}
        <div className="sticky bottom-4 z-20 flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-xl shadow-slate-950/10 backdrop-blur-xl"><p className="hidden items-center gap-2 pl-2 text-sm font-semibold text-slate-500 sm:flex"><Check className="size-4 text-emerald-500" />You can update optional details anytime.</p><Button disabled={loading} type="submit" className="h-12 w-full rounded-xl bg-blue-600 px-6 font-extrabold shadow-lg shadow-blue-600/20 hover:bg-blue-700 sm:w-auto">{loading ? <><Loader2 className="mr-2 size-4 animate-spin" />Saving profile</> : <>{type === "create" ? "Complete registration" : "Save changes"}<ArrowRight className="ml-2 size-4" /></>}</Button></div>
      </form></Form>
    </div>
  );
};