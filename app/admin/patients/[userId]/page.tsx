import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { PatientFileForm } from "@/components/forms/PatientFileForm";
import { LogoutButton } from "@/components/LogoutButton";
import { Clinic } from "@/constants/clinic";
import { redirect } from "next/navigation";

import { isAdmin } from "@/lib/auth/require-admin";
import { loadPatient, loadUser } from "@/lib/data/admin";

export const dynamic = "force-dynamic";

// Dr Mejri fills in the full patient file here, with the patient at the practice.
const PatientFilePage = async ({ params: { userId } }: SearchParamProps) => {
  if (!(await isAdmin())) redirect(`/admin/login?next=/admin/patients/${userId}`);
  const [user, patient] = await Promise.all([loadUser(userId), loadPatient(userId)]);

  return (
      <div className="mx-auto flex max-w-7xl flex-col space-y-10">
        <header className="admin-header">
          <Link href="/admin" className="cursor-pointer">
            <Image
              src="/assets/icons/logo-full.svg"
              height={32}
              width={162}
              alt={Clinic.name}
              className="h-8 w-fit"
            />
          </Link>
          <div className="flex items-center gap-6">
            <p className="text-16-semibold">Admin</p>
            <LogoutButton />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[860px] space-y-8 px-[5%] pb-16 xl:px-0">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm text-dark-700 hover:text-white"
          >
            <ArrowLeft className="size-4" /> Retour aux rendez-vous
          </Link>

          {user ? (
            <PatientFileForm user={user} patient={patient ?? undefined} />
          ) : (
            <p className="text-dark-700">Patient introuvable.</p>
          )}
        </main>
      </div>
  );
};

export default PatientFilePage;
