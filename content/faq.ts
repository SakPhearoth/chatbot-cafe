// The approved answers. PLACEHOLDER: policies, seating and payment details are invented.
// The hours, the Cozy Bun price and the lists of drinks are filled in from the menu and opening hours.

export type FaqGroup = {
  slug: string;
  name: string;
  questions: { question: string; answer: string }[];
};

export type LiveDetails = {
  hours: string;
  /** Missing while the Cozy Bun is hidden from the menu. */
  signaturePrice?: string;
  /** Such as "Espresso and Black Tea", or empty when there are none. */
  caffeineFreeDrinks: string;
  milkFreeDrinks: string;
};

export const faq = ({ hours, signaturePrice, caffeineFreeDrinks, milkFreeDrinks }: LiveDetails): FaqGroup[] => [
  {
    slug: "visiting",
    name: "Visiting",
    questions: [
      { question: "When are you open?", answer: hours },
      { question: "Where are you?", answer: "In Phnom Penh, Cambodia." },
      { question: "Do I need to book a table?", answer: "No. We don’t take bookings, so just walk in." },
      { question: "Is there a toilet?", answer: "Yes, on the ground floor. It is free for customers." },
    ],
  },
  {
    slug: "working-and-studying",
    name: "Working and studying",
    questions: [
      { question: "Is the Wi-Fi free?", answer: "Yes. Ask at the counter for the password." },
      {
        question: "Are there power sockets?",
        answer: "Yes, along the window bar and the back wall. Most seats have one nearby.",
      },
      {
        question: "Can I work here all day?",
        answer: "Yes, you’re welcome to stay. When it’s busy, please share the larger tables.",
      },
      { question: "Is there a quiet area?", answer: "The corner at the back is usually the quietest spot." },
    ],
  },
  {
    slug: "food-and-drinks",
    name: "Food and drinks",
    questions: [
      {
        question: "What is your signature item?",
        answer: `The Cozy Bun, a soft milk bun filled with vanilla custard${signaturePrice ? `, for ${signaturePrice}` : ""}.`,
      },
      {
        question: "Do you have drinks without caffeine?",
        answer: caffeineFreeDrinks ? `Yes: ${caffeineFreeDrinks}.` : "Not at the moment.",
      },
      {
        question: "Do you have drinks without milk?",
        answer: milkFreeDrinks
          ? `Yes. ${milkFreeDrinks} have no milk in their ingredients. If you have an allergy, please check with our staff.`
          : "Not at the moment.",
      },
      {
        question: "I have a food allergy. What can I have?",
        answer:
          "Each menu item lists its ingredients and allergens. Our kitchen handles wheat, milk, egg, soy, nuts and coconut, so please ask our staff before you order.",
      },
    ],
  },
  {
    slug: "paying-and-ordering",
    name: "Paying and ordering",
    questions: [
      { question: "How can I pay?", answer: "With cash in US dollars or riel, by card, or by KHQR." },
      {
        question: "Can I order online?",
        answer: "Not at the moment. You can see the full menu here and order at the counter.",
      },
    ],
  },
];
