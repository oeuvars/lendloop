import { classNames } from "../class-names";
import { Skeleton } from "../skeleton";
import { DETAIL_SKELETON } from "./constants";

/** A label, with its hint where it has one, over a box, at the heights of a `Field`. */
function FieldPlaceholder({
	labelClassName,
	hintClassName,
	boxClassName = "h-11",
}: {
	labelClassName: string;
	hintClassName?: string;
	boxClassName?: string;
}) {
	return (
		<div className="min-w-0">
			<div className="mb-1.5 flex h-5.25 items-center gap-3">
				<Skeleton className={classNames("h-3", labelClassName)} />
				{hintClassName && <Skeleton className={classNames("h-3", hintClassName)} />}
			</div>
			<Skeleton className={classNames("rounded-panel", boxClassName)} />
		</div>
	);
}

/**
 * The title and specifications, the fields of a listing and its two buttons, for an opened thing with a
 * form.
 */
export function FormPlaceholder() {
	return (
		<>
			<div className="h-16 pt-3">
				<Skeleton className="h-11 w-70 max-w-full" />
			</div>
			<div className="mt-3 flex gap-6 pane-wide:mt-4 pane-wide:grid pane-wide:gap-0.5">
				{DETAIL_SKELETON.FORM_SPECIFICATION_WIDTHS.map((width) => (
					<div key={width} className="flex h-4.5 items-center">
						<Skeleton className="h-2.25" style={{ width }} />
					</div>
				))}
			</div>
			<div className="mt-8 flex flex-col gap-5 pane-wide:mt-12 pane-wide:max-w-85">
				<FieldPlaceholder labelClassName="w-15" hintClassName="w-49.5 pane-narrow:hidden" />
				<div className="grid grid-cols-2 gap-4">
					<FieldPlaceholder labelClassName="w-14" />
					<FieldPlaceholder labelClassName="w-14.5" />
				</div>
				<div>
					<FieldPlaceholder labelClassName="w-17" hintClassName="w-12.5" boxClassName="h-47.5" />
					{/* The count of the description. */}
					<div className="mt-1.5 flex h-[16.5px] items-center justify-end">
						<Skeleton className="h-2.25 w-14.5" />
					</div>
				</div>
				{/* The picture: its label, its square of 80px and the button beside it. */}
				<div>
					<div className="mb-1.5 flex h-5.25 items-center gap-3">
						<Skeleton className="h-3 w-13" />
						<Skeleton className="h-3 w-12.5" />
					</div>
					<div className="flex items-center gap-4">
						<Skeleton className="size-20 rounded-none" />
						<Skeleton className="h-8 w-38 rounded-panel" />
					</div>
				</div>
				<div className="mt-1 flex gap-2">
					<Skeleton className="h-11 w-34.75 rounded-panel" />
					<Skeleton className="h-11 w-23.75 rounded-panel" />
				</div>
			</div>
		</>
	);
}
