import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

type ArticleCardSkeletonVariant = "featured" | "horizontal" | "vertical";

type ArticleCardSkeletonProps = {
	variant?: ArticleCardSkeletonVariant;
	className?: string;
};

export default function ArticleCardSkeleton({
	variant = "vertical",
	className,
}: ArticleCardSkeletonProps) {
	if (variant === "featured") {
		return (
			<div
				className={cn("h-90 overflow-hidden rounded-4xl sm:h-112.5", className)}
			>
				<Skeleton className="size-full rounded-none" />
			</div>
		);
	}

	if (variant === "horizontal") {
		return (
			<article
				className={cn("rounded-4xl bg-background-cu p-4 sm:p-5", className)}
			>
				<div className="flex items-center gap-4">
					<Skeleton className="size-26 shrink-0 rounded-3xl sm:size-30" />
					<div className="flex min-h-28 flex-1 flex-col justify-between gap-2">
						<div className="space-y-2">
							<Skeleton className="h-4 w-3/4" />
							<Skeleton className="h-4 w-2/3" />
							<Skeleton className="h-3 w-full" />
						</div>
						<Skeleton className="h-3 w-2/5" />
						<Skeleton className="h-3 w-1/3" />
					</div>
				</div>
			</article>
		);
	}

	return (
		<article className={cn("flex h-full flex-col", className)}>
			<Skeleton className="h-75 w-full rounded-4xl" />
			<div className="mb-5 mt-4 flex h-full flex-col gap-3 px-4 sm:px-5">
				<Skeleton className="h-3 w-2/5" />
				<Skeleton className="h-5 w-4/5" />
				<Skeleton className="h-4 w-full" />
				<Skeleton className="h-4 w-5/6" />
				<Skeleton className="mt-auto h-4 w-1/3" />
			</div>
		</article>
	);
}
