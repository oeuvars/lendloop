import { toast } from "@/components/ui/toast";
import { errorMessages } from "@/lib/errors";

/** Says how a change went once the server has answered. */
export async function reportOutcome({
	change,
	done,
	failed,
}: {
	change: Promise<unknown>;
	done: string;
	/** What was not done. The reason is added after it. */
	failed: string;
}) {
	try {
		await change;
		toast.message(done);
	} catch (error) {
		toast.error(`${failed} ${errorMessages.describe(error)}`);
	}
}
