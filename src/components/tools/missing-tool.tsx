"use client";

import Link from "next/link";
import { OpenedTitle } from "@/components/shell/opened-title";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { EmptyPane } from "@/components/ui/detail/empty-pane";
import { APP_ROUTES } from "@/lib/routes/constants";

/** Says that there is no tool to open under this id. */
export function MissingTool({ toolId }: { toolId: string }) {
	return (
		<>
			<OpenedTitle id={toolId}>Tool not found</OpenedTitle>
			<EmptyPane loop="large">
				<DetailHeader title="Tool not found">
					<p>It may have been removed, or the link may be wrong.</p>
					<ButtonRow className="mt-6">
						<Button asChild>
							<Link href={APP_ROUTES.TOOLS} scroll={false}>
								See all tools
							</Link>
						</Button>
					</ButtonRow>
				</DetailHeader>
			</EmptyPane>
		</>
	);
}
