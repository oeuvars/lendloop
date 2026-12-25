import type { PaginationOptions, PaginationResult } from "convex/server";
import { LISTING_LIMITS, TOOL } from "../../../shared/constants";
import type {
	AdminListing,
	LenderAccount,
	Listing,
	ListingRemover,
	PublicTool,
	ToolCategory,
	ToolDetail,
	ToolSummary,
} from "../../../shared/types";
import type { Doc, Id, TableNames } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { refuse } from "../../lib/errors";
import { limiter } from "../../lib/limiter";
import type { AuditLog } from "../audit";
import type { Loans } from "../loans";
import type { Actor, ToolOccupancy } from "../types";
import type { Users } from "../users";

/** The fields of a listing its owner writes. */
type ListingDraft = Pick<Doc<"tools">, "name" | "category" | "condition" | "description">;

/** Listings, their catalog views and their removal. */
export class Tools<Ctx extends QueryCtx = QueryCtx> {
	private readonly ctx: Ctx;
	private readonly actor: Actor;
	private readonly users: Users<Ctx>;
	private readonly loans: Loans<Ctx>;
	private readonly audit: AuditLog<Ctx>;

	constructor({
		ctx,
		actor,
		users,
		loans,
		audit,
	}: {
		ctx: Ctx;
		actor?: Actor;
		users: Users<Ctx>;
		loans: Loans<Ctx>;
		audit: AuditLog<Ctx>;
	}) {
		this.ctx = ctx;
		this.actor = actor;
		this.users = users;
		this.loans = loans;
		this.audit = audit;
	}

	/**
	 * The public catalog. Each category gives up its newest tools in turn until the
	 * catalog is full, so a busy category cannot push the others out.
	 */
	async listed(): Promise<PublicTool[]> {
		const byCategory = await Promise.all(
			TOOL.CATEGORIES.map((category) =>
				this.ctx.db
					.query("tools")
					.withIndex("by_listed_and_category", (q) =>
						q.eq("isListed", true).eq("category", category),
					)
					.order("desc")
					.take(LISTING_LIMITS.PUBLIC_CATALOG_SIZE),
			),
		);
		// The sort is stable, so tools of equal rank stay in category order.
		const chosen = new Set(
			byCategory
				.flatMap((tools) => tools.map((tool, rank) => ({ toolId: tool._id, rank })))
				.sort((first, second) => first.rank - second.rank)
				.slice(0, LISTING_LIMITS.PUBLIC_CATALOG_SIZE)
				.map(({ toolId }) => toolId),
		);
		return await Promise.all(
			byCategory
				.flat()
				.filter((tool) => chosen.has(tool._id))
				.map(async ({ _id, name, category }) => {
					const { isOnLoan } = await this.loans.occupancy(_id);
					return { name, category, isOnLoan };
				}),
		);
	}

	/** Listed tools, newest first, across all categories or within one. */
	async list({
		category,
		paginationOpts,
	}: {
		category?: ToolCategory;
		paginationOpts: PaginationOptions;
	}): Promise<PaginationResult<ToolSummary>> {
		const tools = this.ctx.db.query("tools");
		const listed = category
			? tools.withIndex("by_listed_and_category", (q) =>
					q.eq("isListed", true).eq("category", category),
				)
			: tools.withIndex("by_listed", (q) => q.eq("isListed", true));
		const result = await listed.order("desc").paginate(paginationOpts);

		const owners = new Map<Id<"users">, Promise<Doc<"users">>>();
		const page = await Promise.all(
			result.page.map(async (tool) => {
				const owner = owners.get(tool.ownerId) ?? this.users.find(tool.ownerId);
				owners.set(tool.ownerId, owner);
				const [lender, occupancy] = await Promise.all([
					owner,
					this.loans.occupancy(tool._id),
				]);
				return this.summary({ tool, lender, occupancy });
			}),
		);
		return { ...result, page };
	}

	async detail(toolId: string): Promise<ToolDetail> {
		const { _id: actorId, role } = this.signedIn;
		const tool = await this.find(this.resolved(toolId, { in: "tools" }));
		if (!tool.isListed && tool.ownerId !== actorId && role !== "admin") refuse("NOT_FOUND");
		const [lender, occupancy] = await Promise.all([
			this.users.find(tool.ownerId),
			this.loans.occupancy(tool._id),
		]);
		return {
			...this.summary({ tool, lender, occupancy }),
			bookedRanges: occupancy.bookedRanges,
		};
	}

