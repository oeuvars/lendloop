import { ToolStatus } from "@/components/tools/tool-status";
import { Button } from "@/components/ui/button";
import { RecordRow } from "@/components/ui/record-list";
import { StatusText } from "@/components/ui/status-text";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { CONDITION_DISPLAY, REMOVAL_DISPLAY } from "@/lib/tools/constants";
import type { Listing } from "../../../shared/types";

/** One of the person's listings. A removed one has no actions. */
export function ListingRow({
	listing,
	onEdit,
	onRemove,
}: {
	listing: Listing;
	onEdit: (opener: HTMLElement) => void;
	onRemove: (opener: HTMLElement) => void;
}) {
	const { name, category, condition, isListed, isOnLoan, canRemove, removedBy } = listing;

	return (
		<RecordRow
			title={name}
			details={
				<>
					<span>{CATEGORY_DISPLAY.NAMES[category]}</span>
					<span>{CONDITION_DISPLAY.NAMES[condition]}</span>
				</>
			}
			status={
				isListed ? (
					<ToolStatus isOnLoan={isOnLoan} />
				) : (
					<StatusText tone="quiet">
						{removedBy ? REMOVAL_DISPLAY.LABELS[removedBy] : REMOVAL_DISPLAY.UNKNOWN}
					</StatusText>
				)
			}
			actions={
				isListed && (
					<>
						<Button
							type="button"
							variant="secondary"
							size="small"
							onClick={(event) => onEdit(event.currentTarget)}
						>
							Edit<span className="sr-only"> {name}</span>
						</Button>
						{canRemove && (
							<Button
								type="button"
								variant="destructive"
								size="small"
								onClick={(event) => onRemove(event.currentTarget)}
							>
								Remove<span className="sr-only"> {name}</span>
							</Button>
						)}
					</>
				)
			}
			footer={
				isListed &&
				!canRemove && (
					<p className="text-small text-ink-muted">
						You can remove this once the approved loan is returned.
					</p>
				)
			}
		/>
	);
}
