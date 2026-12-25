import type { ComponentProps } from "react";
import type { ToolRender } from "@/lib/renders/types";

/**
 * A tool's studio picture. The name always stands beside it, so it has no text of its own.
 * `sizes` says how wide it is drawn, which picks the file.
 */
export function RenderPicture({
	render,
	sizes,
	...props
}: Omit<ComponentProps<"img">, "src" | "srcSet" | "sizes" | "width" | "height" | "alt"> & {
	render: ToolRender;
	sizes: string;
}) {
	return (
		// eslint-disable-next-line @next/next/no-img-element -- The files exist at the sizes they are served.
		<img
			data-slot="render-picture"
			alt=""
			src={render.src}
			srcSet={render.srcSet}
			sizes={sizes}
			width={render.width}
			height={render.height}
			decoding="async"
			{...props}
		/>
	);
}
