"use client";

import { useMutation } from "convex/react";
import { reportOutcome } from "@/components/loans/report-outcome";
import { OpenedTitle } from "@/components/shell/opened-title";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { DetailSection } from "@/components/ui/detail/detail-section";
import { DetailSetting } from "@/components/ui/detail/detail-setting";
import { Switch } from "@/components/ui/switch";
import { TextLink } from "@/components/ui/text-link";
import { lenderRoll } from "@/lib/lender-roll";
import { LENDER_WORDS } from "@/lib/lender-roll/constants";
import { neighborNames } from "@/lib/neighbors";
import { api } from "../../../../convex/_generated/api";
import type { LenderAccount } from "../../../../shared/types";
import { ListedTools } from "./listed-tools";

/** One lender: how to write to them, their badge and what they list. */
export function LenderDetail({ lender }: { lender: LenderAccount }) {
	const markTrusted = useMutation(api.admin.markTrusted).withOptimisticUpdate(
		(store, { userId, isTrustedLender }) => {
			const accounts = store.getQuery(api.admin.lenders, {});
			if (!accounts) return;

			store.setQuery(
				api.admin.lenders,
				{},
				accounts.map((account) => (account.userId === userId ? { ...account, isTrustedLender } : account)),
			);
		},
	);
	const name = neighborNames.describe(lender);

	return (
		<>
			<OpenedTitle id={lender.userId}>{name}</OpenedTitle>
			<DetailHeader title={name}>
				<TextLink href={`mailto:${lender.email}`} className="wrap-anywhere">
					{lender.email}
				</TextLink>
			</DetailHeader>
			<DetailSetting title={LENDER_WORDS.BADGE} note={lenderRoll.describeBadge(name)}>
				<Switch
					aria-label={lenderRoll.switchName(name)}
					checked={lender.isTrustedLender}
					onCheckedChange={(isTrustedLender) =>
						void reportOutcome({
							change: markTrusted({ userId: lender.userId, isTrustedLender }),
							...lenderRoll.describeTrustChange({ name, isTrustedLender }),
						})
					}
				/>
			</DetailSetting>
			<DetailSection title="Listed tools">
				<ListedTools userId={lender.userId} name={name} listingCount={lender.listingCount} />
			</DetailSection>
		</>
	);
}
