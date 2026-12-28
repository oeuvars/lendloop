import { classNames } from "@/components/ui/class-names";
import { CategoryList } from "./category-list";
import { OPENING_LAYOUT, PAGE_LAYOUT } from "./constants";
import { DrillStage } from "./drill-stage";
import { FreeCount } from "./free-count";
import { Ground } from "./ground";
import { HomeHeader } from "./home-header";
import { MobileCheckoutOpening } from "./mobile-checkout-opening";
import { SignInButton } from "./sign-in-button";

/** The drill, the tagline, how many tools are free, and a list of categories. */
export function Opening() {
	return (
		<>
			<MobileCheckoutOpening />

			<section aria-labelledby="opening-title" className="hidden grid-cols-1 md:grid">
				<DrillStage className="md:col-start-1 md:row-start-1">
					<HomeHeader />
					<h1
						id="opening-title"
						className="col-span-4 text-display-1 motion-safe:animate-[ui-rise_300ms_var(--ease-ui)_both] motion-reduce:animate-[ui-fade-in_300ms_ease-out_both] md:col-span-8 md:col-start-1 md:row-start-3 md:whitespace-nowrap lg:col-span-9 lg:landscape:[--display-limit:calc((50vw-6rem)/10)]"
					>
						Borrow what you need.
						<br />
						Lend what you don&rsquo;t.
					</h1>
					<div className="relative z-20 col-span-4 mt-6 motion-safe:animate-[ui-rise_300ms_var(--ease-ui)_100ms_both] motion-reduce:animate-[ui-fade-in_300ms_ease-out_both] md:col-span-3 md:col-start-1 md:row-start-1 md:mt-0 md:self-start">
						<FreeCount />
						<p className="mt-4 max-w-77.5 text-small">
							LendLoop is a board where neighbors list the tools they can lend. You ask for one for set dates, and its
							owner decides.
						</p>
					</div>
					<div className="relative z-20 col-span-4 mt-6 motion-safe:animate-[ui-rise_300ms_var(--ease-ui)_200ms_both] motion-reduce:animate-[ui-fade-in_300ms_ease-out_both] md:col-span-7 md:col-start-1 md:row-start-4 md:mt-8">
						<SignInButton />
					</div>
				</DrillStage>

				<div className={OPENING_LAYOUT.OVERLAY}>
					<Ground className="md:hidden" />
					<div className={classNames(PAGE_LAYOUT.GRID, "h-full content-end pt-16 md:pt-0 md:pb-12")}>
						<CategoryList />
					</div>
				</div>
			</section>
		</>
	);
}
