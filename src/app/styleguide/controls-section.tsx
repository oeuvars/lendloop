import { RecordList, RecordRow } from "@/components/ui/record-list";
import { SpecificationList, SpecificationRow } from "@/components/ui/specification-list";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SAMPLE_LENDERS, SECTIONS } from "./constants";
import { FilterSpecimen } from "./filter-specimen";
import { Section, Specimen } from "./specimen";

export function ControlsSection() {
	return (
		<Section section={SECTIONS.CONTROLS}>
			<Specimen title="Filter chips">
				<FilterSpecimen />
			</Specimen>
			<Specimen title="Tabs">
				<Tabs defaultValue="lenders">
					<TabsList aria-label="Admin views">
						<TabsTrigger value="loans" count={9}>
							Loans
						</TabsTrigger>
						<TabsTrigger value="listings" count={24}>
							Listings
						</TabsTrigger>
						<TabsTrigger value="lenders" count={3}>
							Lenders
						</TabsTrigger>
						<TabsTrigger value="automation">Automation</TabsTrigger>
					</TabsList>
					<TabsContent value="loans">
						<p className="text-small">Every loan on the board, newest first.</p>
					</TabsContent>
					<TabsContent value="listings">
						<p className="text-small">Every listing, with the option to remove it.</p>
					</TabsContent>
					<TabsContent value="lenders">
						<RecordList>
							{SAMPLE_LENDERS.ACCOUNTS.map((lender) => (
								<RecordRow
									key={lender.name}
									title={lender.name}
									details={<span>Listings {lender.listings}</span>}
									actions={
										<>
											<span aria-hidden="true" className="text-data">
												Trusted Lender
											</span>
											<Switch aria-label={`Trusted Lender, ${lender.name}`} defaultChecked={lender.isTrusted} />
										</>
									}
								/>
							))}
						</RecordList>
					</TabsContent>
					<TabsContent value="automation">
						<SpecificationList>
							<SpecificationRow term="Overdue reminders">Last seen 3 hours ago</SpecificationRow>
							<SpecificationRow term="Sent">214</SpecificationRow>
							<SpecificationRow term="Not confirmed">1</SpecificationRow>
						</SpecificationList>
					</TabsContent>
				</Tabs>
			</Specimen>
			<Specimen title="Switch">
				<div className="flex flex-wrap items-center gap-8">
					<Switch aria-label="Trusted Lender, Ravi M." />
					<Switch aria-label="Trusted Lender, Asha K." defaultChecked />
					<Switch aria-label="Trusted Lender, Meera S." disabled />
				</div>
			</Specimen>
		</Section>
	);
}
