"use client";

import { Lock, Mail } from "lucide-react";
import { useState } from "react";

import { login } from "@/lib/actions/auth.actions";

export const AdminLoginForm = ({ next }: { next?: string }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const result = await login(email, password);
    if (result?.ok) {
      // Full page load so the new session cookie is used right away.
      // Only allow redirects inside the admin area.
      window.location.assign(
        next && next.startsWith("/admin") && !next.startsWith("/admin/login")
          ? next
          : "/admin"
      );
      return;
    }

    setError(result?.error || "Connexion impossible.");
    setPassword("");
    setIsLoading(false);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="email" className="shad-input-label">
          E-mail
        </label>
        <div className="flex items-center rounded-md border border-dark-500 bg-dark-400 focus-within:border-teal-400">
          <Mail className="ml-3 size-5 text-dark-600" />
          <input
            id="email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11 w-full bg-transparent px-3 text-sm text-white outline-none placeholder:text-dark-600"
            placeholder="dr.mejrimokbel@gmail.com"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="shad-input-label">
          Mot de passe
        </label>
        <div className="flex items-center rounded-md border border-dark-500 bg-dark-400 focus-within:border-teal-400">
          <Lock className="ml-3 size-5 text-dark-600" />
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-11 w-full bg-transparent px-3 text-sm text-white outline-none placeholder:text-dark-600"
            placeholder="••••••••••"
          />
        </div>
      </div>

      {error && <p className="shad-error text-14-regular">{error}</p>}

      <button
        type="submit"
        disabled={isLoading}
        className="shad-primary-btn h-11 w-full rounded-md font-semibold disabled:opacity-60"
      >
        {isLoading ? "Connexion..." : "Se connecter"}
      </button>
    </form>
  );
};
