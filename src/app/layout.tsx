import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { Providers } from "@/components/providers/providers";
import { LOGO, THEME_COLORS } from "@/components/ui/constants";
import { FONT_FILES } from "./constants";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
	// Share cards need the full address of their image.
	metadataBase: process.env.APP_BASE_URL ? new URL(process.env.APP_BASE_URL) : undefined,
	applicationName: LOGO.NAME,
	title: { default: `${LOGO.NAME}: borrow tools from your neighbors`, template: `%s | ${LOGO.NAME}` },
	description: "Borrow what you need. Lend what you don’t. A tool-lending board for your neighborhood.",
	openGraph: { type: "website", siteName: LOGO.NAME },
};

export const viewport: Viewport = { themeColor: THEME_COLORS.LIGHT_GROUND };

export default function RootLayout({ children }: LayoutProps<"/">) {
	// Every page draws its first words in this face, so it is asked for before the style sheet names it.
	preload(FONT_FILES.TEXT.PATH, { as: "font", type: FONT_FILES.TEXT.TYPE, crossOrigin: "anonymous" });

	return (
		<html lang="en" className={fontVariables}>
			<body>
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
