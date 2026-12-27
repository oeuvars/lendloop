import type { Icon } from "@tabler/icons-react";
import { classNames } from "@/components/ui/class-names";
import { SIDEBAR_ICONS } from "./constants";

/** The drawing beside a destination. */
export function SidebarNavIcon({ href, className }: { href: string; className?: string }) {
	const byRoute: Partial<Record<string, Icon>> = SIDEBAR_ICONS.BY_ROUTE;
	const Drawing = byRoute[href] ?? SIDEBAR_ICONS.FALLBACK;

	return (
		<Drawing
			size={SIDEBAR_ICONS.SIZE}
			stroke={SIDEBAR_ICONS.STROKE_WIDTH}
			aria-hidden="true"
			focusable="false"
			className={classNames("shrink-0", className)}
		/>
	);
}
