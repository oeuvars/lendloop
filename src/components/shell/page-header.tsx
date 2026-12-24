import type { ReactNode } from "react";

/** The top of every signed-in page. `children` is one short sentence about it. */
export function PageHeader({
	title,
	actions,
	children,
}: {
	title: ReactNode;
	actions?: ReactNode;
	children?: ReactNode;
}) {
	return (
		<header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
			<div className="min-w-0">
				<h1 className="text-display-2 wrap-break-word">{title}</h1>
				{children && <p className="mt-3 max-w-[56ch] text-small text-ink-muted">{children}</p>}
			</div>
			{actions && <div className="flex flex-wrap gap-3 md:shrink-0 md:justify-end">{actions}</div>}
		</header>
	);
}
