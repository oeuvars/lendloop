import { PALETTE, SECTIONS } from "./constants";
import { contrastRatio } from "./contrast";
import { Section, Specimen } from "./specimen";
import type { PaletteToken, SpecimenTheme } from "./types";

function valueOf(name: string, theme: SpecimenTheme) {
	return PALETTE.TOKENS.find(({ token }) => token === name)?.[theme] ?? "";
}

export function PaletteSection() {
	return (
		<Section section={SECTIONS.PALETTE}>
			<Specimen title="Color tokens">
				{(theme) => (
					<ul className="grid gap-x-6 sm:grid-cols-2">
						{PALETTE.TOKENS.map(({ token, role, on, ...values }: PaletteToken) => (
							<li key={token} className="flex gap-3 border-b py-3">
								<span
									aria-hidden="true"
									className="size-10 shrink-0 border border-ink/40"
									style={{ backgroundColor: `var(--${token})` }}
								/>
								<div className="min-w-0">
									<p className="text-data">{token}</p>
									<p className="text-data-small wrap-anywhere text-ink-muted">{values[theme]}</p>
									<p className="text-small">{role}</p>
									<p className="text-data-small text-ink-muted">
										{contrastRatio(values[theme], { against: valueOf("ground", theme) })} on ground
										{on && `, ${contrastRatio(values[theme], { against: valueOf(on, theme) })} on ${on}`}
									</p>
								</div>
							</li>
						))}
					</ul>
				)}
			</Specimen>
		</Section>
	);
}
