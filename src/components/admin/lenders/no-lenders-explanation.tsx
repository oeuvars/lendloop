import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { LENDER_WORDS } from "@/lib/lender-roll/constants";
import { APP_ROUTES } from "@/lib/routes/constants";

/** Why there is no lender and where to go, under a heading that says there is none. */
export function NoLendersExplanation() {
	return (
		<>
			<p className="max-w-sm">{LENDER_WORDS.NOTHING_SENTENCE}</p>
			<ButtonRow className="mt-6">
				<Button asChild>
					<Link href={APP_ROUTES.TOOLS}>Go to Tools</Link>
				</Button>
			</ButtonRow>
		</>
	);
}
