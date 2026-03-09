import { BadgeCheck, BookTextIcon, Leaf, Truck } from "lucide-react";
import { stripHtmlTags } from "@/helpers";
import fetchHelper from "@/helpers/fetch-helper";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import AboutCard from "../shared/cards/AboutCard";
import SectionLabel from "../shared/SectionLabel";
import ImageFallback from "../shared/ImageFallback";
import AboutFeaturesSkeleton from "../shared/skeletons/AboutFeaturesSkeleton";

type AboutValuesCard = {
	icon: string | null;
	title: string;
	description: string;
};

type AboutUsResponse = {
	about_us_values_cards: AboutValuesCard[];
};

export default function About() {
	const { t } = useTranslation();
	const aboutUsApi = useQuery({
		queryKey: ["/about-us"],
		queryFn: () =>
			fetchHelper<AboutUsResponse>({
				route: "/about-us",
			}),
	});

	const aboutValuesCards = aboutUsApi.data?.data?.about_us_values_cards;

	const fallbackFeatures = [
		{
			icon: <BadgeCheck className="h-6 w-6 text-primary" />,
			title: t("about.features.accreditation.title"),
			description: t("about.features.accreditation.description"),
		},
		{
			icon: <Truck className="h-6 w-6 text-primary" />,
			title: t("about.features.comfort.title"),
			description: t("about.features.comfort.description"),
		},
		{
			icon: <Leaf className="h-6 w-6 text-primary" />,
			title: t("about.features.sustainability.title"),
			description: t("about.features.sustainability.description"),
		},
	];

	const featureIcons = [
		<BadgeCheck className="h-6 w-6 text-primary" />,
		<Truck className="h-6 w-6 text-primary" />,
		<Leaf className="h-6 w-6 text-primary" />,
	];

	const features = aboutValuesCards?.length
		? aboutValuesCards.map((item, index) => ({
				icon: item.icon ? (
					<ImageFallback
						src={item.icon}
						alt={item.title}
						width={24}
						height={24}
						className="h-6 w-6 object-contain"
					/>
				) : (
					featureIcons[index % featureIcons.length]
				),
				title: item.title,
				description: stripHtmlTags(item.description || ""),
			}))
		: fallbackFeatures;

	return (
		<section className="container grid lg:grid-cols-3 gap-10">
			<div className="gap-6 flex flex-col">
				<SectionLabel
					text={t("about.label")}
					Icon={<BookTextIcon size={15} />}
				/>

				<h2 className="text-xl sm:text-2xl lg:text-5xl font-medium">
					{t("about.title.line1")}
					<b className="text-secondary block mt-3 font-extrabold">
						{t("about.title.emphasis")}
					</b>
				</h2>

				<p className="text-black font-light text-base/10 text-justify">
					{t("about.description")}
				</p>
			</div>

			{aboutUsApi.isLoading ? (
				<AboutFeaturesSkeleton />
			) : (
				<div className="grid md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-6 col-span-2">
					{features.slice(0, 3).map((item, index) => (
						<AboutCard key={index} index={index} {...item} />
					))}
				</div>
			)}
		</section>
	);
}
