import Link from "next/link";
import {
  Activity,
  CalendarCheck2,
  CreditCard,
  FileClock,
  FlaskConical,
  ReceiptText,
  Stethoscope,
} from "lucide-react";

import { getRole } from "@/utils/roles";
import { ReviewForm } from "../dialogs/review-form";
import { cn } from "@/lib/utils";

const links = [
  { cat: "charts", label: "Charts", icon: Activity, roles: ["admin", "doctor", "nurse", "patient"] },
  { cat: "appointments", label: "Visit & vitals", icon: CalendarCheck2, roles: ["admin", "doctor", "nurse", "patient", "lab_technician", "cashier"] },
  { cat: "diagnosis", label: "Diagnosis", icon: Stethoscope, roles: ["admin", "doctor", "nurse", "patient"] },
  { cat: "medical-history", label: "History", icon: FileClock, roles: ["admin", "doctor", "nurse", "patient"] },
  { cat: "lab-test", label: "Lab results", icon: FlaskConical, roles: ["admin", "doctor", "nurse", "patient", "lab_technician"] },
  { cat: "billing", label: "Bills", icon: ReceiptText, roles: ["admin", "doctor", "patient", "cashier"] },
  { cat: "payments", label: "Payments", icon: CreditCard, roles: ["admin", "doctor", "patient", "cashier"] },
];

const AppointmentQuickLinks = async ({
  staffId,
  active,
}: {
  staffId: string;
  active: string;
}) => {
  const role = await getRole();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
      <div className="flex gap-1 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {links.filter((link) => link.roles.includes(role)).map(({ cat, label, icon: Icon }) => (
          <Link
            key={cat}
            href={`?cat=${cat}`}
            aria-current={active === cat ? "page" : undefined}
            className={cn(
              "flex h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-xs font-extrabold transition",
              active === cat
                ? "bg-slate-950 text-white shadow-md shadow-slate-950/15"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900",
            )}
          >
            <Icon className={cn("size-3.5", active === cat && "text-cyan-300")} />
            {label}
          </Link>
        ))}
        {role === "patient" && <div className="ml-auto shrink-0"><ReviewForm staffId={staffId} /></div>}
      </div>
    </section>
  );
};

export default AppointmentQuickLinks;
