"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Form, FormControl } from "@/components/ui/form";
import { SelectItem } from "@/components/ui/select";
import { Doctors, GenderLabels, GenderOptions, IdentificationTypes } from "@/constants";
import {
  AllergyOptions,
  AnxietyOptions,
  BrushingOptions,
  CoverageOptions,
  Gouvernorats,
  LastVisitOptions,
  MedicalConditions,
  PregnancyOptions,
  SmokerOptions,
  YesNo,
  YesNoUnknown,
} from "@/constants/patient-file";
import { updatePatient } from "@/lib/actions/patient.actions";
import { PatientFileValidation } from "@/lib/validation";
import { Patient } from "@/types/appwrite.types";

import "react-datepicker/dist/react-datepicker.css";
import "react-phone-number-input/style.css";
import CustomFormField, { FormFieldType } from "../CustomFormField";
import { FileUploader } from "../FileUploader";
import SubmitButton from "../SubmitButton";

type Values = z.infer<typeof PatientFileValidation>;

// ---------- small building blocks ----------

const Section = ({
  step,
  title,
  hint,
  children,
}: {
  step: number;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) => (
  <section className="space-y-6 rounded-2xl bg-dark-400/60 p-6 ring-1 ring-white/5 md:p-8">
    <div className="flex items-start gap-4">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-teal-500/15 text-sm font-bold text-teal-300">
        {step}
      </span>
      <div>
        <h2 className="sub-header">{title}</h2>
        {hint && <p className="mt-1 text-sm text-dark-600">{hint}</p>}
      </div>
    </div>
    {children}
  </section>
);

// Toggle chips: one choice (string) or several (string[])
const Chips = ({
  options,
  value,
  onChange,
  multiple = false,
}: {
  options: string[];
  value: string | string[] | undefined;
  onChange: (v: any) => void;
  multiple?: boolean;
}) => {
  const selected = multiple ? (value as string[]) ?? [] : [value as string];
  const toggle = (option: string) => {
    if (!multiple) return onChange(value === option ? "" : option);
    onChange(
      selected.includes(option)
        ? selected.filter((o) => o !== option)
        : [...selected, option]
    );
  };

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = selected.includes(option);
        return (
          <button
            type="button"
            key={option}
            onClick={() => toggle(option)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm transition ${
              active
                ? "border-teal-400 bg-teal-500/15 text-teal-100"
                : "border-dark-500 bg-dark-400 text-dark-700 hover:border-dark-600 hover:text-white"
            }`}
          >
            {active && <Check className="size-3.5" />}
            {option}
          </button>
        );
      })}
    </div>
  );
};

// ---------- helpers to read/write the saved questionnaire ----------

const readQuestionnaire = (patient?: Patient): Record<string, any> => {
  try {
    return patient?.questionnaire ? JSON.parse(patient.questionnaire) : {};
  } catch {
    return {};
  }
};

const line = (label: string, value?: string) =>
  value ? `${label} : ${value}` : "";

// ---------- the form ----------

export const PatientFileForm = ({
  user,
  patient,
}: {
  user: User;
  patient?: Patient;
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const q = readQuestionnaire(patient);

  const form = useForm<Values>({
    resolver: zodResolver(PatientFileValidation),
    defaultValues: {
      name: patient?.name || user.name || "",
      phone: patient?.phone || user.phone || "",
      email: patient?.email || user.email || "",
      birthDate: patient?.birthDate ? new Date(patient.birthDate) : undefined,
      gender: patient?.gender || "Female",
      identificationType: patient?.identificationType || IdentificationTypes[0],
      identificationNumber: patient?.identificationNumber || "",
      // the saved address ends with ", <gouvernorat>": show it without
      address: (patient?.address || "").replace(
        q.gouvernorat ? new RegExp(`,\\s*${q.gouvernorat}$`) : /$^/,
        ""
      ),
      gouvernorat: q.gouvernorat || "Tunis",
      occupation: patient?.occupation || "",
      emergencyContactName: patient?.emergencyContactName || "",
      emergencyContactNumber: patient?.emergencyContactNumber || "",
      insuranceProvider: patient?.insuranceProvider || "",
      insurancePolicyNumber: patient?.insurancePolicyNumber || "",
      conditions: q.conditions || [],
      otherConditions: q.otherConditions || "",
      allergiesList: q.allergiesList || [],
      otherAllergies: q.otherAllergies || "",
      currentMedication: patient?.currentMedication || "",
      pregnancy: q.pregnancy || "",
      lastDentalVisit: q.lastDentalVisit || "",
      brushing: q.brushing || "",
      gumBleeding: q.gumBleeding || "",
      sensitivity: q.sensitivity || "",
      bruxism: q.bruxism || "",
      smoker: q.smoker || "",
      dentalAnxiety: q.dentalAnxiety || "",
      dentalHistory: q.dentalHistory || "",
      identificationDocument: [],
      treatmentConsent: Boolean(q.treatmentConsent),
      privacyConsent: Boolean(patient?.privacyConsent && q.treatmentConsent),
    },
  });

  const gender = form.watch("gender");

  const onSubmit = async (v: Values) => {
    if (!patient) return;
    setIsLoading(true);
    setErrorMessage("");

    let formData: FormData | undefined;
    if (v.identificationDocument && v.identificationDocument.length > 0) {
      formData = new FormData();
      formData.append(
        "blobFile",
        new Blob([v.identificationDocument[0]], {
          type: v.identificationDocument[0].type,
        })
      );
      formData.append("fileName", v.identificationDocument[0].name);
    }

    const allergies = [...v.allergiesList, v.otherAllergies].filter(Boolean);
    const conditions = [...v.conditions, v.otherConditions].filter(Boolean);
    const dentalSummary = [
      line("Dernière visite chez le dentiste", v.lastDentalVisit),
      line("Brossage", v.brushing),
      line("Saignement des gencives", v.gumBleeding),
      line("Sensibilité au chaud / froid", v.sensitivity),
      line("Bruxisme", v.bruxism),
      line("Tabac", v.smoker),
      line("Appréhension des soins", v.dentalAnxiety),
      line("Antécédents dentaires", v.dentalHistory),
    ]
      .filter(Boolean)
      .join("\n");

    const questionnaire = {
      gouvernorat: v.gouvernorat,
      conditions: v.conditions,
      otherConditions: v.otherConditions,
      allergiesList: v.allergiesList,
      otherAllergies: v.otherAllergies,
      pregnancy: v.gender === "Female" ? v.pregnancy : "",
      lastDentalVisit: v.lastDentalVisit,
      brushing: v.brushing,
      gumBleeding: v.gumBleeding,
      sensitivity: v.sensitivity,
      bruxism: v.bruxism,
      smoker: v.smoker,
      dentalAnxiety: v.dentalAnxiety,
      dentalHistory: v.dentalHistory,
      treatmentConsent: v.treatmentConsent,
      consentDate: new Date().toISOString(),
    };

    try {
      const updated = await updatePatient(patient.$id, {
        userId: user.$id,
        name: v.name,
        email: v.email || "",
        phone: v.phone,
        birthDate: new Date(v.birthDate),
        gender: v.gender,
        address: [v.address, v.gouvernorat].filter(Boolean).join(", "),
        occupation: v.occupation || "",
        emergencyContactName: v.emergencyContactName || "",
        emergencyContactNumber: v.emergencyContactNumber || "",
        primaryPhysician: patient.primaryPhysician || Doctors[0].name,
        insuranceProvider: v.insuranceProvider,
        insurancePolicyNumber: v.insurancePolicyNumber || "",
        allergies: allergies.length ? allergies.join(", ") : "Aucune allergie connue",
        currentMedication: v.currentMedication || "",
        pastMedicalHistory: [
          conditions.length ? conditions.join(", ") : "Aucun antécédent signalé",
          questionnaire.pregnancy && questionnaire.pregnancy !== "Non"
            ? questionnaire.pregnancy
            : "",
        ]
          .filter(Boolean)
          .join(" · "),
        familyMedicalHistory: dentalSummary,
        identificationType: v.identificationType,
        identificationNumber: v.identificationNumber || "",
        identificationDocument: formData,
        privacyConsent: v.privacyConsent,
        questionnaire: JSON.stringify(questionnaire),
      });

      if (updated) {
        window.location.assign("/admin");
        return;
      }
      setErrorMessage("Le dossier n’a pas pu être enregistré. Veuillez réessayer.");
    } catch (error) {
      console.log(error);
      setErrorMessage("Le dossier n’a pas pu être enregistré. Veuillez réessayer.");
    }
    setIsLoading(false);
  };

  const onInvalid = () =>
    setErrorMessage("Certains champs sont à corriger (voir les messages en rouge).");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="space-y-8">
        <div className="space-y-3">
          <h1 className="header">Dossier de {patient?.name || user.name}</h1>
          <p className="text-dark-700">
            À compléter avec le patient lors de sa visite. Les champs non
            indispensables peuvent rester vides.
          </p>
        </div>

        {/* 1. IDENTITÉ */}
        <Section step={1} title="Identité et coordonnées">
          <CustomFormField
            fieldType={FormFieldType.INPUT}
            control={form.control}
            name="name"
            label="Nom et prénom"
            iconSrc="/assets/icons/user.svg"
            iconAlt="user"
          />
          <div className="flex flex-col gap-6 xl:flex-row">
            <CustomFormField
              fieldType={FormFieldType.PHONE_INPUT}
              control={form.control}
              name="phone"
              label="Téléphone"
            />
            <CustomFormField
              fieldType={FormFieldType.INPUT}
              control={form.control}
              name="email"
              label="E-mail (facultatif)"
              iconSrc="/assets/icons/email.svg"
              iconAlt="email"
            />
          </div>
          <div className="flex flex-col gap-6 xl:flex-row">
            <CustomFormField
              fieldType={FormFieldType.DATE_PICKER}
              control={form.control}
              name="birthDate"
              label="Date de naissance"
              dateFormat="dd/MM/yyyy"
              maxDate={new Date()}
              showYearDropdown
            />
            <CustomFormField
              fieldType={FormFieldType.SKELETON}
              control={form.control}
              name="gender"
              label="Sexe"
              renderSkeleton={(field) => (
                <FormControl>
                  <Chips
                    options={GenderOptions.map((g) => GenderLabels[g])}
                    value={GenderLabels[field.value]}
                    onChange={(label: string) =>
                      field.onChange(
                        GenderOptions.find((g) => GenderLabels[g] === label) ??
                          field.value
                      )
                    }
                  />
                </FormControl>
              )}
            />
          </div>
          <div className="flex flex-col gap-6 xl:flex-row">
            <CustomFormField
              fieldType={FormFieldType.SELECT}
              control={form.control}
              name="identificationType"
              label="Pièce d’identité"
            >
              {IdentificationTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </CustomFormField>
            <CustomFormField
              fieldType={FormFieldType.INPUT}
              control={form.control}
              name="identificationNumber"
              label="N° CIN / passeport"
              placeholder="08123456"
            />
          </div>
          <div className="flex flex-col gap-6 xl:flex-row">
            <CustomFormField
              fieldType={FormFieldType.INPUT}
              control={form.control}
              name="address"
              label="Adresse"
              placeholder="12 Rue de Marseille"
            />
            <CustomFormField
              fieldType={FormFieldType.SELECT}
              control={form.control}
              name="gouvernorat"
              label="Gouvernorat"
            >
              {Gouvernorats.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </CustomFormField>
          </div>
          <CustomFormField
            fieldType={FormFieldType.INPUT}
            control={form.control}
            name="occupation"
            label="Profession"
            placeholder="Enseignant(e), étudiant(e), retraité(e)…"
          />
          <div className="flex flex-col gap-6 xl:flex-row">
            <CustomFormField
              fieldType={FormFieldType.INPUT}
              control={form.control}
              name="emergencyContactName"
              label="Personne à prévenir (facultatif)"
              placeholder="Nom et lien de parenté"
            />
            <CustomFormField
              fieldType={FormFieldType.PHONE_INPUT}
              control={form.control}
              name="emergencyContactNumber"
              label="Son téléphone"
            />
          </div>
        </Section>

        {/* 2. COUVERTURE SOCIALE */}
        <Section
          step={2}
          title="Couverture sociale"
          hint="Le cabinet est conventionné CNAM."
        >
          <CustomFormField
            fieldType={FormFieldType.SKELETON}
            control={form.control}
            name="insuranceProvider"
            label="Couverture"
            renderSkeleton={(field) => (
              <FormControl>
                <Chips options={CoverageOptions} value={field.value} onChange={field.onChange} />
              </FormControl>
            )}
          />
          <CustomFormField
            fieldType={FormFieldType.INPUT}
            control={form.control}
            name="insurancePolicyNumber"
            label="N° d’assuré social CNAM / n° d’adhérent"
            placeholder="Identifiant unique CNAM"
          />
        </Section>

        {/* 3. QUESTIONNAIRE MÉDICAL */}
        <Section
          step={3}
          title="Questionnaire médical"
          hint="Important pour la sécurité des soins (anesthésie, saignement, prescription)."
        >
          <CustomFormField
            fieldType={FormFieldType.SKELETON}
            control={form.control}
            name="conditions"
            label="Le patient a-t-il l’une de ces maladies ou suit-il l’un de ces traitements ?"
            renderSkeleton={(field) => (
              <FormControl>
                <Chips multiple options={MedicalConditions} value={field.value} onChange={field.onChange} />
              </FormControl>
            )}
          />
          <CustomFormField
            fieldType={FormFieldType.TEXTAREA}
            control={form.control}
            name="otherConditions"
            label="Autres maladies ou opérations"
            placeholder="Ex. : opération du cœur en 2019"
          />
          <CustomFormField
            fieldType={FormFieldType.SKELETON}
            control={form.control}
            name="allergiesList"
            label="Allergies"
            renderSkeleton={(field) => (
              <FormControl>
                <Chips multiple options={AllergyOptions} value={field.value} onChange={field.onChange} />
              </FormControl>
            )}
          />
          <div className="flex flex-col gap-6 xl:flex-row">
            <CustomFormField
              fieldType={FormFieldType.TEXTAREA}
              control={form.control}
              name="otherAllergies"
              label="Autres allergies"
              placeholder="Laisser vide si aucune"
            />
            <CustomFormField
              fieldType={FormFieldType.TEXTAREA}
              control={form.control}
              name="currentMedication"
              label="Médicaments pris actuellement"
              placeholder="Nom et dose, ex. : Glucophage 850 mg"
            />
          </div>
          {gender === "Female" && (
            <CustomFormField
              fieldType={FormFieldType.SKELETON}
              control={form.control}
              name="pregnancy"
              label="Grossesse / allaitement"
              renderSkeleton={(field) => (
                <FormControl>
                  <Chips options={PregnancyOptions} value={field.value} onChange={field.onChange} />
                </FormControl>
              )}
            />
          )}
        </Section>

        {/* 4. SANTÉ BUCCO-DENTAIRE */}
        <Section step={4} title="Santé bucco-dentaire">
          {(
            [
              ["lastDentalVisit", "Dernière visite chez un dentiste", LastVisitOptions],
              ["brushing", "Brossage des dents", BrushingOptions],
              ["gumBleeding", "Saignement des gencives au brossage", YesNo],
              ["sensitivity", "Sensibilité au chaud ou au froid", YesNo],
              ["bruxism", "Serre ou grince des dents (bruxisme)", YesNoUnknown],
              ["smoker", "Tabac", SmokerOptions],
              ["dentalAnxiety", "Appréhension des soins dentaires", AnxietyOptions],
            ] as const
          ).map(([name, label, options]) => (
            <CustomFormField
              key={name}
              fieldType={FormFieldType.SKELETON}
              control={form.control}
              name={name}
              label={label}
              renderSkeleton={(field) => (
                <FormControl>
                  <Chips options={[...options]} value={field.value} onChange={field.onChange} />
                </FormControl>
              )}
            />
          ))}
          <CustomFormField
            fieldType={FormFieldType.TEXTAREA}
            control={form.control}
            name="dentalHistory"
            label="Antécédents dentaires"
            placeholder="Implants, appareil orthodontique, prothèse, extractions, dévitalisations…"
          />
        </Section>

        {/* 5. DOCUMENT + CONSENTEMENT */}
        <Section step={5} title="Pièce d’identité et consentement">
          <CustomFormField
            fieldType={FormFieldType.SKELETON}
            control={form.control}
            name="identificationDocument"
            label="Photo ou scan de la pièce d’identité / carte CNAM (facultatif)"
            renderSkeleton={(field) => (
              <FormControl>
                <FileUploader files={field.value} onChange={field.onChange} />
              </FormControl>
            )}
          />
          <CustomFormField
            fieldType={FormFieldType.CHECKBOX}
            control={form.control}
            name="treatmentConsent"
            label="Le patient (ou son représentant légal s’il est mineur) consent aux soins dentaires après avoir reçu les explications nécessaires."
          />
          <CustomFormField
            fieldType={FormFieldType.CHECKBOX}
            control={form.control}
            name="privacyConsent"
            label="Le patient a été informé que ses données personnelles et de santé sont traitées par le cabinet, conformément à la loi organique n° 2004-63 sur la protection des données à caractère personnel."
          />
        </Section>

        {errorMessage && <p className="shad-error text-14-regular">{errorMessage}</p>}

        <SubmitButton isLoading={isLoading}>Enregistrer le dossier</SubmitButton>
      </form>
    </Form>
  );
};
