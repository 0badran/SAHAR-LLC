import AboutSection from "@/components/about/AboutSection";
import OurStory from "@/components/about/OurStory";
import Mobile from "@/components/home/Mobile";
import Banner from "@/components/shared/Banner";
import AboutCard from "@/components/shared/cards/AboutCard";
import HelpCard from "@/components/shared/cards/HelpCard";
import ContactUsSection from "@/components/shared/ContactUsSection";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import Navbar from "@/components/shared/Navbar";
import fetchHelper from "@/helpers/fetch-helper";
import type { Seo } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, Leaf, Truck } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import Loading from "./Loading";
import { stripHtmlTags } from "@/helpers";

type AboutPageResponse = {
	about_us: {
		title: string;
		description: string;
		first_image: string;
		second_image: string;
		number_of_workers: string;
		number_of_products: string;
		years_of_experience: string;
	};
	about_us_values_cards: Array<{
		icon: string | null;
		title: string;
		description: string;
	}>;
	our_vision: Array<
		Array<{
			icon: string;
			title: string;
			description: string;
		}>
	>;
	our_sms: Array<
		Array<{
			icon: string;
			title: string;
			description: string;
		}>
	>;
	seo?: Seo;
};

const getFirstNestedItem = <T,>(items?: T[][]): T | undefined =>
	items?.[0]?.[0];

const normalizeText = (value?: string) => stripHtmlTags(value || "");

export default function About() {
	const { t } = useTranslation();
	const aboutPageApi = useQuery({
		queryKey: ["/about-us"],
		queryFn: () =>
			fetchHelper<AboutPageResponse>({
				route: "/about-us",
			}),
	});

	const pageData = aboutPageApi.data?.data;
	const aboutData = pageData?.about_us;
	const visionData = getFirstNestedItem(pageData?.our_vision);
	const missionData = getFirstNestedItem(pageData?.our_sms);

	const bannerTitle = aboutData?.title || t("aboutStory.label");
	const bannerDescription = normalizeText(aboutData?.description);
	const bannerImage = aboutData?.first_image || "/images/about-hero.webp";
	const seoTitle = pageData?.seo?.meta_title || t("seo.about.title");
	const seoDescription =
		pageData?.seo?.meta_description || t("seo.about.description");
	const seoKeywords = pageData?.seo?.meta_keywords || "";

	if (aboutPageApi.isLoading) return <Loading />;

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
		<Leaf className="h-6 w-6 text-primary" />,
	];

	const features = pageData?.about_us_values_cards?.length
		? pageData.about_us_values_cards.map((item, index) => ({
				icon: item.icon ?? featureIcons[index % featureIcons.length],
				title: item.title,
				description: normalizeText(item.description),
			}))
		: fallbackFeatures;

	return (
		<>
			<Helmet>
				<title>{seoTitle}</title>
				<meta name="description" content={seoDescription} />
				{seoKeywords && <meta name="keywords" content={seoKeywords} />}
			</Helmet>
			<Header>
				<Navbar />
				<Banner
					title={bannerTitle}
					desc={bannerDescription}
					bannerUrl={bannerImage}
				/>
			</Header>

			<main className="space-y-20 mt-20 container">
				<OurStory
					title={aboutData?.title}
					descriptionHtml={aboutData?.description}
					imageUrl={aboutData?.first_image}
					numberOfWorkers={aboutData?.number_of_workers}
					numberOfProducts={aboutData?.number_of_products}
				/>
				<AboutSection
					side="end"
					imageUrl={visionData?.icon || "/images/placeholder/our-story.webp"}
					label={visionData?.title || t("aboutPage.sections.vision.label")}
					title={visionData?.title || t("aboutPage.sections.vision.title")}
					description={
						normalizeText(visionData?.description) ||
						t("aboutPage.sections.vision.description")
					}
				/>
				<AboutSection
					imageUrl={missionData?.icon || "/images/placeholder/our-story.webp"}
					label={missionData?.title || t("aboutPage.sections.mission.label")}
					title={missionData?.title || t("aboutPage.sections.mission.title")}
					description={
						normalizeText(missionData?.description) ||
						t("aboutPage.sections.mission.description")
					}
				/>

				<div className="grid md:grid-cols-3 xl:grid-cols-4 gap-6 col-span-2">
					{features.map((item, index) => (
						<AboutCard key={index} index={index} {...item} />
					))}
				</div>
				<Mobile />
			</main>

			<div className="space-y-20 mt-20">
				<ContactUsSection />
				<HelpCard />
				<Footer />
			</div>
		</>
	);
}
