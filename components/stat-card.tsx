import { cn } from "@/lib/utils";
import { LucideIcon, ArrowUpRight } from "lucide-react";
import React from "react";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { Button } from "./ui/button";
import Link from "next/link";
import { formatNumber } from "@/utils";

interface CardProps {
  title: string;
  icon: LucideIcon;
  note: string;
  value: number;
  className?: string;
  iconClassName?: string;
  link: string;
}

const CardIcon = ({ icon: Icon }: { icon: LucideIcon }) => {
  return <Icon className="w-5 h-5 md:w-6 md:h-6" />;
};

export const StatCard = ({
  title,
  icon,
  note,
  value,
  className,
  iconClassName,
  link,
}: CardProps) => {
  return (
    <Card
      className={cn(
        "group relative w-full md:w-[330px] 2xl:w-[250px] border-none shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden bg-white",
        className
      )}
    >
      {/* Decorative gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      <CardHeader className="flex flex-row items-center justify-between pb-2 pt-5 px-5 lg:px-6 relative z-10">
        <h3 className="font-semibold text-slate-500 text-sm tracking-wide uppercase">{title}</h3>
        <Button
          asChild
          size="sm"
          variant="ghost"
          className="font-medium text-xs text-slate-400 hover:text-primary p-0 h-auto hover:bg-transparent group/btn"
        >
          <Link href={link} className="flex items-center gap-1">
            Details <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="px-5 lg:px-6 pb-2 relative z-10">
        <div className="flex items-center gap-4 lg:gap-5">
          <div
            className={cn(
              "w-12 h-12 lg:w-14 lg:h-14 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110",
              iconClassName || "bg-violet-500/10 text-violet-600"
            )}
          >
            <CardIcon icon={icon} />
          </div>

          <h2 className="text-3xl lg:text-4xl font-black text-slate-800 tracking-tight">
            {formatNumber(value)}
          </h2>
        </div>
      </CardContent>

      <CardFooter className="px-5 lg:px-6 pb-5 pt-3 relative z-10">
        <div className="w-full flex items-center gap-2">
           <div className="h-1 flex-1 bg-slate-100 rounded-full overflow-hidden">
             <div className="h-full bg-slate-300 rounded-full w-1/3 group-hover:bg-primary/40 transition-colors duration-500"></div>
           </div>
           <p className="text-xs font-medium text-slate-500 whitespace-nowrap">{note}</p>
        </div>
      </CardFooter>
    </Card>
  );
};
