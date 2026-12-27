import { BarcodeLabel } from "@/components/ui/barcode-label";
import {
	ArrowUpRightGlyph,
	CheckGlyph,
	ChevronDownGlyph,
	ChevronLeftGlyph,
	ChevronRightGlyph,
	CloseGlyph,
	MenuGlyph,
	PointerGlyph,
} from "@/components/ui/glyphs";
import { Logo } from "@/components/ui/logo";
import { RegistrationFrame } from "@/components/ui/registration-marks";
import { VoltLabel } from "@/components/ui/volt-label";
import { SECTIONS } from "./constants";
import { Section, Specimen } from "./specimen";

export function MarksSection() {
	const glyphs = [
		{ name: "Arrow", Glyph: ArrowUpRightGlyph },
		{ name: "Chevron down", Glyph: ChevronDownGlyph },
		{ name: "Chevron left", Glyph: ChevronLeftGlyph },
		{ name: "Chevron right", Glyph: ChevronRightGlyph },
		{ name: "Check", Glyph: CheckGlyph },
		{ name: "Close", Glyph: CloseGlyph },
		{ name: "Menu", Glyph: MenuGlyph },
		{ name: "Pointer", Glyph: PointerGlyph },
	];

	return (
		<Section section={SECTIONS.MARKS}>
			<Specimen title="Logo">
				{() => (
					<div className="flex flex-wrap items-end gap-x-12 gap-y-8">
						<Logo className="h-16" />
						<Logo />
						<Logo variant="mark" className="h-16" />
						{/* The app icon, before a phone rounds its corners. */}
						<span className="size-24 bg-[url(/brand/app-icon-192.png)] bg-cover" />
					</div>
				)}
			</Specimen>
			<Specimen title="Registration frame and barcode label">
				{() => (
					<div className="flex flex-wrap items-start gap-8">
						<RegistrationFrame className="max-w-56">
							<p className="text-small">Marks sit at the corners of a figure or a section.</p>
						</RegistrationFrame>
						<BarcodeLabel value="LL-DRL-0042" figure={<span className="text-title">0042</span>} />
					</div>
				)}
			</Specimen>
			<Specimen title="Volt label">
				{() => (
					<div className="flex flex-col items-start gap-6">
						<p className="text-display-2">
							<span className="block">Free to</span>
							<span className="block">
								<VoltLabel>borrow</VoltLabel>
							</span>
							<span className="block">today</span>
						</p>
						<p className="text-title">
							A highlighted <VoltLabel className="ml-0">word</VoltLabel> inside a line
						</p>
						<p className="text-display-2">
							<VoltLabel unit="days">14</VoltLabel>
						</p>
						<p className="pl-1">
							<VoltLabel size="data">Trusted Lender</VoltLabel>
						</p>
					</div>
				)}
			</Specimen>
			<Specimen title="Glyphs">
				{() => (
					<ul className="flex flex-wrap gap-6">
						{glyphs.map(({ name, Glyph }) => (
							<li key={name} className="-mx-1 flex w-26 flex-col items-start gap-2 text-data-small">
								<Glyph />
								{name}
							</li>
						))}
					</ul>
				)}
			</Specimen>
		</Section>
	);
}
