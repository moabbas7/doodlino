import localFont from "next/font/local";

/** The site's one font. Loaded through Next so the file is preloaded with the page and the headline does not wait for it. */
export const mona = localFont({
  src: "../../node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-wght-normal.woff2",
  weight: "200 900",
  display: "swap",
  variable: "--font-mona",
});
