import { Skeleton } from "@/components/ui/skeleton";

interface AboutFeaturesSkeletonProps {
	count?: number;
}

export default function AboutFeaturesSkeleton({
	count = 3,
}: AboutFeaturesSkeletonProps) {
	return (
		<div className="grid md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-6 col-span-2">
			{Array.from({ length: count }).map((_, index) => (
				<div
					key={`about-feature-skeleton-${index}`}
					className="rounded-4xl bg-accent/10 p-6 space-y-8"
				>
					<div className="flex items-center justify-between">
						<Skeleton className="h-8 w-10" />
						<Skeleton className="size-13 rounded-full bg-white" />
					</div>
					<div className="space-y-3">
						<Skeleton className="h-6 w-28" />
						<Skeleton className="h-5 w-full" />
						<Skeleton className="h-5 w-4/5" />
					</div>
				</div>
			))}
		</div>
	);
}
