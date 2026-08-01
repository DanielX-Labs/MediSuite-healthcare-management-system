import db from "@/lib/db";
import { Table } from "../tables/table";
import { Payment } from "@prisma/client";
import { format } from "date-fns";
import { ViewAction } from "../action-options";
import { checkRole } from "@/utils/roles";
import { ActionDialog } from "../action-dialog";

const columns = [
  {
    header: "Bill Date",
    key: "bill_date",
    className: "",
  },
  {
    header: "Total",
    key: "total",
    className: "",
  },
  {
    header: "Paid",
    key: "paid",
    className: "hidden xl:table-cell",
  },
  {
    header: "Actions",
    key: "action",
  },
];

export const PaymentsContainer = async ({
  patientId,
}: {
  patientId: string;
}) => {
  const data = await db.payment.findMany({
    where: { patient_id: patientId },
    select: {
      id: true,
      appointment_id: true,
      bill_date: true,
      payment_date: true,
      total_amount: true,
      discount: true,
      amount_paid: true,
    },
    orderBy: { bill_date: "desc" },
  });

  if (!data) return null;
  const isAdmin = await checkRole("ADMIN");

  const renderRow = (item: Payment) => {
    return (
      <tr
        key={item.id}
        className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-slate-50"
      >
        <td><p className="font-extrabold text-slate-800">{format(item?.bill_date, "MMM d, yyyy")}</p><p className="mt-1 text-xs text-slate-400">Payment {format(item?.payment_date, "MMM d")}</p></td>
        <td className="font-black text-slate-800">₦{(item?.total_amount-item.discount).toLocaleString(undefined,{minimumFractionDigits:2})}</td>
        <td className="hidden xl:table-cell"><p className="font-black text-emerald-600">₦{item?.amount_paid.toLocaleString(undefined,{minimumFractionDigits:2})}</p></td>

        <td className="">
          <div className="flex items-center">
            <ViewAction
              href={`/record/appointments/${item?.appointment_id}?cat=billing`}
            />
            {isAdmin && (
              <ActionDialog
                type="delete"
                deleteType="payment"
                id={item?.id.toString()}
              />
            )}
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="bg-white rounded-xl p-2 md:p-4 2xl:p-6">
      <div className="flex items-center justify-between">
        <div className="hidden lg:flex items-center gap-1">
          <p className="text-2xl font-semibold">{data?.length ?? 0}</p>
          <span className="text-gray-600 text-sm xl:text-base">
            total records
          </span>
        </div>
      </div>

      <Table columns={columns} renderRow={renderRow} data={data} />
    </div>
  );
};
