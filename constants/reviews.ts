// Avis Google du cabinet.
// Copy real reviews from Google Maps (https://maps.app.goo.gl/R79tHMmqq5VLE62t9)
// exactly as they appear, one block per review. Never invent reviews.
//
// Example of the format:
// {
//   author: "Prénom N.",
//   rating: 5,
//   date: "il y a 2 mois",
//   text: "Le texte de l'avis, copié tel quel depuis Google.",
// },

export type GoogleReview = {
  author: string;
  rating: number;
  date: string;
  text: string;
};

export const GoogleReviews: GoogleReview[] = [];
