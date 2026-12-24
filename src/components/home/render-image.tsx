import type { ComponentProps } from "react";
import type { RenderSource } from "./types";

/** A decorative studio render. Its box is reserved before the file arrives. */
export function RenderImage({
	render,
	...props
}: Omit<ComponentProps<"img">, "src" | "srcSet" | "width" | "height" | "alt"> & { render: RenderSource }) {
	return (
		// eslint-disable-next-line @next/next/no-img-element -- The renders are exported at the sizes they are served.
		<img
			alt=""
			src={render.src}
			srcSet={render.srcSet}
			width={render.width}
			height={render.height}
			decoding="async"
			{...props}
		/>
	);
}
