// The approved answers. PLACEHOLDER: policies, seating and payment details are invented.
// The tests check the hours, the Cozy Bun price, the milk-free drinks and the allergens here against the rest of the site.

export type FaqGroup = {
  slug: string;
  name: string;
  questions: { question: string; answer: string }[];
};

export const faq: FaqGroup[] = [
  {
    slug: "visiting",
    name: "Visiting",
    questions: [
      { question: "When are you open?", answer: "Every day, Monday to Sunday, from 7 am to 8 pm." },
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
        answer: "The Cozy Bun, a soft milk bun filled with vanilla custard, for $1.75.",
      },
      {
        question: "Do you have drinks without caffeine?",
        answer: "Yes: Passion Fruit Soda, Fresh Orange Juice, Mango Smoothie and Coconut Shake.",
      },
      {
        question: "Do you have drinks without milk?",
        answer:
          "Yes. Espresso, Americano, Jasmine Green Tea, Black Tea, Iced Lemon Tea, Passion Fruit Soda, Fresh Orange Juice and Coconut Shake have no milk in their ingredients. If you have an allergy, please check with our staff.",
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
