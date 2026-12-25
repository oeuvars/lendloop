"use client";

import { PANE_FAILURE } from "@/components/shell/constants";
import { PaneFailure } from "@/components/shell/pane-boundary";
import { WidePane } from "@/components/shell/wide-pane";

/** A failure above the panes, shown inside the frame. */
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
	return (
		<WidePane>
			<PaneFailure title={PANE_FAILURE.PAGE_TITLE} error={error} retry={retry} />
		</WidePane>
	);
}
