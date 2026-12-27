import { Instrument_Sans, Spline_Sans_Mono } from "next/font/google";

// Neither is asked for early, because a page needs them only where the file of a commercial font is missing.

/** Stands in for Matter SQ in a clone without its file. */
const fallbackSans = Instrument_Sans({
	variable: "--font-sans-fallback",
	preload: false,
});

/** Stands in for Cartograph CF. */
const fallbackMono = Spline_Sans_Mono({
	variable: "--font-mono-fallback",
	preload: false,
	// Next would put Arial behind it, where every letter has its own width. The next names of `--font-mono` have
	// one width for all, so a label has its room before its file has loaded.
	adjustFontFallback: false,
});

/** Classes for the `html` element that define the variable of each typeface. */
export const fontVariables = `${fallbackSans.variable} ${fallbackMono.variable}`;
