// All information about the dental practice, in one place.
// Edit this file to update what patients see across the app.
export const Clinic = {
  name: "Cabinet Dentaire Dr Mejri",
  shortName: "Dr Mejri",
  doctorName: "Mokbel Mejri",
  title: "Médecin dentiste",
  tagline: "Implantologie · Esthétique dentaire · Soins dentaires",
  address: "36 Rue Salah Jabla, 1er étage",
  center: "Centre Médical El Omrane Supérieur",
  city: "Tunis 1091, Tunisie",
  phone: "+216 97 074 307",
  phoneHref: "tel:+21697074307",
  email: "dr.mejrimokbel@gmail.com",
  languages: "Français · Anglais",
  cnam: true,
  rating: { score: "5.0", count: 13, source: "Google" },
  mapsUrl:
    "https://maps.app.goo.gl/R79tHMmqq5VLE62t9",
  // Embedded map (no API key needed)
  mapEmbedUrl:
    "https://maps.google.com/maps?q=Cabinet%20Dentaire%20Dr%20Mejri%20Mokbel%4036.8397596,10.1287711&z=17&hl=fr&output=embed",
  coordinates: { lat: 36.8397596, lng: 10.1287711 },
  // Horaires (annuaire Tabibi). 0 = dimanche ... 6 = samedi.
  hours: [
    { label: "Lun – Ven", value: "09h00–13h00 · 15h00–19h00" },
    { label: "Samedi", value: "09h00–13h00" },
    { label: "Dimanche", value: "Fermé" },
  ],
  openingSlots: {
    1: [[9, 13], [15, 19]],
    2: [[9, 13], [15, 19]],
    3: [[9, 13], [15, 19]],
    4: [[9, 13], [15, 19]],
    5: [[9, 13], [15, 19]],
    6: [[9, 13]],
  } as Record<number, [number, number][]>,
};

export const DentalServices = [
  {
    category: "Implantologie",
    items: [
      "Implants dentaires",
      "Implantation immédiate",
      "Couronnes sur implants",
      "Bridges sur implants",
      "Greffe osseuse",
      "Réhabilitation complète",
    ],
  },
  {
    category: "Esthétique dentaire",
    items: [
      "Blanchiment dentaire",
      "Facettes dentaires",
      "Couronnes et bridges en zircone",
      "Traitement du sourire gingival",
      "Dépigmentation gingivale",
      "Amélioration du sourire",
    ],
  },
  {
    category: "Soins dentaires",
    items: [
      "Consultation / contrôle",
      "Détartrage",
      "Soin de carie",
      "Dévitalisation (traitement de canal)",
      "Extraction dentaire",
      "Traitement des gencives / parodontie",
    ],
  },
  {
    category: "Orthodontie et prothèses",
    items: [
      "Aligneurs transparents",
      "Couronnes dentaires",
      "Inlays / onlays",
      "Prothèse amovible",
      "Prothèse complète",
    ],
  },
  {
    category: "Autre",
    items: ["Urgence / douleur dentaire", "Autre (préciser dans les remarques)"],
  },
];

export const HighlightServices = [
  "Implants dentaires",
  "Blanchiment",
  "Facettes",
  "Aligneurs transparents",
  "Dévitalisation",
  "Détartrage",
];

// Is this date/time inside the practice's opening hours?
export const isOpenAt = (date: Date) => {
  const slots = Clinic.openingSlots[date.getDay()];
  if (!slots) return false;
  const h = date.getHours() + date.getMinutes() / 60;
  return slots.some(([start, end]) => h >= start && h < end);
};

// Is the practice open on this day at all?
export const isOpenDay = (date: Date) => Boolean(Clinic.openingSlots[date.getDay()]);

// Next bookable 30-minute slot from now.
export const nextOpenSlot = (from: Date = new Date()) => {
  const d = new Date(from);
  d.setSeconds(0, 0);
  d.setMinutes(d.getMinutes() < 30 ? 30 : 60);
  for (let i = 0; i < 24 * 2 * 14; i++) {
    if (isOpenAt(d)) return d;
    d.setMinutes(d.getMinutes() + 30);
  }
  return d;
};

// Photos du cabinet: put the files in public/assets/images/cabinet/
// and add one line per photo here.
export const CabinetPhotos = [
  {
    src: "/assets/images/cabinet/cabinet-1.jpg",
    alt: "Salle de soins du Cabinet Dentaire Dr Mejri",
    width: 960,
    height: 719,
  },
];
