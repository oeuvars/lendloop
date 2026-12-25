import { SECTIONS } from "./constants";
import { FilterSpecimen } from "./filter-specimen";
import { MenuSpecimen } from "./menu-specimen";
import { Section, Specimen } from "./specimen";

/** A menu and the category filter. */
export function MenusSection() {
	return (
		<Section section={SECTIONS.MENUS}>
			<Specimen title="Menu">{(theme) => <MenuSpecimen toasterId={theme} />}</Specimen>
			<Specimen title="Filter chips">
				{() => <FilterSpecimen />}
			</Specimen>
		</Section>
	);
}
