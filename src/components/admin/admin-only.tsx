import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { APP_ROUTES } from "@/lib/routes/constants";

export function AdminOnly() {
	return (
		<Notice
			title="Only an admin can open this page"
			className="max-w-md"
			action={
				<Button asChild variant="secondary">
					<Link href={APP_ROUTES.TOOLS}>Go to Tools</Link>
				</Button>
			}
		>
			Your account does not have the admin role.
		</Notice>
	);
}
