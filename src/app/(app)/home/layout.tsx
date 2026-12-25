import type { ReactNode } from "react";
import { APP_NAVIGATION } from "@/components/shell/constants";
import { SplitPane } from "@/components/shell/split-pane";
import { QueueNote } from "@/components/ui/queue/queue-note";
import { TextLink } from "@/components/ui/text-link";

export default function HomeLayout({ children }: { children: ReactNode }) {
	const { REQUESTS, INCOMING } = APP_NAVIGATION;

	return (
		<SplitPane
			title="Loans"
			loadingLabel="Loading your loans"
			list={
				<QueueNote className="pt-4 text-small">
					Your loans will be listed here. For now, look under{" "}
					<TextLink href={REQUESTS.href}>{REQUESTS.label}</TextLink> and{" "}
					<TextLink href={INCOMING.href}>{INCOMING.label}</TextLink>.
				</QueueNote>
			}
		>
			{children}
		</SplitPane>
	);
}
