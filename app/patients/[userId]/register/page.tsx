import { redirect } from "next/navigation";

// Patients no longer fill in their file themselves:
// Dr Mejri completes it from the dashboard during the visit.
export default function RegisterRedirect() {
  redirect("/rendez-vous");
}
