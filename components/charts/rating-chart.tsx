"use client";

import React from "react";
import { PieChart, Pie, Sector, Cell, ResponsiveContainer } from "recharts";
import { Star } from "lucide-react";

export const RatingChart = ({
  totalRatings,
  averageRating,
}: {
  totalRatings: number;
  averageRating: number;
}) => {
  const average = averageRating || 0;
  const negative = 5 - average;

  const data = [
    { name: "Positive", value: average, fill: "#fbbf24" }, // amber-400
    { name: "Negative", value: negative, fill: "#f1f5f9" }, // slate-100
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 lg:p-6 w-full h-full flex flex-col relative min-h-[320px]">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-1.5 h-6 bg-amber-400 rounded-full shadow-sm shadow-amber-400/20"></div>
        <h1 className="text-xl font-bold text-slate-800 tracking-tight">Average Rating</h1>
      </div>

      <div className="flex-1 w-full relative -mt-4">
        <ResponsiveContainer width={"100%"} height={"100%"}>
          <PieChart>
            <Pie
              dataKey={"value"}
              startAngle={180}
              endAngle={0}
              data={data}
              cx={"50%"}
              cy={"65%"}
              innerRadius={80}
              outerRadius={100}
              stroke="none"
              cornerRadius={8}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="absolute top-[65%] left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
          <div className="flex items-center gap-1.5 mb-1">
            <h1 className="text-4xl font-black text-slate-800">{average.toFixed(1)}</h1>
            <Star className="w-6 h-6 fill-amber-400 text-amber-400" />
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Out of 5.0</p>
        </div>
      </div>

      <div className="mt-auto pt-4 border-t border-slate-100 flex justify-center">
        <div className="bg-slate-50 px-4 py-2 rounded-lg border border-slate-200">
          <p className="text-sm font-semibold text-slate-600">
            Based on <span className="text-primary font-bold">{totalRatings}</span> patient reviews
          </p>
        </div>
      </div>
    </div>
  );
};
