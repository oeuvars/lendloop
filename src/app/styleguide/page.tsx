import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonsSection } from "./buttons-section";
import { SECTIONS } from "./constants";
import { ControlsSection } from "./controls-section";
import { FeedbackSection } from "./feedback-section";
import { FormSection } from "./form-section";
import { MarksSection } from "./marks-section";
import { NavigationSection } from "./navigation-section";
import { PaletteSection } from "./palette-section";
import { RecordsSection } from "./records-section";
import { SpecificationSection } from "./specification-section";
import { StatusSection } from "./status-section";
import { TypeSection } from "./type-section";

export const metadata: Metadata = {
	title: "LendLoop style guide",
	robots: { index: false, follow: false },
};

export default function StyleGuidePage() {
	// A development page. A production build prerenders it as the 404.
	if (process.env.NODE_ENV === "production") notFound();

	return (
		// Not a `main`: the navigation specimens bring their own.
		<div className="px-4 py-8 md:px-8">
			<h1 className="text-display-2">Style guide</h1>
			<nav aria-label="Sections" className="mt-6">
				<ul className="flex flex-wrap gap-x-6 text-data">
					{Object.values(SECTIONS).map((section) => (
						<li key={section.id}>
							<a href={`#${section.id}`} className="flex min-h-11 items-center underline underline-offset-4">
								{section.title}
							</a>
						</li>
					))}
				</ul>
			</nav>
			<div className="mt-12 flex flex-col gap-24">
				<PaletteSection />
				<TypeSection />
				<MarksSection />
				<ButtonsSection />
				<StatusSection />
				<SpecificationSection />
				<FormSection />
				<ControlsSection />
				<RecordsSection />
				<FeedbackSection />
				<NavigationSection />
			</div>
		</div>
	);
}
