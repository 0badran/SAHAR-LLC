import { cn } from "@/lib/utils";
import { ArrowLeftIcon, SparklesIcon } from "lucide-react";
import { Link } from "react-router";
import ImageFallback from "../shared/ImageFallback";

type ArticleCardVariant = "horizontal" | "vertical";

type ArticleCardProps = {
	title: string;
	description: string;
	image: string;
	meta: string;
	readMoreLabel: string;
	href?: string;
	variant?: ArticleCardVariant;
	className?: string;
};

export default function ArticleCard({
	title,
	description,
	image,
	meta,
	readMoreLabel,
	href = "#",
	variant = "vertical",
	className,
}: ArticleCardProps) {
	if (variant === "horizontal") {
		return (
			<article
				className={cn(
					"group rounded-4xl bg-background-cu p-4 sm:p-5",
					className,
				)}
			>
				<div className="flex items-center gap-4">
					<div className="">
						<ImageFallback
							src={image}
							alt={title}
							className="size-26 shrink-0 rounded-3xl sm:size-30"
						/>
					</div>
					<div className="flex min-h-28 flex-1 flex-col justify-between gap-2">
						<div className="space-y-1.5">
							<h3 className="text-sm font-extrabold text-primary sm:text-base line-clamp-2">
								{title}
							</h3>
							<p className="text-xs text-gray leading-6 line-clamp-1">
								{description}
							</p>
						</div>
						<div className="inline-flex items-center gap-2 text-[11px] text-gray">
							<SparklesIcon className="size-3 text-accent shrink-0" />
							<p className="line-clamp-1">{meta}</p>
						</div>
						<Link
							to={href}
							className="inline-flex w-fit items-center gap-1 text-xs font-bold text-accent transition-all hover:gap-2"
						>
							{readMoreLabel}
							<ArrowLeftIcon className="size-3.5" />
						</Link>
					</div>
				</div>
			</article>
		);
	}

	return (
		<article className={cn("group flex h-full flex-col", className)}>
			<div className="">
				<ImageFallback
					src={image}
					alt={title}
					className="h-75 w-full rounded-4xl"
				/>
			</div>
			<div className="flex h-full flex-col gap-3 px-4 mb-5 mt-4 sm:px-5">
				<div className="inline-flex items-center gap-2 text-[11px] text-gray">
					<SparklesIcon className="size-3 text-accent shrink-0" />
					<span className="line-clamp-1">{meta}</span>
				</div>
				<h3 className="text-lg font-extrabold text-primary line-clamp-2">
					{title}
				</h3>
				<p className="text-sm text-gray leading-7 line-clamp-2">
					{description}
				</p>
				<Link
					to={href}
					className="mt-auto inline-flex w-fit items-center gap-1 text-sm font-bold text-accent transition-all hover:gap-2"
				>
					{readMoreLabel}
					<ArrowLeftIcon className="size-4" />
				</Link>
			</div>
		</article>
	);
}
