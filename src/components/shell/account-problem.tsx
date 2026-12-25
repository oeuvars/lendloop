"use client";

import { useClerk } from "@clerk/nextjs";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Notice } from "@/components/ui/notice";
import { DeskFrame } from "./desk-frame";
import { WidePane } from "./wide-pane";

/** Stands in for the page when the account cannot be opened, in a frame with nowhere to go. */
export function AccountProblem({
	title,
	onRetry,
	children,
}: {
	title: string;
	onRetry: () => void;
	children: ReactNode;
}) {
	const { signOut } = useClerk();

	return (
		<DeskFrame links={[]}>
			<WidePane>
				<Notice
					tone="alert"
					title={<Heading>{title}</Heading>}
					className="max-w-md"
					action={
						<>
							<Button variant="secondary" size="small" onClick={onRetry}>
								Try again
							</Button>
							<Button variant="secondary" size="small" onClick={() => void signOut()}>
								Sign out
							</Button>
						</>
					}
				>
					{children}
				</Notice>
			</WidePane>
		</DeskFrame>
	);
}
