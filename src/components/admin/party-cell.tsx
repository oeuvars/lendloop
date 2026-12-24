import { DataTableCell } from "@/components/ui/data-table";
import { neighborNames } from "@/lib/neighbors";
import type { Neighbor } from "../../../shared/types";

/** One side of a loan in the admin table, with the address to write to. */
export function PartyCell({ person }: { person: Neighbor & { email: string } }) {
	return (
		<DataTableCell>
			<div className="min-w-40 max-w-64 wrap-anywhere">
				<div>{neighborNames.describe(person)}</div>
				<a href={`mailto:${person.email}`} className="text-small text-ink-muted underline underline-offset-4">
					{person.email}
				</a>
			</div>
		</DataTableCell>
	);
}
