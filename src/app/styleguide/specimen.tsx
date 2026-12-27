import type { ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import { HeadingLevel } from "@/components/ui/heading";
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
 * The same content in the light and dark themes, side by side from `lg`, with the type sizes and the volt
 * buttons of the app. `isStacked` keeps them one above the other, for content that needs the full width.
 * `isPublic` leaves both out, for what stands outside the signed-in app.
 */
export function Specimen({
	title,
	isStacked = false,
	isPublic = false,
	children,
}: {
	title: string;
	isStacked?: boolean;
	isPublic?: boolean;
	/**
	 * Called once for each theme, so each copy has its own elements. One element put in both themes
	 * renders a server component once, so both copies carry the same ids, and a `url(#…)` fill or an
	 * `aria-labelledby` in the second copy points at the first.
	 */
	children: (theme: SpecimenTheme) => ReactNode;
}) {
	return (
		<div>
			<h3 className="text-data">{title}</h3>
			<div className={classNames("mt-3 grid grid-cols-1", !isStacked && "lg:grid-cols-2")}>
				{SPECIMEN.THEMES.map((theme) => (
					<ThemeScope
						key={theme}
						theme={theme}
						className={classNames("min-w-0 p-4 md:p-6", !isPublic && "desk-type volt-buttons")}
					>
						{/* The headings of the kit stand under the title of the specimen. */}
						<HeadingLevel level={4}>{children(theme)}</HeadingLevel>
					</ThemeScope>
				))}
			</div>
		</div>
	);
}
