import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { DeskScope } from "@/components/shell/desk-scope";
import { SampleFrame } from "./sample-frame";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function SampleLayout({ children }: { children: ReactNode }) {
	// A development page. A production build prerenders it as the 404.
	if (process.env.NODE_ENV === "production") notFound();

	return (
		<DeskScope>
			<SampleFrame>{children}</SampleFrame>
		</DeskScope>
	);
}
