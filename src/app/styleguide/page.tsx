import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TextLink } from "@/components/ui/text-link";
import { ButtonsSection } from "./buttons-section";
import { SECTIONS } from "./constants";
import { DaysSection } from "./days-section";
import { FormSection } from "./form-section";
import { ListSection } from "./list-section";
import { MarksSection } from "./marks-section";
import { MenusSection } from "./menus-section";
import { MessagesSection } from "./messages-section";
import { OpenedSection } from "./opened-section";
import { PaletteSection } from "./palette-section";
import { PhotosSection } from "./photos-section";
import { PicturesSection } from "./pictures-section";
import { PublicSection } from "./public-section";
import { SAMPLE_ROUTES } from "./sample/constants";
import { StatusSection } from "./status-section";
import { TableSection } from "./table-section";
import { ToolsSection } from "./tools-section";
import { TypeSection } from "./type-section";

export const metadata: Metadata = {
	title: "LendLoop style guide",
	robots: { index: false, follow: false },
};

export default function StyleGuidePage() {
	// A development page. A production build prerenders it as the 404.
	if (process.env.NODE_ENV === "production") notFound();

	return (
		<main className="px-4 py-8 md:px-8">
			<h1 className="text-display-2">Style guide</h1>
			<p className="mt-4 max-w-xl text-body">
				<TextLink href={SAMPLE_ROUTES.LOANS}>Open the sample section</TextLink>. It runs in the real frame and is
				written the way a page is.
			</p>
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
				<ToolsSection />
				<ButtonsSection />
				<StatusSection />
				<ListSection />
				<DaysSection />
				<OpenedSection />
				<PicturesSection />
				<PhotosSection />
				<FormSection />
				<MenusSection />
				<TableSection />
				<MessagesSection />
				<PublicSection />
			</div>
		</main>
	);
}
