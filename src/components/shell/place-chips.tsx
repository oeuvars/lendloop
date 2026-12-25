"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { FilterChips } from "@/components/ui/filter-chips";
import type { PageAddress } from "@/lib/routes/types";
import { useDeskFrame } from "./desk-frame";
import { matchLink, usePageAddress } from "./navigation-links";
import type { NavigationLink } from "./types";

interface ChipsProps {
	link: NavigationLink;
	className?: string;
}

/** The chips of a link's places. Without an address none is chosen. */
function Chips({ link, address, className }: ChipsProps & { address: PageAddress | null }) {
	const { place } = matchLink(link, address);
	const chips = (link.places ?? []).map((option) => ({ ...option, isSelected: option === place }));
	if (link.everythingLabel) {
		const isSelected = address !== null && !place;
		chips.unshift({ href: link.href, label: link.everythingLabel, isSelected });
	}

	return <FilterChips items={chips} label={link.label} className={className} />;
}

function ChosenChips(props: ChipsProps) {
	return <Chips {...props} address={usePageAddress()} />;
}

function CurrentPlaceChips({ className }: { className?: string }) {
	const { links } = useDeskFrame();
	// The path alone finds the link. The query, which only says which chip is chosen, is unknown while
	// any page prerenders.
	const address = { pathname: usePathname() ?? "", searchParams: new URLSearchParams() };
	const link = links.find((candidate) => candidate.places && matchLink(candidate, address).isCurrent);
	if (!link) return null;

	return (
		<Suspense fallback={<Chips link={link} address={null} className={className} />}>
			<ChosenChips link={link} className={className} />
		</Suspense>
	);
}

/**
 * The places of the current link as chips, for a phone, which has no sidebar to list them. Renders
 * nothing when the link has none, or while a route with an unknown id prerenders.
 */
export function PlaceChips({ className }: { className?: string }) {
	return (
		<Suspense fallback={null}>
			<CurrentPlaceChips className={className} />
		</Suspense>
	);
}
