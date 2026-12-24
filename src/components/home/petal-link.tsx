import Link from "next/link";
import { type ReactNode, useId } from "react";
import { PETAL_BUTTON } from "./constants";

/** The page's one call to action, drawn as a tulip petal. */
export function PetalLink({ href, children }: { href: string; children: ReactNode }) {
	const id = useId();
	const { VIEW_BOX, OUTLINE, VEINS, BODY } = PETAL_BUTTON;
	return (
		<Link href={href} className="petal-link">
			<svg viewBox={VIEW_BOX} aria-hidden="true">
				<defs>
					<linearGradient id={`${id}body`} x1="0" x2="1" y1="0.6" y2="0.35">
						{BODY.map(([color, offset]) => (
							<stop key={offset} offset={offset} stopColor={color} />
						))}
					</linearGradient>
					<linearGradient id={`${id}light`} x1="0" x2="0" y1="0" y2="1">
						<stop offset="0" stopColor="#fff" stopOpacity="0.62" />
						<stop offset="0.42" stopColor="#fff" stopOpacity="0" />
						<stop offset="1" stopColor="#d9477f" stopOpacity="0.26" />
					</linearGradient>
					<clipPath id={`${id}edge`}>
						<path d={OUTLINE} />
					</clipPath>
				</defs>
				<g clipPath={`url(#${id}edge)`}>
					<path d={OUTLINE} fill={`url(#${id}body)`} />
					<g fill="none" stroke="#e4588f" strokeOpacity="0.16" strokeWidth="1.6">
						{VEINS.map((bend) => (
							<path
								key={bend}
								d={`M10 ${57 + bend * 0.6}C70 ${54 + bend * 5.2} 190 ${48 + bend * 7.6} 330 ${29 + bend * 1.4}`}
							/>
						))}
					</g>
					<path d={OUTLINE} fill={`url(#${id}light)`} />
					<path d={OUTLINE} fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="2.5" />
				</g>
			</svg>
			<span>{children}</span>
		</Link>
	);
}
