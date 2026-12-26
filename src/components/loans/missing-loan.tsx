import Link from "next/link";
import { OPENED_NOT_FOUND } from "@/components/shell/constants";
import { OpenedTitle } from "@/components/shell/opened-title";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { EmptyPane } from "@/components/ui/detail/empty-pane";

/**
 * For an address that names no loan of the reader's: an old one, or somebody else's. `openedId` is the id in
 * that address.
 */
export function MissingLoan({
	openedId,
	title,
	backLabel,
	backHref,
}: {
	openedId: string;
	title: string;
	backLabel: string;
	backHref: string;
}) {
	return (
		<EmptyPane loop="large">
			<OpenedTitle id={openedId}>{title}</OpenedTitle>
			<DetailHeader title={title}>
				<p>{OPENED_NOT_FOUND.REASON}</p>
				<ButtonRow className="mt-6">
					<Button asChild>
						<Link href={backHref}>{backLabel}</Link>
					</Button>
				</ButtonRow>
			</DetailHeader>
		</EmptyPane>
	);
}
