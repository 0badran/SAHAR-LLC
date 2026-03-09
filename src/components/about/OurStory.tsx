import { CircleDotIcon, DropletsIcon } from "lucide-react";
import CountUp from "react-countup";
import { useTranslation } from "react-i18next";
import { stripHtmlTags } from "@/helpers";
import ImageFallback from "../shared/ImageFallback";
import Overlay from "../shared/Overlay";

interface OurStoryProps {
	title?: string;
	descriptionHtml?: string;
	imageUrl?: string;
	numberOfWorkers?: string;
	numberOfProducts?: string;
}

const parseParagraphsFromHtml = (html?: string): string[] => {
	if (!html) return [];

	const paragraphMatches = html.match(/<p[^>]*>[\s\S]*?<\/p>/gi);
	if (!paragraphMatches) return [];

	return paragraphMatches.map((item) => stripHtmlTags(item)).filter(Boolean);
};

const toCountValue = (value?: string, fallback = 0) => {
	const numericValue = Number.parseInt(value || "", 10);
	return Number.isNaN(numericValue) ? fallback : numericValue;
};

export default function OurStory({
	title,
	descriptionHtml,
	imageUrl,
	numberOfWorkers,
	numberOfProducts,
}: OurStoryProps) {
	const { t } = useTranslation();
	const paragraphs = parseParagraphsFromHtml(descriptionHtml);
	const storyTitle = stripHtmlTags(title || "");
	const workersCount = toCountValue(numberOfWorkers, 1000);
	const productsCount = toCountValue(numberOfProducts, 2100);
	const firstParagraph = paragraphs[0] || t("aboutStory.paragraphs.first");
	const secondParagraph = paragraphs[1] || t("aboutStory.paragraphs.second");

	return (
		<section className="grid md:grid-cols-[1.1fr_0.9fr] gap-10">
			<Overlay className="rounded-[80px] overflow-hidden">
				<ImageFallback
					src={imageUrl || "/images/placeholder/our-story.webp"}
					alt={t("aboutStory.imageAlt")}
					width={955}
					height={720}
					className="max-w-200 max-h-120 md:max-h-150 object-center"
				/>
			</Overlay>

			<div className="gap-6 flex flex-col">
				<div className="bg-accent/10 max-w-2xs font-bold text-sm text-accent p-2.5 rounded-4xl flex gap-1 justify-between items-center">
					<CircleDotIcon className="text-white fill-accent" />

					<span className="text-nowrap">{t("aboutStory.label")}</span>

					<DropletsIcon />
				</div>

				{storyTitle ? (
					<h2 className="text-xl sm:text-2xl lg:text-5xl font-medium">
						{storyTitle}
					</h2>
				) : (
					<h2 className="text-xl sm:text-2xl lg:text-5xl font-medium">
						{t("aboutStory.title.line1")}
						<br />
						<br />
						<b className="text-secondary font-extrabold">
							{t("aboutStory.title.emphasis")}
						</b>{" "}
						{t("aboutStory.title.line2")}
					</h2>
				)}

				<p className="text-black text-lg/10 text-justify">{firstParagraph}</p>

				<p className="text-black mt-10 text-lg/10 text-justify">
					{secondParagraph}
				</p>
				<div className="flex items-center gap-7 text-5xl">
					<div className="">
						<CountUp suffix="+" end={workersCount} />
						<p className="text-gray text-sm font-light">
							{t("aboutStory.stats.happyCustomers")}
						</p>
					</div>
					<div className="">
						<CountUp suffix="+" end={productsCount} />
						<p className="text-gray text-sm font-light">
							{t("aboutStory.stats.partners")}
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
