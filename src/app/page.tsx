import { Closing } from "@/components/home/closing";
import { FreeToday } from "@/components/home/free-today";
import { ListedToolsProvider } from "@/components/home/listed-tools";
import { LoanSteps } from "@/components/home/loan-steps";
import { Opening } from "@/components/home/opening";
import { catalog } from "@/lib/catalog";

export default async function HomePage() {
	const preloaded = await catalog.listedTools();

	return (
		<ListedToolsProvider preloaded={preloaded}>
			<main className="overflow-x-clip">
				<Opening />
				<FreeToday />
				<LoanSteps />
				<Closing />
			</main>
		</ListedToolsProvider>
	);
}
