/** One destination within a link: under it in the sidebar, and a chip on a phone. */
export interface NavigationPlace {
	href: string;
	label: string;
}

/** One destination of the signed-in frame. */
export interface NavigationLink {
	href: string;
	label: string;
	/** A count shown beside the label, with the sentence a screen reader hears. */
	badge?: {
		count: number;
		label: string;
	};
	places?: readonly NavigationPlace[];
	/** The first chip of a phone, when the link itself shows everything its places narrow down. */
	everythingLabel?: string;
}