	/**
	 * One listing with its lender and open loans. It answers for a removed listing too, because
	 * the pane an admin has open must outlive the removal made from it. Only an admin function
	 * may call it.
	 */
	async detailAsAdmin(toolId: string): Promise<AdminListing> {
		const tool = await this.find(this.resolved(toolId, { in: "tools" }));
		const [lender, occupancy, owned, openLoans] = await Promise.all([
			this.users.find(tool.ownerId),
			this.loans.occupancy(tool._id),
			this.ownedBy(tool.ownerId),
			this.loans.openOn(tool._id),
		]);
		const listingCount = owned.filter(({ isListed }) => isListed).length;
		return {
			...this.summary({ tool, lender, occupancy }),
			isListed: tool.isListed,
			lender: this.account({ user: lender, listingCount }),
			openLoans,
		};
	}

	/** The tools one user lists, newest first. */
	async listedBy(userId: string): Promise<ToolSummary[]> {
		const lender = await this.users.find(this.resolved(userId, { in: "users" }));
		const listed = (await this.ownedBy(lender._id)).filter(({ isListed }) => isListed);
		return await Promise.all(
			listed.map(async (tool) => {
				const occupancy = await this.loans.occupancy(tool._id);
				return this.summary({ tool, lender, occupancy });
			}),
		);
	}

	/** The signed-in user's listings, removed ones included. */
	async mine(): Promise<Listing[]> {
		const tools = await this.ownedBy(this.signedIn._id);
		return await Promise.all(
			tools.map(async (tool) => {
				const { isOnLoan, hasApprovedLoan } = await this.loans.occupancy(tool._id);
				return {
					toolId: tool._id,
					name: tool.name,
					category: tool.category,
					condition: tool.condition,
					description: tool.description,
					isOnLoan,
					isListed: tool.isListed,
					canRemove: tool.isListed && !hasApprovedLoan,
					removedBy: tool.removedBy ?? null,
					removedAt: tool.removedAt ?? null,
				};
			}),
		);
	}

	/**
	 * Owners of any listing. One whose tools are all removed stays, with a count of
	 * zero, so an admin can still take the Trusted Lender badge away.
	 *
	 * One read of the whole table and one per owner, about 6,000 documents at 1,000
	 * users and 5,000 rows, under the 32,000 a query may scan. Removed rows are
	 * never deleted, so the read grows with history. Skipping from owner to owner
	 * would still read every row to count it, with an extra query per owner.
	 */
	async lenders(): Promise<LenderAccount[]> {
		const tools = await this.ctx.db.query("tools").collect();
		const listingCounts = new Map<Id<"users">, number>();
		for (const { ownerId, isListed } of tools) {
			listingCounts.set(ownerId, (listingCounts.get(ownerId) ?? 0) + (isListed ? 1 : 0));
		}
		const accounts = await Promise.all(
			[...listingCounts].map(async ([userId, listingCount]) =>
				this.account({ user: await this.users.find(userId), listingCount }),
			),
		);
		return accounts.sort(
			(first, second) =>
				first.firstName.localeCompare(second.firstName) ||
				first.lastInitial.localeCompare(second.lastInitial),
		);
	}

	async create(
		this: Tools<MutationCtx>,
		draft: ListingDraft,
	): Promise<{ toolId: Id<"tools"> }> {
		const ownerId = this.signedIn._id;
		const listing = this.validated(draft);
		await limiter.consume(this.ctx, { action: "CREATE_LISTING", by: ownerId });
		const toolId = await this.ctx.db.insert("tools", { ...listing, ownerId, isListed: true });
		return { toolId };
	}

	async edit(
		this: Tools<MutationCtx>,
		{ toolId, ...draft }: ListingDraft & { toolId: Id<"tools"> },
	): Promise<null> {
		await this.editable(toolId);
		await this.ctx.db.patch(toolId, this.validated(draft));
		return null;
	}

