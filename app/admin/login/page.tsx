import { ArrowLeft, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { AdminLoginForm } from "@/components/forms/AdminLoginForm";
import { Clinic } from "@/constants/clinic";

export const metadata: Metadata = {
  title: "Admin · Connexion",
  robots: { index: false, follow: false },
};

const AdminLoginPage = ({ searchParams }: SearchParamProps) => {
  const next = typeof searchParams?.next === "string" ? searchParams.next : undefined;

  return (
    <div className="flex min-h-screen items-center justify-center px-[5%] py-12">
      <div className="w-full max-w-[420px] space-y-10">
        <Link href="/" className="block w-fit">
          <Image
            src="/assets/icons/logo-full.svg"
            width={232}
            height={40}
            alt={Clinic.name}
            className="h-10 w-fit"
          />
        </Link>

        <div className="space-y-3">
          <h1 className="header">Admin</h1>
          <p className="text-dark-700">
            Connectez-vous pour gérer les rendez-vous et les dossiers patients.
          </p>
        </div>

        <div className="rounded-2xl bg-dark-400 p-8 ring-1 ring-white/5">
          <AdminLoginForm next={next} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-dark-700 transition-colors hover:text-white"
          >
            <ArrowLeft className="size-4" />
            Retour à l’accueil
          </Link>
          <p className="flex items-center gap-2 text-xs text-dark-600">
            <ShieldCheck className="size-4 text-teal-300" />
            Accès réservé au Dr {Clinic.doctorName}.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
