import type { ReactNode } from "react";
import { LOAN_SECTIONS } from "@/components/loans/constants";
import { IncomingList } from "@/components/loans/incoming/incoming-list";
import { SplitPane } from "@/components/shell/split-pane";

export default function IncomingLayout({ children }: { children: ReactNode }) {
	return (
		<SplitPane {...LOAN_SECTIONS.INCOMING} list={<IncomingList />}>
			{children}
		</SplitPane>
	);
}
