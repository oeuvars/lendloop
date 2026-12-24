import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { SkeletonRows } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/toast";
import { LOAN_POLICY } from "../../../shared/constants";
import { DeclineRequestDialog, RemoveListingDialog } from "./confirm-actions";
import { SAMPLE_EMPTY_STATES, SAMPLE_LOANS, SECTIONS } from "./constants";
import { LinkGuard } from "./link-guard";
import { LoanList } from "./loan-list";
import { Section, Specimen } from "./specimen";
import { ToastTriggers } from "./toast-triggers";

export function FeedbackSection() {
	const loadedLoans = SAMPLE_LOANS.MINE.slice(0, 3);

	return (
		<Section section={SECTIONS.FEEDBACK}>
			<Specimen title="Notices">
				<div className="flex flex-col gap-8">
					<Notice title="Waiting for Asha K.">Your request expires if the start date passes with no answer.</Notice>
					<Notice
						tone="alert"
						title="Those dates are taken"
						action={
							<Button type="button" variant="secondary" size="small">
								Choose other dates
							</Button>
						}
					>
						Another loan was approved for some of these days.
					</Notice>
					<Notice tone="alert" title="Request limit reached">
						You have {LOAN_POLICY.MAX_OPEN_REQUESTS} open requests. Cancel one before you send another.
					</Notice>
				</div>
			</Specimen>
			<Specimen title="Loading beside loaded" isStacked>
				<div className="grid gap-8 md:grid-cols-2">
					<SkeletonRows label="Loading your requests" count={loadedLoans.length} />
					<LoanList loans={loadedLoans} side="mine" />
				</div>
			</Specimen>
			<Specimen title="Empty states">
				<LinkGuard>
					<div className="flex flex-col gap-8">
						{SAMPLE_EMPTY_STATES.LISTS.map(({ title, sentence, action }) => (
							<EmptyState
								key={title}
								title={title}
								action={
									<Button asChild variant="secondary" hasArrow>
										<Link href={action.href}>{action.label}</Link>
									</Button>
								}
							>
								{sentence}
							</EmptyState>
						))}
					</div>
				</LinkGuard>
			</Specimen>
			<Specimen title="Toasts">
				{(theme) => (
					<>
						<ToastTriggers toasterId={theme} />
						{/* One for each theme, apart, so the two never cover each other. */}
						<Toaster id={theme} position={theme === "dark" ? "bottom-right" : "bottom-left"} />
					</>
				)}
			</Specimen>
			<Specimen title="Confirmations">
				{(theme) => (
					<div className="flex flex-col items-start gap-4">
						<div className="flex flex-wrap items-center gap-4">
							<p className="text-body">Cordless drill</p>
							<RemoveListingDialog tool="Cordless drill" toasterId={theme} />
						</div>
						<div className="flex flex-wrap items-center gap-4">
							<p className="text-body">Ravi M., cordless drill</p>
							<DeclineRequestDialog tool="Cordless drill" borrower="Ravi M." toasterId={theme} />
						</div>
						<div className="flex flex-wrap items-center gap-4">
							<p className="text-body">A decline that fails</p>
							<DeclineRequestDialog tool="Jigsaw" borrower="Meera S." toasterId={theme} shouldFail />
						</div>
					</div>
				)}
			</Specimen>
		</Section>
	);
}
