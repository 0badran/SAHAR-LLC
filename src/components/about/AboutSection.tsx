import { cn } from "@/lib/utils";
import ImageFallback from "../shared/ImageFallback";

interface AboutSectionProps {
	title: string;
	description: string;
	label: string;
	imageUrl: string;
	imageAlt?: string;
	side?: "start" | "end";
}

export default function AboutSection({
	title,
	description,
	label,
	imageUrl,
	imageAlt,
	side = "start",
}: AboutSectionProps) {
	return (
		<section className="grid md:grid-cols-2 gap-10 items-center">
			<ImageFallback
				src={imageUrl}
				alt={imageAlt || title}
				width={955}
				height={720}
				className={cn(
					"rounded-[40px]",
					side === "start" ? "md:order-first" : "md:order-last",
				)}
			/>

			<div
				className={cn(
					"flex flex-col gap-6 md:max-w-148",
					side === "start" ? "md:order-last" : "md:order-first",
				)}
			>
				<span className="font-bold text-gray">{label}</span>
				<h2 className="text-3xl lg:text-5xl font-bold">{title}</h2>
				<p className="text-gray font-light text-xl/10">{description}</p>
			</div>
		</section>
	);
}
