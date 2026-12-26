import localFont from "next/font/local";

// Self-hosted variable fonts (Open Font License), so the build needs no network.
const serif = localFont({
  src: "../fonts/newsreader.woff2",
  weight: "200 800",
  variable: "--font-newsreader",
  adjustFontFallback: "Times New Roman",
});
const sans = localFont({
  src: "../fonts/hanken-grotesk.woff2",
  weight: "100 900",
  variable: "--font-hanken",
});

// Goes on <html>, where globals.css reads both variables.
export const fontVariables = `${serif.variable} ${sans.variable}`;
