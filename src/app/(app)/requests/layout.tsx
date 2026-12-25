import type { ReactNode } from "react";
import { LOAN_SECTIONS } from "@/components/loans/constants";
import { RequestList } from "@/components/loans/requests/request-list";
import { SplitPane } from "@/components/shell/split-pane";

export default function RequestsLayout({ children }: { children: ReactNode }) {
	return (
		<SplitPane {...LOAN_SECTIONS.REQUESTS} list={<RequestList />}>
			{children}
		</SplitPane>
	);
}
