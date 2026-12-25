import type { AppProps } from "next/app";
import "@/app/fonts";
import "@/app/globals.css";

/** Gives the server error page the styles and typefaces of the app. */
export default function PagesApp({ Component, pageProps }: AppProps) {
	return <Component {...pageProps} />;
}
