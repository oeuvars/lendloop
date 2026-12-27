import { classNames } from "@/components/ui/class-names";
import { RegistrationFrame } from "@/components/ui/registration-marks";
import { VoltLabel } from "@/components/ui/volt-label";
import { LOAN_POLICY, REMINDER_POLICY } from "../../../shared/constants";
import { CUTOUT_LAYOUT, PAGE_LAYOUT, RENDERS, TOOL_SHADOW } from "./constants";
import { Ground } from "./ground";
import { RenderImage } from "./render-image";
import { ScrollReveal } from "./scroll-reveal";

/** The three steps of a loan and what the reminders do, beside the tape measure. */
export function LoanSteps() {
	return (
		<section
			aria-labelledby="loan-steps-title"
			className={classNames(PAGE_LAYOUT.GRID, PAGE_LAYOUT.SECTION_GAP, "relative isolate items-start")}
		>
			<Ground light="pool" />
			<ScrollReveal className="col-span-4 md:col-span-5">
				<h2 id="loan-steps-title" className="isolate text-display-2 whitespace-nowrap">
					What you lend <br />
					{/* Behind the heading's text, so the block does not cover the descender above it. */}
					<VoltLabel className="relative -z-10">comes back</VoltLabel>
				</h2>
				<ol className="mt-10 max-w-96">
					<li className="border-t py-4">
						<h3 className="text-data">Request</h3>
						<p className="mt-1 text-small">
							The borrower picks dates, up to {LOAN_POLICY.MAX_RANGE_DAYS} days, and sends a request.
						</p>
					</li>
					<li className="border-t py-4">
						<h3 className="text-data">Approve</h3>
						<p className="mt-1 text-small">
							You approve or decline it. Once approved, each of you sees the other&rsquo;s email to arrange pickup.
						</p>
					</li>
					<li className="border-t py-4">
						<h3 className="text-data">Return</h3>
						<p className="mt-1 text-small">You mark the tool returned when it is back.</p>
					</li>
				</ol>
				<p className="mt-6 max-w-96 text-small text-ink-muted">
					If a tool is late, the borrower gets an email reminder, then another every {REMINDER_POLICY.INTERVAL_DAYS} days
					until you mark it returned, {REMINDER_POLICY.MAX_REMINDERS} at most.
				</p>
			</ScrollReveal>

			<ScrollReveal delayMs={100} className="col-span-4 mt-12 md:col-span-6 md:col-start-7 md:mt-0 lg:col-span-7 lg:col-start-6">
				<RegistrationFrame>
					<div className={classNames(CUTOUT_LAYOUT.TAPE_MEASURE, "relative mx-auto aspect-square")}>
						<div aria-hidden="true" className="absolute top-[11%] left-[18%] size-[60%] rounded-full border-[1.5px] border-ink" />
						<RenderImage
							render={RENDERS.TAPE_MEASURE}
							sizes="(min-width: 768px) 55vw, 90vw"
							loading="lazy"
							className={classNames("relative size-full", TOOL_SHADOW.CAST)}
						/>
					</div>
				</RegistrationFrame>
			</ScrollReveal>
		</section>
	);
}
