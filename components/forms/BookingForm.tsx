"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Form } from "@/components/ui/form";
import {
  SelectGroup,
  SelectItem,
  SelectLabel,
} from "@/components/ui/select";
import {
  DentalServices,
  isOpenAt,
  isOpenDay,
  nextOpenSlot,
} from "@/constants/clinic";
import { requestAppointment } from "@/lib/actions/booking.actions";
import { BookingFormValidation } from "@/lib/validation";

import "react-datepicker/dist/react-datepicker.css";
import "react-phone-number-input/style.css";
import CustomFormField, { FormFieldType } from "../CustomFormField";
import SubmitButton from "../SubmitButton";

// The only form a patient fills in: who they are, why and when.
// Dr Mejri completes the full patient file at the practice.
export const BookingForm = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const form = useForm<z.infer<typeof BookingFormValidation>>({
    resolver: zodResolver(BookingFormValidation),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      reason: "",
      schedule: nextOpenSlot(),
      note: "",
      consent: false,
    },
  });

  const onSubmit = async (values: z.infer<typeof BookingFormValidation>) => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const result = await requestAppointment({
        name: values.name,
        phone: values.phone,
        email: values.email,
        reason: values.reason,
        schedule: new Date(values.schedule),
        note: values.note,
      });

      if (result && "appointmentId" in result) {
        router.push(
          `/patients/${result.userId}/new-appointment/success?appointmentId=${result.appointmentId}`
        );
        return;
      }

      setErrorMessage(
        result?.error || "Une erreur est survenue. Veuillez réessayer."
      );
    } catch (error) {
      console.log(error);
      setErrorMessage("Une erreur est survenue. Veuillez réessayer.");
    }

    setIsLoading(false);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 space-y-6">
        <section className="mb-10 space-y-4">
          <h1 className="header">Prendre rendez-vous 🦷</h1>
          <p className="text-dark-700">
            Remplissez ce court formulaire. Le cabinet vous confirmera le
            rendez-vous par SMS. Votre dossier sera complété avec le Dr Mejri
            lors de votre visite.
          </p>
        </section>

        <div className="space-y-1">
          <p className="text-12-semibold uppercase tracking-[0.2em] text-teal-300">
            1 · Vos coordonnées
          </p>
        </div>

        <CustomFormField
          fieldType={FormFieldType.INPUT}
          control={form.control}
          name="name"
          label="Nom et prénom"
          placeholder="Ahmed Ben Ali"
          iconSrc="/assets/icons/user.svg"
          iconAlt="user"
        />

        <div className="flex flex-col gap-6 xl:flex-row">
          <CustomFormField
            fieldType={FormFieldType.PHONE_INPUT}
            control={form.control}
            name="phone"
            label="Téléphone (pour la confirmation SMS)"
            placeholder="20 123 456"
          />
          <CustomFormField
            fieldType={FormFieldType.INPUT}
            control={form.control}
            name="email"
            label="E-mail (facultatif)"
            placeholder="ahmed.benali@gmail.com"
            iconSrc="/assets/icons/email.svg"
            iconAlt="email"
          />
        </div>

        <div className="space-y-1 pt-4">
          <p className="text-12-semibold uppercase tracking-[0.2em] text-teal-300">
            2 · Votre rendez-vous
          </p>
        </div>

        <CustomFormField
          fieldType={FormFieldType.SELECT}
          control={form.control}
          name="reason"
          label="Motif de consultation"
          placeholder="Pour quel soin venez-vous ?"
        >
          {DentalServices.map((group) => (
            <SelectGroup key={group.category}>
              <SelectLabel className="px-2 pt-3 text-xs uppercase tracking-wider text-teal-300">
                {group.category}
              </SelectLabel>
              {group.items.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </CustomFormField>

        <CustomFormField
          fieldType={FormFieldType.DATE_PICKER}
          control={form.control}
          name="schedule"
          label="Date et heure souhaitées"
          showTimeSelect
          dateFormat="EEEE dd/MM/yyyy  ·  HH:mm"
          minDate={new Date()}
          filterDate={isOpenDay}
          filterTime={(time) => isOpenAt(time) && time > new Date()}
        />

        <CustomFormField
          fieldType={FormFieldType.TEXTAREA}
          control={form.control}
          name="note"
          label="Remarques (facultatif)"
          placeholder="Ex. : dent sensible en haut à gauche, je préfère l’après-midi"
        />

        <CustomFormField
          fieldType={FormFieldType.CHECKBOX}
          control={form.control}
          name="consent"
          label="J’accepte que le cabinet utilise ces informations pour gérer mon rendez-vous et me contacter."
        />

        {errorMessage && (
          <p className="shad-error text-14-regular">{errorMessage}</p>
        )}

        <SubmitButton isLoading={isLoading} className="shad-primary-btn w-full">
          Envoyer ma demande
        </SubmitButton>
      </form>
    </Form>
  );
};
