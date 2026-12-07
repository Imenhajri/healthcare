import Image from "next/image";
import Link from "next/link";

import { LogoutButton } from "@/components/LogoutButton";
import { StatCard } from "@/components/StatCard";
import { columns } from "@/components/table/columns";
import { DataTable } from "@/components/table/DataTable";
import { redirect } from "next/navigation";

import { isAdmin } from "@/lib/auth/require-admin";
import { loadAppointments } from "@/lib/data/admin";

// Always render on request (reads the login cookie)
export const dynamic = "force-dynamic";

const AdminPage = async () => {
  if (!(await isAdmin())) redirect("/admin/login");
  const appointments = await loadAppointments();

  return (
    <div className="mx-auto flex max-w-7xl flex-col space-y-14">
      <header className="admin-header">
        <Link href="/" className="cursor-pointer">
          <Image
            src="/assets/icons/logo-full.svg"
            height={32}
            width={162}
            alt="Cabinet Dentaire Dr Mejri"
            className="h-8 w-fit"
          />
        </Link>

        <div className="flex items-center gap-6">
          <p className="text-16-semibold">Admin</p>
          <LogoutButton />
        </div>
      </header>

      <main className="admin-main">
        <section className="w-full space-y-4">
          <h1 className="header">Bonjour, Dr Mejri 👋</h1>
          <p className="text-dark-700">
            Voici les demandes de rendez-vous de vos patients. Confirmez-les ou annulez-les ci-dessous.
          </p>
        </section>

        <section className="admin-stat">
          <StatCard
            type="appointments"
            count={appointments.scheduledCount}
            label="Rendez-vous confirmés"
            icon={"/assets/icons/appointments.svg"}
          />
          <StatCard
            type="pending"
            count={appointments.pendingCount}
            label="Demandes en attente"
            icon={"/assets/icons/pending.svg"}
          />
          <StatCard
            type="cancelled"
            count={appointments.cancelledCount}
            label="Rendez-vous annulés"
            icon={"/assets/icons/cancelled.svg"}
          />
        </section>

        <DataTable columns={columns} data={appointments.documents} />
      </main>
    </div>
  );
};

export default AdminPage;
