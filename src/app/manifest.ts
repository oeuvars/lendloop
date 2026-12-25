import type { MetadataRoute } from "next";
import { LOGO, THEME_COLORS } from "@/components/ui/constants";
import { PUBLIC_ROUTES } from "@/lib/routes/constants";

/** The name and icon of a home screen shortcut. It opens in the browser, like any other link. */
export default function manifest(): MetadataRoute.Manifest {
	return {
		name: LOGO.NAME,
		short_name: LOGO.NAME,
		start_url: PUBLIC_ROUTES.HOME,
		display: "browser",
		background_color: THEME_COLORS.LIGHT_GROUND,
		theme_color: THEME_COLORS.LIGHT_GROUND,
		icons: [
			{ src: "/brand/app-icon-192.png", sizes: "192x192", type: "image/png" },
			{ src: "/brand/app-icon-512.png", sizes: "512x512", type: "image/png" },
			// The mark is smaller here, so it stays whole when a phone cuts the icon to a circle.
			{ src: "/brand/app-icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
		],
	};
}
