import { getServices } from "@/utils/services/admin";
import { Services } from "@prisma/client";
import { AddService } from "../dialogs/add-service";
import { Table } from "../tables/table";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

const columns = [
  {
    header: "Service Name",
    key: "name",
    className: "hidden md:table-cell",
  },
  {
    header: "Price",
    key: "price",
    className: "hidden md:table-cell",
  },
  {
    header: "Description",
    key: "description",
    className: "hidden xl:table-cell",
  },
  // {
  //   header: "Actions",
  //   key: "action",
  // },
];

export const ServiceSettings = async () => {
  const { data } = await getServices();

  const renderRow = (item: Services) => (
    <tr
      key={item.id}
      className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-slate-50"
    >
      <td><p className="font-extrabold text-slate-900">{item.service_name}</p><p className="mt-1 text-xs text-slate-400 xl:hidden">{item.description}</p></td>
      <td className="capitalize">
        <span className="font-black text-slate-800">₦{item?.price?.toLocaleString(undefined,{minimumFractionDigits:2})}</span>
      </td>

      <td className="hidden xl:table-cell w-[50%]">
        <p className="line-clamp-1">{item.description!}</p>
      </td>
      <td>
        {/* <div className="flex items-center gap-2">
              <Link href={`/list/teachers/${item?.id}`}>
                <button className="w-7 h-7 flex items-center justify-center rounded-full bg-lamaSky">
                  View
                </button>
              </Link>
    
              {checkRole("ADMIN") && (
                <ActionDialog
                  type="delete"
                  id={item.id.toString()}
                  deleteType="auditLog"
                />
              )}
            </div> */}
      </td>
    </tr>
  );

  return (
    <>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="capitalize">Services</CardTitle>
          <CardDescription>
            Perform all settings and other parameters of the system from this
            section .
          </CardDescription>
        </div>
        <AddService />
      </CardHeader>

      <CardContent>
        <Table columns={columns} renderRow={renderRow} data={data!} />
      </CardContent>
    </>
  );
};
