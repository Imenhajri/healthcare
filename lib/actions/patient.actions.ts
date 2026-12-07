"use server";

import { requireAdmin } from "../auth/require-admin";
import { revalidatePath } from "next/cache";
import { ID, InputFile, Query } from "node-appwrite";

import {
  BUCKET_ID,
  DATABASE_ID,
  ENDPOINT,
  PATIENT_COLLECTION_ID,
  PROJECT_ID,
  databases,
  storage,
  users,
} from "../appwrite.config";
import { parseStringify } from "../utils";

// CREATE APPWRITE USER
export const createUser = async (user: CreateUserParams) => {
  await requireAdmin();
  try {
    // Create new user -> https://appwrite.io/docs/references/1.5.x/server-nodejs/users#create
    const newuser = await users.create(
      ID.unique(),
      user.email,
      user.phone,
      undefined,
      user.name
    );

    return parseStringify(newuser);
  } catch (error: any) {
    // Check existing user
    if (error && error?.code === 409) {
      const existingUser = await users.list([
        Query.equal("email", [user.email]),
      ]);

      return existingUser.users[0];
    }
    console.error("An error occurred while creating a new user:", error);
    // Send the reason back to the form so it can be shown on screen
    return {
      error:
        error?.message ||
        "Impossible de joindre la base de données. Veuillez réessayer plus tard.",
    };
  }
};

// GET USER
export const getUser = async (userId: string) => {
  await requireAdmin();
  try {
    const user = await users.get(userId);

    return parseStringify(user);
  } catch (error) {
    console.error(
      "An error occurred while retrieving the user details:",
      error
    );
  }
};

// REGISTER PATIENT
export const registerPatient = async ({
  identificationDocument,
  ...patient
}: RegisterUserParams) => {
  await requireAdmin();
  try {
    // Upload file ->  // https://appwrite.io/docs/references/cloud/client-web/storage#createFile
    let file;
    if (identificationDocument) {
      const inputFile =
        identificationDocument &&
        InputFile.fromBlob(
          identificationDocument?.get("blobFile") as Blob,
          identificationDocument?.get("fileName") as string
        );

      file = await storage.createFile(BUCKET_ID!, ID.unique(), inputFile);
    }

    // Create new patient document -> https://appwrite.io/docs/references/cloud/server-nodejs/databases#createDocument
    const newPatient = await databases.createDocument(
      DATABASE_ID!,
      PATIENT_COLLECTION_ID!,
      ID.unique(),
      {
        identificationDocumentId: file?.$id ? file.$id : null,
        identificationDocumentUrl: file?.$id
          ? `${ENDPOINT}/storage/buckets/${BUCKET_ID}/files/${file.$id}/view??project=${PROJECT_ID}`
          : null,
        ...patient,
      }
    );

    return parseStringify(newPatient);
  } catch (error) {
    console.error("An error occurred while creating a new patient:", error);
  }
};

// UPDATE PATIENT (the doctor completes the file at the practice)
export const updatePatient = async (
  patientId: string,
  { identificationDocument, ...patient }: RegisterUserParams
) => {
  await requireAdmin();
  try {
    let fileFields = {};
    if (identificationDocument) {
      const inputFile = InputFile.fromBlob(
        identificationDocument?.get("blobFile") as Blob,
        identificationDocument?.get("fileName") as string
      );
      const file = await storage.createFile(BUCKET_ID!, ID.unique(), inputFile);
      fileFields = {
        identificationDocumentId: file.$id,
        identificationDocumentUrl: `${ENDPOINT}/storage/buckets/${BUCKET_ID}/files/${file.$id}/view?project=${PROJECT_ID}`,
      };
    }

    const { userId, ...fields } = patient;
    const data: Record<string, any> = { ...fields, ...fileFields };
    if (!data.email) delete data.email; // e-mail is optional

    let updated;
    try {
      updated = await databases.updateDocument(
        DATABASE_ID!,
        PATIENT_COLLECTION_ID!,
        patientId,
        data
      );
    } catch (error: any) {
      // The "questionnaire" column is created by `npm run setup:db`.
      // If it doesn't exist yet, save everything else.
      if (!String(error?.message).includes("questionnaire")) throw error;
      console.warn("Column 'questionnaire' missing: run npm run setup:db");
      delete data.questionnaire;
      updated = await databases.updateDocument(
        DATABASE_ID!,
        PATIENT_COLLECTION_ID!,
        patientId,
        data
      );
    }

    revalidatePath("/admin");
    return parseStringify(updated);
  } catch (error) {
    console.error("An error occurred while updating the patient file:", error);
  }
};

// GET PATIENT
export const getPatient = async (userId: string) => {
  await requireAdmin();
  try {
    const patients = await databases.listDocuments(
      DATABASE_ID!,
      PATIENT_COLLECTION_ID!,
      [Query.equal("userId", [userId])]
    );

    return parseStringify(patients.documents[0]);
  } catch (error) {
    console.error(
      "An error occurred while retrieving the patient details:",
      error
    );
  }
};
