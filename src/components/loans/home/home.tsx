"use client";

import { useEffect } from "react";
import { LoanActions } from "../loan-actions";
import { DayLayout } from "./day-layout";
import { FreeTodaySide } from "./free-today-side";
import { HomePlaceholder } from "./home-placeholder";
import { OfferBoundary } from "./offer-boundary";
import { OfferLayout } from "./offer-layout";
import { homeShapeMemory } from "./shape-memory";
import { useFreeToday } from "./use-free-today";
import { useHomeAnswerMoves } from "./use-home-answer-moves";
import { useHomeDay } from "./use-home-day";

// These two read the free tools apart from the rest of the page, so that a failure stays with them.
function FreeSide() {
	return <FreeTodaySide free={useFreeToday()} />;
}

function Offer({ date }: { date: string }) {
	return <OfferLayout date={date} free={useFreeToday()} />;
}

/** Home: what the day holds for a person with something open, and a tool to borrow for one with nothing. */
export function Home() {
	const { day, visit, date } = useHomeDay();
	const { areaRef, moves } = useHomeAnswerMoves(day?.cards ?? []);

	useEffect(() => {
		if (day !== undefined) homeShapeMemory.remember(day);
	}, [day]);

	function layout() {
		if (day === undefined) return <HomePlaceholder />;
		if (day) return <DayLayout date={date} day={day} visit={visit} side={<FreeSide />} />;

		return (
			<OfferBoundary date={date}>
				<Offer date={date} />
			</OfferBoundary>
		);
	}

	return (
		<div ref={areaRef} className="contents">
			<LoanActions moves={moves}>{layout()}</LoanActions>
		</div>
	);
}
