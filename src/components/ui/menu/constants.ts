/**
 * The look of a menu, shared with what stands among choices outside one.
 */
export const MENU = {
	/**
	 * Classes of one choice, also for a plain button. The action fill marks the choice under the pointer
	 * or the keyboard. The ring is inset because a scrolling menu would clip an outer one.
	 */
	ITEM_CLASSES:
		"flex min-h-9 w-full cursor-pointer select-none items-center gap-3 px-3 text-left text-body focus-visible:-outline-offset-2 pointer-coarse:min-h-11 hover:bg-action hover:text-on-action focus-visible:bg-action focus-visible:text-on-action data-highlighted:bg-action data-highlighted:text-on-action data-disabled:pointer-events-none data-disabled:opacity-40",
} as const;
