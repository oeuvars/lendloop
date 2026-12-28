import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { LOGO } from "./constants";

/**
 * The 3D rendered climbing carabiner matching the theme ground: hard-anodised gunmetal on light
 * grounds and bead-blasted satin silver on dark grounds, both with an anodised volt-orange gate.
 */
function Carabiner({ sizes }: { sizes: string }) {
	const imageClasses = "h-full w-auto max-w-none shrink-0 select-none";

	return (
		<>
			{/* eslint-disable-next-line @next/next/no-img-element -- Exported at exact brand sizes. */}
			<img
				alt=""
				aria-hidden="true"
				src={LOGO.CARABINER_LIGHT_SRC}
				srcSet={LOGO.CARABINER_LIGHT_SRC_SET}
				sizes={sizes}
				width={LOGO.CARABINER_WIDTH}
				height={LOGO.CARABINER_HEIGHT}
				decoding="async"
				draggable={false}
				style={{ display: "var(--logo-light)" }}
				className={imageClasses}
			/>
			{/* eslint-disable-next-line @next/next/no-img-element -- Exported at exact brand sizes. */}
			<img
				alt=""
				aria-hidden="true"
				src={LOGO.CARABINER_DARK_SRC}
				srcSet={LOGO.CARABINER_DARK_SRC_SET}
				sizes={sizes}
				width={LOGO.CARABINER_WIDTH}
				height={LOGO.CARABINER_HEIGHT}
				decoding="async"
				draggable={false}
				style={{ display: "var(--logo-dark)" }}
				className={imageClasses}
			/>
		</>
	);
}

/**
 * The 3D carabiner beside the name, which takes the color of the text around it. `mark` is the
 * carabiner alone, for a place too narrow for the name. Set its size with a height.
 */
export function Logo({
	variant = "lockup",
	className,
	...props
}: ComponentProps<"span"> & { variant?: "lockup" | "mark" }) {
	const isLockup = variant === "lockup";

	return (
		<span
			data-slot="logo"
			role="img"
			aria-label={LOGO.NAME}
			className={classNames("inline-block h-8 w-auto shrink-0 overflow-visible align-middle", className)}
			{...props}
		>
			<span className="inline-flex h-full w-auto items-center">
				<Carabiner sizes={isLockup ? "64px" : "(min-width: 768px) 240px, 64px"} />
				{isLockup && (
					<svg
						viewBox={LOGO.WORDMARK_VIEW_BOX}
						fill="currentColor"
						aria-hidden="true"
						focusable="false"
						// Without `overflow-visible` a browser trims the last letter when the width is not a whole pixel.
						className="h-full w-auto shrink-0 overflow-visible"
					>
						<path d={LOGO.WORDMARK} />
					</svg>
				)}
			</span>
		</span>
	);
}

/** The 3D carabiner as a picture, for the public 404 page. */
export function EmptyLoop({ className, ...props }: ComponentProps<"span">) {
	return (
		<span
			data-slot="empty-loop"
			aria-hidden="true"
			className={classNames("inline-block w-auto shrink-0 overflow-visible", className)}
			{...props}
		>
			<Carabiner sizes="(min-width: 768px) 55vh, 38vh" />
		</span>
	);
}
