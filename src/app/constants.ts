/**
 * The files of the two commercial fonts, which the site serves from `public/fonts/`.
 */
export const FONT_FILES = {
	/** The address of every one of the files, as `next.config.ts` writes a pattern. */
	PATTERN: "/fonts/:file",

	/** How long a browser keeps a file. A file never changes under its name, and another version gets another name. */
	CACHING: "public, max-age=31536000, immutable",

	/** The face of all text, which the root layout asks for early. */
	TEXT: { PATH: "/fonts/MatterSQGX.ttf", TYPE: "font/ttf" },
} as const;
