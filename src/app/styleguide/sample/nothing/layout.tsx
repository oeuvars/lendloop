import type { ReactNode } from "react";
import { SplitPane } from "@/components/shell/split-pane";
import { Subheading } from "@/components/ui/heading";
import { EmptyQueue } from "@/components/ui/queue/empty-queue";
import { SAMPLE_LINKS, SAMPLE_WORDS } from "../constants";

export default function NothingLayout({ children }: { children: ReactNode }) {
	return (
		<SplitPane
			title={SAMPLE_LINKS.NOTHING.label}
			loadingLabel={SAMPLE_WORDS.LOADING}
			list={
				// Only a phone shows this. A wide window hides it and says the same in the pane beside.
				<EmptyQueue>
					<Subheading className="text-title text-balance">{SAMPLE_WORDS.NOTHING_TITLE}</Subheading>
					<p className="mt-3">{SAMPLE_WORDS.NOTHING_SENTENCE}</p>
				</EmptyQueue>
			}
		>
			{children}
		</SplitPane>
	);
}
