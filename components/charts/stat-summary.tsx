"use client";

import Link from "next/link";
import { Button } from "../ui/button";
import { ResponsiveContainer, RadialBarChart, RadialBar } from "recharts";
import { Activity, ExternalLink } from "lucide-react";
import { formatNumber } from "@/utils";

export const StatSummary = ({ data, total }: { data: any; total: number }) => {
  const dataInfo = [
    { name: "Total", count: total || 0, fill: "white" },
    {
      name: "Scheduled",
      count: (data?.PENDING || 0) + (data?.SCHEDULED || 0),
      fill: "#cbd5e1", // slate-300
    },
    {
      name: "Completed",
      count: data?.COMPLETED || 0,
      fill: "#6366f1" // indigo-500
    },
  ];

  const appointment = dataInfo[1].count;
  const consultation = dataInfo[2].count;
  const totalCount = appointment + consultation;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 lg:p-6 w-full h-full flex flex-col">
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
           <div className="w-1.5 h-6 bg-primary rounded-full"></div>
           <h1 className="text-xl font-bold text-slate-800 tracking-tight">Summary</h1>
        </div>

        <Button
          asChild
          size="sm"
          variant="ghost"
          className="text-primary hover:bg-primary/5 font-medium h-8 px-3 hidden sm:flex"
        >
          <Link href="/record/appointments" className="flex items-center gap-1.5">
            Details <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </Button>
      </div>

      <div className="relative flex-1 w-full min-h-[200px]">
        <ResponsiveContainer>
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="50%"
            outerRadius="100%"
            barSize={24}
            data={dataInfo}
            startAngle={90}
            endAngle={-270}
          >
            <RadialBar background={{ fill: '#f8fafc' }} dataKey="count" cornerRadius={12} />
          </RadialBarChart>
        </ResponsiveContainer>

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center bg-white rounded-full w-20 h-20 shadow-sm border border-slate-50 z-10">
          <Activity className="w-7 h-7 text-primary mb-0.5" strokeWidth={2.5} />
          <span className="text-xs font-bold text-slate-400">Activity</span>
        </div>
      </div>

      <div className="flex justify-center gap-8 sm:gap-12 mt-2 pt-4 border-t border-slate-100">
        <div className="flex flex-col gap-1.5 items-center">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-slate-300 rounded-full shadow-sm" />
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
              {dataInfo[1].name}
            </h2>
          </div>
          <div className="flex items-baseline gap-1">
            <h1 className="text-2xl font-black text-slate-800">{formatNumber(appointment)}</h1>
            <span className="text-xs font-bold text-slate-400">
              ({totalCount > 0 ? ((appointment / totalCount) * 100).toFixed(0) : 0}%)
            </span>
          </div>
        </div>

        <div className="w-px h-12 bg-slate-200"></div>

        <div className="flex flex-col gap-1.5 items-center">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-indigo-500 rounded-full shadow-sm shadow-indigo-500/30" />
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
              {dataInfo[2].name}
            </h2>
          </div>
          <div className="flex items-baseline gap-1">
            <h1 className="text-2xl font-black text-slate-800">{formatNumber(consultation)}</h1>
            <span className="text-xs font-bold text-slate-400">
              ({totalCount > 0 ? ((consultation / totalCount) * 100).toFixed(0) : 0}%)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
