import type { Metadata, Viewport } from "next";
import { Cormorant_Upright } from "next/font/google";
import { MEADOW_COLORS } from "@/lib/meadow/constants";
import "./globals.css";

const cormorant = Cormorant_Upright({
	variable: "--font-cormorant",
	subsets: ["latin"],
	weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
	title: "LendLoop: borrow tools from your neighbors",
	description: "Borrow what you need. Lend what you don’t. A tool-lending board for your neighborhood.",
};

export const viewport: Viewport = { themeColor: MEADOW_COLORS.PAPER };

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html lang="en" className={cormorant.variable}>
			<body>{children}</body>
		</html>
	);
}
