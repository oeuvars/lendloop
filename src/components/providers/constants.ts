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
 * Looks that several parts of the sign-in card share. That card stands on the raised surface.
 */
export const CLERK_SIGN_IN = {
	/** Words that act, with a line under them. One line high to look at and 45px to touch. */
	LINK: "relative text-small font-normal text-ink underline decoration-1 underline-offset-4 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-3",

	/** The words in an outlined pill, set like the kit's buttons. */
	PILL_TEXT: "text-data leading-[1.2]",

	/** What went wrong, under a field or a code. */
	ERROR: "text-small text-signal",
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
		/** Clerk names its logo image after the Clerk application, so no card shows it. */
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

		/** The page has a weight for text and one for titles. Clerk's four stand for these two. */
		fontWeight: {
			normal: "var(--font-weight-normal)",
			medium: "var(--font-weight-normal)",
			semibold: "var(--font-weight-title)",
			bold: "var(--font-weight-title)",
		},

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

		/**
		 * Picture of the signed-in person. The account menu sets `--initial` for a person without a
		 * photo, and where it is not set nothing is drawn over the photo.
		 */
		avatarBox:
			"flex items-center justify-center rounded-full border border-ink bg-surface font-mono text-data text-ink before:content-(--initial)",

		/**
		 * Primary action, the kit's filled pill. Clerk draws the confirm buttons of its destructive forms as this
		 * element too and names them by `data-color`. They get the red of the kit's own confirm button.
		 */
		formButtonPrimary:
			"min-h-11 rounded-full px-6 font-mono text-data leading-[1.2] shadow-none transition-[scale,opacity,background-color,border-color] duration-150 ease-(--ease-ui) [-webkit-tap-highlight-color:transparent] motion-safe:enabled:active:scale-[0.96] motion-reduce:transition-[opacity,background-color,border-color] data-[color=primary]:border-button data-[color=primary]:bg-button data-[color=primary]:text-on-button data-[color=primary]:hover:border-button-hover data-[color=primary]:hover:bg-button-hover data-[color=danger]:border-signal-fill data-[color=danger]:bg-signal-fill data-[color=danger]:text-on-signal data-[color=danger]:hover:opacity-85",

		/** Provider button with a text label. */
		socialButtonsBlockButton:
			"min-h-11 rounded-full border border-ink text-ink shadow-none transition-[scale,background-color] duration-150 ease-(--ease-ui) [-webkit-tap-highlight-color:transparent] hover:bg-surface-raised motion-safe:enabled:active:scale-[0.96] motion-reduce:transition-[background-color]",

		/** Provider button with an icon alone. */
		socialButtonsIconButton:
			"min-h-11 rounded-full border border-ink text-ink shadow-none transition-[scale,background-color] duration-150 ease-(--ease-ui) [-webkit-tap-highlight-color:transparent] hover:bg-surface-raised motion-safe:enabled:active:scale-[0.96] motion-reduce:transition-[background-color]",

		/** Field label. */
		formFieldLabel: "text-small font-normal text-ink",

		/** Text field. */
		formFieldInput:
			"h-11 max-h-none rounded-panel border border-ink/55 bg-surface px-3 text-body text-ink shadow-none placeholder:text-ink-muted aria-invalid:border-signal",

		/** One digit of a verification code. */
		otpCodeFieldInput: "rounded-panel border border-ink/55 bg-surface text-ink shadow-none",
	},

	/** The account dialog alone. */
	userProfile: {
		/** Classes on top of the shared ones. */
		elements: {
			/** Outer box. The dialog opens at `body`, outside the signed-in frame, so it takes the volt buttons here. */
			cardBox: "volt-buttons",
		},
	},

	/** The sign-in card alone. The account dialog has headers, buttons and fields too. */
	signIn: {
		/**
		 * Classes on top of the shared ones. An element gets both, and the order of the style sheet picks
		 * between two that set the same property, so the ones that replace a shared class are important.
		 */
		elements: {
			/** Outermost box, as wide as the column the page gives it. */
			rootBox: "w-full",

			/** Box around the card and its footer. It draws nothing and cuts off no focus ring. */
			cardBox: "w-full max-w-none overflow-visible rounded-none! border-0! bg-transparent",

			/** The card, whose gap separates the title from the first button. */
			card: "w-full gap-6 overflow-visible bg-transparent p-0 lg:gap-12",

			/** Title of every step, which is the heading of the page. */
			headerTitle: "text-left text-title! lg:text-display-2!",

			/** Sentence under the title. Clerk already leaves 4px above it. */
			headerSubtitle: "text-left text-small text-ink-muted lg:mt-3",

			/** Address or number a later step is about, under its title. */
			identityPreview: "justify-start",

			/** Button that goes back to change that address. */
			identityPreviewEditButton: "text-ink",

			/** Ways to sign in, the divider and the form. */
			main: "gap-4 lg:gap-5",

			/** Google button. The shared hover fill is the color of the ground it stands on here. */
			socialButtonsBlockButton: "hover:bg-surface!",

			/** Words in the Google button. */
			socialButtonsBlockButtonText: CLERK_SIGN_IN.PILL_TEXT,

			/** Mark on the way that was used last time. */
			lastAuthenticationStrategyBadge:
				"rounded-label border border-rule bg-surface-raised text-data-small text-ink-muted shadow-none",

			/** A button in the list of other ways to sign in. */
			alternativeMethodsBlockButton:
				"min-h-11 rounded-full border border-ink text-ink shadow-none transition-[scale,background-color] duration-150 ease-(--ease-ui) [-webkit-tap-highlight-color:transparent] hover:bg-surface motion-safe:enabled:active:scale-[0.96] motion-reduce:transition-[background-color]",

			/** Words in such a button. */
			alternativeMethodsBlockButtonText: CLERK_SIGN_IN.PILL_TEXT,

			/** Rule on each side of "or". */
			dividerLine: "bg-rule bg-none",

			/** The "or" between the ways to sign in. */
			dividerText: "mx-3 text-small text-ink-muted",

			/** The form. Its children group the fields and the button, and take the same gap. */
			form: "gap-4 *:gap-4 lg:gap-5 lg:*:gap-5",

			/** Fields that Clerk sets side by side, such as the two names, stacked into the one column. */
			formFieldRow: "flex-col items-stretch gap-4 lg:gap-5",

			/** One field. Its child holds the label above the box. */
			formField: "*:gap-1.5",

			/** Label and what stands beside it, such as "Optional". */
			formFieldLabelRow: "justify-start gap-3",

			/** The "Optional" beside a label. */
			formFieldHintText: "text-small font-normal text-ink-muted",

			/** Link beside a label, such as the one for a forgotten password. */
			formFieldAction: CLERK_SIGN_IN.LINK,

			/** Button that shows the password. */
			formFieldInputShowPasswordButton:
				"rounded-panel text-ink-muted shadow-none hover:bg-transparent hover:text-ink pointer-coarse:min-h-11 pointer-coarse:min-w-11",

			/** Error under a field. */
			formFieldErrorText: CLERK_SIGN_IN.ERROR,

			/** Code field with its messages, at the left like every other field. Clerk centers it. */
			otpCodeField: "items-start self-start",

			/** Row of code boxes. */
			otpCodeFieldInputs: "justify-start",

			/** One code box. */
			otpCodeFieldInput: "text-body",

			/** Error under the code boxes. */
			otpCodeFieldErrorText: CLERK_SIGN_IN.ERROR,

			/** Button that sends another code. */
			formResendCodeLink: `self-start ${CLERK_SIGN_IN.LINK}`,

			/** Line of that link, which Clerk centers with its side margins. */
			backRow: "mx-0 justify-start",

			/** Link back to the step before. */
			backLink: `self-start ${CLERK_SIGN_IN.LINK}`,

			/** Primary button, as wide as its word. */
			formButtonPrimary: "mt-1 w-auto self-start lg:mt-0",

			/** Arrow after the word of the primary button. */
			buttonArrowIcon: "hidden",

			/** Box around an error that belongs to no field. */
			alert: "border-0 bg-transparent p-0 shadow-none",

			/** Icon of that error. */
			alertIcon: "text-signal",

			/** Words of that error. */
			alertText: CLERK_SIGN_IN.ERROR,

			/** Everything under the form, on no fill of its own. */
			footer: "mt-4 items-start bg-transparent bg-none p-0 lg:mt-6",

			/** Line that offers the other flow. */
			footerAction: "mx-0 justify-start p-0 pb-4",

			/** Question in that line. */
			footerActionText: "text-small text-ink-muted",

			/** Link in that line, and the link to another way to sign in. */
			footerActionLink: CLERK_SIGN_IN.LINK,

			/**
			 * "Secured by Clerk" and, on a test instance, "Development mode", at the left. A test instance
			 * also puts a striped fill behind them as a first child of its own, which is hidden.
			 */
			footerItem:
				"border-0 bg-transparent bg-none p-0 text-left **:justify-start **:text-small **:font-normal [&>div:first-child:not(:last-child)]:hidden [&>div:last-child]:items-start",
		},
	},
} as const satisfies ComponentProps<typeof ClerkProvider>["appearance"];

