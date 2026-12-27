import { BarcodeLabel } from "@/components/ui/barcode-label";
import { Button } from "@/components/ui/button";
import { STATUS_DISPLAY } from "@/components/ui/constants";
import { RegistrationFrame } from "@/components/ui/registration-marks";
import { SpecificationFrame, SpecificationList, SpecificationRow } from "@/components/ui/specification-list";
import { StatusText } from "@/components/ui/status-text";
import { VoltLabel } from "@/components/ui/volt-label";
import { LOAN_POLICY } from "../../../shared/constants";
import { SAMPLE_TOOLS, SECTIONS } from "./constants";
import { Section, Specimen } from "./specimen";

/** The pieces only the public pages use. */
export function PublicSection() {
	const { label, tone } = STATUS_DISPLAY.TOOL.available;

	return (
		<Section section={SECTIONS.PUBLIC}>
			<Specimen title="A headline with a highlighted word" isPublic>
				{() => (
					<p className="text-display-2">
						Borrow what <VoltLabel>you need.</VoltLabel>
					</p>
				)}
			</Specimen>
			<Specimen title="Registration frame and barcode label" isPublic>
				{() => (
					<RegistrationFrame className="w-fit max-w-full">
						<BarcodeLabel value="LL-SND-0007" figure={<span className="text-title">0007</span>} />
					</RegistrationFrame>
				)}
			</Specimen>
			<Specimen title="Specification lists, inline and one line per fact" isPublic>
				{() => (
					<div className="flex flex-col gap-8">
						<SpecificationList>
							<SpecificationRow term="Category">Power tools</SpecificationRow>
							<SpecificationRow term="Condition">Good</SpecificationRow>
							<SpecificationRow term="Today">
								<StatusText tone={tone}>{label}</StatusText>
							</SpecificationRow>
						</SpecificationList>
						<SpecificationList layout="line">
							<SpecificationRow term="Loan length">Up to {LOAN_POLICY.MAX_RANGE_DAYS} days</SpecificationRow>
							<SpecificationRow term="Starts">Within {LOAN_POLICY.MAX_LEAD_DAYS} days</SpecificationRow>
						</SpecificationList>
					</div>
				)}
			</Specimen>
			<Specimen title="Specification frame around a list" isPublic>
				{() => (
					<SpecificationFrame asChild>
						<ul>
							{SAMPLE_TOOLS.PICTURED.map((tool) => (
								<li key={tool.name} className="flex justify-between gap-4 py-2.5">
									{tool.name}
									<StatusText tone={tone}>{label}</StatusText>
								</li>
							))}
						</ul>
					</SpecificationFrame>
				)}
			</Specimen>
			<Specimen title="The filled button, at rest, small, pending and disabled" isPublic>
				{() => (
					<div className="flex flex-wrap items-center gap-3">
						<Button type="button">Sign in to lend or borrow</Button>
						<Button type="button" size="small">
							Go to the homepage
						</Button>
						<Button type="button" isPending>
							Try again
						</Button>
						<Button type="button" disabled>
							Try again
						</Button>
					</div>
				)}
			</Specimen>
		</Section>
	);
}
