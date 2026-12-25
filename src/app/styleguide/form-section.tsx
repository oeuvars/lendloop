import { Field } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TextField } from "@/components/ui/text-field";
import { Textarea } from "@/components/ui/textarea";
import { LISTING_LIMITS, TOOL } from "../../../shared/constants";
import { CONDITION_DISPLAY, SECTIONS } from "./constants";
import { ListingForm } from "./listing-form";
import { Section, Specimen } from "./specimen";

/** Fields, alone and in the listing form. */
export function FormSection() {
	return (
		<Section section={SECTIONS.FORMS}>
			<Specimen title="Listing form">{(theme) => <ListingForm toasterId={theme} />}</Specimen>
			<Specimen title="Select and text area on their own, and a disabled field">
				{() => (
					<div className="flex max-w-md flex-col gap-5">
						<Select defaultValue="good">
							<SelectTrigger aria-label="Condition">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{TOOL.CONDITIONS.map((condition) => (
									<SelectItem key={condition} value={condition}>
										{CONDITION_DISPLAY.NAMES[condition]}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Textarea aria-label="Description" maxLength={LISTING_LIMITS.DESCRIPTION_MAX_LENGTH} />
						<Field label="Lender">
							<TextField value="Asha K." disabled readOnly />
						</Field>
					</div>
				)}
			</Specimen>
		</Section>
	);
}
