import { Skeleton, SkeletonRows } from "@/components/ui/skeleton";

/** Stands where one tool's page will be. */
export function ToolSkeleton() {
	return (
		<>
			<Skeleton className="h-10 w-2/3 max-w-md" />
			<SkeletonRows label="Loading the tool" count={4} className="mt-8 max-w-md" />
		</>
	);
}
