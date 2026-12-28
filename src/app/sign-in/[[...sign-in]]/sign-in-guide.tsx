import Link from "next/link";
import { encodeCode39 } from "@/components/ui/code39";
import { GLYPH } from "@/components/ui/constants";
import { RenderPicture } from "@/components/ui/tool/render-picture";
import type { ToolRender } from "@/lib/renders/types";
import { PUBLIC_ROUTES } from "@/lib/routes/constants";
import { LOAN_POLICY, REMINDER_POLICY } from "../../../../shared/constants";

const BARCODE_VALUE = "LL-TM5-14D";

const TAPE_VIEW_SIZE = 500;

const LOAN_STEPS = [
	{
		number: "01",
		title: "Request",
		detail: `Pick up to ${LOAN_POLICY.MAX_RANGE_DAYS} days, ${LOAN_POLICY.MAX_LEAD_DAYS} days ahead.`,
	},
	{
		number: "02",
		title: "Approve",
		detail: "Owner decides; emails unlock for pickup.",
	},
	{
		number: "03",
		title: "Return",
		detail: `Late reminders send every ${REMINDER_POLICY.INTERVAL_DAYS} days (${REMINDER_POLICY.MAX_REMINDERS} max).`,
	},
] as const;

const RULER_DAYS = Array.from({ length: LOAN_POLICY.MAX_RANGE_DAYS + 1 }, (_, day) => day);

const REMINDER_OFFSETS = Array.from(
	{ length: REMINDER_POLICY.MAX_REMINDERS },
	(_, index) => `+${(index + 1) * REMINDER_POLICY.INTERVAL_DAYS}`,
).join(" / ");

const TAPE_SHADOW =
	"[filter:drop-shadow(12px_24px_26px_rgb(26_32_44/0.16))_drop-shadow(2px_5px_5px_rgb(26_32_44/0.08))]";

const MOBILE_TAPE_SHADOW =
	"[filter:drop-shadow(6px_12px_14px_rgb(26_32_44/0.16))_drop-shadow(1px_3px_3px_rgb(26_32_44/0.08))]";

function BackArrow() {
	return (
		<svg
			viewBox={`0 0 ${GLYPH.GRID} ${GLYPH.GRID}`}
			width={14}
			height={14}
			fill="none"
			stroke="currentColor"
			strokeWidth={GLYPH.STROKE_WIDTH}
			aria-hidden="true"
			focusable="false"
			className="shrink-0"
		>
			<path d="M13 8H3M7.5 3.5 3 8l4.5 4.5" />
		</svg>
	);
}

/** Compact return link shown in the mobile poster header. */
export function SignInMobileBackLink() {
	return (
		<Link
			href={PUBLIC_ROUTES.HOME}
			className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-small whitespace-nowrap text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75 lg:hidden"
		>
			<BackArrow />
			Back to board
		</Link>
	);
}

/** Desktop top datum bar pairing the sign-in sheet label with a link back to the public board. */
export function SignInTopBar() {
	return (
		<div className="hidden min-h-11 items-center justify-between gap-4 border-b border-ink/10 pb-2.5 lg:flex">
			<span aria-hidden="true" className="text-data-small text-ink-muted">
				Sheet 02 · Sign in
			</span>
			<Link
				href={PUBLIC_ROUTES.HOME}
				className="inline-flex items-center gap-2 text-small text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
			>
				<BackArrow />
				Back to tool board
			</Link>
		</div>
	);
}

/** Compact mobile tape measure specimen positioned beside the headline with no overlap. */
export function SignInMobileTape({ render }: { render: ToolRender }) {
	return (
		<div
			aria-hidden="true"
			className="pointer-events-none relative -mr-1 aspect-square w-24 shrink-0 select-none min-[360px]:w-28 sm:w-36 lg:hidden"
		>
			<svg
				viewBox={`0 0 ${TAPE_VIEW_SIZE} ${TAPE_VIEW_SIZE}`}
				fill="none"
				focusable="false"
				className="absolute inset-0 h-full w-full overflow-visible"
			>
				<circle cx={290} cy={225} r={185} stroke="rgb(0 0 0 / 0.14)" strokeWidth={2.5} strokeDasharray="16 14" />
			</svg>
			<RenderPicture
				render={render}
				sizes="(min-width: 640px) 9rem, (min-width: 360px) 7rem, 6rem"
				className={`relative block size-full object-contain ${MOBILE_TAPE_SHADOW}`}
			/>
		</div>
	);
}

/** Three-step lending overview sitting beneath the sign-in form. */
export function SignInSteps() {
	return (
		<section aria-labelledby="sign-in-steps-heading" className="w-full">
			<h2 id="sign-in-steps-heading" className="mb-2.5 text-data-small text-ink-muted">
				What happens next
			</h2>
			<ol>
				{LOAN_STEPS.map((step) => (
					<li key={step.number} className="flex items-start gap-3.5 border-t border-rule py-3">
						<span aria-hidden="true" className="w-6 shrink-0 pt-px text-data-small text-ink-muted">
							{step.number}
						</span>
						<div className="min-w-0">
							<h3 className="text-data-small text-ink">{step.title}</h3>
							<p className="mt-0.5 text-[0.8125rem] leading-[1.45] text-ink-muted">{step.detail}</p>
						</div>
					</li>
				))}
			</ol>
		</section>
	);
}

