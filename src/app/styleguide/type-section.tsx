import { SECTIONS, TYPE_SCALE } from "./constants";
import { Section, Specimen } from "./specimen";

export function TypeSection() {
	return (
		<Section section={SECTIONS.TYPE}>
			<Specimen title="Every step">
				{() => (
					<ul>
						{TYPE_SCALE.STEPS.map((step) => (
							<li key={step.className} className="border-b py-4">
								<p className="text-data-small text-ink-muted">
									{step.className} <span className="normal-case">{step.size}</span>
								</p>
								<p className={`mt-2 ${step.className}`}>{step.copy}</p>
							</li>
						))}
					</ul>
				)}
			</Specimen>
		</Section>
	);
}
