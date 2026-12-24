import { NAVIGATION } from "@/components/ui/constants";
import { Skeleton, SkeletonRows } from "@/components/ui/skeleton";

/** The signed-in frame before the account is ready. */
export function FrameSkeleton() {
	return (
		<div className="flex min-h-dvh flex-col">
			<div className="flex h-14 items-center justify-between border-b px-4 md:px-8">
				<span className="text-heading">{NAVIGATION.WORDMARK}</span>
				<Skeleton className="size-7 rounded-full" />
			</div>
			<main className="px-4 py-8 md:px-8 md:py-12">
				<Skeleton className="h-9 w-48 md:h-16 md:w-72" />
				<SkeletonRows label="Loading your account" className="mt-8" />
			</main>
		</div>
	);
}
