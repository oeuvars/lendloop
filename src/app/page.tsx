import Link from "next/link";
import { MeadowScene } from "@/components/home/meadow-scene";
import { PetalLink } from "@/components/home/petal-link";
import { ToolBed } from "@/components/home/tool-bed";
import { SAMPLE_CATALOG } from "@/lib/catalog/constants";

export default function HomePage() {
	return (
		<>
			<header className="site-header">
				<Link href="/">LendLoop</Link>
				<Link href="/sign-in">Sign in</Link>
			</header>
			<main>
				<MeadowScene mood="departing">
					<h1>
						<span>Borrow what you need.</span> <span>Lend what you don&rsquo;t.</span>
					</h1>
					<PetalLink href="/sign-in">Sign in to lend or borrow</PetalLink>
				</MeadowScene>
				<ToolBed categories={SAMPLE_CATALOG.CATEGORIES} />
				<MeadowScene mood="returning">
					<h2>What you lend comes back</h2>
					<p>Pick the dates, and we remind the borrower until your tool is home.</p>
					<PetalLink href="/sign-in">Sign in to lend or borrow</PetalLink>
				</MeadowScene>
			</main>
		</>
	);
}
