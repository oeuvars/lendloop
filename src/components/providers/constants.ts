import type { ClerkProvider } from "@clerk/nextjs";
import type { ComponentProps } from "react";
import { LOGO } from "@/components/ui/constants";

/**
 * Keyboard focus for everything inside a Clerk box, drawn like the page's own focus ring.
 */
export const CLERK_FOCUS = {
	/** Outline on any focused descendant. */
	WITHIN: "**:focus-visible:outline-2 **:focus-visible:outline-offset-3 **:focus-visible:outline-ink",
} as const;

/**
 * The look of every Clerk component. Colors and fonts are the page's CSS variables, so they follow the theme.
 */
export const CLERK_APPEARANCE = {
	/** Drops the shadows and gradients of Clerk's default theme. */
	theme: "simple",

	/**
	 * Tailwind declares `components` before `utilities`, so the classes below win over Clerk's styles
	 * and Clerk's styles still win over the base reset.
	 */
	cssLayerName: "components",

	/** Choices about what Clerk's cards contain. */
	options: {
		/** Clerk names its logo image after the Clerk application, so `signIn` below draws the mark. */
		logoPlacement: "none",

		/** Sign-up asks for a first and last name, which are optional here. Neighbors see the first name. */
		showOptionalFields: true,
	},

	/** Values Clerk derives its own styles from. */
	variables: {
		/** Fill of primary buttons and color of links. */
		colorPrimary: "var(--action)",

		/** Text on a primary button. */
		colorPrimaryForeground: "var(--on-action)",

		/** Errors. */
		colorDanger: "var(--signal)",

		/** Base of hover fills and secondary shades. */
		colorNeutral: "var(--ink)",

		/** Body text. */
		colorForeground: "var(--ink)",

		/** Secondary text. */
		colorMutedForeground: "var(--ink-muted)",

		/** Card fill. */
		colorBackground: "var(--surface)",

		/** Card footer fill. */
		colorMuted: "var(--surface)",

		/** Field fill. */
		colorInput: "var(--surface)",

		/** Field text. */
		colorInputForeground: "var(--ink)",

		/** Clerk thins this itself for dividers, so it takes ink and not the already thin rule. */
		colorBorder: "var(--ink)",

		/** Clerk's own focus halo. */
		colorRing: "var(--ink)",

		/** Text. */
		fontFamily: "var(--font-sans)",

		/** Button text. */
		fontFamilyButtons: "var(--font-sans)",

		/** Codes. */
		fontFamilyMono: "var(--font-mono)",

		/** Base corner radius. */
		borderRadius: "var(--radius-panel)",
	},

	/** Classes for what the variables cannot express. */
	elements: {
		/** Outer box of sign-in, sign-up, and account dialogs. */
		cardBox: `rounded-panel border border-rule shadow-none ${CLERK_FOCUS.WITHIN}`,

		/** Inner card, flat inside the outer box. */
		card: "m-0 rounded-none border-0 shadow-none",

		/** Card title. */
		headerTitle: "text-heading",

		/** Menu that opens from the account button. */
		userButtonPopoverCard: `rounded-panel border border-rule shadow-none ${CLERK_FOCUS.WITHIN}`,

		/**
		 * Picture of the signed-in person. The account menu sets `--initial` for a person without a
		 * photo, and where it is not set nothing is drawn over the photo.
		 */
		avatarBox:
			"flex items-center justify-center rounded-full border border-ink bg-surface font-mono text-data text-ink before:content-(--initial)",

		/** Account button, which sits outside any Clerk box. */
		userButtonTrigger:
			"shadow-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink",

		/** Primary action, the kit's black pill. */
		formButtonPrimary: "min-h-11 rounded-full px-6 font-mono text-data leading-[1.3] shadow-none hover:opacity-85",

		/** Provider button with a text label. */
		socialButtonsBlockButton:
			"min-h-11 rounded-full border border-ink text-ink shadow-none hover:bg-surface-raised",

		/** Provider button with an icon alone. */
		socialButtonsIconButton:
			"min-h-11 rounded-full border border-ink text-ink shadow-none hover:bg-surface-raised",

		/** Field label. */
		formFieldLabel: "text-data text-ink",

		/** Text field. */
		formFieldInput:
			"h-11 max-h-none rounded-panel border border-ink/55 bg-surface px-3 text-body text-ink shadow-none placeholder:text-ink-muted aria-invalid:border-signal",

		/** One digit of a verification code. */
		otpCodeFieldInput: "rounded-panel border border-ink/55 bg-surface text-ink shadow-none",
	},

	/** The sign-in card alone. The account dialog has headers too. */
	signIn: {
		/** Classes on top of the shared ones. */
		elements: {
			/** The carabiner of the logo above the title of every step, in its light colors like the page. */
			header:
				"before:mx-auto before:h-12 before:w-10 before:bg-[url(/brand/mark.svg)] before:bg-contain before:bg-center before:bg-no-repeat",
		},
	},
} as const satisfies ComponentProps<typeof ClerkProvider>["appearance"];

/**
 * Clerk's own words, changed where they would show the name of the Clerk instance.
 */
export const CLERK_LOCALIZATION = {
	/** Sign-in. */
	signIn: {
		/** The first screen, whether it signs in only or also signs up. */
		start: {
			title: `Sign in to ${LOGO.NAME}`,
			titleCombined: `Continue to ${LOGO.NAME}`,
		},
	},
} as const satisfies ComponentProps<typeof ClerkProvider>["localization"];
