import type { ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import { ThemeScope } from "@/components/ui/theme-scope";
import { SPECIMEN } from "./constants";
import type { GuideSection, SpecimenTheme } from "./types";

/** A titled part of the sheet. */
export function Section({ section, children }: { section: GuideSection; children: ReactNode }) {
	const titleId = `${section.id}-title`;

	return (
		<section id={section.id} aria-labelledby={titleId} className="border-t border-ink pt-4">
			<h2 id={titleId} className="text-title">
				{section.title}
			</h2>
			<div className="mt-8 flex flex-col gap-12">{children}</div>
		</section>
	);
}

/**
 * The same content in the light and dark themes, side by side from `lg`. `isStacked` keeps
 * them one above the other, for content that needs the full width.
 */
export function Specimen({
	title,
	isStacked = false,
	children,
}: {
	title: string;
	isStacked?: boolean;
	/** A function when the content has to know which theme it is in. */
	children: ReactNode | ((theme: SpecimenTheme) => ReactNode);
}) {
	return (
		<div>
			<h3 className="text-data">{title}</h3>
			<div className={classNames("mt-3 grid grid-cols-1", !isStacked && "lg:grid-cols-2")}>
				{SPECIMEN.THEMES.map((theme) => (
					<ThemeScope key={theme} theme={theme} className="min-w-0 p-4 md:p-6">
						{typeof children === "function" ? children(theme) : children}
					</ThemeScope>
				))}
			</div>
		</div>
	);
}
