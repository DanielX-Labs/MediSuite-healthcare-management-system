import { AvailableDoctorProps } from "@/types/data-types";
import { checkRole } from "@/utils/roles";
import React from "react";
import { Button } from "./ui/button";
import Link from "next/link";
import { Card } from "./ui/card";
import { ProfileImage } from "./profile-image";
import { daysOfWeek } from "@/utils";
import { Clock, ExternalLink, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";

const getToday = () => {
  const today = new Date().getDay();
  return daysOfWeek[today];
};

const todayDay = getToday();

interface Days {
  day: string;
  start_time: string;
  close_time: string;
}

interface DataProps {
  data: AvailableDoctorProps;
}

export const availableDays = ({ data }: { data: Days[] }) => {
  const isTodayWorkingDay = data?.find(
    (dayObj) => dayObj?.day?.toLowerCase() === todayDay
  );

  return isTodayWorkingDay
    ? `${isTodayWorkingDay?.start_time} - ${isTodayWorkingDay?.close_time}`
    : "Not Available";
};

export const AvailableDoctors = async ({ data }: DataProps) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 lg:p-6 flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-6 bg-primary rounded-full"></div>
          <h1 className="text-xl font-bold text-slate-800">Available Doctors</h1>
        </div>

        {(await checkRole("ADMIN")) && (
          <Button
            asChild
            variant={"ghost"}
            size={"sm"}
            disabled={data?.length === 0}
            className="text-primary hover:bg-primary/5 disabled:cursor-not-allowed disabled:text-gray-300 font-medium h-8 px-3"
          >
            <Link href="/record/doctors" className="flex items-center gap-1.5">
              View all <ExternalLink className="w-4 h-4" />
            </Link>
          </Button>
        )}
      </div>

      <div className="flex-1 w-full flex flex-col md:flex-row md:flex-wrap gap-4 xl:flex-col lg:gap-5 overflow-y-auto hidden-scrollbar pr-1">
        {data?.length > 0 ? (
          data?.map((doc, id) => (
            <div
              key={id}
              className="group w-full md:w-[calc(50%-8px)] xl:w-full flex gap-4 items-center bg-slate-50/50 hover:bg-white p-4 rounded-xl border border-slate-100 hover:border-primary/20 hover:shadow-md transition-all duration-300 relative overflow-hidden"
            >
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary/60 to-primary/10 rounded-l-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>

              <ProfileImage
                url={doc?.img}
                name={doc?.name}
                className="flex-shrink-0 w-14 h-14 md:w-16 md:h-16 shadow-sm border-2 border-white ring-2 ring-transparent group-hover:ring-primary/20 transition-all duration-300 z-10"
                textClassName="text-xl font-bold text-slate-800"
                bgColor={doc?.colorCode!}
              />

              <div className="flex flex-col min-w-0 flex-1 z-10">
                <h2 className="font-bold text-lg text-slate-800 truncate group-hover:text-primary transition-colors">
                  {doc?.name}
                </h2>
                <p className="text-sm font-medium text-slate-500 capitalize leading-snug truncate mb-1.5">
                  {doc?.specialization}
                </p>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-white shadow-sm border border-slate-100 w-fit px-2.5 py-1 rounded-md">
                  <Clock className="w-3.5 h-3.5 text-primary/70" />
                  <span className="truncate">
                    {availableDays({ data: doc?.working_days })}
                  </span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="w-full flex flex-col items-center justify-center p-8 text-center text-muted-foreground bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
            <CalendarDays className="w-10 h-10 opacity-20 mb-3 text-slate-500" />
            <p className="font-medium text-slate-600">No doctors currently available</p>
          </div>
        )}
      </div>
    </div>
  );
};
