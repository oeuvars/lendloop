"use client";

import { useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { useDates } from "@/components/shell/use-dates";
import { loanBook } from "@/lib/loans";
import { HOME_VISITS } from "@/lib/loans/home/constants";
import { api } from "../../../../convex/_generated/api";

/**
 * What Home shows now, and the visit it belongs to. `day` is undefined while the loans load, and null when
 * nothing is open. `visit` is a number that another visit changes.
 *
 * A visit ends when the page is left, when its tab is hidden and when the day changes. Nothing is kept of
 * the lists between two visits, so the next one starts from what is open then.
 */
export function useHomeDay() {
	const incoming = useQuery(api.loans.incoming);
	const borrowed = useQuery(api.loans.mine);
	const dates = useDates();
	const [kept, setKept] = useState({
		visit: HOME_VISITS.UNSEEN,
		number: 0,
		date: dates.today,
		isShown: true,
	});
	const lists = incoming && borrowed ? { incoming, borrowed } : null;
	const isSameDay = kept.date === dates.today;
	const before = isSameDay ? kept.visit : HOME_VISITS.UNSEEN;
	const visit = lists ? loanBook.continuedHomeVisit(before, lists) : before;
	const number = isSameDay ? kept.number : kept.number + 1;
	// What arrives while nobody looks is shown, but it is no part of a visit.
	if (kept.isShown && (visit !== kept.visit || !isSameDay)) {
		setKept({ visit, number, date: dates.today, isShown: true });
	}

	// Next hides a page that was left and runs its effects again when it returns. This is declared after the
	// queries, so that they listen again before a new visit is read from them.
	useEffect(() => {
		function show(isShown: boolean) {
			setKept((current) => {
				if (current.isShown === isShown) return current;
				if (isShown) return { ...current, isShown };

				return { visit: HOME_VISITS.UNSEEN, number: current.number + 1, date: current.date, isShown };
			});
		}

		const follow = () => show(document.visibilityState === "visible");
		follow();
		document.addEventListener("visibilitychange", follow);

		return () => {
			document.removeEventListener("visibilitychange", follow);
			show(false);
		};
	}, []);

	return {
		day: lists ? loanBook.homeDay({ ...lists, visit, dates }) : undefined,
		visit: number,
		date: dates.full(dates.today),
	};
}
