import { TITLE_LETTERS } from "./constants";

/** The width of one letter, in em. */
function widthOf(letter: string) {
	return (
		TITLE_LETTERS.CLASSES.find(({ letters }) => letters.includes(letter))?.width ?? TITLE_LETTERS.OTHER_WIDTH
	);
}

/** How wide a whole title is at most on one line, in em of its size. */
export function titleWidth(title: string) {
	return Array.from(title).reduce((total, letter) => total + widthOf(letter), 0);
}

/**
 * How wide the longest word of a title is at most, in em of its size. A line can end after a hyphen that no
 * digit follows, so such a hyphen ends a word. Never less than 1, so it can be divided by.
 */
export function longestWordWidth(title: string) {
	const words = title.split(/ +|(?<=-)(?!\d)/);

	return Math.max(1, ...words.map(titleWidth));
}
