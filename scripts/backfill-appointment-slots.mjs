import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function getSlotKey(doctorId, appointmentDate, time) {
  const date = appointmentDate.toISOString().slice(0, 10);
  const normalizedTime = time.trim().toUpperCase().replace(/\s+/g, " ");
  return `${doctorId}:${date}:${normalizedTime}`;
}

async function main() {
  console.log("Loading existing appointments...");
  const appointments = await prisma.appointment.findMany({
    select: {
      id: true,
      doctor_id: true,
      appointment_date: true,
      time: true,
      status: true,
      created_at: true,
    },
    orderBy: { created_at: "asc" },
  });

  const occupiedSlots = new Set();
  let legacyConflicts = 0;

  for (const appointment of appointments) {
    const canonicalKey = getSlotKey(
      appointment.doctor_id,
      appointment.appointment_date,
      appointment.time
    );

    let slotKey;
    if (appointment.status === "CANCELLED") {
      slotKey = `released:${appointment.id}`;
    } else if (occupiedSlots.has(canonicalKey)) {
      slotKey = `legacy-conflict:${appointment.id}`;
      legacyConflicts += 1;
    } else {
      slotKey = canonicalKey;
      occupiedSlots.add(canonicalKey);
    }

    await prisma.appointment.update({
      where: { id: appointment.id },
      data: { slot_key: slotKey },
    });
  }

  console.log(
    `Backfilled ${appointments.length} appointments; preserved ${legacyConflicts} pre-existing slot conflicts.`
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
