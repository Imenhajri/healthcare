import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { CabinetPhotos, Clinic, HighlightServices } from "@/constants/clinic";

const TOOTH =
  "M7 3c-2.5 0-4 2-4 4.5 0 2 .7 3.3 1.3 4.6.6 1.4.8 3 1.1 5 .3 2 .8 4.4 2.1 4.4 1.4 0 1.6-2.4 2-4.2.3-1.3.9-2.1 2.5-2.1s2.2.8 2.5 2.1c.4 1.8.6 4.2 2 4.2 1.3 0 1.8-2.4 2.1-4.4.3-2 .5-3.6 1.1-5 .6-1.3 1.3-2.6 1.3-4.6C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z";

// Right-hand information panel shown on the patient pages.
// "compact" hides the longer sections for narrower layouts.
export const ClinicPanel = ({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) => {
  return (
    <aside
      className={`clinic-panel remove-scrollbar relative hidden h-full flex-col overflow-y-auto md:flex ${className}`}
    >
      {/* decorative background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-24 -top-24 size-[420px] rounded-full bg-teal-400/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 size-[380px] rounded-full bg-cyan-600/25 blur-3xl" />
        <svg
          viewBox="0 0 24 24"
          className="absolute -bottom-10 -right-10 size-[340px] text-white/[0.04]"
          aria-hidden
        >
          <path d={TOOTH} fill="currentColor" />
        </svg>
      </div>

      <div className="relative z-10 flex flex-1 flex-col gap-8 p-10 xl:p-14">
        {/* Photo du cabinet */}
        {CabinetPhotos[0] && (
          <Link
            href="/"
            className="group relative block overflow-hidden rounded-2xl ring-1 ring-white/15"
          >
            <Image
              src={CabinetPhotos[0].src}
              alt={CabinetPhotos[0].alt}
              width={CabinetPhotos[0].width}
              height={CabinetPhotos[0].height}
              className={`w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                compact ? "h-36" : "h-48 xl:h-56"
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 text-sm font-semibold text-white">
              Découvrir le cabinet
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        )}

        {/* Doctor */}
        <div className="flex items-center gap-4">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur">
            <svg viewBox="0 0 24 24" className="size-9 text-white" aria-hidden>
              <path d={TOOTH} fill="currentColor" />
            </svg>
          </div>
          <div>
            <p className="text-12-semibold uppercase tracking-[0.2em] text-teal-200/80">
              {Clinic.title}
            </p>
            <h2 className="text-24-bold text-white">Dr {Clinic.doctorName}</h2>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-32-bold leading-tight text-white xl:text-36-bold">
            Un sourire confiant,
            <br />
            <span className="text-teal-300">entre des mains expertes.</span>
          </h3>
          <p className="text-16-regular max-w-md text-teal-50/80">
            {Clinic.tagline}
          </p>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap gap-3">
          <span className="clinic-badge">
            <Star className="size-4 fill-amber-300 text-amber-300" />
            {Clinic.rating.score} · {Clinic.rating.count} avis {Clinic.rating.source}
          </span>
          {Clinic.cnam && (
            <span className="clinic-badge">
              <ShieldCheck className="size-4 text-teal-300" />
              CNAM conventionné
            </span>
          )}
          <span className="clinic-badge">{Clinic.languages}</span>
        </div>

        {!compact && (
          <div className="space-y-3">
            <p className="text-12-semibold uppercase tracking-[0.2em] text-teal-200/70">
              Soins
            </p>
            <div className="flex flex-wrap gap-2">
              {HighlightServices.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-white/10 px-3 py-1.5 text-sm text-white/90 ring-1 ring-white/10"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Practical info */}
        <div className="mt-auto grid gap-4 rounded-2xl bg-black/20 p-6 ring-1 ring-white/10 backdrop-blur">
          <div className="flex gap-3">
            <Clock className="mt-0.5 size-5 shrink-0 text-teal-300" />
            <div className="w-full space-y-1">
              {Clinic.hours.map((h) => (
                <div
                  key={h.label}
                  className="flex justify-between gap-4 text-sm text-white/85"
                >
                  <span className="text-white/60">{h.label}</span>
                  <span className="text-right">{h.value}</span>
                </div>
              ))}
            </div>
          </div>

          <a
            href={Clinic.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="flex gap-3 text-sm text-white/85 hover:text-white"
          >
            <MapPin className="mt-0.5 size-5 shrink-0 text-teal-300" />
            <span>
              {Clinic.address}
              <br />
              {Clinic.center}, {Clinic.city}
            </span>
          </a>

          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <a
              href={Clinic.phoneHref}
              className="flex items-center gap-3 text-sm font-semibold text-white hover:text-teal-200"
            >
              <Phone className="size-5 text-teal-300" />
              {Clinic.phone}
            </a>
            {!compact && (
              <a
                href={`mailto:${Clinic.email}`}
                className="flex items-center gap-3 text-sm text-white/85 hover:text-white"
              >
                <Mail className="size-5 text-teal-300" />
                {Clinic.email}
              </a>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};
