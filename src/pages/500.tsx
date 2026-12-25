import type { PageConfig } from "next";
import Head from "next/head";
import { PageFailure } from "@/components/shell/page-failure";
import { Button } from "@/components/ui/button";
import { LOGO } from "@/components/ui/constants";

/** No script runs here, because the router would ask the failing server for the data of this page. */
export const config: PageConfig = { unstable_runtimeJS: false };

/**
 * What the server sends when it fails before it can render a page, for example in the proxy. Only the
 * Pages Router can replace Next's own page for this, so it is the one page outside `src/app`. While this
 * folder exists, Next types `useParams`, `usePathname` and `useSearchParams` as possibly null everywhere.
 */
export default function ServerError() {
	return (
		<>
			<Head>
				<title>{`Page not loaded | ${LOGO.NAME}`}</title>
			</Head>
			<PageFailure
				action={
					// An empty form loads the same address again without a script.
					<form>
						<Button type="submit">Try again</Button>
					</form>
				}
			/>
		</>
	);
}
