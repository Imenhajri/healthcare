"use client";

import { logout } from "@/lib/actions/auth.actions";

export const LogoutButton = () => {
  const handleLogout = async () => {
    await logout();
    window.location.assign("/admin/login");
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="text-14-medium rounded-lg border border-dark-500 px-4 py-2 text-dark-700 transition-colors hover:border-red-500 hover:text-red-500"
    >
      Déconnexion
    </button>
  );
};
