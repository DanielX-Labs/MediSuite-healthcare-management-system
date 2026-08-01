import { Star } from "lucide-react";
import React from "react";
import { format } from "date-fns";

interface DataProps {
  id: number;
  staff_id: string;
  rating: number;
  comment?: string;
  created_at: Date | string;
  patient: { last_name: string; first_name: string };
}

export const RatingList = ({ data }: { data: any[] }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full">
      <div className="flex items-center gap-2 p-5 lg:p-6 pb-4 border-b border-slate-100/60 mb-2">
        <div className="w-1.5 h-6 bg-amber-400 rounded-full shadow-sm shadow-amber-400/20"></div>
        <h1 className="text-xl font-bold text-slate-800 tracking-tight">Patient Reviews</h1>
      </div>

      <div className="space-y-3 p-4 lg:p-5 flex-1 overflow-y-auto hidden-scrollbar">
        {data?.length > 0 ? (
          data?.map((rate) => (
            <div
              key={rate?.id}
              className="group bg-slate-50/50 hover:bg-white p-4 rounded-xl border border-slate-100 hover:border-amber-400/30 hover:shadow-md transition-all duration-300"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-col gap-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800 truncate group-hover:text-primary transition-colors">
                    {rate?.patient?.first_name} {rate?.patient?.last_name}
                  </p>
                  <span className="text-xs font-semibold text-slate-400">
                    {format(new Date(rate?.created_at), "MMM d, yyyy")}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 bg-white px-2.5 py-1.5 rounded-lg border border-slate-100 shadow-sm w-fit group-hover:border-amber-100 transition-colors">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star
                        key={index}
                        className={`w-3.5 h-3.5 ${
                          index < Math.floor(rate.rating)
                            ? "text-amber-400 fill-amber-400 drop-shadow-sm"
                            : "text-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-slate-700 bg-slate-100/80 px-1.5 py-0.5 rounded-md">
                    {rate.rating.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground bg-slate-50/50 rounded-xl border border-dashed border-slate-200 h-32">
            <Star className="w-8 h-8 text-slate-300 mb-2" />
            <p className="font-medium text-sm text-slate-500">No reviews yet</p>
          </div>
        )}
      </div>
    </div>
  );
};
