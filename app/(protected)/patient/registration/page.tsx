import { NewPatient } from "@/components/new-patient";
import { getPatientById } from "@/utils/services/patient";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function Registration() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const { data } = await getPatientById(userId);
  return <div className="mx-auto w-full max-w-6xl pb-12"><NewPatient data={data!} type={!data ? "create" : "update"} /></div>;
}