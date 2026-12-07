import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Doctors } from "@/constants";
import { Clinic } from "@/constants/clinic";
import { getAppointmentSummary } from "@/lib/actions/appointment.actions";
import { formatDateTime } from "@/lib/utils";

const RequestSuccess = async ({
  searchParams,
  params: { userId },
}: SearchParamProps) => {
  const appointmentId = (searchParams?.appointmentId as string) || "";
  const appointment = await getAppointmentSummary(appointmentId);
  if (!appointment) redirect("/rendez-vous");

  const doctor =
    Doctors.find((doctor) => doctor.name === appointment.primaryPhysician) ??
    { name: appointment.primaryPhysician, image: Doctors[0].image };
  return (
    <div className=" flex h-screen max-h-screen px-[5%]">
      <div className="success-img">
        <Link href="/">
          <Image
            src="/assets/icons/logo-full.svg"
            height={1000}
            width={1000}
            alt={Clinic.name}
            className="h-10 w-fit"
          />
        </Link>

        <section className="flex flex-col items-center">
          <Image
            src="/assets/gifs/success.gif"
            unoptimized
            height={300}
            width={280}
            alt="success"
          />
          <h2 className="header mb-6 max-w-[600px] text-center">
            Votre <span className="text-green-500">demande de rendez-vous</span>{" "}
            a bien été envoyée !
          </h2>
          <p className="max-w-[560px] text-center text-dark-700">
            Le cabinet du Dr Mejri vous confirmera le rendez-vous par SMS. Un
            changement ? Appelez le{" "}
            <a href={Clinic.phoneHref} className="font-semibold text-green-500">
              {Clinic.phone}
            </a>
            .
          </p>
        </section>

        <section className="request-details">
          <p>Votre demande :</p>
          <div className="flex items-center gap-3">
            <Image
              src={doctor?.image!}
              alt="doctor"
              width={100}
              height={100}
              className="size-6 rounded-full"
            />
            <p className="whitespace-nowrap">Dr {doctor?.name}</p>
          </div>
          <div className="flex gap-2">
            <Image
              src="/assets/icons/calendar.svg"
              height={24}
              width={24}
              alt="calendar"
            />
            <p> {formatDateTime(appointment.schedule).dateTime}</p>
          </div>
        </section>

        <div className="flex flex-wrap justify-center gap-4">
          <Button variant="outline" className="shad-primary-btn" asChild>
            <Link href="/rendez-vous">
              Nouveau rendez-vous
            </Link>
          </Button>

          <Button variant="outline" className="shad-gray-btn" asChild>
            <Link href="/">Retour à l’accueil</Link>
          </Button>
        </div>

        <p className="copyright">
          © 2026 {Clinic.name} · {Clinic.center}, {Clinic.city}
        </p>
      </div>
    </div>
  );
};

export default RequestSuccess;
