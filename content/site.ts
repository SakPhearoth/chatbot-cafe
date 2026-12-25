// Cozy Bun is a fictional café. Only its name, its hours and the four amenities are confirmed.
// Everything marked PLACEHOLDER is invented and should be checked before the site goes public.

export const site = {
  name: "Cozy Bun Café",
  shortName: "Cozy Bun",
  headline: "Warm buns, good coffee, room to stay.",
  intro: "A neighbourhood café in Phnom Penh for slow mornings, study sessions and laptop days.",
  demoNotice:
    "Cozy Bun Café is a fictional café created for a portfolio project. The menu, prices and location are not real.",
};

// Every day, Cambodia time. Used only while DATA_SOURCE is "file", otherwise the hours come from the database.
export const hours = { opensAt: "07:00", closesAt: "20:00" };

export const contact = {
  area: "Phnom Penh, Cambodia", // PLACEHOLDER
  mapUrl: "https://www.google.com/maps/search/Phnom+Penh", // PLACEHOLDER: opens the city, not an address
  email: "sakphearothkhin@gmail.com",
};

export const allergyNote =
  "Our kitchen handles wheat, milk, egg, soy, nuts and coconut. If you have an allergy, please ask our staff before you order.";

export type AmenityId = "wifi" | "sockets" | "workspace" | "toilet";

// PLACEHOLDER: the amenities are confirmed, these details about them are not.
export const amenities: { id: AmenityId; name: string; text: string }[] = [
  {
    id: "wifi",
    name: "Free Wi-Fi",
    text: "Fast enough for calls and coursework. Ask at the counter for the password.",
  },
  { id: "sockets", name: "Power sockets", text: "Along the window bar and the back wall." },
  {
    id: "workspace",
    name: "Working space",
    text: "Solo seats, shared tables and a quieter corner at the back.",
  },
  { id: "toilet", name: "Toilet", text: "Clean, free for customers, on the ground floor." },
];

// PLACEHOLDER: the café's story is invented.
export const about = {
  heading: "Small café, soft buns",
  lead: "Cozy Bun began with one recipe: a soft milk bun filled with vanilla custard, best eaten warm. Coffee came next, then the big tables, then the regulars who never seem to need a menu.",
  body: "We bake every morning and keep things simple. Come for ten minutes or stay for the afternoon. There is a socket near most seats, and nobody will rush you.",
};
