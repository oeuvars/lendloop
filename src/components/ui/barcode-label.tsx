import type { ComponentProps, ReactNode } from "react";
import { classNames } from "./class-names";
import { encodeCode39 } from "./code39";

/**
 * A volt label carrying `value` as text and as a Code 39 barcode. The padding is the
 * quiet zone a scanner needs on either side of the bars.
 */
export function BarcodeLabel({
	value,
	figure,
	className,
	...props
}: Omit<ComponentProps<"div">, "children"> & {
	value: string;
	/** A drawing or number set above the value. */
	figure?: ReactNode;
}) {
	const barcode = encodeCode39(value);

	return (
		<div
			data-slot="barcode-label"
			className={classNames(
				"inline-flex max-w-full flex-col items-start gap-2 rounded-panel bg-volt p-3 text-on-volt selection:bg-ink selection:text-ground",
				className,
			)}
			{...props}
		>
			{figure}
			<span className="text-data-small wrap-anywhere">{value}</span>
			{barcode && (
				<svg
					viewBox={`0 0 ${barcode.width} 1`}
					width={barcode.width}
					preserveAspectRatio="none"
					fill="currentColor"
					aria-hidden="true"
					focusable="false"
					className="h-10 max-w-full"
				>
					{barcode.bars.map((bar) => (
						<rect key={bar.offset} x={bar.offset} width={bar.width} height={1} />
					))}
				</svg>
			)}
		</div>
	);
}
