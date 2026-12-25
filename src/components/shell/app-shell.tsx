import type { ReactNode } from "react";
import { AccountGate } from "./account-gate";
import { DeskScope } from "./desk-scope";
import { PendingFrame } from "./pending-frame";
import { SignedInFrame } from "./signed-in-frame";

/** Everything around a signed-in page. */
export function AppShell({ children }: { children: ReactNode }) {
	return (
		<DeskScope>
			<AccountGate placeholder={<PendingFrame>{children}</PendingFrame>}>
				<SignedInFrame>{children}</SignedInFrame>
			</AccountGate>
		</DeskScope>
	);
}
