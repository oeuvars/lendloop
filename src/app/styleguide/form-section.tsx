import { SECTIONS } from "./constants";
import { ListingForm } from "./listing-form";
import { RequestForm } from "./request-form";
import { Section, Specimen } from "./specimen";

export function FormSection() {
	return (
		<Section section={SECTIONS.FORMS}>
			<Specimen title="Listing form">{(theme) => <ListingForm toasterId={theme} />}</Specimen>
			<Specimen title="Request form">{(theme) => <RequestForm toasterId={theme} />}</Specimen>
		</Section>
	);
}
