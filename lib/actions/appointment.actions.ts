"use server";

import { requireAdmin } from "../auth/require-admin";
import { revalidatePath } from "next/cache";
import { ID, Query } from "node-appwrite";

import { Appointment } from "@/types/appwrite.types";

import {
  APPOINTMENT_COLLECTION_ID,
  DATABASE_ID,
  databases,
  messaging,
  users,
} from "../appwrite.config";
import { sendEmailNotification } from "../email";
import { formatDateTime, parseStringify } from "../utils";

//  CREATE APPOINTMENT
export const createAppointment = async (
  appointment: CreateAppointmentParams
) => {
  await requireAdmin();
  try {
    const newAppointment = await databases.createDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      ID.unique(),
      appointment
    );

    revalidatePath("/admin");
    return parseStringify(newAppointment);
  } catch (error) {
    console.error("An error occurred while creating a new appointment:", error);
  }
};

//  GET RECENT APPOINTMENTS
export const getRecentAppointmentList = async () => {
  await requireAdmin();
  try {
    const appointments = await databases.listDocuments(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      [Query.orderDesc("$createdAt")]
    );

    // const scheduledAppointments = (
    //   appointments.documents as Appointment[]
    // ).filter((appointment) => appointment.status === "scheduled");

    // const pendingAppointments = (
    //   appointments.documents as Appointment[]
    // ).filter((appointment) => appointment.status === "pending");

    // const cancelledAppointments = (
    //   appointments.documents as Appointment[]
    // ).filter((appointment) => appointment.status === "cancelled");

    // const data = {
    //   totalCount: appointments.total,
    //   scheduledCount: scheduledAppointments.length,
    //   pendingCount: pendingAppointments.length,
    //   cancelledCount: cancelledAppointments.length,
    //   documents: appointments.documents,
    // };

    const initialCounts = {
      scheduledCount: 0,
      pendingCount: 0,
      cancelledCount: 0,
    };

    const counts = (appointments.documents as Appointment[]).reduce(
      (acc, appointment) => {
        switch (appointment.status) {
          case "scheduled":
            acc.scheduledCount++;
            break;
          case "pending":
            acc.pendingCount++;
            break;
          case "cancelled":
            acc.cancelledCount++;
            break;
        }
        return acc;
      },
      initialCounts
    );

    const data = {
      totalCount: appointments.total,
      ...counts,
      documents: appointments.documents,
    };

    return parseStringify(data);
  } catch (error) {
    console.error(
      "An error occurred while retrieving the recent appointments:",
      error
    );
  }
};

//  SEND SMS NOTIFICATION
// Not exported: only callable from updateAppointment (admin only)
const sendSMSNotification = async (userId: string, content: string) => {
  try {
    // Sent through Appwrite Messaging, using the SMS provider set up in the
    // Appwrite console (Messaging -> Providers). The patient's phone is the target.
    // https://appwrite.io/docs/references/1.5.x/server-nodejs/messaging#createSms
    const message = await messaging.createSms(
      ID.unique(),
      content,
      [],
      [userId]
    );
    return parseStringify(message);
  } catch (error) {
    console.error("An error occurred while sending sms:", error);
  }
};

//  UPDATE APPOINTMENT
export const updateAppointment = async ({
  appointmentId,
  userId,
  timeZone,
  appointment,
  type,
}: UpdateAppointmentParams) => {
  await requireAdmin();
  try {
    // Update appointment to scheduled -> https://appwrite.io/docs/references/cloud/server-nodejs/databases#updateDocument
    const updatedAppointment = await databases.updateDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      appointmentId,
      appointment
    );

    if (!updatedAppointment) throw Error;

    const smsMessage = `Cabinet Dentaire Dr Mejri: ${type === "schedule" ? `Votre rendez-vous est confirmé le ${formatDateTime(appointment.schedule!, timeZone).dateTime} avec le Dr ${appointment.primaryPhysician}. Adresse : 36 Rue Salah Jabla, El Omrane Supérieur, Tunis. Tél. : +216 97 074 307` : `Nous sommes désolés, votre rendez-vous du ${formatDateTime(appointment.schedule!, timeZone).dateTime} est annulé. Motif : ${appointment.cancellationReason}. Pour reprendre rendez-vous : +216 97 074 307`}.`;
    await sendSMSNotification(userId, smsMessage);

    // Also notify the patient by email (free, works without an SMS provider)
    try {
      const patientUser = await users.get(userId);
      if (patientUser?.email) {
        await sendEmailNotification({
          to: patientUser.email,
          subject:
            type === "schedule"
              ? "Votre rendez-vous au Cabinet Dentaire Dr Mejri est confirmé"
              : "Votre rendez-vous au Cabinet Dentaire Dr Mejri est annulé",
          text: smsMessage,
        });
      }
    } catch (error) {
      console.error("Could not look up the patient's email:", error);
    }

    revalidatePath("/admin");
    return parseStringify(updatedAppointment);
  } catch (error) {
    console.error("An error occurred while scheduling an appointment:", error);
  }
};

// GET APPOINTMENT
export const getAppointment = async (appointmentId: string) => {
  await requireAdmin();
  try {
    const appointment = await databases.getDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      appointmentId
    );

    return parseStringify(appointment);
  } catch (error) {
    console.error(
      "An error occurred while retrieving the existing patient:",
      error
    );
  }
};

// PUBLIC: only what the confirmation page needs (no patient data)
export const getAppointmentSummary = async (appointmentId: string) => {
  try {
    const appointment = (await databases.getDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      appointmentId
    )) as unknown as Appointment;
    return {
      schedule: appointment.schedule as unknown as string,
      primaryPhysician: appointment.primaryPhysician as string,
      reason: appointment.reason as string,
    };
  } catch (error) {
    console.error("An error occurred while retrieving the appointment:", error);
    return null;
  }
};
