import Image from "next/image";
import { Lock } from "lucide-react";
import Link from "next/link";

import { BookingForm } from "@/components/forms/BookingForm";
import { ClinicPanel } from "@/components/ClinicPanel";
import { Clinic } from "@/constants/clinic";

const BookingPage = () => {

  return (
    <div className="flex h-screen max-h-screen">

      <section className="remove-scrollbar container">
        <div className="sub-container max-w-[640px]">
          <div className="mb-12 flex items-center justify-between gap-4">
          <Link href="/" className="w-fit">
          <Image
            src="/assets/icons/logo-full.svg"
            height={1000}
            width={1000}
            alt={Clinic.name}
            className="h-10 w-fit"
          />
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-lg border border-dark-500 px-4 py-2 text-sm font-medium text-dark-700 transition-colors hover:border-teal-400 hover:text-white"
          >
            <Lock className="size-4" />
            Admin
          </Link>
          </div>

          <BookingForm />

          <div className="text-14-regular mt-14 flex justify-between pb-6">
            <p className="justify-items-end text-dark-600 xl:text-left">
              © 2026 {Clinic.name}
            </p>
            <div className="flex gap-6">
              <Link href="/" className="text-dark-700 hover:text-white">
                ← Accueil
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ClinicPanel />
    </div>
  );
};

export default BookingPage;
