import type { Metadata } from "next";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { EmptyPane } from "@/components/ui/detail/empty-pane";
import { SAMPLE_WORDS } from "../constants";

export const metadata: Metadata = { title: "Sample with nothing" };

// A section with a list renders this from its opened component, when `useOpenedId` gives null for an
// empty list.
export default function NothingPage() {
	return (
		<EmptyPane>
			<DetailHeader title={SAMPLE_WORDS.NOTHING_TITLE} size="medium">
				<p className="max-w-sm">{SAMPLE_WORDS.NOTHING_SENTENCE}</p>
			</DetailHeader>
		</EmptyPane>
	);
}