/**
 * Clerk's own words, changed on the first step of sign-in and where they would name the Clerk application,
 * whose name is not the product's.
 */
export const CLERK_LOCALIZATION = {
	/** Sign-in. */
	signIn: {
		/** The first step. The combined keys are the ones used where signing in can also sign up. */
		start: {
			/** Title where only signing in is offered. Clerk's own names the Clerk application. */
			title: "Sign in",

			/** Title of the combined step. */
			titleCombined: "Sign in",

			/** Sentence under the combined title. */
			subtitleCombined: "New here? Signing in makes your account.",
		},

		/** The step that takes a code sent by email. */
		emailCode: {
			/** Clerk's own sentence, which would name the Clerk application. */
			subtitle: `to continue to ${LOGO.NAME}`,
		},

		/** The same step as a second factor. */
		emailCodeMfa: {
			/** Clerk's own sentence, which would name the Clerk application. */
			subtitle: `to continue to ${LOGO.NAME}`,
		},

		/** The step that waits for a link sent by email. */
		emailLink: {
			/** Clerk's own sentence, which would name the Clerk application. */
			subtitle: `to continue to ${LOGO.NAME}`,
		},

		/** The same step as a second factor. */
		emailLinkMfa: {
			/** Clerk's own sentence, which would name the Clerk application. */
			subtitle: `to continue to ${LOGO.NAME}`,
		},
	},

	/** The steps of a new account. */
	signUp: {
		/** The step that waits for a link sent by email. */
		emailLink: {
			/** Clerk's own sentence, which would name the Clerk application. */
			subtitle: `to continue to ${LOGO.NAME}`,
		},
	},
} as const satisfies ComponentProps<typeof ClerkProvider>["localization"];
