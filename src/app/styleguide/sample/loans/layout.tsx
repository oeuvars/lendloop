import type { ReactNode } from "react";
import { SplitPane } from "@/components/shell/split-pane";
import { SAMPLE_LINKS, SAMPLE_WORDS } from "../constants";
import { LoanList } from "./loan-list";

export default function LoansLayout({ children }: { children: ReactNode }) {
	return (
		<SplitPane
			title={SAMPLE_LINKS.LOANS.label}
			loadingLabel={SAMPLE_WORDS.LOADING}
			openedLoadingLabel="Loading the loan"
			list={<LoanList />}
		>
			{children}
		</SplitPane>
	);
}
