"use client";

import Link from "next/link";
import { useId, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { classNames } from "@/components/ui/class-names";
import { longestWordWidth } from "@/components/ui/detail/longest-word";
import { Subheading } from "@/components/ui/heading";
import { SpecularButton } from "@/components/ui/specular-button";
import { WholeToolPicture } from "@/components/ui/tool/whole-tool-picture";
import type { ToolRequests } from "@/lib/loans/home/types";
import { paths } from "@/lib/routes";
import { useLoanActions } from "../loan-actions";
import { HOME_CARD_NAME, HOME_PICTURE_SIZES, HOME_WORDS } from "./constants";

/**
 * The requests for one tool. Once they are answered it keeps its size and says what became of them, with
 * nothing to press where the buttons were. A card from 44rem of width has its picture at the right over its
 * whole height, and `spansRow` says that it may get that wide, which picks a larger file.
 */
export function RequestCard({ card, spansRow }: { card: ToolRequests; spansRow: boolean }) {
	const { tool, loan, facts, sentence, waitingCount } = card;
	const { approve, askToDecline } = useLoanActions();
	const id = useId();
	// The sentence a request came with keeps its room, so that the answer does not change the card's height.
	const [kept, setKept] = useState({ loanId: loan.loanId, sentence });
	if (kept.loanId !== loan.loanId) setKept({ loanId: loan.loanId, sentence });
	const isAnswered = waitingCount === 0;
	const isLongName = tool.name.length > HOME_CARD_NAME.LARGE_UP_TO;
	const nameId = `${id}-name`;
	const whoId = `${id}-who`;
	const daysId = `${id}-days`;
	const approveId = `${id}-approve`;
	const declineId = `${id}-decline`;

	return (
		<article
			data-slot="request-card"
			data-tool-id={tool.toolId}
			data-waiting={isAnswered ? undefined : ""}
			tabIndex={-1}
			aria-labelledby={`${nameId} ${whoId} ${daysId}`}
			// `--picture-width` is that of the box beside the name. A narrow card gives it less, and the dates
			// their line first.
			className="@container/card relative flex min-h-72.5 min-w-0 flex-col rounded-panel border border-transparent bg-surface transition-[border-color] duration-150 ease-(--ease-ui) hover:border-volt *:[--picture-width:min(16.375rem,50cqi,100cqi-9.5rem)] *:@max-[23rem]/card:[--picture-width:min(46cqi,100cqi-9.5rem)] @min-[40rem]/pane:min-h-82.5"
		>
			{/* As high as the box of the picture at least. The link of the name covers it. */}
			<div className="relative min-h-40 grow pt-5 pr-[calc(var(--picture-width)+2.125rem)] pb-4 pl-5 @min-[23rem]/card:pt-6.5 @min-[23rem]/card:pl-6.5 @min-[40rem]/pane:min-h-54 @min-[44rem]/card:min-h-0 @min-[44rem]/card:pr-[calc(50cqi+0.75rem)]">
				<Subheading
					id={nameId}
					className={classNames(
						"text-balance wrap-anywhere text-title transition-colors duration-200 ease-(--ease-ui)",
						// A long name takes the column, at a smaller size. In any other the longest word fits the column
						// beside the picture, down to 1.25rem, and on a narrow card down to 1rem.
						isLongName
							? "[--title-limit:1.25rem]"
							: "max-w-[max(5.5em,calc(var(--longest-word)*1em))] [--title-limit:max(1.25rem,(100cqi-var(--picture-width)-3.75rem)/var(--longest-word))] @max-[23rem]/card:[--title-limit:max(1rem,(100cqi-var(--picture-width)-3.375rem)/var(--longest-word))]",
						"@min-[44rem]/card:max-w-none @min-[44rem]/card:[--title-limit:max(1.25rem,(50cqi-2.5rem)/var(--longest-word))]",
						isAnswered && "text-ink-muted",
					)}
					style={{ "--longest-word": longestWordWidth(tool.name) } as CSSProperties}
				>
					<Link
						href={paths.incomingLoan(loan.loanId)}
						className="underline-offset-4 after:absolute after:inset-0 hover:underline"
					>
						{tool.name}
					</Link>
				</Subheading>
				<p className="mt-2 wrap-anywhere text-data-small text-ink-muted">
					<span id={whoId} className="block">
						{facts[0]}
					</span>
					<span id={daysId} className="block">
						{facts[1]}
					</span>
				</p>
			</div>
			<WholeToolPicture
				tool={tool}
				sizes={spansRow ? HOME_PICTURE_SIZES.SPANNING_CARD : HOME_PICTURE_SIZES.CARD}
				className={classNames(
					"pointer-events-none absolute top-5 right-5.5 h-35 w-(--picture-width) items-start justify-items-end transition-opacity duration-200 ease-(--ease-ui) @min-[40rem]/pane:h-49",
					"@min-[44rem]/card:top-6 @min-[44rem]/card:right-10 @min-[44rem]/card:bottom-6 @min-[44rem]/card:h-auto @min-[44rem]/card:w-[calc(50cqi-2.5rem)] @min-[44rem]/card:items-center",
					isAnswered && "opacity-45",
				)}
			/>
			<div className="px-5 pb-5 @min-[23rem]/card:px-6.5 @min-[23rem]/card:pb-6 @min-[44rem]/card:pr-[calc(50cqi+0.75rem)]">
				<p className="grid text-pretty wrap-anywhere text-lead">
					{kept.sentence !== sentence && <span className="invisible [grid-area:1/1]">{kept.sentence}</span>}
					<span className="[grid-area:1/1]">{sentence}</span>
				</p>
				{/* Hidden and not removed after an answer, so that nothing else in the card moves. */}
				<div
					className={classNames(
						"mt-4.5 flex flex-wrap gap-2.5 transition-[opacity,translate,visibility] duration-150 ease-out @max-[23rem]/card:*:min-w-0 @max-[23rem]/card:*:grow @max-[23rem]/card:*:px-5 @max-[23rem]/card:*:wrap-anywhere motion-reduce:transition-[opacity,visibility]",
						isAnswered
							? "invisible pointer-events-none opacity-0 motion-safe:translate-y-1"
							: "opacity-100 motion-safe:translate-y-0",
					)}
				>
					{waitingCount > 1 ? (
						<SpecularButton
							id={approveId}
							href={paths.incomingLoan(loan.loanId)}
							aria-labelledby={`${approveId} ${nameId}`}
						>
							{`Compare ${waitingCount} requests`}
						</SpecularButton>
					) : (
						<>
							<SpecularButton
								type="button"
								id={approveId}
								aria-labelledby={`${approveId} ${nameId}`}
								onClick={() => approve(loan)}
							>
								{`Approve ${loan.borrower.firstName}`}
							</SpecularButton>
							<Button
								type="button"
								variant="secondary"
								id={declineId}
								aria-haspopup="dialog"
								aria-labelledby={`${declineId} ${whoId} ${nameId}`}
								onClick={(event) => askToDecline(loan, event.currentTarget)}
							>
								{HOME_WORDS.DECLINE}
							</Button>
						</>
					)}
				</div>
			</div>
		</article>
	);
}
