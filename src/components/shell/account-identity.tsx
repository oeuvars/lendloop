import type { ComponentProps } from "react";
import { classNames } from "@/components/ui/class-names";
import { PersonDisc } from "@/components/ui/person-disc";
import { neighborNames } from "@/lib/neighbors";
import type { Profile } from "../../../shared/types";
import { ACCOUNT_ROLES } from "./constants";

/** A person's own disc, name and role. Phrasing content only, so it can stand inside a button. */
export function AccountIdentity({
	person,
	size,
	className,
	...props
}: ComponentProps<"span"> & {
	person: Pick<Profile, "firstName" | "lastInitial" | "role" | "isTrustedLender">;
	/** Small for the sidebar, medium for the phone menu. */
	size: "small" | "medium";
}) {
	const trust = person.isTrustedLender ? ACCOUNT_ROLES.TRUSTED_LENDER : null;
	const role = person.role === "admin" ? ACCOUNT_ROLES.ADMIN : trust;

	return (
		<span
			data-slot="account-identity"
			className={classNames("flex min-w-0 items-center gap-3", className)}
			{...props}
		>
			<PersonDisc person={person} size={size} />
			<span className="grid min-w-0">
				<span className={classNames("truncate", size === "small" && "text-small")}>
					{neighborNames.describe(person)}
				</span>
				{role && <span className="text-data-small text-ink-muted">{role}</span>}
			</span>
		</span>
	);
}
