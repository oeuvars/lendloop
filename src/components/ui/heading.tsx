"use client";

import { createContext, useContext, type ComponentProps, type ReactNode } from "react";

const HeadingLevelContext = createContext(1);

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

/** Sets the level of every `Heading` inside. */
export function HeadingLevel({ level, children }: { level: number; children: ReactNode }) {
	return <HeadingLevelContext value={level}>{children}</HeadingLevelContext>;
}

/** The heading of the level around it, an `h1` when nothing sets one. */
export function Heading(props: ComponentProps<"h1">) {
	const level = useContext(HeadingLevelContext);
	// HTML stops at `h6`. A function that returned the tag would read to the lint rules as a new component.
	const Tag = `h${Math.min(level, 6)}` as HeadingTag;

	return <Tag data-slot="heading" {...props} />;
}

/** A heading one level below `Heading`. */
export function Subheading(props: ComponentProps<"h2">) {
	const level = useContext(HeadingLevelContext) + 1;
	const Tag = `h${Math.min(level, 6)}` as HeadingTag;

	return <Tag data-slot="subheading" {...props} />;
}
