import { classNames } from "@/components/ui/class-names";
import { Logo } from "@/components/ui/logo";
import { VoltLabel } from "@/components/ui/volt-label";
import { LOAN_POLICY } from "../../../shared/constants";
import { CUTOUT_LAYOUT, PAGE_LAYOUT, RENDERS, TOOL_SHADOW } from "./constants";
import { Ground } from "./ground";
import { RenderImage } from "./render-image";
import { SignInButton } from "./sign-in-button";

/** What happens after sign-in, with the socket set standing at the bottom of the page. */
export function Closing() {
	return (
		<section
			aria-labelledby="closing-title"
			className={classNames(PAGE_LAYOUT.GRID, PAGE_LAYOUT.SECTION_GAP, "relative isolate items-start")}
		>
			<Ground light="window" />
			<div className="col-span-4 md:col-span-6 md:row-start-1">
				<h2 id="closing-title" className="text-display-2">
					Ask for a tool <br />
					or list your own
				</h2>
				{/* On a phone it takes 8px of the page's right padding, or its words need a third line. */}
				<p className="mt-6 max-w-[42ch] text-small max-md:-mr-2">
					To borrow, pick your dates and send the owner a request. To lend, list a tool and approve or decline each request for it.
				</p>
			</div>

			<div className="col-span-4 mt-10 md:col-span-4 md:col-start-9 md:row-start-1 md:mt-0 lg:col-span-3 lg:col-start-10">
				<p className="text-display-2">
					<VoltLabel unit="days" className="whitespace-nowrap">
						Up to {LOAN_POLICY.MAX_RANGE_DAYS}
					</VoltLabel>
				</p>
				<div className="mt-6">
					<SignInButton />
				</div>
			</div>

			{/*
			 * The logo ends the page. From tablet width it is the carabiner alone, and the rail of the socket
			 * set stands level with its foot.
			 */}
			<div className="col-span-4 mt-16 md:col-span-3 md:col-start-1 md:row-start-2 md:mt-0 md:self-end md:pb-12">
				<Logo className="h-9 md:hidden" />
				<Logo variant="mark" className="hidden h-[clamp(8rem,15vw,15rem)] md:block" />
			</div>

			<div
				className={classNames(
					CUTOUT_LAYOUT.SOCKET_SET,
					"col-span-4 mt-12 w-full justify-self-end pb-8 md:col-span-9 md:col-start-4 md:row-start-2 md:mt-16 md:self-end md:pb-12",
				)}
			>
				<RenderImage
					render={RENDERS.SOCKET_SET}
					sizes="(min-width: 1440px) 1100px, (min-width: 768px) 72vw, 96vw"
					loading="lazy"
					className={classNames(CUTOUT_LAYOUT.BLEED, CUTOUT_LAYOUT.STAND, TOOL_SHADOW.CAST)}
				/>
			</div>
		</section>
	);
}
