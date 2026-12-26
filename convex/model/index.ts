import { COMMUNITY } from "../../shared/constants";
import type { ActionCtx, QueryCtx } from "../_generated/server";
import { AuditLog } from "./audit";
import { Automation, Gateway } from "./automation";
import { CommunityDay } from "./day";
import { Demo } from "./demo";
import { Calendar, Loans } from "./loans";
import { PhotoEraser, Photos } from "./photos";
import { Tools } from "./tools";
import type { Actor } from "./types";
import { Users } from "./users";

/**
 * The domain behind every registered function, built per call. A query context
 * yields services whose write methods do not type check.
 */
export class LendLoop<Ctx extends QueryCtx = QueryCtx> {
	readonly users: Users<Ctx>;
	readonly photos: Photos<Ctx>;
	readonly tools: Tools<Ctx>;
	readonly loans: Loans<Ctx>;
	readonly day: CommunityDay<Ctx>;
	readonly automation: Automation<Ctx>;
	readonly demo: Demo<Ctx>;

	constructor({ ctx, actor }: { ctx: Ctx; actor?: Actor }) {
		const calendar = new Calendar({ timeZone: COMMUNITY.TIME_ZONE });
		const audit = new AuditLog({ ctx, actor });
		this.users = new Users({ ctx, actor, audit });
		this.photos = new Photos({ ctx, actor });
		this.automation = new Automation({ ctx, calendar });
		this.loans = new Loans({
			ctx,
			actor,
			users: this.users,
			automation: this.automation,
			photos: this.photos,
			calendar,
		});
		this.day = new CommunityDay({ ctx, calendar, loans: this.loans });
		this.tools = new Tools({
			ctx,
			actor,
			users: this.users,
			loans: this.loans,
			photos: this.photos,
			audit,
		});
		this.demo = new Demo({ ctx, calendar, users: this.users });
	}

	/** Actions have no database, so their side of the domain is entered here. */
	static makeGateway(ctx: ActionCtx): Gateway {
		return new Gateway({ ctx });
	}

	static makePhotoEraser(ctx: ActionCtx): PhotoEraser {
		return new PhotoEraser({ ctx });
	}
}
