import { classNames } from "@/components/ui/class-names";
import { PAGE_LAYOUT, RENDERS } from "./constants";
import { RenderImage } from "./render-image";
import { ToolColumns } from "./tool-columns";

/** Every listed tool by category, beside two close views of the drill. */
export function FreeToday() {
	return (
		<section
			aria-labelledby="free-today-title"
			className={classNames(PAGE_LAYOUT.GRID, PAGE_LAYOUT.FIRST_SECTION_GAP)}
		>
			<div className="col-span-4 grid grid-cols-2 content-start md:grid-cols-1">
				{[RENDERS.DRILL_COLLAR, RENDERS.DRILL_CONTROLS].map((render) => (
					<div key={render.src} className="aspect-square overflow-hidden rounded-full">
						<RenderImage render={render} loading="lazy" className="size-full object-cover" />
					</div>
				))}
			</div>

			<div className="col-span-4 mt-12 md:col-span-7 md:col-start-6 md:mt-0">
				<h2 id="free-today-title" className="text-display-2">
					Free to borrow <br />
					today
				</h2>
				<ToolColumns />
			</div>
		</section>
	);
}
