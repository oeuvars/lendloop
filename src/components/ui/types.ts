import type { AriaAttributes } from "react";
import type { LoanStatus } from "../../../shared/types";

/** Which palette a theme scope paints with. `system` follows the visitor's preference. */
export type ThemeName = "light" | "dark" | "system";

/** How strongly a status asks for attention. */
export type StatusTone = "normal" | "quiet" | "pending" | "alert";

/** A loan status the interface shows. `overdue` is derived and never stored. */
export type LoanDisplayStatus = LoanStatus | "overdue";

/** Whether a tool is free to borrow today. */
export type ToolAvailability = "available" | "on-loan";

/** The words and tone for one status. */
export interface StatusDisplay {
	label: string;
	tone: StatusTone;
}

/** How a specification list arranges a term and its value. */
export type SpecificationLayout = "inline" | "line";

/** One destination in the signed-in navigation. */
export interface NavigationLink {
	href: string;
	label: string;
	/** Set to override the match against the current pathname. */
	isCurrent?: boolean;
	/** A count shown beside the label, with the sentence a screen reader hears. */
	badge?: {
		count: number;
		label: string;
	};
}

/** One black bar of a barcode, measured in narrow-element units. */
export interface BarcodeBar {
	offset: number;
	width: number;
}

/** The bars of an encoded barcode and the width they span, in narrow-element units. */
export interface Barcode {
	bars: BarcodeBar[];
	width: number;
}

/** What a `Field` hands to the control inside it. */
export interface FieldContextValue {
	controlId: string;
	labelId: string;
	/** Ids of the hint and error, when there are any. */
	describedBy: string | undefined;
	isInvalid: boolean;
}

/** The attributes that tie a control to its label, hint, and error. */
export interface FieldControlAttributes {
	id?: string;
	"aria-describedby"?: string;
	"aria-invalid"?: AriaAttributes["aria-invalid"];
}

/** One link of a category filter. */
export interface FilterChipItem {
	href: string;
	label: string;
	isSelected: boolean;
	count?: number;
}

/** What a toast can carry besides its sentence. */
export interface ToastOptions {
	/** Reusing an id replaces the toast that has it. */
	id?: string | number;
	/** The `id` of the `Toaster` that shows this toast, when a page mounts more than one. */
	toasterId?: string;
	durationMs?: number;
	action?: {
		label: string;
		onClick: () => void;
	};
}
