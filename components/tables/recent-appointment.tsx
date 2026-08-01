import Link from "next/link";
import React from "react";
import { Button } from "../ui/button";
import { Table } from "./table";
import { Appointment } from "@/types/data-types";
import { ProfileImage } from "../profile-image";
import { format } from "date-fns";
import { AppointmentStatusIndicator } from "../appointment-status-indicator";
import { ExternalLink } from "lucide-react";

interface DataProps {
  data: any[];
}

const columns = [
  { header: "Info", key: "name" },
  {
    header: "Schedule",
    key: "schedule",
    className: "hidden md:table-cell",
  },
  {
    header: "Doctor",
    key: "doctor",
    className: "hidden md:table-cell",
  },
  {
    header: "Status",
    key: "status",
    className: "hidden xl:table-cell",
  },
  {
    header: "Actions",
    key: "action",
  },
];

export const RecentAppointments = ({ data }: DataProps) => {
  const renderRow = (item: Appointment) => {
    const name = item?.patient?.first_name + " " + item?.patient?.last_name;
    return (
      <tr
        key={item?.id}
        className="border-b border-slate-100 hover:bg-slate-50/80 transition-colors duration-200 text-sm group"
      >
        <td className="flex items-center gap-3 py-3 xl:py-4 pr-2">
          <ProfileImage
            url={item?.patient?.img!}
            name={name}
            className="ring-2 ring-transparent group-hover:ring-primary/20 transition-all duration-300 w-10 h-10"
            bgColor={item?.patient?.colorCode!}
          />
          <div className="flex flex-col min-w-0">
            <h3 className="text-sm font-semibold text-slate-800 uppercase truncate group-hover:text-primary transition-colors">
              {name}
            </h3>
            <span className="text-xs font-medium text-slate-500 capitalize">
              {item?.patient?.gender?.toLowerCase()}
            </span>
          </div>
        </td>

        <td className="hidden md:table-cell"><p className="font-extrabold text-slate-700">{format(new Date(item?.appointment_date), "MMM d, yyyy")}</p><p className="mt-1 text-xs font-semibold text-slate-400">{item?.time}</p></td>
        <td className="hidden md:table-cell py-3 pr-2">
          <div className="flex items-center gap-2.5">
            <ProfileImage
              url={item?.doctor?.img!}
              name={item?.doctor?.name}
              className="w-8 h-8 border border-white shadow-sm"
              bgColor={item?.doctor?.colorCode!}
              textClassName="text-black font-semibold text-xs"
            />
            <div className="flex flex-col min-w-0">
              <h3 className="font-semibold text-slate-800 uppercase text-xs truncate">
                {item?.doctor?.name}
              </h3>
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                {item?.doctor?.specialization}
              </span>
            </div>
          </div>
        </td>

        <td className="hidden xl:table-cell">
          <AppointmentStatusIndicator status={item?.status} />
        </td>

        <td>
          <div className="flex items-center gap-x-2">
             <Button
                asChild
                variant={"ghost"}
                size={"sm"}
                className="text-primary hover:text-primary/80 font-medium text-xs hidden sm:flex h-8 px-2"
              >
              <Link href={`/record/appointments/${item?.id}`}>Details</Link>
             </Button>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 lg:p-6 flex flex-col h-full w-full overflow-hidden">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
           <div className="w-1.5 h-6 bg-primary rounded-full"></div>
           <h1 className="text-xl font-bold text-slate-800 tracking-tight">
             Recent Appointments
           </h1>
        </div>

        <Button
          asChild
          variant={"ghost"}
          size={"sm"}
          className="text-primary hover:bg-primary/5 font-medium h-8 px-3"
        >
          <Link href="/record/appointments" className="flex items-center gap-1.5">
            View All <ExternalLink className="w-4 h-4" />
          </Link>
        </Button>
      </div>

      <div className="w-full overflow-x-auto hidden-scrollbar">
        <Table columns={columns} renderRow={renderRow} data={data} />
      </div>
    </div>
  );
};
