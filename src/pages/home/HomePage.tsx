import About from "@/components/home/About";
import FAQ from "@/components/home/FAQ";
import Hero from "@/components/home/Hero";
import Mobile from "@/components/home/Mobile";
import BestSellingAccessories from "@/components/home/BestSellingAccessories";
import Parteners from "@/components/home/Parteners";
import Products from "@/components/home/Products";
import RequestPartinership from "@/components/home/RequestPartinership";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import Navbar from "@/components/shared/Navbar";
import fetchHelper from "@/helpers/fetch-helper";
import { useQuery } from "@tanstack/react-query";
import Loading from "../Loading";
import type { HomeResponse } from "./types";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import useSetting from "@/hooks/use-setting";

export default function HomePage() {
	const { t } = useTranslation();
	const { setting } = useSetting();

	const homeApi = useQuery({
		queryKey: ["/home"],
		queryFn: () =>
			fetchHelper<HomeResponse>({
				route: "/home",
			}),
	});

	if (homeApi.isLoading) return <Loading />;

	const data = homeApi.data?.data;
	const seoTitle = setting?.meta_title || t("seo.home.title");
	const seoDescription = setting?.meta_description || t("seo.home.description");

	return (
		<main className="space-y-20">
			<Helmet>
				<title>{seoTitle}</title>
				<meta name="description" content={seoDescription} />
			</Helmet>
			<Header>
				<Navbar />
			</Header>
			<Hero sliders={data?.sliders} />
			<About />
			<Products mostSold={data?.most_sold_products} />
			<BestSellingAccessories />
			<Parteners />
			{/* <Reviews /> */}
			<Mobile />
			<RequestPartinership />
			<FAQ mode="section" />
			<Footer />
		</main>
	);
}
