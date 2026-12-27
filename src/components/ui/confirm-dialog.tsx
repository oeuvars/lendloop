"use client";

import { AlertDialog } from "radix-ui";
import { useState, type ReactElement, type ReactNode } from "react";
import { Button } from "./button";
import { classNames } from "./class-names";
import { CONFIRM_DIALOG, ERROR_TEXT } from "./constants";
import { useThemePortal } from "./theme-scope";
import "./motion.css";

/**
 * Asks before an action that is hard to undo. Write `title` as a question that names the
 * object and `description` as one sentence of consequence. When `onConfirm` returns a
 * promise the dialog stays open and pending until it settles. It closes on success, and on
 * failure it shows `describeError(error)` and lets the person try again. The second press of a double click
 * lands where the first did, so for 400ms after it opens its buttons take no press, and for 400ms after it
 * closes its unseen overlay still covers the page.
 */
export function ConfirmDialog({
	trigger,
	isOpen,
	onOpenChange,
	title,
	description,
	confirmLabel,
	cancelLabel = CONFIRM_DIALOG.CANCEL,
	confirmVariant = "primary",
	onConfirm,
	describeError,
	className,
}: {
	/** The element that opens the dialog, usually a `Button`. Leave out to control `isOpen`. */
	trigger?: ReactElement;
	isOpen?: boolean;
	onOpenChange?: (isOpen: boolean) => void;
	title: ReactNode;
	description: ReactNode;
	confirmLabel: ReactNode;
	cancelLabel?: ReactNode;
	confirmVariant?: "primary" | "destructive-solid";
	onConfirm: () => unknown;
	describeError?: (error: unknown) => ReactNode;
	className?: string;
}) {
	const [isOpenInside, setIsOpenInside] = useState(false);
	const [isPending, setIsPending] = useState(false);
	const [failure, setFailure] = useState<ReactNode>(null);
	const portal = useThemePortal();

	function setOpen(next: boolean) {
		setIsOpenInside(next);
		onOpenChange?.(next);
	}

	async function confirm() {
		setIsPending(true);
		setFailure(null);

		try {
			await onConfirm();
			setOpen(false);
		} catch (error) {
			setFailure(describeError?.(error) ?? CONFIRM_DIALOG.FAILURE);
		} finally {
			setIsPending(false);
		}
	}

	return (
		<AlertDialog.Root
			open={isOpen ?? isOpenInside}
			onOpenChange={(next) => {
				// The action is already on its way, so closing would only hide its result.
				if (isPending) return;
				setFailure(null);
				setOpen(next);
			}}
		>
			{trigger && <AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger>}
			<AlertDialog.Portal container={portal}>
				<AlertDialog.Overlay
					// A press on it would otherwise take the focus from where it stands and leave it on the page.
					onMouseDown={(event) => event.preventDefault()}
					className="fixed inset-0 z-40 bg-scrim [--motion-shift:0px] data-[state=closed]:animate-[ui-linger_400ms_ease-out_forwards] motion-safe:data-[state=open]:animate-[ui-enter_180ms_var(--ease-ui)_both] motion-reduce:data-[state=open]:animate-[ui-fade-in_150ms_ease-out_both]"
				/>
				<AlertDialog.Content
					data-slot="confirm-dialog"
					className={classNames(
						"fixed inset-0 z-50 m-auto h-fit max-h-[calc(100dvh-3rem)] w-[min(28rem,100vw-3rem)] origin-center overflow-y-auto overscroll-contain rounded-panel border border-ink bg-surface-raised p-8 text-left wrap-break-word text-ink data-[state=closed]:pointer-events-none motion-safe:data-[state=open]:animate-[ui-modal-enter_200ms_var(--ease-ui)_both] motion-safe:data-[state=closed]:animate-[ui-modal-exit_140ms_ease-out_forwards] motion-reduce:data-[state=open]:animate-[ui-fade-in_150ms_ease-out_both] motion-reduce:data-[state=closed]:animate-[ui-fade-out_120ms_ease-out_forwards]",
						className,
					)}
				>
					<AlertDialog.Title data-slot="confirm-dialog-title" className="text-title text-balance">
						{title}
					</AlertDialog.Title>
					<AlertDialog.Description data-slot="confirm-dialog-description" className="mt-3 text-body">
						{description}
					</AlertDialog.Description>
					{failure && (
						<p data-slot="confirm-dialog-error" role="alert" className="mt-3 text-small text-signal">
							{ERROR_TEXT.PREFIX} {failure}
						</p>
					)}
					<div
						data-slot="confirm-dialog-actions"
						className="mt-6 flex animate-[ui-hold-pointer_400ms] flex-wrap gap-2"
					>
						<Button type="button" variant={confirmVariant} isPending={isPending} onClick={confirm}>
							{confirmLabel}
						</Button>
						<AlertDialog.Cancel asChild>
							<Button type="button" variant="secondary" disabled={isPending}>
								{cancelLabel}
							</Button>
						</AlertDialog.Cancel>
					</div>
				</AlertDialog.Content>
			</AlertDialog.Portal>
		</AlertDialog.Root>
	);
}
