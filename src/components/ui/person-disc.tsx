import type { ComponentProps } from "react";
import { neighborNames } from "@/lib/neighbors";
import type { Neighbor } from "../../../shared/types";
import { classNames } from "./class-names";

/** A person's initial in a circle. Decorative, so put their name beside it. */
export function PersonDisc({
	person,
	size = "medium",
	className,
	...props
}: Omit<ComponentProps<"span">, "children"> & {
	person: Pick<Neighbor, "firstName">;
	size?: "small" | "medium";
}) {
	return (
		<span
			data-slot="person-disc"
			aria-hidden="true"
			className={classNames(
				"grid shrink-0 place-items-center rounded-full border border-ink text-data",
				size === "small" ? "size-8" : "size-10",
				className,
			)}
			{...props}
		>
			{neighborNames.initialOf(person)}
		</span>
	);
}
