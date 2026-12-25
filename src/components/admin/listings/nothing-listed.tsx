import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { EmptyPane } from "@/components/ui/detail/empty-pane";
import { Subheading } from "@/components/ui/heading";
import { EmptyQueue } from "@/components/ui/queue/empty-queue";
import { APP_ROUTES } from "@/lib/routes/constants";
import { LISTING_SCREEN } from "./constants";

/** Why there is nothing, and the way to list the first tool. */
function Invitation() {
	return (
		<>
			<p className="max-w-sm">Tools appear here once neighbors list them.</p>
			<ButtonRow className="mt-6">
				<Button asChild>
					<Link href={APP_ROUTES.LISTING_NEW}>List a tool</Link>
				</Button>
			</ButtonRow>
		</>
	);
}

/** What the list says on a phone while no tool is listed. */
export function NothingListedQueue() {
	return (
		<EmptyQueue>
			<Subheading className="text-title text-balance">{LISTING_SCREEN.NOTHING_TITLE}</Subheading>
			<div className="mt-3">
				<Invitation />
			</div>
		</EmptyQueue>
	);
}

/** What the opened pane of a wide window says while no tool is listed. */
export function NothingListedPane() {
	return (
		<EmptyPane>
			<DetailHeader title={LISTING_SCREEN.NOTHING_TITLE} size="medium">
				<Invitation />
			</DetailHeader>
		</EmptyPane>
	);
}
