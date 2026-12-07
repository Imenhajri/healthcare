"use server";

import { revalidatePath } from "next/cache";
import { ID, Query } from "node-appwrite";

import { Doctors } from "@/constants";

import {
  APPOINTMENT_COLLECTION_ID,
  DATABASE_ID,
  PATIENT_COLLECTION_ID,
  databases,
  users,
} from "../appwrite.config";

type BookingRequest = {
  name: string;
  phone: string;
  email?: string;
  reason: string;
  schedule: Date;
  note?: string;
};

// Finds the patient's account by phone (then e-mail), or creates it.
const findOrCreateUser = async (name: string, phone: string, email?: string) => {
  const byPhone = await users.list([Query.equal("phone", [phone])]);
  if (byPhone.total > 0) return byPhone.users[0];

  if (email) {
    const byEmail = await users.list([Query.equal("email", [email])]);
    if (byEmail.total > 0) return byEmail.users[0];
  }

  return users.create(ID.unique(), email || undefined, phone, undefined, name);
};

// Finds the patient file, or creates a short one (name + contact).
// The doctor completes it later from the dashboard.
const findOrCreatePatient = async (
  userId: string,
  name: string,
  phone: string,
  email?: string
) => {
  const existing = await databases.listDocuments(
    DATABASE_ID!,
    PATIENT_COLLECTION_ID!,
    [Query.equal("userId", [userId])]
  );
  if (existing.total > 0) return existing.documents[0];

  return databases.createDocument(DATABASE_ID!, PATIENT_COLLECTION_ID!, ID.unique(), {
    userId,
    name,
    phone,
    ...(email ? { email } : {}),
    primaryPhysician: Doctors[0].name,
    privacyConsent: true,
  });
};

// Called by the public booking form.
export const requestAppointment = async (booking: BookingRequest) => {
  const email = booking.email?.trim() || undefined;

  try {
    const user = await findOrCreateUser(booking.name, booking.phone, email);

    let patient;
    try {
      patient = await findOrCreatePatient(user.$id, booking.name, booking.phone, email);
    } catch (error: any) {
      console.error("Could not create the short patient file:", error);
      return {
        error:
          "La demande n’a pas pu être enregistrée (base de données à configurer). Veuillez appeler le cabinet.",
      };
    }

    const appointment = await databases.createDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      ID.unique(),
      {
        userId: user.$id,
        patient: patient.$id,
        primaryPhysician: Doctors[0].name,
        schedule: new Date(booking.schedule),
        reason: booking.reason,
        note: booking.note || "",
        status: "pending",
      }
    );

    revalidatePath("/admin");
    return { userId: user.$id, appointmentId: appointment.$id };
  } catch (error: any) {
    console.error("An error occurred while requesting an appointment:", error);
    return {
      error:
        error?.code === 409
          ? "Ce numéro ou cet e-mail est déjà utilisé par un autre patient. Veuillez appeler le cabinet."
          : "La demande n’a pas pu être envoyée. Veuillez réessayer ou appeler le cabinet.",
    };
  }
};
