import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HOME_LINKS } from "./constants";

export function SignInButton() {
	return (
		<Button asChild hasArrow>
			<Link href={HOME_LINKS.SIGN_IN}>Sign in to lend or borrow</Link>
		</Button>
	);
}
