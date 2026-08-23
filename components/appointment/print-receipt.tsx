"use client";

import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

export function PrintReceipt() {
  return <Button size="sm" variant="outline" onClick={() => window.print()}><Printer className="size-4" />Print receipt</Button>;
}
