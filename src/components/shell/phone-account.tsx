"use client";

import { Dialog } from "radix-ui";
import { MENU } from "@/components/ui/menu/constants";
import { AccountIdentity } from "./account-identity";
import { useAccountActions } from "./use-account-actions";
import { useProfile } from "./use-profile";

/** The account at the foot of the phone menu, with its actions laid out as buttons. */
export function PhoneAccount() {
	const profile = useProfile();
	const { manage, themes, signOut } = useAccountActions();

	return (
		<div data-slot="phone-account">
			<AccountIdentity person={profile} size="medium" />
			<ul className="-mx-3 mt-3 mb-4 pt-2">
				{[manage, ...themes, signOut].map(({ id, label, icon, run }) => (
					<li key={id}>
						{/* Closes the menu, which would otherwise stand over the account dialog and hold the focus. */}
						<Dialog.Close className={MENU.ITEM_CLASSES} onClick={run}>
							{icon}
							{label}
						</Dialog.Close>
					</li>
				))}
			</ul>
		</div>
	);
}