	/** The owner's removal, refused while the tool is booked or out. */
	async remove(this: Tools<MutationCtx>, toolId: Id<"tools">): Promise<null> {
		await this.editable(toolId);
		const { hasApprovedLoan } = await this.loans.occupancy(toolId);
		if (hasApprovedLoan) refuse("INVALID_TRANSITION");
		await this.unlist({ toolId, removedBy: "owner" });
		return null;
	}

	/** Always allowed. An approved loan stays open until the tool comes back. */
	async removeAsAdmin(this: Tools<MutationCtx>, toolId: Id<"tools">): Promise<null> {
		const tool = await this.find(toolId);
		if (!tool.isListed) refuse("INVALID_TRANSITION");
		await this.unlist({ toolId, removedBy: "admin" });
		await this.audit.record({
			action: "listing.removed",
			target: { type: "tools", id: toolId },
		});
		return null;
	}

	private async unlist(
		this: Tools<MutationCtx>,
		{ toolId, removedBy }: { toolId: Id<"tools">; removedBy: ListingRemover },
	): Promise<void> {
		await this.ctx.db.patch(toolId, { isListed: false, removedBy, removedAt: Date.now() });
		await this.loans.declineOpenRequests(toolId);
	}

	/** Every listing of one user, removed ones included, newest first. */
	private async ownedBy(ownerId: Id<"users">): Promise<Doc<"tools">[]> {
		return await this.ctx.db
			.query("tools")
			.withIndex("by_owner", (q) => q.eq("ownerId", ownerId))
			.order("desc")
			.collect();
	}

	/** Loads a listing the signed-in user owns and has not removed. */
	private async editable(toolId: Id<"tools">): Promise<Doc<"tools">> {
		const actorId = this.signedIn._id;
		const tool = await this.find(toolId);
		if (tool.ownerId !== actorId) refuse("FORBIDDEN");
		if (!tool.isListed) refuse("INVALID_TRANSITION");
		return tool;
	}

	private async find(toolId: Id<"tools">): Promise<Doc<"tools">> {
		const tool = await this.ctx.db.get(toolId);
		if (!tool) refuse("NOT_FOUND");
		return tool;
	}

	/**
	 * A page passes on whatever stands in its URL. Text that is no id of the table names
	 * nothing, so it is refused like the id of a row that is gone. The queries take text
	 * because `v.id` would fail before the handler, without a code a page can read.
	 */
	private resolved<Table extends TableNames>(
		id: string,
		{ in: table }: { in: Table },
	): Id<Table> {
		const resolvedId = this.ctx.db.normalizeId(table, id);
		if (!resolvedId) refuse("NOT_FOUND");
		return resolvedId;
	}

	/** Trims the text, then checks its length. Only the draft's own fields pass through. */
	private validated({ name, category, condition, description }: ListingDraft): ListingDraft {
		const listing = {
			name: name.trim(),
			category,
			condition,
			description: description.trim(),
		};
		if (
			listing.name.length < LISTING_LIMITS.NAME_MIN_LENGTH ||
			listing.name.length > LISTING_LIMITS.NAME_MAX_LENGTH ||
			listing.description.length > LISTING_LIMITS.DESCRIPTION_MAX_LENGTH
		) {
			refuse("INVALID_INPUT");
		}
		return listing;
	}

	private summary({
		tool,
		lender,
		occupancy,
	}: {
		tool: Doc<"tools">;
		lender: Doc<"users">;
		occupancy: ToolOccupancy;
	}): ToolSummary {
		return {
			toolId: tool._id,
			name: tool.name,
			category: tool.category,
			condition: tool.condition,
			description: tool.description,
			isOnLoan: occupancy.isOnLoan,
			dueDate: occupancy.dueDate,
			isOwn: tool.ownerId === this.signedIn._id,
			lender: this.users.lender(lender),
		};
	}

	private account({
		user,
		listingCount,
	}: {
		user: Doc<"users">;
		listingCount: number;
	}): LenderAccount {
		return { ...this.users.lender(user), userId: user._id, email: user.email, listingCount };
	}

	private get signedIn(): Doc<"users"> {
		if (!this.actor) refuse("UNAUTHENTICATED");
		return this.actor;
	}
}
