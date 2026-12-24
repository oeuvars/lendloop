/**
 * The theme a person picks for signed-in views.
 */
export const THEME_PREFERENCE = {
	/** `localStorage` key that holds the choice. */
	STORAGE_KEY: "lendloop.theme",

	/** Used while nothing readable is stored. */
	DEFAULT: "system",

	/** Every choice, in the order menus offer them. */
	CHOICES: ["light", "dark", "system"],
} as const;

/**
 * Runs while the page is parsed, so a stored theme is in place before the first paint.
 */
export const THEME_SCRIPT = {
	/** Sets the theme of the element around the script. `system` is what the server already rendered. */
	SOURCE: `try{const stored=localStorage.getItem("${THEME_PREFERENCE.STORAGE_KEY}");if(stored==="light"||stored==="dark")document.currentScript.parentElement.dataset.theme=stored}catch(error){}`,
} as const;
