/** The parts of the address that say which page is showing. */
export interface PageAddress {
	pathname: string;
	searchParams: Pick<URLSearchParams, "get">;
}
