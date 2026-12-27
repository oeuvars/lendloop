import { IconButton } from "@/components/ui/icon-button";

/** The two buttons that turn a page of weeks. Pages are counted from 0. */
export function WeekPageButtons({
	page,
	pageCount,
	onTurn,
}: {
	page: number;
	pageCount: number;
	onTurn: (page: number) => void;
}) {
	// The look the kit gives a disabled button. These stay focusable, so that the focus is kept at an end.
	const disabledLook = "aria-disabled:pointer-events-none aria-disabled:opacity-30";

	return (
		// The margin gives a phone's title some of the space beside it, so that a short one keeps its line.
		<div className="flex gap-1 pane-narrow:-ml-5">
			<IconButton
				label="Earlier weeks"
				icon="back"
				aria-disabled={page === 0}
				className={disabledLook}
				onClick={() => {
					if (page > 0) onTurn(page - 1);
				}}
			/>
			<IconButton
				label="Later weeks"
				icon="forward"
				aria-disabled={page === pageCount - 1}
				className={disabledLook}
				onClick={() => {
					if (page < pageCount - 1) onTurn(page + 1);
				}}
			/>
		</div>
	);
}
