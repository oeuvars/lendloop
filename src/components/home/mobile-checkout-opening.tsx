"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { encodeCode39 } from "@/components/ui/code39";
import { ArrowUpRightGlyph } from "@/components/ui/glyphs";
import { Logo } from "@/components/ui/logo";
import { APP_ROUTES, PUBLIC_ROUTES } from "@/lib/routes/constants";
import { LOAN_POLICY } from "../../../shared/constants";
import { countFree, groupByCategory } from "./catalog-summary";
import { HOME_LINKS, RENDERS, TOOL_SHADOW } from "./constants";
import { Ground } from "./ground";
import { useListedTools } from "./listed-tools";
import { RenderImage } from "./render-image";

/**
 * Mobile homepage opening framed as a perforated neighborhood tool checkout tag:
 * asset stub with Code 39 barcode, ghost free count behind the drill, binder-tab pill,
 * stamped loan ledger, full-width CTA, and 2-column category tabs.
 */
export function MobileCheckoutOpening() {
	const { isSignedIn } = useAuth();
	const signedIn = Boolean(isSignedIn);
	const tools = useListedTools();
	const freeCount = tools ? countFree(tools) : null;
	const groups = groupByCategory(tools ?? []);
	const paddedCount = freeCount === null ? null : String(freeCount).padStart(3, "0");
	const barcodeValue = paddedCount ? `LL-${paddedCount}` : "LL-BOARD";
	const barcode = encodeCode39(barcodeValue);

	return (
		<section aria-labelledby="opening-title-mobile" className="relative flex flex-col overflow-x-clip md:hidden">
			{/* Top perforated asset stub */}
			<header className="relative z-10 flex items-center justify-between gap-3 border-b-[1.5px] border-dashed border-ink/28 bg-surface-raised px-5 py-1.5">
				<Link href={PUBLIC_ROUTES.HOME} className="flex min-h-11 items-center" aria-label="LendLoop home">
					<Logo className="h-[1.5625rem]" />
				</Link>

				<div className="flex shrink-0 flex-col items-end gap-0.5" aria-hidden="true">
					{barcode && (
						<svg
							viewBox={`0 0 ${barcode.width} 1`}
							preserveAspectRatio="none"
							fill="currentColor"
							focusable="false"
							className="block h-5 w-24"
						>
							{barcode.bars.map((bar) => (
								<rect key={bar.offset} x={bar.offset} y={0} width={bar.width} height={1} />
							))}
						</svg>
					)}
					<span className="font-mono text-[0.5625rem] leading-none tracking-[0.06em] text-ink-muted uppercase tabular-nums">
						{paddedCount ? `LL-BOARD · ${paddedCount}` : "LL-BOARD"}
					</span>
				</div>

				{/* Recessed ticket-stub notches sitting on the perforation line */}
				<span
					aria-hidden="true"
					className="pointer-events-none absolute -bottom-[9px] -left-2 z-20 size-4 rounded-full bg-ground-deep shadow-[inset_0_0_0_1px_rgb(0_0_0/0.14)]"
				/>
				<span
					aria-hidden="true"
					className="pointer-events-none absolute -right-2 -bottom-[9px] z-20 size-4 rounded-full bg-ground-deep shadow-[inset_0_0_0_1px_rgb(0_0_0/0.14)]"
				/>
			</header>

			{/* Hero drill stage over ghost free count */}
			<div className="relative isolate flex h-[clamp(15.5rem,77vw,18.75rem)] items-center justify-center overflow-hidden">
				<Ground light="slant" />

				{freeCount !== null && (
					<span
						aria-hidden="true"
						className="pointer-events-none absolute top-[-1.125rem] left-2.5 z-1 font-title text-[clamp(12.5rem,70vw,17.375rem)] leading-[0.88] tracking-[-0.065em] text-ink/[0.055] tabular-nums select-none"
					>
						{freeCount}
					</span>
				)}

				<div
					aria-hidden="true"
					className="pointer-events-none absolute top-4.5 right-5 z-2 text-right font-mono text-[0.625rem] leading-[1.4] tracking-[0.04em] text-ink-muted uppercase"
				>
					Item class: Shared
					<br />
					Status: Checkout
				</div>

				<div className="relative z-3 w-[min(19.25rem,79vw)] -translate-x-2 translate-y-3 -rotate-4">
					<RenderImage
						render={RENDERS.DRILL}
						sizes="80vw"
						fetchPriority="high"
						className={`block h-auto w-full ${TOOL_SHADOW.CAST}`}
					/>
				</div>
			</div>

			{/* Clamped orange binder tab straddling the slip rule */}
			<div className="relative z-20 -mb-3.5 flex items-center justify-between gap-2 px-5">
				<span className="inline-flex items-center gap-[7px] rounded-[3px] bg-volt px-[11px] py-[7px] font-mono text-[0.6875rem] leading-none tracking-[0.04em] text-on-volt uppercase shadow-[0_3px_0_rgb(0_0_0/0.14)] tabular-nums">
					<span
						aria-hidden="true"
						className="size-[7px] shrink-0 rounded-full bg-ground shadow-[inset_0_1px_1px_rgb(0_0_0/0.25)]"
					/>
					{freeCount !== null ? `${freeCount} free today` : "Ready to borrow"}
				</span>
				<span
					aria-hidden="true"
					className="bg-ground px-1.5 py-0.5 font-mono text-[0.625rem] leading-none tracking-[0.04em] text-ink-muted uppercase"
				>
					Loan slip № 01
				</span>
			</div>

			{/* Stamped checkout slip */}
			<div className="relative z-10 flex flex-col gap-4 border-t-[1.5px] border-ink bg-surface-raised px-5 pt-7.5 pb-6">
				<h1
					id="opening-title-mobile"
					className="font-title text-[clamp(1.625rem,8.2vw,2rem)] leading-[1.03] tracking-[-0.035em] text-ink"
				>
					Borrow what you need.
					<br />
					Lend what you don&rsquo;t.
				</h1>

				{/* 3-column loan ledger */}
				<dl className="grid grid-cols-3 border-y border-rule">
					<div className="flex flex-col gap-[3px] py-[9px] pr-2">
						<dt className="font-mono text-[0.59375rem] leading-none tracking-[0.04em] text-ink-muted uppercase">
							Max loan
						</dt>
						<dd className="text-[0.875rem] font-title leading-[1.2] tracking-[-0.015em] text-ink tabular-nums">
							{LOAN_POLICY.MAX_RANGE_DAYS} days
						</dd>
					</div>
					<div className="flex flex-col gap-[3px] border-l border-rule py-[9px] pl-2.5 pr-2">
						<dt className="font-mono text-[0.59375rem] leading-none tracking-[0.04em] text-ink-muted uppercase">
							Handoff
						</dt>
						<dd className="text-[0.875rem] font-title leading-[1.2] tracking-[-0.015em] text-ink">
							Via email
						</dd>
					</div>
					<div className="flex flex-col gap-[3px] border-l border-rule py-[9px] pl-2.5">
						<dt className="font-mono text-[0.59375rem] leading-none tracking-[0.04em] text-ink-muted uppercase">
							Fee
						</dt>
						<dd className="text-[0.875rem] font-title leading-[1.2] tracking-[-0.015em] text-ink">
							Free
						</dd>
					</div>
				</dl>

				{/* Full-width primary checkout CTA */}
				<Link
					href={signedIn ? APP_ROUTES.HOME : HOME_LINKS.SIGN_IN}
					className="group/cta flex min-h-12 items-center justify-between rounded-panel bg-action px-[18px] font-mono text-[0.78125rem] leading-none tracking-[0.04em] text-on-action uppercase transition-[scale,opacity] duration-150 ease-(--ease-ui) [-webkit-tap-highlight-color:transparent] hover:opacity-90 motion-safe:active:scale-[0.98]"
				>
					<span>{signedIn ? "Open the board" : "Sign in to check out"}</span>
					<ArrowUpRightGlyph className="size-3.5 shrink-0 motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-(--ease-ui) motion-safe:group-hover/cta:translate-x-[1.5px] motion-safe:group-hover/cta:-translate-y-[1.5px]" />
				</Link>

				{/* Summary + anchor jump */}
				<div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-rule pt-3 text-[0.78125rem] text-ink-muted">
					<span className="tabular-nums">
						{tools ? `${tools.length} neighbor ${tools.length === 1 ? "tool" : "tools"} listed` : "Neighbor tool board"}
					</span>
					<a
						href="#free-today-title"
						className="inline-flex min-h-9 items-center font-title text-ink underline decoration-1 underline-offset-3"
					>
						Browse categories &darr;
					</a>
				</div>

				{/* Punched category ledger cards */}
				{groups.length > 0 && (
					<nav aria-label="Categories" className="pt-1">
						<ul className="grid grid-cols-2 gap-2">
							{groups.map((group) => (
								<li key={group.category}>
									<a
										href={`#${group.anchorId}`}
										className="flex min-h-14 flex-col justify-center gap-1 rounded-[3px] border border-rule bg-on-action px-3 py-2.5 transition-[border-color,background-color] duration-150 ease-(--ease-ui) hover:border-ink/40 hover:bg-surface"
									>
										<span className="truncate text-[0.84375rem] font-title leading-[1.2] text-ink">
											{group.name}
										</span>
										<span className="font-mono text-[0.65625rem] leading-none tracking-[0.03em] text-ink-muted uppercase tabular-nums">
											{group.freeCount} of {group.tools.length} free
										</span>
									</a>
								</li>
							))}
						</ul>
					</nav>
				)}
			</div>
		</section>
	);
}
