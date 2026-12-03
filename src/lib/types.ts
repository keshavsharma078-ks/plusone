export const VIBES = {
  party: { emoji: "🪩", label: "House party", color: "#FF5FC8" },
  chess: { emoji: "♟️", label: "Chess club", color: "#4FE3A8" },
  wine: { emoji: "🍷", label: "Wine club", color: "#9B7BFF" },
  culinary: { emoji: "🍳", label: "Culinary club", color: "#FFD23F" },
  book: { emoji: "📚", label: "Book club", color: "#4FC3FF" },
  game: { emoji: "🎲", label: "Game night", color: "#FF8A3D" },
} as const;

export type Vibe = keyof typeof VIBES;
export const VIBE_KEYS = Object.keys(VIBES) as Vibe[];

export const CITIES = ["Delhi", "Mumbai", "Bengaluru", "Hyderabad", "Pune", "Chennai", "Kolkata", "Jaipur", "Lucknow", "Meerut", "Chandigarh", "Goa"];
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const TIMES = ["10 AM", "11 AM", "12 PM", ...Array.from({ length: 11 }, (_, i) => `${i + 1} PM`)];
export const FEE = 9;

export interface EventDTO {
  id: number;
  title: string;
  vibe: Vibe;
  city: string;
  day: string;
  time: string;
  place: string;
  capacity: number;
  price: number;
  alcohol: string;
  hostName: string;
  going: number;
  joined: boolean;
}

export const rupees = (n: number) => (n ? `₹${n.toLocaleString("en-IN")}` : "Free");
