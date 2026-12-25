import type { Metadata } from "next";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { EmptyPane } from "@/components/ui/detail/empty-pane";

export const metadata: Metadata = { title: "Home" };

export default function HomePage() {
	return (
		<EmptyPane>
			<DetailHeader size="medium" title="Nothing to show here yet">
				<p className="max-w-[40ch] text-small text-ink-muted">
					Once your loans are listed here, the one you pick will open in this space.
				</p>
			</DetailHeader>
		</EmptyPane>
	);
}
