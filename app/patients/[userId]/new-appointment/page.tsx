import { redirect } from "next/navigation";

// Booking now happens on the single /rendez-vous form.
export default function NewAppointmentRedirect() {
  redirect("/rendez-vous");
}
