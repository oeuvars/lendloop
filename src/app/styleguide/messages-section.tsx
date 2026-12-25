import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { SkeletonRows } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/toast";
import { LOAN_POLICY } from "../../../shared/constants";
import { DeclineRequestDialog, RemoveListingDialog } from "./confirm-actions";
import { SECTIONS } from "./constants";
import { FailureSpecimen } from "./failure-specimen";
import { Section, Specimen } from "./specimen";
import { ToastTriggers } from "./toast-triggers";

/** What the app says: notices, failures, toasts, confirmations and loading. */
export function MessagesSection() {
	const makeAction = () => (
		<Button type="button" variant="secondary" size="small">
			Choose other dates
		</Button>
	);

	return (
		<Section section={SECTIONS.MESSAGES}>
			<Specimen title="Notices">
				{() => (
					<div className="flex flex-col gap-8">
						<Notice title="Waiting for Asha K.">
							Your request expires if the start date passes with no answer.
						</Notice>
						<Notice title="Those days are booked" action={makeAction()}>
							Another neighbor has the tool then.
						</Notice>
						<Notice tone="alert" title="Those dates are taken" action={makeAction()}>
							Another loan was approved for some of these days.
						</Notice>
						<Notice tone="alert" title="Request limit reached">
							You have {LOAN_POLICY.MAX_OPEN_REQUESTS} open requests. Cancel one before you send another.
						</Notice>
					</div>
				)}
			</Specimen>
			<Specimen title="A pane that failed">{(theme) => <FailureSpecimen toasterId={theme} />}</Specimen>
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
							<DeclineRequestDialog tool="Orbital sander" borrower="Meera S." toasterId={theme} shouldFail />
						</div>
					</div>
				)}
			</Specimen>
			<Specimen title="Rows that are loading">
				{() => <SkeletonRows label="Loading loans" count={3} />}
			</Specimen>
		</Section>
	);
}
