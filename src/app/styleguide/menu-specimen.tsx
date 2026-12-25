"use client";

import { Button } from "@/components/ui/button";
import { ArrowUpRightGlyph, CheckGlyph, CloseGlyph } from "@/components/ui/glyphs";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu/menu";
import { toast } from "@/components/ui/toast";
import type { SpecimenTheme } from "./types";

/** A menu with drawings, one choice without and one disabled. */
export function MenuSpecimen({ toasterId }: { toasterId: SpecimenTheme }) {
	return (
		<Menu>
			<MenuTrigger asChild>
				<Button type="button" variant="secondary" size="small">
					Listing actions
				</Button>
			</MenuTrigger>
			<MenuContent align="start">
				<MenuItem
					icon={<CheckGlyph />}
					label="Mark returned"
					onSelect={() => toast.message("Cordless drill marked returned.", { toasterId })}
				/>
				<MenuItem icon={<ArrowUpRightGlyph />} label="Open the listing" />
				<MenuItem label="A choice without a drawing" />
				<MenuItem icon={<CloseGlyph />} label="Remove listing" disabled />
			</MenuContent>
		</Menu>
	);
}
