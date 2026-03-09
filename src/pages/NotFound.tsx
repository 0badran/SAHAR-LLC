import { Button } from "@/components/ui/button";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

export default function NotFound() {
	const { t } = useTranslation();

	return (
		<main className="min-h-screen flex items-center">
			<Helmet>
				<title>{t("seo.notFound.title")}</title>
				<meta name="description" content={t("seo.notFound.description")} />
			</Helmet>

			<section className="container py-12">
				<div className="mx-auto max-w-3xl rounded-4xl bg-background-cu px-6 py-12 text-center sm:px-10 sm:py-16">
					<p className="text-accent text-sm font-bold tracking-[0.25em]">404</p>
					<h1 className="mt-4 text-3xl font-extrabold text-primary sm:text-5xl">
						{t("notFoundPage.title")}
					</h1>
					<p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray sm:text-base">
						{t("notFoundPage.description")}
					</p>
					<Button asChild className="mt-8 rounded-full px-8">
						<Link to="/">{t("notFoundPage.backHome")}</Link>
					</Button>
				</div>
			</section>
		</main>
	);
}
