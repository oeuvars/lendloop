"use client";

import type { ReactNode } from "react";
import { APP_ROUTES } from "@/lib/routes/constants";
import { DESK_NAVIGATION, PENDING_BADGE } from "./constants";
import { DeskFrame } from "./desk-frame";
import { FrameRetryContext } from "./pane-boundary";
import { PhoneAccount } from "./phone-account";
import { SidebarAccount } from "./sidebar-account";
import type { NavigationLink } from "./types";
import { usePendingCount } from "./use-pending-count";
import { useProfile } from "./use-profile";

/** The frame of a signed-in person, with the count of requests that wait for their answer. */
export function SignedInFrame({ children }: { children: ReactNode }) {
	const { role } = useProfile();
	const { count: pendingCount, forgetFailure } = usePendingCount();
	const badge = {
		count: pendingCount,
		label: `${pendingCount} ${pendingCount === 1 ? PENDING_BADGE.ONE : PENDING_BADGE.MANY}`,
	};

	const links: NavigationLink[] = [
		...DESK_NAVIGATION.LINKS.map((link) => (link.href === APP_ROUTES.INCOMING ? { ...link, badge } : link)),
		...(role === "admin" ? [DESK_NAVIGATION.ADMIN] : []),
	];

	return (
		<FrameRetryContext value={forgetFailure}>
			<DeskFrame links={links} account={<SidebarAccount />} phoneAccount={<PhoneAccount />}>
				{children}
			</DeskFrame>
		</FrameRetryContext>
	);
}
