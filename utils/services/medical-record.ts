import db from "@/lib/db";
import { Prisma } from "@prisma/client";

export async function getMedicalRecords({
  page,
  limit,
  search,
}: {
  page: number | string;
  limit?: number | string;
  search?: string;
}) {
  try {
    const PAGE_NUMBER = Number(page) <= 0 ? 1 : Number(page);
    const LIMIT = Number(limit) || 10;

    const SKIP = (PAGE_NUMBER - 1) * LIMIT;

    const where: Prisma.MedicalRecordsWhereInput = {
      OR: [
        {
          patient: {
            first_name: { contains: search, mode: "insensitive" },
          },
        },
        {
          patient: {
            last_name: { contains: search, mode: "insensitive" },
          },
        },
        { patient_id: { contains: search, mode: "insensitive" } },
      ],
    };

    const [data, totalRecords] = await Promise.all([
      db.medicalRecords.findMany({
        where: where,
        select: {
          id: true,
          appointment_id: true,
          patient_id: true,
          doctor_id: true,
          created_at: true,
          patient: {
            select: {
              id: true,
              first_name: true,
              last_name: true,
              img: true,
              colorCode: true,
              gender: true,
            },
          },
          diagnosis: {
            select: { id: true },
          },
          lab_test: { select: { id: true } },
        },
        skip: SKIP,
        take: LIMIT,
        orderBy: { created_at: "desc" },
      }),
      db.medicalRecords.count({
        where,
      }),
    ]);

    const totalPages = Math.ceil(totalRecords / LIMIT);

    return {
      success: true,
      data,
      totalRecords,
      totalPages,
      currentPage: PAGE_NUMBER,
      status: 200,
    };
  } catch (error) {
    console.error(error);
    throw new Error("Medical records could not be loaded");
  }
}
