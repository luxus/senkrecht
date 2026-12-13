export type Category = "Grotesk" | "Geometrisch" | "Serif" | "Display";

export type Face = { family: string; category: Category };

export const CATALOG: Face[] = [
  { family: "Overpass", category: "Grotesk" },
  { family: "Inter", category: "Grotesk" },
  { family: "Roboto", category: "Grotesk" },
  { family: "Manrope", category: "Grotesk" },
  { family: "DM Sans", category: "Grotesk" },
  { family: "Source Sans 3", category: "Grotesk" },
  { family: "Work Sans", category: "Grotesk" },
  { family: "Nunito Sans", category: "Grotesk" },
  { family: "Figtree", category: "Grotesk" },
  { family: "IBM Plex Sans", category: "Grotesk" },
  { family: "Barlow", category: "Grotesk" },
  { family: "Archivo", category: "Grotesk" },
  { family: "Karla", category: "Grotesk" },
  { family: "Public Sans", category: "Grotesk" },
  { family: "Outfit", category: "Geometrisch" },
  { family: "Montserrat", category: "Geometrisch" },
  { family: "Poppins", category: "Geometrisch" },
  { family: "Josefin Sans", category: "Geometrisch" },
  { family: "Space Grotesk", category: "Geometrisch" },
  { family: "Syne", category: "Geometrisch" },
  { family: "Unbounded", category: "Geometrisch" },
  { family: "Raleway", category: "Geometrisch" },
  { family: "Urbanist", category: "Geometrisch" },
  { family: "Jost", category: "Geometrisch" },
  { family: "Sora", category: "Geometrisch" },
  { family: "League Spartan", category: "Geometrisch" },
  { family: "Playfair Display", category: "Serif" },
  { family: "Fraunces", category: "Serif" },
  { family: "Bodoni Moda", category: "Serif" },
  { family: "Libre Baskerville", category: "Serif" },
  { family: "Cinzel", category: "Serif" },
  { family: "EB Garamond", category: "Serif" },
  { family: "Lora", category: "Serif" },
  { family: "Newsreader", category: "Serif" },
  { family: "Cormorant Garamond", category: "Serif" },
  { family: "Spectral", category: "Serif" },
  { family: "Bebas Neue", category: "Display" },
  { family: "Anton", category: "Display" },
  { family: "Oswald", category: "Display" },
  { family: "Staatliches", category: "Display" },
  { family: "Archivo Black", category: "Display" },
  { family: "Teko", category: "Display" },
  { family: "Big Shoulders Display", category: "Display" },
  { family: "Russo One", category: "Display" },
];

export const CATEGORIES: Category[] = ["Grotesk", "Geometrisch", "Serif", "Display"];

export const WEIGHTS = ["100", "200", "300", "400", "500", "600", "700", "800", "900"] as const;

export const PRESETS: { id: string; label: string; text: string }[] = [
  { id: "mark", label: "Wordmark", text: "MARENA CUTZ\nMODERN BARBER" },
  { id: "alpha", label: "Alphabet", text: "ABCDEFGHIJKLM\nNOPQRSTUVWXYZ" },
  { id: "satz", label: "Satz", text: "AM ANFANG WAR DAS Ä" },
  { id: "probe", label: "Probe", text: "AVALANCHE\nHAMBURGEVONS" },
];
