"use client";

import { ColumnDef } from "@tanstack/react-table";
import { FileCheck2, FilePen } from "lucide-react";
import Link from "next/link";

import { formatDateTime } from "@/lib/utils";
import { Appointment } from "@/types/appwrite.types";

import { AppointmentModal } from "../AppointmentModal";
import { StatusBadge } from "../StatusBadge";

export const columns: ColumnDef<Appointment>[] = [
  {
    header: "#",
    cell: ({ row }) => {
      return <p className="text-14-medium ">{row.index + 1}</p>;
    },
  },
  {
    accessorKey: "patient",
    header: "Patient",
    cell: ({ row }) => {
      const appointment = row.original;
      return (
        <div className="min-w-[140px]">
          <p className="text-14-medium">{appointment.patient?.name ?? "—"}</p>
          {appointment.patient?.phone && (
            <a
              href={`tel:${appointment.patient.phone}`}
              className="text-12-regular text-dark-600 hover:text-teal-300"
            >
              {appointment.patient.phone}
            </a>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Statut",
    cell: ({ row }) => {
      const appointment = row.original;
      return (
        <div className="min-w-[115px]">
          <StatusBadge status={appointment.status} />
        </div>
      );
    },
  },
  {
    accessorKey: "schedule",
    header: "Rendez-vous",
    cell: ({ row }) => {
      const appointment = row.original;
      return (
        <p className="text-14-regular min-w-[100px]">
          {formatDateTime(appointment.schedule).dateTime}
        </p>
      );
    },
  },
  {
    accessorKey: "reason",
    header: "Motif",
    cell: ({ row }) => (
      <p className="text-14-regular max-w-[220px]">{row.original.reason}</p>
    ),
  },
  {
    id: "file",
    header: "Dossier",
    cell: ({ row }) => {
      const appointment = row.original;
      // The file is complete once the doctor has entered the birth date
      const complete = Boolean(appointment.patient?.birthDate);

      return (
        <Link
          href={`/admin/patients/${appointment.userId}`}
          className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-12-semibold ${
            complete
              ? "bg-dark-500/60 text-dark-700 hover:text-white"
              : "bg-amber-500/15 text-amber-300 hover:bg-amber-500/25"
          }`}
        >
          {complete ? (
            <>
              <FileCheck2 className="size-4" /> Voir le dossier
            </>
          ) : (
            <>
              <FilePen className="size-4" /> Compléter le dossier
            </>
          )}
        </Link>
      );
    },
  },
  {
    id: "actions",
    header: () => <div className="pl-4">Actions</div>,
    cell: ({ row }) => {
      const appointment = row.original;

      return (
        <div className="flex gap-1">
          <AppointmentModal
            patientId={appointment.patient?.$id}
            userId={appointment.userId}
            appointment={appointment}
            type="schedule"
            title="Confirmer le rendez-vous"
            description="Vérifiez les informations puis confirmez."
          />
          <AppointmentModal
            patientId={appointment.patient?.$id}
            userId={appointment.userId}
            appointment={appointment}
            type="cancel"
            title="Annuler le rendez-vous"
            description="Voulez-vous vraiment annuler ce rendez-vous ?"
          />
        </div>
      );
    },
  },
];
