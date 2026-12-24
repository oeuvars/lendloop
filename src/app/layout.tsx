import type { Metadata, Viewport } from "next";
import { Special_Gothic, Spline_Sans_Mono } from "next/font/google";
import { Providers } from "@/components/providers/providers";
import { THEME_COLORS } from "@/components/ui/constants";
import "./globals.css";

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

export const metadata: Metadata = {
	title: { default: "LendLoop: borrow tools from your neighbors", template: "%s | LendLoop" },
	description: "Borrow what you need. Lend what you don’t. A tool-lending board for your neighborhood.",
};

export const viewport: Viewport = { themeColor: THEME_COLORS.LIGHT_GROUND };

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html lang="en" className={`${specialGothic.variable} ${splineSansMono.variable}`}>
			<body>
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
