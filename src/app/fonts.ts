import { Spline_Sans_Mono } from "next/font/google";
import localFont from "next/font/local";

/**
 * The typeface of the interface. The file is as Fontshare ships it, because its licence, in the file beside
 * it, forbids changing it and passing it on.
 */
const supreme = localFont({
	src: "./fonts/supreme/Supreme-Variable.woff2",
	variable: "--font-supreme",
	weight: "100 800",
	// Next fits Arial to the default weight of the file, which is 800 and 10 percent wider than the weight in
	// use. Arial as it is has the width of the text.
	adjustFontFallback: false,
});

/** The face of the labels for everyone who does not have Cartograph CF installed. */
const splineSansMono = Spline_Sans_Mono({
	variable: "--font-spline-sans-mono",
	subsets: ["latin"],
});

/** Classes for the `html` element that define the variable of each typeface. */
export const fontVariables = `${supreme.variable} ${splineSansMono.variable}`;
