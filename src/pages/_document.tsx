import { Head, Html, Main, NextScript } from "next/document";
import { fontVariables } from "@/app/fonts";

/** The document around the server error page. */
export default function PagesDocument() {
	return (
		<Html lang="en" className={fontVariables}>
			<Head />
			<body>
				<Main />
				<NextScript />
			</body>
		</Html>
	);
}
