import React from "react";

interface TableProps {
  columns: { header: string; key: string; className?: string }[];
  renderRow: (item: any) => React.ReactNode;
  data: any[];
}

export const Table = ({ columns, renderRow, data }: TableProps) => (
  <div className="w-full overflow-x-auto">
    <table className="w-full min-w-[620px] border-separate border-spacing-0">
      <thead>
        <tr className="h-11 bg-slate-50/80 text-left">
          {columns.map(({ header, key, className }, index) => (
            <th key={`${key}-${index}`} className={`border-y border-slate-100 px-4 text-[10px] font-black uppercase tracking-[.14em] text-slate-400 first:rounded-l-xl first:border-l last:rounded-r-xl last:border-r ${className || ""}`}>
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="[&_td]:px-4 [&_td]:py-3.5">
        {!data?.length ? <tr><td colSpan={columns.length} className="py-14 text-center text-sm font-semibold text-slate-400">No records found.</td></tr> : data.map((item, index) => renderRow({ ...item, index }))}
      </tbody>
    </table>
  </div>
);
