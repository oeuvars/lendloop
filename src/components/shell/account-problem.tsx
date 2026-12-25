"use client";

import { useClerk } from "@clerk/nextjs";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LogoBar } from "@/components/ui/logo-bar";
import { PUBLIC_ROUTES } from "@/lib/routes/constants";

/** Stands in for the whole frame when the account cannot be opened. */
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
		<>
			<LogoBar href={PUBLIC_ROUTES.HOME} />
			<main className="mx-auto w-full max-w-md px-4 py-16">
				<EmptyState
					role="alert"
					title={title}
					action={
						<div className="flex flex-wrap gap-3">
							<Button onClick={onRetry}>Try again</Button>
							<Button variant="secondary" onClick={() => void signOut()}>
								Sign out
							</Button>
						</div>
					}
				>
					{children}
				</EmptyState>
			</main>
		</>
	);
}
