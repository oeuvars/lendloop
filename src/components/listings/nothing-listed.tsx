import { CategoryTiles } from "@/components/listings/category-tiles";
import { Heading, Subheading } from "@/components/ui/heading";

/** What the section says to a person without a listing. */
export function NothingListed({
	hasHeadingAbove = false,
}: {
	/** Set where the list keeps its own heading over the notice. */
	hasHeadingAbove?: boolean;
}) {
	if (hasHeadingAbove) {
		return <Subheading className="text-heading">What could you lend?</Subheading>;
	}

	return (
		<div data-slot="nothing-listed" className="@container flex flex-col">
			<Heading className="text-display-2 [--display-2:min(3.5rem,11cqi)] motion-safe:animate-[ui-rise_300ms_var(--ease-ui)_both] motion-reduce:animate-[ui-fade-in_300ms_ease-out_both]">
				What could you lend?
			</Heading>
			<p className="mt-3 max-w-2xl text-pretty text-lead text-ink-muted motion-safe:animate-[ui-rise_300ms_var(--ease-ui)_100ms_both] motion-reduce:animate-[ui-fade-in_300ms_ease-out_both]">
				Choose a kind and the listing starts there. You answer every request, and a borrower sees your
				email only after you approve.
			</p>
			<CategoryTiles
				size="large"
				className="mt-8 motion-safe:animate-[ui-rise_300ms_var(--ease-ui)_200ms_both] motion-reduce:animate-[ui-fade-in_300ms_ease-out_both]"
			/>
		</div>
	);
}
