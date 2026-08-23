import React from "react";
import { BookAppointment } from "./forms/book-appointment";
import { getPatientById } from "@/utils/services/patient";
import { getDoctors } from "@/utils/services/doctor";
import db from "@/lib/db";

export const AppointmentContainer = async ({ id }: { id: string }) => {
  const { data } = await getPatientById(id);
  const [{ data: doctors }, settings] = await Promise.all([getDoctors(), db.appSettings.findUnique({ where: { id: "system" } })]);

  return (
    <div>
      <BookAppointment data={data!} doctors={doctors!} interval={settings?.appointment_interval || 30} />
    </div>
  );
};
