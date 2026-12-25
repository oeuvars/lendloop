import type { ReactNode } from "react";
import { LOAN_SECTIONS } from "@/components/loans/constants";
import { HomeList } from "@/components/loans/home/home-list";
import { SplitPane } from "@/components/shell/split-pane";

export default function HomeLayout({ children }: { children: ReactNode }) {
	return (
		<SplitPane {...LOAN_SECTIONS.HOME} list={<HomeList />}>
			{children}
		</SplitPane>
	);
}
