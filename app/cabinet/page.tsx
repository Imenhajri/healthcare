import { redirect } from "next/navigation";

// The practice page is now the home page.
export default function CabinetRedirect() {
  redirect("/");
}
