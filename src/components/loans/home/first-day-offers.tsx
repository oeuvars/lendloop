import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailColumn } from "@/components/ui/detail/detail-column";
import { DetailColumns } from "@/components/ui/detail/detail-columns";
import { APP_ROUTES } from "@/lib/routes/constants";
import { FreeTools } from "./free-tools";

/** The two ways to get a first loan: borrow a tool, or list one. */
export function FirstDayOffers() {
	return (
		<DetailColumns>
			<DetailColumn title="Borrow a tool">
				<p className="mt-2">Find a tool and ask for the days you need it.</p>
				<FreeTools />
				<ButtonRow className="mt-6">
					<Button asChild>
						<Link href={APP_ROUTES.TOOLS}>Browse tools</Link>
					</Button>
				</ButtonRow>
			</DetailColumn>
			<DetailColumn title="Lend one of yours">
				<p className="mt-2">List one and your neighbors can ask to borrow it.</p>
				<ButtonRow className="mt-6">
					<Button asChild>
						<Link href={APP_ROUTES.LISTING_NEW}>List a tool</Link>
					</Button>
				</ButtonRow>
			</DetailColumn>
		</DetailColumns>
	);
}
