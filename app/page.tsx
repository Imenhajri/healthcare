import {
  ArrowRight,
  Clock,
  Lock,
  Mail,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Smile,
  Wrench,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import {
  CabinetPhotos,
  Clinic,
  DentalServices,
} from "@/constants/clinic";
import { GoogleReviews } from "@/constants/reviews";

export const metadata: Metadata = {
  title: "Cabinet Dentaire Dr Mejri · Dentiste à El Omrane Supérieur, Tunis",
  description:
    "Photos du cabinet, soins proposés, avis des patients, horaires et accès du Cabinet Dentaire Dr Mokbel Mejri à El Omrane Supérieur, Tunis.",
};

const categoryIcons = [Wrench, Sparkles, Stethoscope, Smile, Phone];

const Stars = ({ value, size = "size-4" }: { value: number; size?: string }) => (
  <div className="flex gap-0.5" aria-label={`${value} sur 5`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <Star
        key={i}
        className={`${size} ${
          i <= Math.round(value)
            ? "fill-amber-300 text-amber-300"
            : "text-dark-500"
        }`}
      />
    ))}
  </div>
);

const SectionTitle = ({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text?: string;
}) => (
  <div className="mb-10 max-w-2xl space-y-3">
    <p className="text-12-semibold uppercase tracking-[0.25em] text-teal-300">
      {eyebrow}
    </p>
    <h2 className="text-32-bold text-white md:text-36-bold">{title}</h2>
    {text && <p className="text-16-regular text-dark-700">{text}</p>}
  </div>
);

