import { isOpenAt } from "@/constants/clinic";
import { z } from "zod";

export const UserFormValidation = z.object({
  name: z
    .string()
    .min(2, "Le nom doit contenir au moins 2 caractères")
    .max(50, "Le nom doit contenir au maximum 50 caractères"),
  email: z.string().email("Adresse e-mail invalide"),
  phone: z
    .string()
    .refine((phone) => /^\+\d{10,15}$/.test(phone), "Numéro de téléphone invalide"),
});

// One-page booking form filled in by the patient
export const BookingFormValidation = z.object({
  name: z
    .string()
    .min(2, "Le nom doit contenir au moins 2 caractères")
    .max(50, "Le nom doit contenir au maximum 50 caractères"),
  phone: z
    .string()
    .refine((phone) => /^\+\d{10,15}$/.test(phone), "Numéro de téléphone invalide"),
  email: z
    .string()
    .email("Adresse e-mail invalide")
    .optional()
    .or(z.literal("")),
  reason: z.string().min(2, "Veuillez choisir un motif de consultation"),
  schedule: z.coerce
    .date()
    .refine(isOpenAt, "Le cabinet est fermé à ce créneau. Choisissez un autre horaire.")
    .refine((d) => d > new Date(), "Choisissez une date à venir."),
  note: z.string().max(500, "Le texte est trop long").optional(),
  consent: z
    .boolean()
    .refine((v) => v === true, "Votre accord est nécessaire pour envoyer la demande"),
});

export const PatientFormValidation = z.object({
  name: z
    .string()
    .min(2, "Le nom doit contenir au moins 2 caractères")
    .max(50, "Le nom doit contenir au maximum 50 caractères"),
  email: z
    .string()
    .email("Adresse e-mail invalide")
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .refine((phone) => /^\+\d{10,15}$/.test(phone), "Numéro de téléphone invalide"),
  birthDate: z.coerce.date(),
  gender: z.enum(["Male", "Female", "Other"]),
  address: z
    .string()
    .min(5, "L’adresse doit contenir au moins 5 caractères")
    .max(500, "L’adresse est trop longue"),
  occupation: z
    .string()
    .min(2, "La profession doit contenir au moins 2 caractères")
    .max(500, "La profession est trop longue"),
  emergencyContactName: z
    .string()
    .min(2, "Le nom doit contenir au moins 2 caractères")
    .max(50, "Le nom doit contenir au maximum 50 caractères"),
  emergencyContactNumber: z
    .string()
    .refine(
      (emergencyContactNumber) => /^\+\d{10,15}$/.test(emergencyContactNumber),
      "Numéro de téléphone invalide"
    ),
  primaryPhysician: z.string().min(2, "Veuillez choisir un dentiste"),
  insuranceProvider: z
    .string()
    .min(2, "Indiquez votre assurance (ou « Aucune »)")
    .max(50, "Le nom de l’assurance est trop long"),
  insurancePolicyNumber: z
    .string()
    .min(2, "Indiquez votre numéro (ou « Aucun »)")
    .max(50, "Le numéro est trop long"),
  allergies: z.string().optional(),
  currentMedication: z.string().optional(),
  familyMedicalHistory: z.string().optional(),
  pastMedicalHistory: z.string().optional(),
  identificationType: z.string().optional(),
  identificationNumber: z.string().optional(),
  identificationDocument: z.custom<File[]>().optional(),
  treatmentConsent: z
    .boolean()
    .default(false)
    .refine((value) => value === true, {
      message: "Votre accord est nécessaire pour continuer",
    }),
  disclosureConsent: z
    .boolean()
    .default(false)
    .refine((value) => value === true, {
      message: "Votre accord est nécessaire pour continuer",
    }),
  privacyConsent: z
    .boolean()
    .default(false)
    .refine((value) => value === true, {
      message: "Votre accord est nécessaire pour continuer",
    }),
});

