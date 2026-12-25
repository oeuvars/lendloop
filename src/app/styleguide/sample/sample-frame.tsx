"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { AccountIdentity } from "@/components/shell/account-identity";
import { PENDING_BADGE } from "@/components/shell/constants";
import { DeskFrame } from "@/components/shell/desk-frame";
import { PendingFrame } from "@/components/shell/pending-frame";
import { SAMPLE_ACCOUNT, SAMPLE_NAVIGATION, SAMPLE_ROUTES } from "./constants";
import { SampleStore } from "./sample-store";
import { useSampleLoans } from "./use-sample-loans";

/** Nothing to listen to: a browser that has taken the page over keeps it. */
function subscribe() {
	return () => {};
}

/** The frame with the count of requests that wait, as a signed-in person's has. */
function LoadedFrame({ children }: { children: ReactNode }) {
	const loans = useSampleLoans();
	const count = loans?.filter((loan) => loan.status === "requested").length ?? 0;
	const badge = { count, label: `${count} ${count === 1 ? PENDING_BADGE.ONE : PENDING_BADGE.MANY}` };

	return (
		<DeskFrame
			links={SAMPLE_NAVIGATION.LINKS.map((link) =>
				link.href === SAMPLE_ROUTES.LOANS ? { ...link, badge } : link,
			)}
			account={<AccountIdentity person={SAMPLE_ACCOUNT.LENDER} size="small" />}
			phoneAccount={<AccountIdentity person={SAMPLE_ACCOUNT.LENDER} size="medium" className="pb-6" />}
		>
			{children}
		</DeskFrame>
	);
}

/**
 * The frame of the sample section. The time is unknown while a page prerenders, so until the browser has
 * taken over it is the frame that stands before an account is ready, whose panes render no page.
 */
export function SampleFrame({ children }: { children: ReactNode }) {
	const isInBrowser = useSyncExternalStore(
		subscribe,
		() => true,
		() => false,
	);
	if (!isInBrowser) return <PendingFrame links={[...SAMPLE_NAVIGATION.LINKS]}>{children}</PendingFrame>;

	return (
		<SampleStore>
			<LoadedFrame>{children}</LoadedFrame>
		</SampleStore>
	);
}