/**
 * Right-side specimen for wide viewports: the orange Code 39 asset label paired with the tape
 * measure render and locked drafting guides pointing to its blade scale.
 */
export function SignInTapeSpecimen({ render }: { render: ToolRender }) {
	const barcode = encodeCode39(BARCODE_VALUE);

	return (
		<div
			aria-hidden="true"
			className="pointer-events-none relative hidden h-full min-w-0 flex-1 flex-col items-end justify-center pb-5 select-none min-[82rem]:flex"
		>
			<div className="flex w-full max-w-[30.625rem] flex-col items-end justify-center gap-6">
				{barcode && (
					<div className="relative z-2 inline-flex flex-col items-start gap-2 rounded-panel bg-volt px-3.5 py-3 text-on-volt">
						<div className="flex w-full justify-between gap-6 text-data-small">
							<span>LL-TM5</span>
							<span>5 m</span>
						</div>
						<svg
							viewBox={`0 0 ${barcode.width} 1`}
							preserveAspectRatio="none"
							fill="currentColor"
							focusable="false"
							className="block h-10 max-w-full"
							style={{ width: `${Math.round(barcode.width * 1.15)}px` }}
						>
							{barcode.bars.map((bar) => (
								<rect key={bar.offset} x={bar.offset} y={0} width={bar.width} height={1} />
							))}
						</svg>
					</div>
				)}

				<div className="relative -mr-3 aspect-square w-[min(30.625rem,100%,calc(100dvh-23rem))] max-w-full">
					<svg
						viewBox={`0 0 ${TAPE_VIEW_SIZE} ${TAPE_VIEW_SIZE}`}
						fill="none"
						focusable="false"
						className="absolute inset-0 z-1 h-full w-full overflow-visible"
					>
						<circle cx={290} cy={215} r={175} stroke="rgb(0 0 0 / 0.14)" strokeWidth={1} strokeDasharray="6 6" />
						<line
							x1={398}
							y1={-32}
							x2={345}
							y2={115}
							stroke="rgb(0 0 0 / 0.32)"
							strokeWidth={1.2}
							strokeDasharray="4 4"
						/>
						<circle cx={345} cy={115} r={4} fill="var(--surface-raised)" stroke="var(--ink)" strokeWidth={1.5} />
						<line x1={88} y1={365} x2={88} y2={460} stroke="var(--volt)" strokeWidth={1.5} />
						<circle cx={88} cy={365} r={3.5} fill="var(--volt)" />
					</svg>

					<RenderPicture
						render={render}
						sizes="(min-width: 90rem) 31rem, (min-width: 82rem) 24rem, 0px"
						className={`relative z-2 block size-full object-contain ${TAPE_SHADOW}`}
					/>

					<div className="absolute bottom-[1.2%] left-[3.2%] z-3 rounded-label border border-rule bg-surface-raised px-2 py-1 text-data-small whitespace-nowrap text-ink">
						Blade · 1–{LOAN_POLICY.MAX_RANGE_DAYS} day scale
					</div>
				</div>
			</div>
		</div>
	);
}

/** Bottom 00–14 day ruler translating the tape measure motif into the maximum loan length. */
export function SignInLoanRuler() {
	return (
		<div className="flex flex-col gap-2.5 border-t border-ink">
			<div
				aria-hidden="true"
				className="relative grid"
				style={{ gridTemplateColumns: `repeat(${RULER_DAYS.length}, minmax(0, 1fr))` }}
			>
				<div className="absolute inset-x-0 top-0 h-1.5 bg-volt/16" />
				{RULER_DAYS.map((day) => {
					const isBound = day === 0 || day === LOAN_POLICY.MAX_RANGE_DAYS;
					const isMajor = day % 2 === 0;
					const tickClass = isBound
						? "h-5.5 w-0.5 bg-volt"
						: isMajor
							? "h-4.5 w-px bg-ink"
							: "h-2.5 w-px bg-ink/35";

					return (
						<div key={day} className="relative flex flex-col items-start gap-1.5">
							<div className="flex h-5.5 items-start">
								<span className={tickClass} />
							</div>
							<span
								className={`text-data-small ${isBound ? "font-title text-ink" : "text-ink-muted"}`}
							>
								{String(day).padStart(2, "0")}
							</span>
						</div>
					);
				})}
			</div>

			<div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-ink/10 pt-1.5">
				<span className="inline-flex items-center gap-2 text-data-small text-ink">
					<span aria-hidden="true" className="inline-block size-2 shrink-0 rounded-[1px] bg-volt" />
					Day 00 pickup → Day {LOAN_POLICY.MAX_RANGE_DAYS} max return
				</span>
				<span className="text-data-small text-ink-muted">
					Late reminders: {REMINDER_OFFSETS} days
				</span>
			</div>
		</div>
	);
}
