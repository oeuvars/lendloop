import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HoldButton } from "@/components/ui/hold-button";
import { IconButton } from "@/components/ui/icon-button";
import { SpecularButton } from "@/components/ui/specular-button";
import { BUTTON_SPECIMENS, SECTIONS } from "./constants";
import { LinkGuard } from "./link-guard";
import { Section, Specimen } from "./specimen";

/** Every button, and the round buttons with a drawing. */
export function ButtonsSection() {
	return (
		<Section section={SECTIONS.BUTTONS}>
			<Specimen title="Variants, medium and small">
				{() => (
					<ul>
						{BUTTON_SPECIMENS.VARIANTS.map(({ variant, label }) => (
							<li key={variant} className="flex flex-wrap items-center gap-3 border-b py-4">
								<p className="w-full text-data-small text-ink-muted">{variant}</p>
								<Button type="button" variant={variant}>
									{label}
								</Button>
								<Button type="button" variant={variant} size="small">
									{label}
								</Button>
							</li>
						))}
					</ul>
				)}
			</Specimen>
			<Specimen title="Icon buttons, and two disabled">
				{() => (
					<div className="flex flex-wrap items-center gap-4">
						<IconButton label="Approve the request from Ravi M." icon="approve" />
						<IconButton label="Decline the request from Ravi M." icon="decline" />
						<IconButton label="Earlier week" icon="back" />
						<IconButton label="Later week" icon="forward" />
						<IconButton label="Approve the request from Meera S." icon="approve" variant="secondary" />
						<IconButton label="Approve the request from Tom H." icon="approve" disabled />
						<IconButton label="Later week" icon="forward" disabled />
					</div>
				)}
			</Specimen>
			<Specimen title="Specular action & Hold to delete">
				{() => (
					<div className="flex flex-wrap items-center gap-4">
						<SpecularButton type="button" hasArrow>
							Request to borrow
						</SpecularButton>
						<div className="volt-buttons inline-flex">
							<SpecularButton type="button" hasArrow>
								Approve request
							</SpecularButton>
						</div>
						<HoldButton>Hold to remove</HoldButton>
					</div>
				)}
			</Specimen>
			<Specimen title="Arrow, pending, disabled, link">
				{() => (
					<LinkGuard>
						<div className="flex flex-col gap-6">
							<div className="flex flex-wrap items-center gap-3">
								<Button type="button" hasArrow>
									Send request
								</Button>
								<Button type="button" variant="secondary" size="small" hasArrow>
									View listing
								</Button>
							</div>
							<div className="flex flex-wrap items-center gap-3">
								<Button type="button" isPending>
									Sending request
								</Button>
								<Button type="button" variant="secondary" isPending>
									Cancelling
								</Button>
							</div>
							<div className="flex flex-wrap items-center gap-3">
								{BUTTON_SPECIMENS.VARIANTS.map(({ variant, label }) => (
									<Button key={variant} type="button" variant={variant} disabled>
										{label}
									</Button>
								))}
							</div>
							<div className="flex flex-wrap items-center gap-3">
								<Button asChild hasArrow>
									<Link href="/sign-in">Sign in to lend or borrow</Link>
								</Button>
								<Button asChild variant="quiet">
									<Link href="/tools">Browse tools</Link>
								</Button>
							</div>
						</div>
					</LinkGuard>
				)}
			</Specimen>
		</Section>
	);
}
