import { Skeleton } from "@/components/ui/skeleton";

export default function ProductCardSkeleton() {
	return (
		<div className="border border-black/5 rounded-4xl p-5 flex flex-col gap-6">
			<Skeleton className="w-33 h-48 mx-auto" />

			<div className="text-gray text-xs font-medium flex items-center justify-center gap-2">
				<Skeleton className="w-4 h-4 rounded-full" />
				<Skeleton className="w-24 h-4" />
			</div>

			<h2 className="font-bold text-lg">
				<Skeleton className="w-40 h-6 mx-auto" />
			</h2>

			<div>
				<Skeleton className="w-20 h-6 mx-auto" />
			</div>

			<div>
				<Skeleton className="mx-auto w-28 h-10 rounded-full" />
			</div>
		</div>
	);
}
