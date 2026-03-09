import FAQ from "@/components/home/FAQ";
import Banner from "@/components/shared/Banner";
import HelpCard from "@/components/shared/cards/HelpCard";
import ContactUsSection from "@/components/shared/ContactUsSection";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import Navbar from "@/components/shared/Navbar";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";

export default function Faq() {
	const { t } = useTranslation();

	return (
		<main className="space-y-20 overflow-hidden relative">
			<Helmet>
				<title>{t("seo.faq.title")}</title>
				<meta name="description" content={t("seo.faq.description")} />
			</Helmet>

			<Header>
				<Navbar />
				<Banner
					title={t("faqPage.banner.title")}
					desc={t("faqPage.banner.description")}
					bannerUrl="/images/placeholder/hero.webp"
				/>
			</Header>
			<div className="light absolute top-1/4 -z-1 start-20 size-72" />
			<div className="light absolute top-[40%] -z-1 end-20 size-72" />
			<FAQ mode="page" />
			<ContactUsSection />
			<HelpCard withContainer />
			<Footer />
		</main>
	);
}
