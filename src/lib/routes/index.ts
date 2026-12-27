import type { Id } from "../../../convex/_generated/dataModel";
import type { DateRange, ToolCategory } from "../../../shared/types";
import { APP_ROUTES, ROUTE_QUERY } from "./constants";
import type { PageAddress } from "./types";

/** The addresses of the signed-in pages. */
export class AppPaths {
	/** The list of tools, narrowed to a category when one is given. */
	tools({ category }: { category?: ToolCategory } = {}) {
		return this.inCategory(APP_ROUTES.TOOLS, category);
	}

	/** One tool. Keeps the category of the list or the days chosen to borrow it. */
	tool(toolId: Id<"tools">, { category, range }: { category?: ToolCategory; range?: DateRange } = {}) {
		const params = new URLSearchParams();
		if (category) params.set(ROUTE_QUERY.CATEGORY, category);
		if (range) {
			params.set(ROUTE_QUERY.START_DATE, range.startDate);
			params.set(ROUTE_QUERY.END_DATE, range.endDate);
		}
		const query = params.toString();

		return query ? `${APP_ROUTES.TOOLS}/${toolId}?${query}` : `${APP_ROUTES.TOOLS}/${toolId}`;
	}

	/** One of the person's own listings. */
	listing(toolId: Id<"tools">) {
		return `${APP_ROUTES.LISTINGS}/${toolId}`;
	}

	/** The form for a new listing, with a category chosen. */
	newListing({ category }: { category: ToolCategory }) {
		return this.inCategory(APP_ROUTES.LISTING_NEW, category);
	}

	/** A request the person sent. */
	request(loanId: Id<"loans">) {
		return `${APP_ROUTES.REQUESTS}/${loanId}`;
	}

	/** A request the person received. */
	incomingLoan(loanId: Id<"loans">) {
		return `${APP_ROUTES.INCOMING}/${loanId}`;
	}

	/** One listing, as an admin sees it. */
	adminListing(toolId: Id<"tools">) {
		return `${APP_ROUTES.ADMIN_LISTINGS}/${toolId}`;
	}

	/** One lender, as an admin sees them. */
	adminLender(userId: Id<"users">) {
		return `${APP_ROUTES.ADMIN_LENDERS}/${userId}`;
	}

	/**
	 * Whether the address is the page `href` names or one below it, with every query parameter of `href`
	 * set to the same value.
	 */
	isCurrent(href: string, { pathname, searchParams }: PageAddress) {
		const [path, query] = href.split("?");
		if (pathname !== path && !pathname.startsWith(`${path}/`)) return false;

		return [...new URLSearchParams(query)].every(([name, value]) => searchParams.get(name) === value);
	}

	private inCategory(path: string, category: ToolCategory | undefined) {
		return category ? `${path}?${ROUTE_QUERY.CATEGORY}=${category}` : path;
	}
}

export const paths = new AppPaths();
