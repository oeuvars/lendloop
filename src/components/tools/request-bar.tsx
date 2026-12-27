import { ERROR_TEXT } from "@/components/ui/constants";
import { ActionBar } from "@/components/ui/detail/action-bar";
import { Notice } from "@/components/ui/notice";
import { SpecularButton } from "@/components/ui/specular-button";
import type { DateWriter } from "@/lib/dates/writer";
import type { DateRange } from "../../../shared/types";
import { REQUEST_WORDS } from "./constants";

/** The button that asks for the chosen days, the words about them, and what stopped a request. */
export function RequestBar({
	range,
	canExtend,
	lender,
	problem,
	refusal,
	isPending,
	onSend,
	dates,
}: {
	range?: DateRange;
	/** Whether the chosen day can be followed by the next. */
	canExtend: boolean;
	/** The lender's name as it reads on screen. */
	lender: string;
	/** Why the chosen days cannot be sent, once that is to be said. */
	problem?: string;
	/** Why the server did not take the request. */
	refusal: string | null;
	isPending: boolean;
	onSend: () => void;
	dates: DateWriter;
}) {
	return (
		<ActionBar
			// A phone's words take room from the gap, and on the narrowest ones from the right edge too.
			className="flex-wrap gap-y-3 pane-narrow:gap-x-3 pane-narrow:max-[22.5rem]:gap-x-2 pane-narrow:max-[22.5rem]:pr-4"
		>
			{/* Here and not beside the days, because on a phone only the bar is sure to be on the screen. */}
			{problem ? (
				<p role="alert" className="basis-full text-small text-signal">
					{ERROR_TEXT.PREFIX} {problem}
				</p>
			) : (
				refusal && (
					<Notice tone="alert" title="Your request was not sent" className="basis-full">
						{refusal}
					</Notice>
				)
			)}
			<SpecularButton type="button" className="shrink-0 max-[22.5rem]:px-3" isPending={isPending} onClick={onSend}>
				Request to borrow
			</SpecularButton>
			{/* Takes the room the button leaves, so that long words wrap beside it and never drop under it. */}
			<div role="status" className="flex-1">
				{/* The narrowest panes set it smaller, or the longest month runs under the button. */}
				<p className="text-heading pane-narrow:@max-[24rem]/pane:text-body">
					{range ? (
						<>
							{dates.long(range)}
							<span className="pane-narrow:hidden">, {dates.length(range)}</span>
						</>
					) : (
						<>
							<span className="pane-narrow:hidden">Choose your days</span>
							<span className="pane-wide:hidden">Choose days</span>
						</>
					)}
				</p>
				<p className="text-small text-ink-muted">
					{range ? (
						<>
							<span className="pane-narrow:hidden">
								{canExtend && `${REQUEST_WORDS.EXTEND} `}
								{lender} gets an email. {REQUEST_WORDS.CANCEL_UNTIL}
							</span>
							<span className="pane-wide:hidden">
								{dates.length(range)}
								{/* A narrow pane writes this under the days, outside what is announced. */}
								{canExtend && <span className="sr-only">. {REQUEST_WORDS.EXTEND}</span>}
							</span>
						</>
					) : (
						<>
							<span className="pane-narrow:hidden">
								Start with the day you pick it up, then the day you bring it back.
							</span>
							<span className="pane-wide:hidden">First day, then last day</span>
						</>
					)}
				</p>
			</div>
		</ActionBar>
	);
}
