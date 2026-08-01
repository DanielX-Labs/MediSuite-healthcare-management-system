"use client";

import { AppointmentsChartProps } from "@/types/data-types";
import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  Legend,
  Bar,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface DataProps {
  data: AppointmentsChartProps;
}

export const AppointmentChart = ({ data }: DataProps) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 lg:p-6 h-full flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-1.5 h-6 bg-primary rounded-full"></div>
        <h1 className="text-xl font-bold text-slate-800 tracking-tight">Appointments</h1>
      </div>

      <div className="flex-1 w-full min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barSize={24} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />

            <XAxis
              dataKey="name"
              axisLine={false}
              tick={{ fill: "#64748b", fontSize: 13, fontWeight: 500 }}
              tickLine={false}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tick={{ fill: "#64748b", fontSize: 13, fontWeight: 500 }}
              tickLine={false}
              dx={-10}
            />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                borderColor: "#e2e8f0",
                boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
                fontWeight: 500,
                color: "#1e293b",
                padding: "12px"
              }}
              cursor={{ fill: "#f8fafc" }}
            />
            <Legend
              align="right"
              verticalAlign="top"
              iconType="circle"
              wrapperStyle={{
                paddingBottom: "20px",
                textTransform: "capitalize",
                fontSize: "14px",
                fontWeight: 500,
                color: "#475569"
              }}
            />
            <Bar
              dataKey="appointment"
              name="Scheduled"
              fill="#cbd5e1"
              radius={[6, 6, 0, 0]}
            />
            <Bar
              dataKey="completed"
              name="Completed"
              fill="#6366f1"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
