export const GenderOptions = ["Male", "Female", "Other"];

// French labels shown on screen (the stored values stay in English)
export const GenderLabels: Record<string, string> = {
  Male: "Homme",
  Female: "Femme",
  Other: "Autre",
};

export const PatientFormDefaultValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  birthDate: new Date(Date.now()),
  gender: "Male" as Gender,
  address: "",
  occupation: "",
  emergencyContactName: "",
  emergencyContactNumber: "",
  primaryPhysician: "Mokbel Mejri",
  insuranceProvider: "",
  insurancePolicyNumber: "",
  allergies: "",
  currentMedication: "",
  familyMedicalHistory: "",
  pastMedicalHistory: "",
  identificationType: "Carte d'identité nationale (CIN)",
  identificationNumber: "",
  identificationDocument: [],
  treatmentConsent: false,
  disclosureConsent: false,
  privacyConsent: false,
};

export const IdentificationTypes = [
  "Carte d'identité nationale (CIN)",
  "Passport",
  "Carte CNAM",
  "Carte de séjour",
  "Birth Certificate",
  "Driver's License",
  "Student ID Card",
]

// Only one practitioner: Dr Mokbel Mejri (dentist).
export const Doctors = [
  {
    image: "/assets/images/dr-mejri.svg",
    name: "Mokbel Mejri",
  },
];

export const StatusIcon = {
  scheduled: "/assets/icons/check.svg",
  pending: "/assets/icons/pending.svg",
  cancelled: "/assets/icons/cancelled.svg",
};
