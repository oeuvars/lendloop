import type { ReactNode } from "react";
import { LENDER_SECTION } from "@/components/admin/lenders/constants";
import { LenderList } from "@/components/admin/lenders/lender-list";
import { SplitPane } from "@/components/shell/split-pane";
import { DetailSkeleton } from "@/components/ui/detail/detail-skeleton";

export default function AdminLendersLayout({ children }: { children: ReactNode }) {
	return (
		<SplitPane
			{...LENDER_SECTION}
			list={<LenderList />}
			openedPlaceholder={<DetailSkeleton shape="setting" />}
		>
			{children}
		</SplitPane>
	);
}