export const CreateAppointmentSchema = z.object({
  primaryPhysician: z.string().min(2, "Veuillez choisir un dentiste"),
  schedule: z.coerce
    .date()
    .refine(isOpenAt, "Le cabinet est fermé à ce créneau. Choisissez un autre horaire."),
  reason: z
    .string()
    .min(2, "Veuillez choisir un motif de consultation")
    .max(500, "Le texte est trop long"),
  note: z.string().optional(),
  cancellationReason: z.string().optional(),
});

export const ScheduleAppointmentSchema = z.object({
  primaryPhysician: z.string().min(2, "Veuillez choisir un dentiste"),
  schedule: z.coerce.date(),
  reason: z.string().optional(),
  note: z.string().optional(),
  cancellationReason: z.string().optional(),
});

export const CancelAppointmentSchema = z.object({
  primaryPhysician: z.string().min(2, "Veuillez choisir un dentiste"),
  schedule: z.coerce.date(),
  reason: z.string().optional(),
  note: z.string().optional(),
  cancellationReason: z
    .string()
    .min(2, "Le motif doit contenir au moins 2 caractères")
    .max(500, "Le texte est trop long"),
});

export function getAppointmentSchema(type: string) {
  switch (type) {
    case "create":
      return CreateAppointmentSchema;
    case "cancel":
      return CancelAppointmentSchema;
    default:
      return ScheduleAppointmentSchema;
  }
}

// Patient file completed by the doctor at the practice
const optionalPhone = z
  .string()
  .optional()
  .refine(
    (v) => !v || /^\+\d{10,15}$/.test(v),
    "Numéro de téléphone invalide"
  );

export const PatientFileValidation = z.object({
  // Identité
  name: z
    .string()
    .min(2, "Le nom doit contenir au moins 2 caractères")
    .max(50, "Le nom doit contenir au maximum 50 caractères"),
  phone: z
    .string()
    .refine((phone) => /^\+\d{10,15}$/.test(phone), "Numéro de téléphone invalide"),
  email: z.string().email("Adresse e-mail invalide").optional().or(z.literal("")),
  birthDate: z.coerce
    .date({ errorMap: () => ({ message: "Date de naissance requise" }) })
    .refine((d) => d < new Date(), "Date de naissance invalide"),
  gender: z.enum(["Male", "Female", "Other"]),
  identificationType: z.string().optional(),
  identificationNumber: z.string().max(30, "Numéro trop long").optional(),
  address: z.string().max(500, "L’adresse est trop longue").optional(),
  gouvernorat: z.string().optional(),
  occupation: z.string().max(100, "Texte trop long").optional(),
  emergencyContactName: z.string().max(50, "Nom trop long").optional(),
  emergencyContactNumber: optionalPhone,

  // Couverture sociale
  insuranceProvider: z.string().min(2, "Choisissez la couverture sociale"),
  insurancePolicyNumber: z.string().max(50, "Numéro trop long").optional(),

  // Questionnaire médical
  conditions: z.array(z.string()),
  otherConditions: z.string().max(500, "Texte trop long").optional(),
  allergiesList: z.array(z.string()),
  otherAllergies: z.string().max(300, "Texte trop long").optional(),
  currentMedication: z.string().max(500, "Texte trop long").optional(),
  pregnancy: z.string().optional(),

  // Santé bucco-dentaire
  lastDentalVisit: z.string().optional(),
  brushing: z.string().optional(),
  gumBleeding: z.string().optional(),
  sensitivity: z.string().optional(),
  bruxism: z.string().optional(),
  smoker: z.string().optional(),
  dentalAnxiety: z.string().optional(),
  dentalHistory: z.string().max(1000, "Texte trop long").optional(),

  // Pièce d'identité
  identificationDocument: z.custom<File[]>().optional(),

  // Consentements
  treatmentConsent: z
    .boolean()
    .refine((v) => v === true, "Le consentement aux soins est nécessaire"),
  privacyConsent: z
    .boolean()
    .refine((v) => v === true, "L’information sur les données est nécessaire"),
});
