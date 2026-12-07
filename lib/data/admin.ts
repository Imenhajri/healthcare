// Data loaders for the admin pages (server-side only, NOT server actions).
// Admin pages call `isAdmin()` first, then these functions.
import { Query } from "node-appwrite";

import { Appointment } from "@/types/appwrite.types";

import {
  APPOINTMENT_COLLECTION_ID,
  DATABASE_ID,
  PATIENT_COLLECTION_ID,
  databases,
  users,
} from "../appwrite.config";
import { parseStringify } from "../utils";

export const loadAppointments = async () => {
  const appointments = await databases.listDocuments(
    DATABASE_ID!,
    APPOINTMENT_COLLECTION_ID!,
    [Query.orderDesc("$createdAt"), Query.limit(500)]
  );

  const counts = { scheduledCount: 0, pendingCount: 0, cancelledCount: 0 };
  for (const a of appointments.documents as Appointment[]) {
    if (a.status === "scheduled") counts.scheduledCount++;
    else if (a.status === "pending") counts.pendingCount++;
    else if (a.status === "cancelled") counts.cancelledCount++;
  }

  return parseStringify({
    totalCount: appointments.total,
    ...counts,
    documents: appointments.documents,
  });
};

export const loadUser = async (userId: string) => {
  try {
    return parseStringify(await users.get(userId));
  } catch (error) {
    console.error("An error occurred while retrieving the user:", error);
    return null;
  }
};

export const loadPatient = async (userId: string) => {
  const patients = await databases.listDocuments(
    DATABASE_ID!,
    PATIENT_COLLECTION_ID!,
    [Query.equal("userId", [userId])]
  );
  return patients.documents[0] ? parseStringify(patients.documents[0]) : null;
};
