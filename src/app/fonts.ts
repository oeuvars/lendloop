import { Special_Gothic, Spline_Sans_Mono } from "next/font/google";

const specialGothic = Special_Gothic({
	variable: "--font-special-gothic",
	subsets: ["latin"],
	axes: ["wdth"],
	// Next has no metrics for this face, so it cannot size a matching fallback.
	adjustFontFallback: false,
});

const splineSansMono = Spline_Sans_Mono({
	variable: "--font-spline-sans-mono",
	subsets: ["latin"],
});

/** Classes for the `html` element that define the variable of each typeface. */
export const fontVariables = `${specialGothic.variable} ${splineSansMono.variable}`;
