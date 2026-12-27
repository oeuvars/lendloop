import { classNames } from "@/components/ui/class-names";
import { SIDEBAR_CONNECTOR } from "./constants";

/** Short vertical stem at the bottom edge of a parent row when one of its submenu items is active. */
export function ParentConnectorTip() {
	return (
		<svg
			width="21"
			height="8"
			viewBox="0 20 21 8"
			fill="none"
			aria-hidden="true"
			focusable="false"
			className="pointer-events-none absolute bottom-0 left-1.5 z-10 text-ink-muted/40"
		>
			<path d={SIDEBAR_CONNECTOR.STEM} fill="currentColor" />
		</svg>
	);
}

/** Curved tree rail and arrow connecting a submenu row to its parent icon, matching cybership/v2. */
export function SubmenuConnector({
	state,
}: {
	state: "active" | "before-active" | "after-active" | "idle";
}) {
	return (
		<>
			{state === "before-active" && (
				<span
					aria-hidden="true"
					className="pointer-events-none absolute inset-y-0 left-[15px] w-[1.5px] bg-ink-muted/40"
				/>
			)}
			<svg
				width="21"
				height="28"
				viewBox="0 0 21 28"
				fill="none"
				aria-hidden="true"
				focusable="false"
				className={classNames(
					"pointer-events-none absolute top-1/2 left-1.5 z-10 -translate-y-1/2 transition-opacity duration-150",
					state === "active"
						? "text-ink-muted/45 opacity-100"
						: "text-ink-muted/60 opacity-0 group-hover/sub:opacity-100",
				)}
			>
				{state === "active" ? (
					<>
						<path d={SIDEBAR_CONNECTOR.ACTIVE_ELBOW} fill="currentColor" />
						<path
							d={SIDEBAR_CONNECTOR.ARROW_HEAD}
							stroke="currentColor"
							strokeWidth="1.5"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</>
				) : state === "before-active" ? (
					<path d={SIDEBAR_CONNECTOR.BRANCH_HOVER} fill="currentColor" />
				) : (
					<path d={SIDEBAR_CONNECTOR.AFTER_HOVER} fill="currentColor" />
				)}
			</svg>
		</>
	);
}
