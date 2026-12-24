"use client";

import { useQuery } from "convex/react";
import type { ReactNode } from "react";
import { NavigationShell } from "@/components/ui/navigation-shell";
import type { NavigationLink } from "@/components/ui/types";
import { api } from "../../../convex/_generated/api";
import { AccountMenu } from "./account-menu";
import { APP_NAVIGATION, PENDING_BADGE } from "./constants";
import { useProfile } from "./use-profile";

/** The top bar over a signed-in page. */
export function SignedInFrame({ children }: { children: ReactNode }) {
	const { role } = useProfile();
	const incoming = useQuery(api.loans.incoming);
	const pendingCount = incoming?.filter((loan) => loan.status === "requested").length ?? 0;

	const links: NavigationLink[] = [
		APP_NAVIGATION.TOOLS,
		APP_NAVIGATION.LISTINGS,
		APP_NAVIGATION.REQUESTS,
		{
			...APP_NAVIGATION.INCOMING,
			badge: {
				count: pendingCount,
				label: `${pendingCount} ${pendingCount === 1 ? PENDING_BADGE.ONE : PENDING_BADGE.MANY}`,
			},
		},
		...(role === "admin" ? [APP_NAVIGATION.ADMIN] : []),
	];

	return (
		<NavigationShell links={links} account={<AccountMenu />} skipLabel={APP_NAVIGATION.SKIP_LABEL}>
			{children}
		</NavigationShell>
	);
}
