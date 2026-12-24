import { NavigationShell } from "@/components/ui/navigation-shell";
import { SAMPLE_LOANS, SAMPLE_NAVIGATION, SECTIONS } from "./constants";
import { LinkGuard } from "./link-guard";
import { LoanList } from "./loan-list";
import { Section, Specimen } from "./specimen";

function SampleShell() {
	return (
		<NavigationShell
			links={[...SAMPLE_NAVIGATION.LINKS]}
			skipLabel="Skip to content"
			// The shell fills the screen in the app. In a specimen it takes its content's height.
			className="min-h-0"
			account={
				<button type="button" aria-label="Account, Priya N." className="flex size-11 items-center justify-center">
					<span aria-hidden="true" className="flex size-8 items-center justify-center rounded-full border border-ink text-data">
						PN
					</span>
				</button>
			}
		>
			<h4 className="text-title">Incoming</h4>
			<div className="mt-4">
				<LoanList loans={SAMPLE_LOANS.INCOMING.slice(0, 2)} side="incoming" />
			</div>
		</NavigationShell>
	);
}

export function NavigationSection() {
	return (
		<Section section={SECTIONS.NAVIGATION}>
			<Specimen title="Wide" isStacked>
				<LinkGuard>
					<div className="overflow-x-auto border">
						<div className="min-w-3xl">
							<SampleShell />
						</div>
					</div>
				</LinkGuard>
			</Specimen>
			<Specimen title="Phone">
				<LinkGuard>
					<div className="max-w-[24.375rem] overflow-hidden border">
						<SampleShell />
					</div>
				</LinkGuard>
			</Specimen>
		</Section>
	);
}
