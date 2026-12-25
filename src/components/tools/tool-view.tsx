"use client";

import { useQuery } from "convex/react";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/shell/page-header";
import { LOGO } from "@/components/ui/constants";
import { SpecificationList, SpecificationRow } from "@/components/ui/specification-list";
import { VoltLabel } from "@/components/ui/volt-label";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { loanDates } from "@/lib/dates";
import { neighborNames } from "@/lib/neighbors";
import { CONDITION_DISPLAY } from "@/lib/tools/constants";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { BookingSection } from "./booking-section";
import { ToolSkeleton } from "./tool-skeleton";
import { ToolStatus } from "./tool-status";

/** One tool, its booked dates, and the way to ask for it. */
export function ToolView() {
	const toolId = useParams<{ toolId: Id<"tools"> }>()?.toolId;
	const tool = useQuery(api.tools.detail, toolId ? { toolId } : "skip");

	if (!tool) return <ToolSkeleton />;

	return (
		<>
			{/* React puts this ahead of the page's metadata title and takes it out when the route is left. */}
			<title>{`${tool.name} | ${LOGO.NAME}`}</title>
			<PageHeader title={tool.name}>
				<ToolStatus isOnLoan={tool.isOnLoan} />
			</PageHeader>
			{/* The second track is two calendar months and their gap. */}
			<div
				className={
					"mt-8 xl:grid xl:grid-cols-[minmax(0,28rem)_minmax(0,40.125rem)] xl:items-start xl:gap-12"
				}
			>
				<div className="min-w-0">
					<SpecificationList className="max-w-md">
						<SpecificationRow term="Category">
							{CATEGORY_DISPLAY.NAMES[tool.category]}
						</SpecificationRow>
						<SpecificationRow term="Condition">
							{CONDITION_DISPLAY.NAMES[tool.condition]}
						</SpecificationRow>
						<SpecificationRow term="Lender">
							{neighborNames.describe(tool.lender)}
							{tool.lender.isTrustedLender && (
								<>
									{" "}
									<VoltLabel size="data" className="ml-1">
										Trusted Lender
									</VoltLabel>
								</>
							)}
						</SpecificationRow>
					</SpecificationList>
					<section className="mt-10">
						<h2 className="text-heading">Description</h2>
						<p className="mt-2 max-w-[56ch] whitespace-pre-line text-body wrap-anywhere">
							{tool.description || "The lender has not added a description."}
						</p>
					</section>
					<section className="mt-10">
						<h2 className="text-heading">Booked dates</h2>
						{tool.bookedRanges.length > 0 ? (
							<ul className="mt-2 text-data">
								{tool.bookedRanges.map((range) => (
									<li key={`${range.startDate} ${range.endDate}`} className="py-1">
										{loanDates.describeRange(range)}
									</li>
								))}
							</ul>
						) : (
							<p className="mt-2 text-body">No dates are booked.</p>
						)}
					</section>
				</div>
				<BookingSection key={tool.toolId} tool={tool} />
			</div>
		</>
	);
}