const HomePage = () => {
  const [mainPhoto, ...otherPhotos] = CabinetPhotos;

  return (
    <div className="min-h-screen bg-dark-300 text-white">
      {/* NAV */}
      <header className="sticky top-0 z-30 border-b border-white/5 bg-dark-300/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-[5%] py-4 xl:px-6">
          <Link href="/">
            <Image
              src="/assets/icons/logo-full.svg"
              width={232}
              height={40}
              alt={Clinic.name}
              className="h-9 w-fit"
            />
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-dark-700 lg:flex">
            <a href="#photos" className="hover:text-white">Le cabinet</a>
            <a href="#soins" className="hover:text-white">Soins</a>
            <a href="#avis" className="hover:text-white">Avis</a>
            <a href="#acces" className="hover:text-white">Accès &amp; horaires</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-lg border border-dark-500 px-4 py-2.5 text-sm font-medium text-dark-700 transition-colors hover:border-teal-400 hover:text-white"
            >
              <Lock className="size-4" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
            <Link
              href="/rendez-vous"
              className="shad-primary-btn inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
            >
              Prendre rendez-vous
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute -right-40 -top-40 size-[560px] rounded-full bg-teal-500/15 blur-3xl" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-[5%] py-16 lg:grid-cols-2 lg:py-24 xl:px-6">
            <div className="relative space-y-7">
              <p className="text-12-semibold uppercase tracking-[0.25em] text-teal-300">
                {Clinic.title} · El Omrane Supérieur, Tunis
              </p>
              <h1 className="text-4xl font-bold leading-tight md:text-5xl">
                Dr {Clinic.doctorName}
                <span className="mt-2 block text-teal-300">
                  Votre sourire, notre priorité.
                </span>
              </h1>
              <p className="max-w-xl text-lg text-dark-700">
                Implantologie, esthétique dentaire et soins pour toute la
                famille, dans un cabinet moderne au cœur d&apos;El Omrane
                Supérieur.
              </p>

              <div className="flex flex-wrap gap-3">
                <span className="clinic-badge">
                  <Star className="size-4 fill-amber-300 text-amber-300" />
                  {Clinic.rating.score} · {Clinic.rating.count} avis Google
                </span>
                {Clinic.cnam && (
                  <span className="clinic-badge">
                    <ShieldCheck className="size-4 text-teal-300" />
                    Conventionné CNAM
                  </span>
                )}
                <span className="clinic-badge">{Clinic.languages}</span>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/rendez-vous"
                  className="shad-primary-btn inline-flex items-center gap-2 rounded-lg px-6 py-3 font-semibold"
                >
                  Prendre rendez-vous <ArrowRight className="size-4" />
                </Link>
                <a
                  href={Clinic.phoneHref}
                  className="inline-flex items-center gap-2 rounded-lg border border-dark-500 px-6 py-3 font-semibold text-white hover:border-teal-400"
                >
                  <Phone className="size-4 text-teal-300" /> {Clinic.phone}
                </a>
              </div>
            </div>

            {mainPhoto && (
              <div className="relative">
                <div className="absolute -inset-3 rounded-[28px] bg-gradient-to-br from-teal-400/30 to-cyan-700/10 blur-xl" />
                <Image
                  src={mainPhoto.src}
                  alt={mainPhoto.alt}
                  width={mainPhoto.width}
                  height={mainPhoto.height}
                  priority
                  className="relative aspect-[4/3] w-full rounded-3xl object-cover ring-1 ring-white/10"
                />
                <div className="absolute bottom-5 left-5 rounded-2xl bg-dark-300/80 px-5 py-3 text-sm ring-1 ring-white/10 backdrop-blur">
                  <p className="font-semibold">{Clinic.center}</p>
                  <p className="text-dark-700">{Clinic.address}</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* PHOTOS */}
        <section id="photos" className="mx-auto max-w-7xl scroll-mt-24 px-[5%] py-16 xl:px-6">
          <SectionTitle
            eyebrow="Photos du cabinet"
            title="Un cabinet moderne et lumineux"
            text="Un espace pensé pour votre confort et votre sécurité, avec un équipement récent et une hygiène rigoureuse."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CabinetPhotos.map((photo, i) => (
              <figure
                key={photo.src}
                className={`group relative overflow-hidden rounded-2xl ring-1 ring-white/10 ${
                  i === 0 ? "sm:col-span-2 lg:row-span-2" : ""
                }`}
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  className="size-full min-h-[260px] object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-sm text-white/90">
                  {photo.alt}
                </figcaption>
              </figure>
            ))}
            {otherPhotos.length === 0 && (
              <div className="flex min-h-[260px] flex-col justify-center gap-4 rounded-2xl bg-gradient-to-br from-teal-900/40 to-dark-400 p-8 ring-1 ring-white/10">
                <ShieldCheck className="size-8 text-teal-300" />
                <p className="text-18-bold">Hygiène et stérilisation</p>
                <p className="text-dark-700">
                  Matériel stérilisé à chaque patient et protocoles d&apos;hygiène
                  stricts, pour des soins en toute sérénité.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* SOINS */}
        <section id="soins" className="scroll-mt-24 bg-dark-200/60 py-16">
          <div className="mx-auto max-w-7xl px-[5%] xl:px-6">
            <SectionTitle
              eyebrow="Nos soins"
              title="Des soins complets pour toute la famille"
              text="Du simple contrôle à la réhabilitation complète, le Dr Mejri vous accompagne à chaque étape."
            />
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {DentalServices.filter((g) => g.category !== "Autre").map(
                (group, i) => {
                  const Icon = categoryIcons[i] ?? Sparkles;
                  return (
                    <div
                      key={group.category}
                      className="rounded-2xl bg-dark-400 p-6 ring-1 ring-white/5 transition hover:ring-teal-400/40"
                    >
                      <div className="mb-5 flex size-12 items-center justify-center rounded-xl bg-teal-500/15">
                        <Icon className="size-6 text-teal-300" />
                      </div>
                      <h3 className="text-18-bold mb-4">{group.category}</h3>
                      <ul className="space-y-2 text-sm text-dark-700">
                        {group.items.map((item) => (
                          <li key={item} className="flex gap-2">
                            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-teal-400" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </section>

        {/* AVIS */}
        <section id="avis" className="mx-auto max-w-7xl scroll-mt-24 px-[5%] py-16 xl:px-6">
          <SectionTitle
            eyebrow="Avis des patients"
            title="Ce que disent nos patients"
          />

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="flex flex-col justify-between gap-6 rounded-2xl bg-gradient-to-br from-teal-900/50 to-dark-400 p-8 ring-1 ring-white/10">
              <div className="space-y-3">
                <p className="text-sm text-dark-700">Note Google</p>
                <p className="text-6xl font-bold">{Clinic.rating.score}</p>
                <Stars value={Number(Clinic.rating.score)} size="size-6" />
                <p className="text-dark-700">
                  Basée sur {Clinic.rating.count} avis Google
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <a
                  href={Clinic.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="shad-primary-btn inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold"
                >
                  Voir tous les avis sur Google
                </a>
                <a
                  href={Clinic.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center rounded-lg border border-dark-500 px-5 py-3 text-sm font-semibold hover:border-teal-400"
                >
                  Laisser un avis
                </a>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-2">
              {GoogleReviews.map((review) => (
                <article
                  key={review.author + review.date}
                  className="flex flex-col gap-4 rounded-2xl bg-dark-400 p-6 ring-1 ring-white/5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-full bg-teal-500/20 font-bold text-teal-200">
                      {review.author.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold">{review.author}</p>
                      <p className="text-xs text-dark-600">{review.date} · Google</p>
                    </div>
                  </div>
                  <Stars value={review.rating} />
                  <p className="text-sm leading-relaxed text-dark-700">
                    {review.text}
                  </p>
                </article>
              ))}

              {GoogleReviews.length === 0 &&
                [
                  "Professionnalisme et compétence",
                  "Cabinet moderne et matériel impeccable",
                  "Accueil chaleureux",
                  "Rendez-vous ponctuels",
                ].map((theme) => (
                  <div
                    key={theme}
                    className="flex items-center gap-4 rounded-2xl bg-dark-400 p-6 ring-1 ring-white/5"
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-teal-500/15">
                      <Star className="size-5 fill-amber-300 text-amber-300" />
                    </div>
                    <div>
                      <p className="font-semibold">{theme}</p>
                      <p className="text-xs text-dark-600">
                        Point souvent cité dans les avis Google
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </section>

        {/* ACCES */}
        <section id="acces" className="scroll-mt-24 bg-dark-200/60 py-16">
          <div className="mx-auto max-w-7xl px-[5%] xl:px-6">
            <SectionTitle
              eyebrow="Accès & horaires"
              title="Nous trouver"
              text={`${Clinic.center}, au 1er étage.`}
            />
            <div className="grid gap-6 lg:grid-cols-5">
              <div className="overflow-hidden rounded-2xl ring-1 ring-white/10 lg:col-span-3">
                <iframe
                  title={`Carte : ${Clinic.name}`}
                  src={Clinic.mapEmbedUrl}
                  className="h-[380px] w-full lg:h-full lg:min-h-[420px]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>

              <div className="flex flex-col gap-6 rounded-2xl bg-dark-400 p-8 ring-1 ring-white/5 lg:col-span-2">
                <div className="flex gap-4">
                  <MapPin className="mt-1 size-5 shrink-0 text-teal-300" />
                  <div>
                    <p className="font-semibold">{Clinic.address}</p>
                    <p className="text-dark-700">
                      {Clinic.center}
                      <br />
                      {Clinic.city}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Clock className="mt-1 size-5 shrink-0 text-teal-300" />
                  <div className="w-full space-y-2">
                    {Clinic.hours.map((h) => (
                      <div key={h.label} className="flex justify-between gap-4 text-sm">
                        <span className="text-dark-700">{h.label}</span>
                        <span className="text-right font-medium">{h.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <a href={Clinic.phoneHref} className="flex items-center gap-4 font-semibold hover:text-teal-200">
                  <Phone className="size-5 text-teal-300" /> {Clinic.phone}
                </a>
                <a href={`mailto:${Clinic.email}`} className="flex items-center gap-4 text-dark-700 hover:text-white">
                  <Mail className="size-5 text-teal-300" /> {Clinic.email}
                </a>

                <div className="mt-auto flex flex-wrap gap-3 pt-2">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${Clinic.coordinates.lat},${Clinic.coordinates.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-dark-500 px-5 py-3 text-sm font-semibold hover:border-teal-400"
                  >
                    <Navigation className="size-4 text-teal-300" /> Itinéraire
                  </a>
                  <Link
                    href="/rendez-vous"
                    className="shad-primary-btn inline-flex flex-1 items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold"
                  >
                    Prendre rendez-vous
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-[5%] py-8 text-sm text-dark-600 md:flex-row md:items-center md:justify-between xl:px-6">
          <p>© 2026 {Clinic.name} · {Clinic.center}, {Clinic.city}</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
