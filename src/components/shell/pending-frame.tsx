"use client";

import { createContext, useContext, type ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import { Skeleton } from "@/components/ui/skeleton";
import { DESK_NAVIGATION } from "./constants";
import { DeskFrame } from "./desk-frame";
import type { NavigationLink } from "./types";
import { useSidebarOpen } from "./use-sidebar-open";

const AccountPendingContext = createContext(false);

/** Whether the frame stands before the account is ready, when nothing may ask for the profile. */
export function useIsAccountPending() {
	return useContext(AccountPendingContext);
}

/** Stands where the account will be. */
function AccountPlaceholder({ className, discClassName }: { className?: string; discClassName: string }) {
	return (
		<div aria-hidden="true" className={classNames("flex items-center gap-3", className)}>
			<Skeleton className={classNames("rounded-full", discClassName)} />
			<div className="grid gap-2">
				<Skeleton className="h-2.5 w-20" />
				<Skeleton className="h-2 w-24" />
			</div>
		</div>
	);
}

function SidebarAccountPlaceholder() {
	const [isOpen] = useSidebarOpen();

	return (
		<div
			aria-hidden="true"
			className={classNames(
				"flex items-center rounded-panel border border-rule bg-surface",
				isOpen ? "h-10 w-full justify-start gap-2.5 px-2.5" : "size-9 justify-center p-0",
			)}
		>
			<Skeleton className="size-6 shrink-0 rounded-full" />
			{isOpen && <Skeleton className="h-3 w-24" />}
		</div>
	);
}

/**
 * The frame before the account is ready, also what a prerender holds. The panes show their titles and
 * placeholders, and the links are those everyone has, with no counts.
 */
export function PendingFrame({
	links = [...DESK_NAVIGATION.LINKS],
	children,
}: {
	/** Other links than those of the app, for a frame that stands outside it. */
	links?: NavigationLink[];
	children: ReactNode;
}) {
	return (
		<AccountPendingContext value={true}>
			<DeskFrame
				links={links}
				account={<SidebarAccountPlaceholder />}
				phoneAccount={<AccountPlaceholder className="pb-6" discClassName="size-10" />}
			>
				{children}
			</DeskFrame>
		</AccountPendingContext>
	);
}
