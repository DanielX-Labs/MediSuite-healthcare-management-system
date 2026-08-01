import { ActionDialog } from "@/components/action-dialog";
import { ViewAction } from "@/components/action-options";
import { Pagination } from "@/components/pagination";
import { ProfileImage } from "@/components/profile-image";
import { RecordPageShell } from "@/components/record-page-shell";
import { Table } from "@/components/tables/table";
import { SearchParamsProps } from "@/types";
import { checkRole } from "@/utils/roles";
import { DATA_LIMIT } from "@/utils/seetings";
import { getPaymentRecords } from "@/utils/services/payments";
import { format } from "date-fns";
import { ReceiptText } from "lucide-react";

const columns = [
  { header: "Patient", key: "patient" },
  { header: "Bill", key: "bill", className: "hidden md:table-cell" },
  { header: "Balance", key: "balance", className: "hidden lg:table-cell" },
  { header: "Status", key: "status" },
  { header: "", key: "action" },
];

type BillingRow = {
  id: string; appointment_id: string; bill_date: Date; total_amount: number; discount: number; amount_paid: number; status: string;
  patient: { id: string; first_name: string; last_name: string; img: string | null; colorCode: string | null };
};

export default async function BillingPage(props: SearchParamsProps) {
  const params = await props.searchParams;
  const { data, totalPages, totalRecords, currentPage } = await getPaymentRecords({ page: (params?.p || "1") as string, search: (params?.q || "") as string });
  const isAdmin = await checkRole("ADMIN");
  const row = (item: BillingRow) => {
    const name = `${item.patient.first_name} ${item.patient.last_name}`;
    const payable = item.total_amount - item.discount;
    const balance = Math.max(payable - item.amount_paid, 0);
    return <tr key={item.id} className="group border-b border-slate-100 text-sm transition last:border-0 hover:bg-blue-50/40"><td><div className="flex items-center gap-3"><ProfileImage url={item.patient.img || undefined} name={name} bgColor={item.patient.colorCode || undefined} className="size-10 ring-4 ring-slate-50 group-hover:ring-blue-100" /><div><p className="font-extrabold text-slate-900">{name}</p><p className="mt-1 text-xs font-semibold text-slate-400">{format(item.bill_date, "MMM d, yyyy")}</p></div></div></td><td className="hidden md:table-cell"><p className="font-extrabold text-slate-800">₦{payable.toLocaleString(undefined,{minimumFractionDigits:2})}</p><p className="mt-1 text-xs text-slate-400">Paid ₦{item.amount_paid.toLocaleString(undefined,{minimumFractionDigits:2})}</p></td><td className="hidden lg:table-cell"><p className={`font-black ${balance > 0 ? "text-rose-600" : "text-emerald-600"}`}>₦{balance.toLocaleString(undefined,{minimumFractionDigits:2})}</p></td><td><span className={`inline-flex rounded-lg px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider ${item.status === "PAID" ? "bg-emerald-50 text-emerald-700" : item.status === "PART" ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"}`}>{item.status}</span></td><td><div className="flex justify-end gap-1"><ViewAction href={`/record/appointments/${item.appointment_id}?cat=billing`} />{isAdmin && <ActionDialog type="delete" deleteType="payment" id={item.id} />}</div></td></tr>;
  };
  return <RecordPageShell title="Billing" eyebrow="Revenue cycle" description="Review the essential payment status and outstanding balance for each patient." count={totalRecords} countLabel="Billing records" icon={ReceiptText} empty={!data.length}><div className="px-4 pb-3 pt-3 sm:px-6"><Table columns={columns} data={data} renderRow={row} /></div>{data.length > 0 && <div className="border-t border-slate-100"><Pagination totalPages={totalPages} currentPage={currentPage} totalRecords={totalRecords} limit={DATA_LIMIT} /></div>}</RecordPageShell>;
}
