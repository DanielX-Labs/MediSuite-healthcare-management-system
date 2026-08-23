import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const conflictingAppointments = await prisma.appointment.findMany({
    where: { slot_key: { startsWith: "legacy-conflict:" }, status: { not: "CANCELLED" } },
    select: { id: true, patient_id: true },
  });

  for (const appointment of conflictingAppointments) {
    await prisma.appointment.update({
      where: { id: appointment.id },
      data: {
        status: "CANCELLED",
        reason: "Cancelled automatically because this time was already assigned to another appointment.",
        slot_key: `released:${appointment.id}`,
      },
    });
    await prisma.notification.create({
      data: {
        recipient_id: appointment.patient_id,
        title: "Appointment needs rescheduling",
        message: "This appointment conflicted with an earlier booking and was cancelled. Please choose another available time.",
        type: "APPOINTMENT",
        link: `/record/appointments/${appointment.id}`,
      },
    });
  }

  const ratings = await prisma.rating.findMany({
    select: { id: true, patient_id: true, staff_id: true },
    orderBy: { created_at: "asc" },
  });
  const seenRatings = new Set();
  const duplicateRatingIds = [];
  for (const rating of ratings) {
    const key = `${rating.patient_id}:${rating.staff_id}`;
    if (seenRatings.has(key)) duplicateRatingIds.push(rating.id);
    else seenRatings.add(key);
  }
  if (duplicateRatingIds.length) {
    await prisma.rating.deleteMany({ where: { id: { in: duplicateRatingIds } } });
  }

  console.log(
    `Cancelled ${conflictingAppointments.length} conflicting appointments and removed ${duplicateRatingIds.length} duplicate reviews.`
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
